import { useQuery } from "@tanstack/react-query";
import { ListingCard } from "@/components/ListingCard";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/hooks/useAuth";
import type { ListingWithDetails } from "@shared/schema";
import { Package, Monitor, Car, Home as HomeIcon, Trees as TreesIcon, Shirt, Wrench, Briefcase } from "lucide-react";

export default function Home() {
  const { t, language } = useTranslation();
  const { user } = useAuth();

  const { data: listings, isLoading } = useQuery<ListingWithDetails[]>({
    queryKey: ["/api/listings", { status: "published", limit: 20 }],
  });

  const categoryIcons = {
    electronics: Monitor,
    vehicles: Car,
    realEstate: HomeIcon,
    homeGarden: TreesIcon,
    fashion: Shirt,
    services: Wrench,
    jobs: Briefcase,
    other: Package,
  };

  const categories = [
    { id: "electronics", name: t("electronics") },
    { id: "vehicles", name: t("vehicles") },
    { id: "realEstate", name: t("realEstate") },
    { id: "homeGarden", name: t("homeGarden") },
    { id: "fashion", name: t("fashion") },
    { id: "services", name: t("services") },
    { id: "jobs", name: t("jobs") },
    { id: "other", name: t("other") },
  ];

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      {/* Welcome Banner */}
      <section className="bg-gradient-to-r from-primary/10 to-primary/5 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2">
            Welcome back, {user?.firstName || "User"}!
          </h1>
          <p className="text-muted-foreground">
            Discover amazing deals in your area
          </p>
        </div>
      </section>

      {/* Quick Categories */}
      <section className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((category) => {
              const Icon = categoryIcons[category.id as keyof typeof categoryIcons];
              return (
                <Card
                  key={category.id}
                  className="flex-shrink-0 px-4 py-3 hover-elevate active-elevate-2 cursor-pointer transition-all"
                  data-testid={`card-quick-category-${category.id}`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium whitespace-nowrap">{category.name}</span>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Listings */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl md:text-2xl font-bold">{t("listings")}</h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {[...Array(8)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="aspect-[4/3] w-full" />
                  <div className="p-4 space-y-3">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </Card>
              ))}
            </div>
          ) : listings && listings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                  <Package className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2">No listings yet</h3>
              <p className="text-muted-foreground">Be the first to post a listing!</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
