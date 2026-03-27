import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ShippingPolicy() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button variant="outline" asChild>
            <Link to="/">← Back to Home</Link>
          </Button>
        </div>
        
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center">Shipping Policy</CardTitle>
            <p className="text-center text-muted-foreground">
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <section>
              <h2 className="text-xl font-semibold mb-3">Digital Service Delivery</h2>
              <p className="text-muted-foreground">
                MenuCraft is a digital platform that provides restaurant management software and online ordering solutions. 
                As we provide digital services, there is no physical shipping involved. All our services are delivered electronically.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Service Activation</h2>
              <p className="text-muted-foreground mb-2">
                Upon successful payment and account verification:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>Your MenuCraft dashboard will be activated immediately</li>
                <li>Access credentials will be sent to your registered email address</li>
                <li>Setup instructions and onboarding materials will be provided digitally</li>
                <li>Technical support will be available through our online support channels</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">QR Code Materials</h2>
              <p className="text-muted-foreground mb-2">
                While our core service is digital, we may provide physical QR code materials upon request:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>QR code stickers and table tents can be shipped to your restaurant location</li>
                <li>Shipping costs may apply based on location and quantity</li>
                <li>Delivery timeframes: 3-7 business days within India</li>
                <li>Tracking information will be provided when available</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Delivery Locations</h2>
              <p className="text-muted-foreground">
                Our digital services are available globally. Physical materials (if applicable) are currently 
                shipped within India only. International shipping may be available upon special request and 
                additional charges.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Technical Requirements</h2>
              <p className="text-muted-foreground mb-2">
                To access our services, you need:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>A stable internet connection</li>
                <li>A modern web browser or mobile device</li>
                <li>Valid email address for account management</li>
                <li>Phone number for verification and support</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Support and Assistance</h2>
              <p className="text-muted-foreground">
                Our technical support team is available to help with setup and onboarding. Contact us through 
                our support channels if you experience any issues with service delivery or access.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Contact Information</h2>
              <div className="text-muted-foreground">
                <p><strong>Svvaap Innovations</strong></p>
                <p>Udupi, Karnataka - 576101</p>
                <p>Email: workwithsvvaap@gmail.com</p>
                <p>Phone: +91-7899535703</p>
              </div>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}