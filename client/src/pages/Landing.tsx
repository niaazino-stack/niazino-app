import { Search, TrendingUp, Shield, Zap, Users, Package, Monitor, Car, Home, Trees as TreesIcon, Shirt, Wrench, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/hooks/useTranslation";

export default function Landing() {
  const { t } = useTranslation();

  const categoryIcons = {
    electronics: Monitor,
    vehicles: Car,
    realEstate: Home,
    homeGarden: TreesIcon,
    fashion: Shirt,
    services: Wrench,
    jobs: Briefcase,
    other: Package,
  };

  const categories = [
    { name: t("electronics"), iconName: "electronics" },
    { name: t("vehicles"), iconName: "vehicles" },
    { name: t("realEstate"), iconName: "realEstate" },
    { name: t("homeGarden"), iconName: "homeGarden" },
    { name: t("fashion"), iconName: "fashion" },
    { name: t("services"), iconName: "services" },
    { name: t("jobs"), iconName: "jobs" },
    { name: t("other"), iconName: "other" },
  ];

  const features = [
    {
      icon: Shield,
      title: "Safe & Secure",
      description: "Verified sellers and secure transactions",
    },
    {
      icon: Zap,
      title: "Fast & Easy",
      description: "List items in minutes, sell quickly",
    },
    {
      icon: Users,
      title: "Local Community",
      description: "Connect with buyers and sellers nearby",
    },
  ];

  const stats = [
    { value: "50K+", label: "Active Users" },
    { value: "200K+", label: "Listings Posted" },
    { value: "100+", label: "Cities Covered" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-12 md:py-20 lg:py-32 px-4 bg-gradient-to-br from-primary/10 via-background to-background overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center space-y-6 md:space-y-8">
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight" data-testid="text-hero-title">
              {t("heroTitle")}
            </h1>
            <p className="text-lg md:text-xl lg:text-2xl text-muted-foreground max-w-3xl mx-auto">
              {t("heroSubtitle")}
            </p>

            {/* Search Bar */}
            <div className="max-w-3xl mx-auto pt-4">
              <div className="relative">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground" />
                <input
                  type="search"
                  placeholder={t("searchPlaceholder")}
                  className="w-full h-14 md:h-16 pl-16 pr-6 rounded-full bg-background border-2 border-primary/20 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-lg"
                  data-testid="input-hero-search"
                />
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button
                size="lg"
                className="text-base md:text-lg h-12 md:h-14 px-8"
                onClick={() => (window.location.href = "/api/login")}
                data-testid="button-get-started"
              >
                Get Started
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-base md:text-lg h-12 md:h-14 px-8"
                data-testid="button-browse-listings"
              >
                Browse Listings
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 md:py-16 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">{t("categories")}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 md:gap-4">
            {categories.map((category, index) => {
              const Icon = categoryIcons[category.iconName as keyof typeof categoryIcons];
              return (
                <Card
                  key={index}
                  className="p-4 md:p-6 text-center hover-elevate active-elevate-2 cursor-pointer transition-all"
                  data-testid={`card-category-${index}`}
                >
                  <div className="flex justify-center mb-2">
                    <Icon className="h-8 w-8 md:h-10 md:w-10 text-primary" />
                  </div>
                  <p className="text-xs md:text-sm font-medium">{category.name}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 md:py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center space-y-4" data-testid={`feature-${index}`}>
                  <div className="flex justify-center">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <Icon className="h-8 w-8 text-primary" />
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 md:py-20 px-4 bg-primary text-primary-foreground">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 md:gap-12 text-center">
            {stats.map((stat, index) => (
              <div key={index} className="space-y-2" data-testid={`stat-${index}`}>
                <p className="text-4xl md:text-5xl font-bold">{stat.value}</p>
                <p className="text-lg md:text-xl opacity-90">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold">Start Selling Today</h2>
          <p className="text-lg md:text-xl text-muted-foreground">
            Join thousands of sellers and reach buyers in your local community
          </p>
          <Button
            size="lg"
            className="text-base md:text-lg h-12 md:h-14 px-8"
            onClick={() => (window.location.href = "/api/login")}
            data-testid="button-cta-start-selling"
          >
            <Package className="mr-2 h-5 w-5" />
            Post Your First Listing
          </Button>
        </div>
      </section>
    </div>
  );
}
