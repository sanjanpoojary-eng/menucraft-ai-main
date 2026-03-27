import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function RefundPolicy() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Link to="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary">Refund Policy</CardTitle>
            <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <section>
              <h2 className="text-xl font-semibold mb-3">1. General Policy</h2>
              <p className="text-muted-foreground">
                At MenuCraft, we strive to provide excellent service. If you're not satisfied with our services, we offer refunds under specific conditions outlined below.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">2. Subscription Refunds</h2>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li><strong>7-Day Money Back Guarantee:</strong> New subscribers can request a full refund within 7 days of initial subscription</li>
                <li><strong>Monthly Plans:</strong> No refunds after the 7-day period</li>
                <li><strong>Annual Plans:</strong> Prorated refunds available within 30 days for unused months</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">3. Refund Eligibility</h2>
              <p className="text-muted-foreground mb-3">You may be eligible for a refund if:</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>Technical issues prevent you from using our services</li>
                <li>Service is unavailable for more than 48 consecutive hours</li>
                <li>Billing errors or unauthorized charges</li>
                <li>Cancellation within the specified timeframe</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">4. Non-Refundable Items</h2>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>Setup fees and one-time charges</li>
                <li>Custom development work already completed</li>
                <li>Third-party service fees</li>
                <li>Subscriptions cancelled after the refund period</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">5. Refund Process</h2>
              <div className="text-muted-foreground space-y-2">
                <p><strong>Step 1:</strong> Contact our support team with your refund request</p>
                <p><strong>Step 2:</strong> Provide your account details and reason for refund</p>
                <p><strong>Step 3:</strong> Allow 5-7 business days for review</p>
                <p><strong>Step 4:</strong> Approved refunds processed within 10 business days</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">6. Contact for Refunds</h2>
              <div className="text-muted-foreground">
                <p>To request a refund, please contact us:</p>
                <p className="mt-2"><strong>Svvaap Innovations</strong></p>
                <p>Udupi, Karnataka - 576101</p>
                <p>Email: workwithsvvaap@gmail.com</p>
                <p>Phone: +91-7899535703</p>
                <p className="mt-2 text-sm">Include your account email and order details in your refund request.</p>
              </div>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}