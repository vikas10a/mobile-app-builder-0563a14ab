import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Leaf, Mail, ExternalLink, Shield } from "lucide-react";

export default function About() {
  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="mb-4 flex justify-center">
          <div className="rounded-full bg-primary p-4">
            <Leaf className="h-12 w-12 text-primary-foreground" />
          </div>
        </div>
        <h1 className="font-heading text-3xl font-bold">Image2Biomass</h1>
        <p className="mt-2 text-muted-foreground">
          AI-Powered Pasture Biomass Prediction
        </p>
        <p className="mt-1 text-sm text-muted-foreground">Version 1.0.0</p>
      </div>

      {/* About the App */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">About This App</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p>
            Image2Biomass uses advanced machine learning models to predict pasture biomass
            from top-down images. Our AI analyzes your pasture photos to provide accurate
            measurements of five key biomass indicators.
          </p>
          <p>
            Designed for agricultural researchers, farmers, and livestock managers, the app
            enables quick, reliable biomass assessment in the field - helping optimize
            grazing management and make data-driven agricultural decisions.
          </p>
        </CardContent>
      </Card>

      {/* Model Information */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Model Information</CardTitle>
          <CardDescription>AI prediction capabilities</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Predicted Measurements</h4>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>• Dry Green Weight (g)</li>
              <li>• Dry Dead Weight (g)</li>
              <li>• Dry Clover Weight (g)</li>
              <li>• Green Dry Matter - GDM (g)</li>
              <li>• Total Dry Weight (g)</li>
            </ul>
          </div>
          <Separator />
          <div className="grid gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Model Version</span>
              <span className="font-medium">v2.3.1</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Average Accuracy</span>
              <span className="font-medium">91.5%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Framework</span>
              <span className="font-medium">TensorFlow.js</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact & Support */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Contact & Support</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full justify-start">
            <Mail className="mr-2 h-4 w-4" />
            support@image2biomass.com
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <ExternalLink className="mr-2 h-4 w-4" />
            Visit Our Website
          </Button>
        </CardContent>
      </Card>

      {/* Legal */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Legal</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full justify-start">
            <Shield className="mr-2 h-4 w-4" />
            Terms of Service
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <Shield className="mr-2 h-4 w-4" />
            Privacy Policy
          </Button>
        </CardContent>
      </Card>

      {/* Acknowledgments */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Acknowledgments</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>
            This application was developed with support from agricultural research
            institutions and field testing by farmers and livestock managers.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
