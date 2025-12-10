import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Camera, Upload, Wifi, WifiOff, Leaf, TrendingUp, Info } from "lucide-react";

export default function Help() {
  const appVersion = "1.0.0";
  
  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h1 className="font-heading text-3xl font-bold text-foreground">
            Help & User Guide
          </h1>
          <Badge variant="secondary">v{appVersion}</Badge>
        </div>
        <p className="text-muted-foreground">
          Learn how to use Image2Biomass Prediction effectively
        </p>
      </div>

      {/* Quick Start Guide */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Info className="h-5 w-5" />
            Quick Start Guide
          </CardTitle>
          <CardDescription>Get started in three simple steps</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
              1
            </div>
            <div>
              <h3 className="font-semibold mb-1">Capture or Upload Image</h3>
              <p className="text-sm text-muted-foreground">
                Take a top-down photo of your pasture using the camera, or upload an existing image from your device.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
              2
            </div>
            <div>
              <h3 className="font-semibold mb-1">Enter Supplementary Data</h3>
              <p className="text-sm text-muted-foreground">
                Add optional metadata like NDVI values, height measurements, location, and weather conditions for more accurate predictions.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
              3
            </div>
            <div>
              <h3 className="font-semibold mb-1">View & Save Results</h3>
              <p className="text-sm text-muted-foreground">
                Get instant predictions for five biomass measurements: Dry Green, Dry Dead, Dry Clover, GDM, and Total Dry weight.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* FAQ */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Frequently Asked Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="camera">
              <AccordionTrigger className="text-left">
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4" />
                  How should I position my camera?
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-muted-foreground">
                  Position your camera directly above the pasture (top-down view) at a consistent height. 
                  Ensure the image is well-lit and in focus. Avoid shadows and try to capture a representative 
                  area of your pasture.
                </p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="accuracy">
              <AccordionTrigger className="text-left">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  How accurate are the predictions?
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-muted-foreground">
                  The AI model provides a confidence score with each prediction. Higher confidence scores (above 85%) 
                  indicate more reliable predictions. You can validate predictions by entering actual measurements 
                  to help improve the model over time.
                </p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="offline">
              <AccordionTrigger className="text-left">
                <div className="flex items-center gap-2">
                  <WifiOff className="h-4 w-4" />
                  Can I use the app offline?
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-muted-foreground">
                  Yes! The app works offline. When you're in the field without internet, you can still capture 
                  images and make predictions. Your data will be saved locally and automatically synced to the 
                  cloud when you're back online.
                </p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="metadata">
              <AccordionTrigger className="text-left">
                <div className="flex items-center gap-2">
                  <Leaf className="h-4 w-4" />
                  What is NDVI and why does it matter?
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-muted-foreground">
                  NDVI (Normalized Difference Vegetation Index) is a measure of plant health and density. 
                  Adding NDVI values along with height measurements can significantly improve prediction 
                  accuracy. These fields are optional but recommended when available.
                </p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="export">
              <AccordionTrigger className="text-left">
                <div className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  How do I export my data?
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-muted-foreground">
                  You can export individual predictions from the results page or bulk export from the history 
                  page. All data is exported in CSV format, which can be opened in Excel or other spreadsheet 
                  applications for further analysis.
                </p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="sync">
              <AccordionTrigger className="text-left">
                <div className="flex items-center gap-2">
                  <Wifi className="h-4 w-4" />
                  How does data sync work?
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-muted-foreground">
                  When online, your predictions are automatically saved to the cloud. When offline, they're 
                  stored locally on your device. Once you regain internet connection, all offline predictions 
                  will automatically sync to your account. You can monitor sync status in the app header.
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>

      {/* Best Practices */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Best Practices</CardTitle>
          <CardDescription>Tips for optimal results</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3 text-muted-foreground">
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              <span>Take photos during daylight hours for best image quality</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              <span>Capture images from the same height for consistency</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              <span>Include supplementary data (NDVI, height) whenever possible</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              <span>Validate predictions with actual measurements to improve accuracy</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              <span>Regularly export your data for backup and analysis</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              <span>Ensure your device has sufficient storage for offline use</span>
            </li>
          </ul>
        </CardContent>
      </Card>

      {/* Support */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Need More Help?</CardTitle>
          <CardDescription>Additional resources and support</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            For technical support or questions, please contact your administrator or refer to your 
            organization's documentation.
          </p>
          <p className="text-xs pt-2 border-t border-border">
            App Version: {appVersion} | Model Version: 1.0.0-beta
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
