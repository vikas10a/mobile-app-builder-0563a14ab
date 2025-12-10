import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Mail, Building2, Camera, Loader2, Download } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { exportToCSV } from "@/lib/exportData";

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [totalPredictions, setTotalPredictions] = useState(0);
  const [accountCreated, setAccountCreated] = useState("");
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (user) {
      loadProfile();
      loadStats();
    }
  }, [user]);

  const loadProfile = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user?.id)
        .single();

      if (error && error.code !== "PGRST116") {
        throw error;
      }

      if (data) {
        setFullName(data.full_name || "");
        setOrganization(data.organization || "");
      }
    } catch (error: any) {
      console.error("Error loading profile:", error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const { count } = await supabase
        .from("predictions")
        .select("*", { count: "exact", head: true });

      setTotalPredictions(count || 0);

      if (user?.created_at) {
        setAccountCreated(new Date(user.created_at).toLocaleDateString("en-US", {
          month: "long",
          year: "numeric"
        }));
      }
    } catch (error: any) {
      console.error("Error loading stats:", error.message);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("user_id", user?.id)
        .single();

      if (existing) {
        const { error } = await supabase
          .from("profiles")
          .update({ full_name: fullName, organization })
          .eq("user_id", user?.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("profiles")
          .insert({ user_id: user?.id, full_name: fullName, organization });

        if (error) throw error;
      }

      toast({ title: "Profile updated successfully" });
    } catch (error: any) {
      toast({ title: "Error saving profile", description: error.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const getInitials = () => {
    if (fullName) {
      return fullName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const { data: predictions, error } = await supabase
        .from("predictions")
        .select(`
          id,
          created_at,
          dry_green_g,
          dry_dead_g,
          dry_clover_g,
          gdm_g,
          dry_total_g,
          confidence_score,
          metadata_inputs (
            location_name,
            ndvi_value,
            pasture_height_cm,
            weather_condition
          )
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (!predictions || predictions.length === 0) {
        toast({ title: "No predictions to export", variant: "destructive" });
        return;
      }

      const exportData = predictions.map((p: any) => ({
        id: p.id,
        date: new Date(p.created_at).toLocaleDateString(),
        location: p.metadata_inputs?.location_name || "",
        dry_green_g: p.dry_green_g || 0,
        dry_dead_g: p.dry_dead_g || 0,
        dry_clover_g: p.dry_clover_g || 0,
        gdm_g: p.gdm_g || 0,
        dry_total_g: p.dry_total_g || 0,
        confidence_score: Math.round((p.confidence_score || 0) * 100),
        ndvi: p.metadata_inputs?.ndvi_value || "",
        height: p.metadata_inputs?.pasture_height_cm || "",
        weather: p.metadata_inputs?.weather_condition || ""
      }));

      const filename = `biomass_predictions_${new Date().toISOString().split("T")[0]}.csv`;
      exportToCSV(exportData, filename);
      toast({ title: "Export complete", description: `Downloaded ${predictions.length} predictions` });
    } catch (error: any) {
      toast({ title: "Export failed", description: error.message, variant: "destructive" });
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Profile</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account information
        </p>
      </div>

      {/* Avatar Section */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary text-2xl text-primary-foreground">
                {getInitials()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="font-heading text-xl font-semibold">
                {fullName || "No name set"}
              </h2>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
            <Button size="icon" variant="outline">
              <Camera className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Personal Information</CardTitle>
          <CardDescription>Update your personal details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                value={user?.email || ""}
                disabled
                className="pl-10 bg-muted"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="organization">Organization</Label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="organization"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Enter your organization"
                className="pl-10"
              />
            </div>
          </div>

          <Button className="w-full" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Save Changes
          </Button>
        </CardContent>
      </Card>

      {/* Account Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Account Statistics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total Predictions</span>
            <span className="font-semibold">{totalPredictions}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Account Created</span>
            <span className="font-semibold">{accountCreated || "N/A"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Email</span>
            <span className="font-semibold text-sm">{user?.email}</span>
          </div>
        </CardContent>
      </Card>

      {/* Data Export */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Data Management</CardTitle>
          <CardDescription>Export or delete your data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full" onClick={handleExport} disabled={exporting}>
            {exporting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />}
            Export All Data (CSV)
          </Button>
          <Button variant="destructive" className="w-full">
            Delete Account
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
