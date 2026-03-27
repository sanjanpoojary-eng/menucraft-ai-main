import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Register = () => {
  const [step, setStep] = useState(1);
  const [userType, setUserType] = useState("restaurant_owner");
  const [restaurantName, setRestaurantName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleNextStep = () => {
    if (userType === "restaurant_owner" && !restaurantName) {
      toast({
        title: "Restaurant name required",
        description: "Please enter your restaurant name",
        variant: "destructive",
      });
      return;
    }
    setStep(2);
  };

  const handlePrevStep = () => {
    setStep(1);
  };

  const handleGoogleSignup = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/register`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      if (error) throw error;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to sign up with Google",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  const handleCustomerRegister = async () => {
    if (!email || !email.includes("@") || !password || password.length < 6) {
      toast({
        title: "Invalid Credentials",
        description: "Please provide a valid email and password (min 6 chars)",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            full_name: fullName,
            user_type: "customer",
          },
        },
      });

      if (signUpError) throw signUpError;

      toast({
        title: "Account Created",
        description: "Welcome to MenuCraft! Please check your email to verify your account.",
      });

      navigate("/login");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestaurantRegister = async () => {
    if (!email || !email.includes("@") || !password || password.length < 6) {
      toast({
        title: "Invalid Credentials",
        description: "Please provide a valid email and password (min 6 chars)",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard/home`,
          data: {
            restaurant_name: restaurantName,
            user_type: "restaurant_owner",
          },
        },
      });

      if (signUpError) throw signUpError;

      const userId = signUpData?.user?.id;
      if (!userId) throw new Error("Failed to create user account");

      // Create restaurant using the database function
      const { data: restaurantData, error: restaurantError } = await supabase
        .rpc('create_restaurant_with_ownership', {
          restaurant_name: restaurantName,
          restaurant_description: description,
          user_id: userId
        });

      if (restaurantError) throw restaurantError;

      toast({
        title: "Account Created",
        description: "Welcome to MenuCraft!",
      });

      navigate("/dashboard/home");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = () => {
    if (userType === "customer") {
      handleCustomerRegister();
    } else {
      handleRestaurantRegister();
    }
  };



  return (
    <div className="container mx-auto p-4">
      <Card className="p-6 max-w-md mx-auto">
        <CardHeader className="space-y-1 pb-4">
          <h1 className="text-2xl font-bold text-menucraft-charcoal">Register for MenuCraft</h1>
          <p className="text-sm text-muted-foreground">
            Create your account to get started
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <Tabs value={userType} onValueChange={setUserType as any}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="customer">Customer</TabsTrigger>
              <TabsTrigger value="restaurant_owner">Restaurant Owner</TabsTrigger>
            </TabsList>

            {/* Customer Registration */}
            <TabsContent value="customer" className="pt-4 space-y-4">
              {step === 1 ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground text-center">
                    Sign up to start ordering delicious food
                  </p>

                  {/* Google Signup Button */}
                  <Button
                    onClick={handleGoogleSignup}
                    variant="outline"
                    className="w-full"
                    disabled={isLoading}
                  >
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    {isLoading ? "Connecting..." : "Continue with Google"}
                  </Button>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">Or</span>
                    </div>
                  </div>

                  <Button onClick={handleNextStep} className="w-full">
                    Sign up with Email
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="customer-name">Full Name</Label>
                    <Input
                      id="customer-name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer-email">Email Address*</Label>
                    <Input
                      id="customer-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter email"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer-password">Password*</Label>
                    <Input
                      id="customer-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password"
                      required
                    />
                    <p className="text-xs text-muted-foreground">Must be at least 6 characters</p>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <Button onClick={handleRegister} disabled={isLoading}>
                      {isLoading ? "Creating Account..." : "Create Account"}
                    </Button>
                    <Button variant="outline" onClick={handlePrevStep} disabled={isLoading}>
                      Back
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Restaurant Owner Registration */}
            <TabsContent value="restaurant_owner" className="pt-4 space-y-4">
              {step === 1 ? (
                <div className="space-y-2">
                  <Label htmlFor="restaurantName">Restaurant Name*</Label>
                  <Input
                    id="restaurantName"
                    value={restaurantName}
                    onChange={(e) => setRestaurantName(e.target.value)}
                    placeholder="Enter restaurant name"
                    required
                  />
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Briefly describe your restaurant"
                      rows={3}
                    />
                  </div>
                  <Button onClick={handleNextStep} className="w-full mt-4" disabled={!restaurantName}>
                    Next
                  </Button>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address*</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter email"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password*</Label>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password"
                      required
                    />
                    <p className="text-xs text-muted-foreground">Must be at least 6 characters</p>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <Button onClick={handleRegister} disabled={isLoading}>
                      {isLoading ? "Registering..." : "Register"}
                    </Button>
                    <Button variant="outline" onClick={handlePrevStep} disabled={isLoading}>
                      Back
                    </Button>
                  </div>
                </>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="flex flex-col space-y-4">
          <p className="text-sm text-center text-muted-foreground">
            Already have an account?{" "}
            <Button variant="link" className="p-0 h-auto font-semibold" onClick={() => navigate("/login")}>
              Login here
            </Button>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Register;

