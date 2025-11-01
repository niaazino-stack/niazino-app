import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle, XCircle, TrendingUp, Users, Package, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/hooks/useTranslation";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import type { ListingWithDetails } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useEffect } from "react";

export default function Admin() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user } = useAuth();

  // Redirect if not admin
  useEffect(() => {
    if (user && user.role !== "admin") {
      window.location.href = "/";
    }
  }, [user]);

  const { data: stats } = useQuery<{
    totalListings: number;
    activeUsers: number;
    pendingListings: number;
    reportsCount: number;
  }>({
    queryKey: ["/api/admin/stats"],
  });

  const { data: pendingListings } = useQuery<ListingWithDetails[]>({
    queryKey: ["/api/admin/listings/pending"],
  });

  const approveMutation = useMutation({
    mutationFn: async (listingId: string) => {
      return apiRequest("PUT", `/api/admin/listings/${listingId}/approve`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/listings/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Success",
        description: "Listing approved",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to approve listing",
        variant: "destructive",
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (listingId: string) => {
      return apiRequest("PUT", `/api/admin/listings/${listingId}/reject`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/listings/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Success",
        description: "Listing rejected",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reject listing",
        variant: "destructive",
      });
    },
  });

  const kpiCards = [
    {
      title: t("totalListings"),
      value: stats?.totalListings || 0,
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: t("activeUsers"),
      value: stats?.activeUsers || 0,
      icon: Users,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      title: t("pendingListings"),
      value: stats?.pendingListings || 0,
      icon: TrendingUp,
      color: "text-orange-600",
      bg: "bg-orange-100",
    },
    {
      title: t("reportsToReview"),
      value: stats?.reportsCount || 0,
      icon: AlertTriangle,
      color: "text-red-600",
      bg: "bg-red-100",
    },
  ];

  return (
    <div className="min-h-screen pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{t("admin")} {t("dashboard")}</h1>
          <p className="text-muted-foreground">Manage your marketplace</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          {kpiCards.map((kpi, index) => {
            const Icon = kpi.icon;
            return (
              <Card key={index} className="p-6" data-testid={`card-kpi-${index}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-lg ${kpi.bg} flex items-center justify-center`}>
                    <Icon className={`h-6 w-6 ${kpi.color}`} />
                  </div>
                </div>
                <p className="text-3xl font-bold mb-1" data-testid={`text-kpi-value-${index}`}>
                  {kpi.value.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">{kpi.title}</p>
              </Card>
            );
          })}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="pending" data-testid="tab-pending">
              Pending Review ({pendingListings?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="reports" data-testid="tab-reports">
              Reports ({stats?.reportsCount || 0})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            {pendingListings && pendingListings.length > 0 ? (
              <div className="space-y-4">
                {pendingListings.map((listing) => (
                  <Card key={listing.id} className="p-6" data-testid={`card-pending-listing-${listing.id}`}>
                    <div className="flex flex-col md:flex-row gap-6">
                      {/* Image */}
                      <div className="w-full md:w-48 aspect-video md:aspect-square bg-muted rounded-lg overflow-hidden flex-shrink-0">
                        {listing.images[0] ? (
                          <img
                            src={listing.images[0].url}
                            alt={listing.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            No Image
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 space-y-3">
                        <div>
                          <h3 className="text-xl font-semibold mb-1" data-testid={`text-title-${listing.id}`}>
                            {listing.title}
                          </h3>
                          <p className="text-muted-foreground line-clamp-2">{listing.description}</p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Badge variant="secondary">{listing.category.name.en}</Badge>
                          <Badge>${parseFloat(listing.price).toLocaleString()}</Badge>
                          {listing.location && (
                            <Badge variant="outline">{listing.location.city}</Badge>
                          )}
                        </div>

                        <p className="text-sm text-muted-foreground">
                          Posted by: {listing.user.firstName} {listing.user.lastName}
                        </p>

                        {/* Actions */}
                        <div className="flex gap-2 pt-2">
                          <Button
                            onClick={() => approveMutation.mutate(listing.id)}
                            disabled={approveMutation.isPending || rejectMutation.isPending}
                            data-testid={`button-approve-${listing.id}`}
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            {t("approve")}
                          </Button>
                          <Button
                            variant="destructive"
                            onClick={() => rejectMutation.mutate(listing.id)}
                            disabled={approveMutation.isPending || rejectMutation.isPending}
                            data-testid={`button-reject-${listing.id}`}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            {t("reject")}
                          </Button>
                          <Button variant="outline" asChild>
                            <a href={`/listings/${listing.id}`} target="_blank" rel="noopener noreferrer">
                              {t("viewDetails")}
                            </a>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">No pending listings to review</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="reports">
            <Card className="p-12 text-center">
              <p className="text-muted-foreground">Reports feature coming soon</p>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
