import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, Upload, TrendingUp, Calendar, Leaf, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { format } from "date-fns";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useToast } from "@/hooks/use-toast";

interface PredictionStats {
  totalPredictions: number;
  avgConfidence: number;
  thisMonthCount: number;
  avgBiomass: number;
}

interface RecentPrediction {
  id: string;
  created_at: string;
  gdm_g: number | null;
  confidence_score: number | null;
  location_name: string | null;
}

interface ChartData {
  date: string;
  predictions: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<PredictionStats>({
    totalPredictions: 0,
    avgConfidence: 0,
    thisMonthCount: 0,
    avgBiomass: 0,
  });
  const [recentPredictions, setRecentPredictions] = useState<RecentPrediction[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch all predictions with image data to get user_id
      const { data: predictions, error: predictionsError } = await supabase
        .from("predictions")
        .select(`
          *,
          images!inner(user_id),
          metadata_inputs(location_name)
        `)
        .eq("images.user_id", user?.id)
        .order("created_at", { ascending: false });

      if (predictionsError) throw predictionsError;

      if (predictions && predictions.length > 0) {
        // Calculate statistics
        const totalPredictions = predictions.length;
        
        // Convert confidence from decimal (0-1) to percentage (0-100) if needed
        const avgConfidenceRaw =
          predictions.reduce((sum, p) => sum + (p.confidence_score || 0), 0) / totalPredictions;
        // If confidence is stored as decimal (0-1), convert to percentage
        const avgConfidence = avgConfidenceRaw <= 1 ? avgConfidenceRaw * 100 : avgConfidenceRaw;
        
        const thisMonth = new Date();
        thisMonth.setDate(1);
        thisMonth.setHours(0, 0, 0, 0);
        const thisMonthCount = predictions.filter(
          (p) => new Date(p.created_at) >= thisMonth
        ).length;

        const avgBiomass =
          predictions.reduce((sum, p) => sum + (p.gdm_g || 0), 0) / totalPredictions;

        setStats({
          totalPredictions,
          avgConfidence: Math.round(avgConfidence * 10) / 10,
          thisMonthCount,
          avgBiomass: Math.round(avgBiomass),
        });

        // Get recent predictions
        const recent = predictions.slice(0, 5).map((p) => ({
          id: p.id,
          created_at: p.created_at,
          gdm_g: p.gdm_g,
          confidence_score: p.confidence_score,
          location_name: p.metadata_inputs?.[0]?.location_name || null,
        }));
        setRecentPredictions(recent);

        // Prepare chart data - last 7 days
        const last7Days = Array.from({ length: 7 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - (6 - i));
          return date;
        });

        const chartData = last7Days.map((date) => {
          const dayStart = new Date(date);
          dayStart.setHours(0, 0, 0, 0);
          const dayEnd = new Date(date);
          dayEnd.setHours(23, 59, 59, 999);

          const count = predictions.filter((p) => {
            const predDate = new Date(p.created_at);
            return predDate >= dayStart && predDate <= dayEnd;
          }).length;

          return {
            date: format(date, "MMM dd"),
            predictions: count,
          };
        });
        setChartData(chartData);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Welcome Section */}
      <div className="space-y-2">
        <h1 className="font-heading text-3xl font-bold text-foreground">
          Welcome back{user?.email ? `, ${user.email.split("@")[0]}` : ""}
        </h1>
        <p className="text-muted-foreground">
          Ready to analyze your pasture biomass?
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-2 border-primary/20 hover:border-primary/40 transition-colors">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary p-2">
                <Camera className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <CardTitle className="font-heading">Capture Image</CardTitle>
                <CardDescription>Use your camera to take a photo</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Link to="/capture">
              <Button className="w-full" size="lg">
                Open Camera
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border-2 border-secondary/20 hover:border-secondary/40 transition-colors">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-secondary p-2">
                <Upload className="h-5 w-5 text-secondary-foreground" />
              </div>
              <div>
                <CardTitle className="font-heading">Upload Image</CardTitle>
                <CardDescription>Select from your gallery</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Link to="/upload">
              <Button className="w-full" variant="secondary" size="lg">
                Choose File
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Predictions</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPredictions}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg. Confidence</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgConfidence}%</div>
            <p className="text-xs text-muted-foreground">Model accuracy</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.thisMonthCount}</div>
            <p className="text-xs text-muted-foreground">Predictions made</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg. GDM</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgBiomass}g</div>
            <p className="text-xs text-muted-foreground">Green dry matter</p>
          </CardContent>
        </Card>
      </div>

      {/* Activity Chart */}
      {chartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="font-heading">7-Day Activity</CardTitle>
            <CardDescription>Predictions over the last week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorPredictions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="predictions"
                  stroke="hsl(var(--primary))"
                  fillOpacity={1}
                  fill="url(#colorPredictions)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Recent Predictions */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Recent Predictions</CardTitle>
          <CardDescription>Your latest biomass measurements</CardDescription>
        </CardHeader>
        <CardContent>
          {recentPredictions.length > 0 ? (
            <>
              <div className="space-y-4">
                {recentPredictions.map((prediction) => (
                  <Link
                    key={prediction.id}
                    to={`/prediction-detail/${prediction.id}`}
                    className="flex items-center justify-between rounded-lg border border-border p-4 hover:bg-muted/50 transition-colors"
                  >
                    <div className="space-y-1">
                      <p className="font-medium">
                        {prediction.location_name || "Unknown Location"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(prediction.created_at), "MMM dd, yyyy")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary">
                        {prediction.gdm_g ? `${Math.round(prediction.gdm_g)}g` : "N/A"} GDM
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {prediction.confidence_score
                          ? `${Math.round(prediction.confidence_score <= 1 ? prediction.confidence_score * 100 : prediction.confidence_score)}%`
                          : "N/A"}{" "}
                        confidence
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
              <Link to="/history">
                <Button variant="outline" className="mt-4 w-full">
                  View All History
                </Button>
              </Link>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No predictions yet</p>
              <div className="flex gap-2 justify-center">
                <Link to="/capture">
                  <Button size="sm">
                    <Camera className="h-4 w-4 mr-2" />
                    Start Predicting
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
