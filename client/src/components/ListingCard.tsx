import { Link } from "wouter";
import { MapPin, Clock, Eye, BadgeCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ListingWithDetails } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { useTranslation } from "@/hooks/useTranslation";

interface ListingCardProps {
  listing: ListingWithDetails;
}

export function ListingCard({ listing }: ListingCardProps) {
  const { t } = useTranslation();
  const primaryImage = listing.images[0];

  const formatPrice = (price: string, currency: string) => {
    const num = parseFloat(price);
    if (currency === "USD") return `$${num.toLocaleString()}`;
    if (currency === "IRR") return `${num.toLocaleString()} ﷼`;
    return `${num.toLocaleString()} ${currency}`;
  };

  return (
    <Link href={`/listings/${listing.id}`} data-testid={`card-listing-${listing.id}`}>
      <Card className="overflow-hidden hover-elevate active-elevate-2 transition-all cursor-pointer group">
          {/* Image */}
          <div className="relative aspect-[4/3] bg-muted overflow-hidden">
            {primaryImage ? (
              <img
                src={primaryImage.url}
                alt={listing.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                No Image
              </div>
            )}
            
            {/* Boost Badge */}
            {listing.boostLevel > 0 && (
              <Badge
                className="absolute top-2 left-2 bg-primary text-primary-foreground"
                data-testid={`badge-boost-${listing.id}`}
              >
                Featured
              </Badge>
            )}

            {/* Status Badge */}
            {listing.status === "sold" && (
              <Badge
                variant="secondary"
                className="absolute top-2 right-2 bg-background/90 backdrop-blur"
              >
                Sold
              </Badge>
            )}
          </div>

          {/* Content */}
          <div className="p-3 md:p-4 space-y-2">
            {/* Title */}
            <h3 className="font-semibold text-base md:text-lg line-clamp-2" data-testid={`text-title-${listing.id}`}>
              {listing.title}
            </h3>

            {/* Price */}
            <div className="flex items-baseline gap-2">
              <p className="text-xl md:text-2xl font-bold text-foreground" data-testid={`text-price-${listing.id}`}>
                {formatPrice(listing.price, listing.currency)}
              </p>
              {listing.isNegotiable && (
                <span className="text-xs text-muted-foreground">{t("negotiable")}</span>
              )}
            </div>

            {/* Location & Time */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {listing.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  <span className="line-clamp-1">{listing.location.city}</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                <span>{formatDistanceToNow(new Date(listing.createdAt), { addSuffix: true })}</span>
              </div>
            </div>

            {/* Seller Info */}
            <div className="flex items-center justify-between pt-2 border-t">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">
                  {listing.user.firstName} {listing.user.lastName}
                </span>
                {listing.user.isVerified && (
                  <BadgeCheck className="h-4 w-4 text-primary" data-testid={`icon-verified-${listing.id}`} />
                )}
              </div>
              
              {listing.viewsCount > 0 && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Eye className="h-3.5 w-3.5" />
                  <span>{listing.viewsCount}</span>
                </div>
              )}
            </div>
          </div>
        </Card>
    </Link>
  );
}
