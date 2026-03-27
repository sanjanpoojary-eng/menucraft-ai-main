

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { PhoneCollectionModal } from "@/components/auth/PhoneCollectionModal";
import { useAuth } from "@/hooks/useAuth";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [userType, setUserType] = useState("restaurant_owner");
  const [isLoading, setIsLoading] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [loginMethod, setLoginMethod] = useState<"email" | "phone">("email");
  const [showPhoneCollection, setShowPhoneCollection] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, userType: authUserType, loading: authLoading } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user && authUserType) {
      if (authUserType === 'restaurant_owner') {
        navigate("/dashboard/home");
      } else {
        navigate("/");
      }
    }
  }, [user, authUserType, authLoading, navigate]);

  const formatPhoneNumber = (input: string) => {
    // Format for Indian phone numbers: +91XXXXXXXXXX
    const digits = input.replace(/\D/g, "");
    if (digits.length <= 10) return "+91" + digits;
    return "+91" + digits.slice(-10);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    const formattedPhone = formatPhoneNumber(input);
    setPhone(formattedPhone);
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/login`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      if (error) throw error;

      // OAuth will redirect, so we don't need to do anything else here
    } catch (error: any) {
      console.error("Google login error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to login with Google",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  const handleSendOTP = async () => {
    if (!phone) {
      toast({
        title: "Phone number required",
        description: "Please enter your phone number",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone,
      });

      if (error) throw error;

      setOtpOpen(true);
      toast({
        title: "OTP Sent",
        description: "A verification code has been sent to your phone",
      });
    } catch (error: any) {
      console.error("Send OTP error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send verification code",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp) {
      toast({
        title: "Missing OTP",
        description: "Please enter the verification code",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone,
        token: otp,
        type: "sms",
      });

      if (error) throw error;

      // Check if user is the right type
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("user_type")
        .eq("id", data.user!.id)
        .single();

      if (profileError) {
        console.error("Profile fetch error:", profileError);
        throw new Error("User profile not found. Please register first.");
      }

      if (profileData && profileData.user_type !== userType) {
        await supabase.auth.signOut();
        throw new Error(`Access denied. This login is for ${userType === "restaurant_owner" ? "restaurant owners" : "customers"} only.`);
      }

      setOtpOpen(false);
      toast({
        title: "Login successful",
        description: "Welcome back!",
      });

      // Redirect will be handled by useEffect or manual navigation below
      if (userType === "restaurant_owner") {
        navigate("/dashboard/home");
      } else {
        navigate("/");
      }
    } catch (error: any) {
      console.error("Verify OTP error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to verify OTP",
        variant: "destructive",
      });
      setIsLoading(false); // Only set loading false on error, otherwise we navigate
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return; // Prevent double submit

    setIsLoading(true);

    try {
      const trimmedEmail = email.trim();

      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        throw error;
      }

      if (data.user) {
        // Check if user is the right type
        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("user_type")
          .eq("id", data.user.id)
          .single();

        if (profileError) {
          console.error("Profile fetch error:", profileError);
          // If profile doesn't exist, we might want to handle it (e.g., redirect to setup)
          // For now, assume it's an error if we strictly enforce registration first
          throw new Error("Could not fetch user profile. Please contact support.");
        }

        if (profileData && profileData.user_type !== userType) {
          // Sign out the user since they're trying to access wrong area
          await supabase.auth.signOut();
          throw new Error(`Access denied. This login is for ${userType === "restaurant_owner" ? "restaurant owners" : "customers"} only.`);
        }

        toast({
          title: "Login successful",
          description: "Welcome back!",
        });

        // For customers, check if phone number is needed
        if (profileData.user_type === "customer") {
          setCurrentUserId(data.user.id);
          setShowPhoneCollection(true);
          setIsLoading(false); // Stop loading to show modal
        } else {
          // Redirect based on user type
          if (userType === "restaurant_owner") {
            navigate("/dashboard/home");
          } else {
            navigate("/");
          }
        }
      }
    } catch (error: any) {
      console.error("Login error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to login",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  const handlePhoneCollectionComplete = () => {
    setShowPhoneCollection(false);
    navigate("/");
  };

  if (authLoading || (user && !authUserType)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 min-h-screen flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <h1 className="text-2xl font-bold text-menucraft-charcoal">
            Login to MenuCraft
          </h1>
          <p className="text-sm text-muted-foreground">
            Choose your account type and login method
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <Tabs value={userType} onValueChange={setUserType as any}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="restaurant_owner">Restaurant Owner</TabsTrigger>
              <TabsTrigger value="customer">Customer</TabsTrigger>
            </TabsList>

            <TabsContent value="restaurant_owner" className="pt-4 space-y-4">
              <Tabs value={loginMethod} onValueChange={setLoginMethod as any}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="email">Email</TabsTrigger>
                  <TabsTrigger value="phone">Phone</TabsTrigger>
                </TabsList>

                <TabsContent value="email" className="pt-4 space-y-4">
                  <form onSubmit={handleEmailLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isLoading}
                    >
                      {isLoading ? "Logging in..." : "Login"}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="phone" className="pt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={phone.replace(/^\+91/, "")}
                      onChange={handlePhoneChange}
                      placeholder="10-digit phone number"
                      disabled={isLoading}
                    />
                    <p className="text-xs text-muted-foreground">
                      Format: +91 followed by your 10-digit number
                    </p>
                  </div>
                  <Button
                    onClick={handleSendOTP}
                    className="w-full"
                    disabled={!phone || phone.length < 13 || isLoading}
                  >
                    {isLoading ? "Sending..." : "Send OTP"}
                  </Button>
                </TabsContent>
              </Tabs>
            </TabsContent>

            <TabsContent value="customer" className="pt-4 space-y-4">
              <p className="text-center text-sm text-muted-foreground">
                Customers can log in with email or Google
              </p>

              {/* Google Login Button */}
              <Button
                onClick={handleGoogleLogin}
                variant="outline"
                className="w-full"
                disabled={isLoading}
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                {isLoading ? "Connecting..." : "Continue with Google"}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or continue with email
                  </span>
                </div>
              </div>

              {/* Email Login Form */}
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="customer-email">Email</Label>
                  <Input
                    id="customer-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customer-password">Password</Label>
                  <Input
                    id="customer-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    disabled={isLoading}
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? "Logging in..." : "Login"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="flex flex-col space-y-4">
          <p className="text-sm text-center text-muted-foreground">
            Don't have an account?{" "}
            <Button
              variant="link"
              className="p-0 h-auto font-semibold"
              onClick={() => navigate("/register")}
            >
              Register here
            </Button>
          </p>
        </CardFooter>
      </Card>

      <Dialog open={otpOpen} onOpenChange={setOtpOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Phone Verification</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground text-center">
              Enter the 6-digit code sent to {phone}
            </p>
            <div className="flex justify-center">
              <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>
            <div className="flex flex-col space-y-2">
              <Button onClick={handleVerifyOTP} disabled={otp.length < 6 || isLoading}>
                {isLoading ? "Verifying..." : "Verify & Login"}
              </Button>
              <Button
                variant="ghost"
                onClick={handleSendOTP}
                disabled={isLoading}
              >
                Resend Code
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Phone Collection Modal for Customers */}
      {showPhoneCollection && currentUserId && (
        <PhoneCollectionModal
          userId={currentUserId}
          onComplete={handlePhoneCollectionComplete}
        />
      )}
    </div>
  );
};

export default Login;
