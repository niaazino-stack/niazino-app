import { Link, useLocation } from "wouter";
import { Home, Search, Plus, MessageSquare, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "@/hooks/useTranslation";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const [location] = useLocation();
  const { isAuthenticated } = useAuth();
  const { t } = useTranslation();

  if (!isAuthenticated) return null;

  const navItems = [
    { href: "/", icon: Home, label: t("home"), testId: "nav-home" },
    { href: "/search", icon: Search, label: t("listings"), testId: "nav-search" },
    { href: "/listings/new", icon: Plus, label: t("postListing"), testId: "nav-post", highlight: true },
    { href: "/messages", icon: MessageSquare, label: t("messages"), testId: "nav-messages" },
    { href: "/profile", icon: User, label: t("profile"), testId: "nav-profile" },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              data-testid={item.testId}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-colors hover-elevate active-elevate-2",
                isActive && "text-primary",
                !isActive && "text-muted-foreground"
              )}
            >
              <div className={cn(
                "flex items-center justify-center",
                item.highlight && "bg-primary text-primary-foreground rounded-full p-2"
              )}>
                <Icon className={cn("h-5 w-5", item.highlight && "h-6 w-6")} />
              </div>
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
