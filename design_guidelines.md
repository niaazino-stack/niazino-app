# NIAZINO Marketplace Design Guidelines

## Design Approach

**Reference-Based Strategy**: Drawing inspiration from Airbnb's visual-first marketplace patterns, Divar's efficient classified ads layout, and modern Persian/RTL web applications. The design prioritizes trust, visual appeal, and frictionless browsing while accommodating bidirectional text layouts.

**Core Principle**: Create a trustworthy, visually-rich marketplace where listings are immediately scannable, actions are obvious, and the interface feels familiar yet distinctive.

---

## Typography System

**Font Families**:
- **English**: Inter (primary) via Google Fonts - weights 400, 500, 600, 700
- **Persian/Farsi**: Vazirmatn (primary) via Google Fonts - weights 400, 500, 600, 700
- **Monospace**: JetBrains Mono (for codes, IDs) - weight 400

**Hierarchy**:
- **Hero Headlines**: text-5xl md:text-6xl lg:text-7xl, font-bold
- **Page Titles**: text-3xl md:text-4xl, font-bold
- **Section Headers**: text-2xl md:text-3xl, font-semibold
- **Card Titles**: text-lg md:text-xl, font-semibold
- **Body Text**: text-base, font-normal
- **Metadata/Secondary**: text-sm, font-normal
- **Captions**: text-xs, font-normal

**RTL Considerations**: Automatic text-alignment via `dir="rtl"` attribute, mirror icon directions for Persian, maintain consistent spacing in both directions.

---

## Layout & Spacing System

**Container Strategy**:
- **Full-width sections**: w-full with inner max-w-7xl mx-auto px-4 md:px-6 lg:px-8
- **Content containers**: max-w-6xl for standard content
- **Reading content**: max-w-3xl for long-form text
- **Chat panels**: Fixed widths with responsive breakpoints

**Spacing Primitives** (Tailwind units):
- **Micro spacing**: space-y-1, gap-1 (4px) - for tight groupings
- **Small spacing**: space-y-2, gap-2 (8px) - for related elements
- **Standard spacing**: space-y-4, gap-4, p-4 (16px) - default component padding
- **Section spacing**: py-8 md:py-12 lg:py-16 - between major sections
- **Large spacing**: py-12 md:py-20 lg:py-32 - for hero and landing areas

**Grid Patterns**:
- **Listing Grid**: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6
- **Category Grid**: grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3
- **Feature Grid**: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8

---

## Component Library

### Navigation

**Primary Header**:
- Sticky top navigation: h-16 md:h-20
- Logo (start/left for LTR, start/right for RTL): h-8 md:h-10
- Search bar (center, expandable on mobile): max-w-2xl with icon prefix
- Action buttons (end): "Post Listing" (prominent), Messages, Profile dropdown
- Category mega-menu (desktop) or drawer (mobile)

**Mobile Bottom Navigation** (PWA):
- Fixed bottom bar: h-16 with 4-5 primary actions
- Icons: Home, Search, Post (+), Messages, Profile
- Active state with indicator and subtle scale

### Listing Cards

**Standard Card**:
- Aspect ratio: aspect-[4/3] for image
- Image with blurhash placeholder loading
- Overlay gradient on hover with quick actions
- Title: font-semibold, line-clamp-2
- Price: text-xl font-bold
- Location & time: text-sm with icons
- Seller badge (if verified): absolute top-right
- Border: rounded-lg, subtle shadow on hover
- Padding: p-3 md:p-4

**Featured/Boosted Cards**:
- Larger size: aspect-[16/9] for hero carousel
- Badge: "Featured" or "Urgent" in top-left corner
- Enhanced shadow and border treatment

### Search & Filters

**Search Bar**:
- Large input: h-12 md:h-14 with rounded-full
- Magnifying glass icon (start)
- Location dropdown or autocomplete (end)
- Focus state: ring-2 offset-2

**Filter Panel**:
- Sticky sidebar (desktop): w-64 lg:w-80
- Collapsible drawer (mobile): Full-width slide-in
- Filter sections with accordions
- Category tree: Nested with expand/collapse
- Price range: Dual-thumb slider with input fields
- Apply/Reset buttons at bottom: sticky

### Chat Interface

**Thread List** (Messages Page):
- Two-column layout (desktop): Thread list (w-80) + Active chat (flex-1)
- Single view (mobile): Toggle between list and active chat
- Thread item: Avatar (48px), name, last message preview (line-clamp-1), timestamp, unread badge
- Active thread: Highlighted with subtle border

**Chat Window**:
- Header: h-16 with avatar, name, listing thumbnail (clickable), actions (report, block)
- Message area: flex-1 overflow-y-auto with scroll-to-bottom
- Message bubbles: max-w-[75%], rounded-2xl, p-3
- Sent (end-aligned): Different treatment than received
- Timestamp: text-xs below bubble
- Input area: h-14 sticky bottom with input, emoji, attach, send
- Read receipts: Double checkmark icons

### Listing Detail Page

**Image Gallery**:
- Primary image: aspect-[16/9] md:aspect-[4/3] lg:h-[500px]
- Thumbnail strip below: gap-2, scrollable horizontal
- Lightbox modal on click: Full-screen with navigation
- Image counter overlay: "1/8" in bottom-right

