import { useParams, useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import {
  MapPin,
  Clock,
  Eye,
  BadgeCheck,
  Heart,
  Share2,
  Flag,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "@/hooks/useTranslation";
import { useToast } from "@/hooks/use-toast";
import type { ListingWithDetails } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function ListingDetail() {
  const { id } = useParams();
  const [_, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const { data: listing, isLoading } = useQuery<ListingWithDetails>({
    queryKey: ["/api/listings", id],
    enabled: !!id,
  });

  const contactMutation = useMutation({
    mutationFn: async () => {
      if (!listing) return;
      return apiRequest("POST", "/api/threads", { listingId: listing.id });
    },
    onSuccess: (data: any) => {
      toast({
        title: "Success",
        description: "Chat thread created",
      });
      navigate(`/messages/${data.id}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create chat thread",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen pb-20 md:pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="aspect-[16/9] w-full" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-32 w-full" />
            </div>
            <div>
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Listing not found</h2>
          <Link href="/">
            <a>
              <Button>Go Home</Button>
            </a>
          </Link>
        </div>
      </div>
    );
  }

  const formatPrice = (price: string, currency: string) => {
    const num = parseFloat(price);
    if (currency === "USD") return `$${num.toLocaleString()}`;
    if (currency === "IRR") return `${num.toLocaleString()} ﷼`;
    return `${num.toLocaleString()} ${currency}`;
  };

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  const images = listing.images.length > 0 ? listing.images : [];
  const canContact = isAuthenticated && user?.id !== listing.userId;

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        {/* Breadcrumb */}
        <div className="mb-4">
          <Link href="/">
            <a className="text-sm text-muted-foreground hover:text-foreground">Home</a>
          </Link>
          <span className="mx-2 text-muted-foreground">/</span>
          <span className="text-sm font-medium">{listing.category.name.en}</span>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <div className="space-y-4">
              {images.length > 0 ? (
                <>
                  <div className="relative aspect-[16/9] md:aspect-[4/3] bg-muted rounded-lg overflow-hidden group">
                    <img
                      src={images[currentImageIndex].url}
                      alt={listing.title}
                      className="w-full h-full object-cover"
                      data-testid="img-listing-main"
                    />
                    
                    {/* Counter */}
                    <div className="absolute bottom-4 right-4 bg-background/90 backdrop-blur px-3 py-1 rounded-full text-sm font-medium">
                      {currentImageIndex + 1} / {images.length}
                    </div>

                    {/* Navigation Arrows */}
                    {images.length > 1 && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute left-4 top-1/2 -translate-y-1/2 bg-background/90 backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() =>
                            setCurrentImageIndex((prev) =>
                              prev === 0 ? images.length - 1 : prev - 1
                            )
                          }
                          data-testid="button-prev-image"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute right-4 top-1/2 -translate-y-1/2 bg-background/90 backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() =>
                            setCurrentImageIndex((prev) =>
                              prev === images.length - 1 ? 0 : prev + 1
                            )
                          }
                          data-testid="button-next-image"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </Button>
                      </>
                    )}
                  </div>

                  {/* Thumbnails */}
                  {images.length > 1 && (
                    <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                      {images.map((image, index) => (
                        <div
                          key={image.id}
                          className={`aspect-square rounded-md overflow-hidden cursor-pointer border-2 transition-all ${
                            index === currentImageIndex
                              ? "border-primary"
                              : "border-transparent hover:border-muted-foreground/30"
                          }`}
                          onClick={() => setCurrentImageIndex(index)}
                          data-testid={`thumb-image-${index}`}
                        >
                          <img
                            src={image.url}
                            alt={`Thumbnail ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="aspect-[16/9] bg-muted rounded-lg flex items-center justify-center">
                  <p className="text-muted-foreground">No images available</p>
                </div>
              )}
            </div>

            {/* Title & Price */}
            <div className="space-y-4">
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold" data-testid="text-listing-title">
                {listing.title}
              </h1>

              <div className="flex items-baseline gap-3">
                <p className="text-3xl md:text-4xl font-bold text-primary" data-testid="text-listing-price">
                  {formatPrice(listing.price, listing.currency)}
                </p>
                {listing.isNegotiable && (
                  <Badge variant="secondary">{t("negotiable")}</Badge>
                )}
              </div>
            </div>

            {/* Meta Info */}
            <Card className="p-4">
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                {listing.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{listing.location.city}, {listing.location.country}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{formatDistanceToNow(new Date(listing.createdAt), { addSuffix: true })}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-muted-foreground" />
                  <span>{listing.viewsCount} views</span>
                </div>
              </div>
            </Card>

            {/* Description */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">{t("description")}</h2>
              <p className="whitespace-pre-wrap text-muted-foreground" data-testid="text-listing-description">
                {listing.description}
              </p>
            </Card>

            {/* Attributes */}
            {listing.attributes && Object.keys(listing.attributes).length > 0 && (
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4">Specifications</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {Object.entries(listing.attributes).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-muted-foreground capitalize">{key.replace(/_/g, " ")}:</span>
                      <span className="font-medium">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Seller Info */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Seller</h3>
              <div className="flex items-center gap-3 mb-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={listing.user.profileImageUrl || undefined} style={{ objectFit: "cover" }} />
                  <AvatarFallback>{getInitials(listing.user.firstName, listing.user.lastName)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium" data-testid="text-seller-name">
                      {listing.user.firstName} {listing.user.lastName}
                    </p>
                    {listing.user.isVerified && (
                      <BadgeCheck className="h-4 w-4 text-primary" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Trust Score: {listing.user.trustScore}
                  </p>
                </div>
              </div>

              {canContact && (
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => contactMutation.mutate()}
                  disabled={contactMutation.isPending}
                  data-testid="button-contact-seller"
                >
                  <MessageSquare className="mr-2 h-5 w-5" />
                  {t("contactSeller")}
                </Button>
              )}
            </Card>

            {/* Actions */}
            <Card className="p-6 space-y-3">
              <Button variant="outline" className="w-full" data-testid="button-save-listing">
                <Heart className="mr-2 h-4 w-4" />
                {t("save")}
              </Button>
              <Button variant="outline" className="w-full" data-testid="button-share-listing">
                <Share2 className="mr-2 h-4 w-4" />
                {t("share")}
              </Button>
              <Button variant="outline" className="w-full text-destructive" data-testid="button-report-listing">
                <Flag className="mr-2 h-4 w-4" />
                {t("report")}
              </Button>
            </Card>

            {/* Safety Tips */}
            <Card className="p-6 bg-muted/50">
              <h3 className="font-semibold mb-3">Safety Tips</h3>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Meet in a public place</li>
                <li>• Check the item before payment</li>
                <li>• Don't send money in advance</li>
                <li>• Report suspicious activity</li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
