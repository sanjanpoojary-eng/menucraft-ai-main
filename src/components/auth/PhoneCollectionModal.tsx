import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface PhoneCollectionModalProps {
    userId: string;
    onComplete: () => void;
}

export const PhoneCollectionModal = ({ userId, onComplete }: PhoneCollectionModalProps) => {
    const [open, setOpen] = useState(false);
    const [phone, setPhone] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        checkPhoneNumber();
    }, [userId]);

    const checkPhoneNumber = async () => {
        try {
            const { data, error } = await supabase
                .from("profiles")
                .select("phone")
                .eq("id", userId)
                .single();

            if (error) throw error;

            // Show modal if phone number is missing
            if (!data?.phone) {
                setOpen(true);
            }
        } catch (error) {
            console.error("Error checking phone number:", error);
        }
    };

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

    const handleSubmit = async () => {
        if (!phone || phone.length < 13) {
            toast({
                title: "Invalid phone number",
                description: "Please enter a valid 10-digit phone number",
                variant: "destructive",
            });
            return;
        }

        setIsLoading(true);
        try {
            const { error } = await supabase
                .from("profiles")
                .update({ phone })
                .eq("id", userId);

            if (error) throw error;

            toast({
                title: "Success",
                description: "Phone number saved successfully",
            });

            setOpen(false);
            onComplete();
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message || "Failed to save phone number",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSkip = () => {
        setOpen(false);
        onComplete();
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Add Your Phone Number</DialogTitle>
                    <DialogDescription>
                        Please provide your phone number for order updates and support.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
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
                    <div className="flex flex-col space-y-2">
                        <Button
                            onClick={handleSubmit}
                            disabled={!phone || phone.length < 13 || isLoading}
                        >
                            {isLoading ? "Saving..." : "Save Phone Number"}
                        </Button>
                        <Button
                            variant="ghost"
                            onClick={handleSkip}
                            disabled={isLoading}
                        >
                            Skip for now
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};