**Information Panel**:
- Two-column (desktop): Images (60%) + Info sidebar (40%)
- Stack (mobile)
- Price: text-4xl font-bold at top
- Title: text-2xl md:text-3xl font-bold
- Description: prose max-w-none with whitespace preservation
- Attributes grid: grid-cols-2 gap-4 with label-value pairs
- Seller card: Avatar, name, rating, member since, verification badge
- Action buttons: "Contact Seller" (primary, large), "Save", "Share", "Report"

### Forms (Post Listing)

**Multi-Step Wizard**:
- Progress indicator: Stepper with 4-5 steps at top
- Step sections: Category → Details → Images → Preview
- Image upload: Drag-drop zone with preview grid, 8 image limit, reorder capability
- Input fields: Consistent h-12 with focus states
- Required field indicators: Asterisk or "Required" badge
- Category selector: Cascading dropdowns or searchable tree
- Dynamic attributes: Rendered based on category selection (JSONB schema)
- Bottom actions: "Save Draft", "Back", "Continue/Publish"

### Admin Dashboard

**Sidebar Navigation**:
- Fixed left sidebar: w-64 with collapsible sections
- Sections: Overview, Listings (Pending/Active/Reported), Users, Payments, Reports, Settings
- Active state: Highlighted with icon and text

**Dashboard Layout**:
- KPI Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4
- Each card: p-6, icon, value (text-3xl font-bold), label, change indicator
- Charts: Full-width sections with headers, timeframe selectors
- Data tables: Sortable columns, pagination, bulk actions toolbar
- Quick action buttons: "Review Next", "Export CSV", "Generate Report"

### Modals & Overlays

**Modal Structure**:
- Backdrop: Semi-transparent overlay
- Content: max-w-lg md:max-w-2xl lg:max-w-4xl (size variant), centered, rounded-xl, p-6 md:p-8
- Header: Close button (top-right for LTR, top-left for RTL)
- Body: Scrollable if needed
- Footer: Actions right-aligned (LTR) or left-aligned (RTL)

**Toast Notifications**:
- Position: Fixed top-right (LTR) or top-left (RTL), top-4 right-4
- Slide-in animation, auto-dismiss after 5s
- Icon + message + close button
- Variants: Success, Error, Warning, Info

---

## Page-Specific Layouts

### Homepage

1. **Hero Section**: h-[500px] md:h-[600px] with large background image (city skyline or marketplace illustration), centered search bar (max-w-3xl), headline (text-4xl md:text-5xl font-bold), tagline
2. **Category Quick Access**: grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3, icon cards with labels
3. **Featured Listings Carousel**: Horizontal scrollable with 1.5 visible on mobile, 3-4 on desktop
4. **Recent Listings Grid**: Standard listing grid, "View More" button
5. **Trust Indicators**: 3-column grid with icons, numbers, labels (Active users, Listings posted, Cities covered)
6. **CTA Section**: py-20 with centered content, "Start Selling Today" primary action

### Search Results Page

- **Layout**: Filter sidebar (desktop) + Results grid
- **Top Bar**: Breadcrumbs, result count, sort dropdown, view toggle (grid/list), filter button (mobile)
- **Empty State**: Centered with illustration, suggestions, "Clear Filters" action
- **Infinite Scroll** or pagination at bottom

### Profile Page

- **User Header**: Cover image (h-48), avatar (absolute, -mb-16), name, bio, join date, verification badge
- **Tabs**: My Listings, Saved, Reviews, Settings
- **Content Grid**: Standard listing grid per tab

---

## Images

**Hero Section**: Large, high-quality image showing a vibrant marketplace scene, city skyline with people, or abstract representation of buying/selling. Overlay with semi-transparent gradient for text readability. Buttons on hero use backdrop-blur-md for glass-morphism effect.

**Listing Images**: All listing cards require primary image with fallback placeholder. Use aspect-ratio containers with object-cover for consistent display.

**Category Icons**: Illustrative icons for each category (Electronics, Vehicles, Real Estate, etc.) in quick access grid.

**Trust/Feature Illustrations**: Simple, modern illustrations for trust indicators and feature highlights (not photos).

**Profile Avatars**: Circular, 40px (small), 80px (medium), 120px (large) with fallback initials.

---

## Accessibility

- All interactive elements: Minimum 44px touch target
- Focus indicators: ring-2 offset-2 on all focusable elements
- Skip to main content link
- Semantic HTML: nav, main, aside, article, section
- ARIA labels for icon-only buttons
- Form labels always visible (no placeholder-only inputs)
- Keyboard navigation: Tab order, Escape to close modals
- Screen reader announcements for dynamic content updates

---

## Responsive Behavior

- **Mobile-first**: Base styles for 320px+
- **Breakpoints**: sm (640px), md (768px), lg (1024px), xl (1280px), 2xl (1536px)
- **Navigation**: Bottom bar + hamburger on mobile, full header on desktop
- **Grids**: 1 column mobile, 2-3 tablet, 3-4 desktop
- **Chat**: Full-screen on mobile, sidebar on desktop
- **Spacing**: Reduce padding/margins by 25-50% on mobile

---

## Animation & Motion

**Use Sparingly**:
- Page transitions: Subtle fade (150ms)
- Card hover: Scale 1.02, shadow elevation (200ms ease)
- Modal open/close: Fade + slight scale (250ms)
- Toast notifications: Slide-in from top (300ms)
- Loading states: Skeleton screens, pulsing placeholders
- **NO** complex scroll-triggered animations, parallax, or continuous animations

---

This design system creates a trustworthy, efficient marketplace experience that works seamlessly in both English and Persian, prioritizing clarity, visual hierarchy, and user trust.