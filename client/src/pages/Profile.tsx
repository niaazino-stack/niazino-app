import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { MapPin, Calendar, BadgeCheck, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ListingCard } from "@/components/ListingCard";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "@/hooks/useTranslation";
import type { ListingWithDetails, User } from "@shared/schema";
import { format } from "date-fns";

export default function Profile() {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const { t } = useTranslation();

  const isOwnProfile = !userId || userId === currentUser?.id;
  const profileUserId = userId || currentUser?.id;

  const { data: profileUser } = useQuery<User>({
    queryKey: ["/api/users", profileUserId],
    enabled: !!profileUserId,
  });

  const { data: userListings } = useQuery<ListingWithDetails[]>({
    queryKey: ["/api/listings", { userId: profileUserId }],
    enabled: !!profileUserId,
  });

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  const displayUser = profileUser || currentUser;

  if (!displayUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  const activeListings = userListings?.filter((l) => l.status === "published") || [];
  const draftListings = userListings?.filter((l) => l.status === "draft") || [];
  const soldListings = userListings?.filter((l) => l.status === "sold") || [];

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-primary/10 to-background border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
            <Avatar className="h-24 w-24 md:h-32 md:w-32" data-testid="avatar-profile">
              <AvatarImage src={displayUser.profileImageUrl || undefined} style={{ objectFit: "cover" }} />
              <AvatarFallback className="text-2xl md:text-4xl">
                {getInitials(displayUser.firstName, displayUser.lastName)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold" data-testid="text-profile-name">
                  {displayUser.firstName} {displayUser.lastName}
                </h1>
                {displayUser.isVerified && (
                  <BadgeCheck className="h-6 w-6 md:h-8 md:w-8 text-primary" data-testid="icon-verified-badge" />
                )}
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {t("memberSince")} {format(new Date(displayUser.createdAt), "MMM yyyy")}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span>Trust Score: {displayUser.trustScore}</span>
                </div>
              </div>

              {isOwnProfile && (
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" data-testid="button-edit-profile">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Profile
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Listings Tabs */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full md:w-auto grid-cols-3 md:inline-grid mb-6">
            <TabsTrigger value="active" data-testid="tab-active-listings">
              Active ({activeListings.length})
            </TabsTrigger>
            {isOwnProfile && (
              <>
                <TabsTrigger value="drafts" data-testid="tab-draft-listings">
                  Drafts ({draftListings.length})
                </TabsTrigger>
                <TabsTrigger value="sold" data-testid="tab-sold-listings">
                  Sold ({soldListings.length})
                </TabsTrigger>
              </>
            )}
          </TabsList>

          <TabsContent value="active" className="mt-6">
            {activeListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {activeListings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">No active listings</p>
                {isOwnProfile && (
                  <Link href="/listings/new">
                    <a>
                      <Button className="mt-4">Post a Listing</Button>
                    </a>
                  </Link>
                )}
              </Card>
            )}
          </TabsContent>

          {isOwnProfile && (
            <>
              <TabsContent value="drafts" className="mt-6">
                {draftListings.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {draftListings.map((listing) => (
                      <ListingCard key={listing.id} listing={listing} />
                    ))}
                  </div>
                ) : (
                  <Card className="p-12 text-center">
                    <p className="text-muted-foreground">No draft listings</p>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="sold" className="mt-6">
                {soldListings.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {soldListings.map((listing) => (
                      <ListingCard key={listing.id} listing={listing} />
                    ))}
                  </div>
                ) : (
                  <Card className="p-12 text-center">
                    <p className="text-muted-foreground">No sold listings</p>
                  </Card>
                )}
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>
    </div>
  );
}
