# EcoPoints Design Guidelines

## Design Approach

**Selected Approach:** Hybrid (Reference + System-based)
- Primary Reference: Stripe's clean minimalism + Notion's dashboard organization
- Design System: Material Design principles for environmental context
- Key Principle: Eco-minimalism - purposeful simplicity that reflects environmental consciousness

## Typography

**Font Families:**
- Primary: Inter (headings, UI elements) - clean, modern, accessible
- Secondary: System fonts for body text (performance optimization)

**Hierarchy:**
- Hero Headline: text-5xl to text-6xl, font-bold
- Section Headings: text-3xl to text-4xl, font-semibold
- Card Titles: text-xl, font-semibold
- Body Text: text-base, font-normal
- Captions/Labels: text-sm, font-medium

## Layout System

**Spacing Primitives:** Tailwind units of 4, 6, 8, 12, 16
- Component padding: p-4, p-6, p-8
- Section spacing: py-12, py-16, py-20
- Card gaps: gap-6, gap-8
- Margins: m-4, m-6, m-8

**Container Strategy:**
- Max width: max-w-7xl for main content
- Dashboard grids: max-w-full with sidebar layouts
- Form containers: max-w-2xl
- Store grid: max-w-6xl

## Component Library

### Navigation
- **Top Navbar:** Sticky header with logo left, nav items center, language toggle + auth right
- **Height:** h-16
- **Structure:** Transparent background with subtle border-b
- **Mobile:** Hamburger menu transitioning to drawer

### Hero Section
- **Layout:** Full-width, min-h-[500px] to min-h-[600px]
- **Structure:** Split layout - left text (60%), right environmental illustration/image (40%)
- **Content:** 
  - Large headline with eco-focused tagline
  - 2-3 sentence description
  - Dual CTA buttons (primary "Get Started" + secondary "Learn More")
  - Trust indicator: "Join 10,000+ eco-warriors" with small icons
- **Background:** Subtle organic pattern or gradient, not solid

### Dashboard Layouts

**Admin Dashboard:**
- **Layout:** Sidebar (w-64) + main content area
- **Sidebar:** Vertical nav with icons, collapsible on mobile
- **Main:** Grid layout for stats cards (grid-cols-1 md:grid-cols-2 lg:grid-cols-4)
- **Stats Cards:** Elevated cards (shadow-md) with icon, number (text-3xl), label
- **Tables:** Full-width with alternating row styles, sticky headers

**Worker Dashboard:**
- **Layout:** Kanban-style columns (Pending, In Progress, Completed)
- **Structure:** grid-cols-1 lg:grid-cols-3 with gap-6
- **Request Cards:** Compact cards with material type icon, weight, address preview, action buttons

**User Dashboard:**
- **Layout:** Single column max-w-4xl centered
- **Sections:** Points summary card (large, prominent) → Materials history → Basket preview
- **Points Card:** Highlighted with large number display, progress indicators

### Material Submission Form
- **Layout:** Two-column on desktop (grid-cols-1 md:grid-cols-2)
- **Left Column:** Form inputs (material type dropdown, weight input, address textarea)
- **Right Column:** Live preview card showing estimated points, material image
- **Image Upload:** Drag-and-drop zone with preview
- **Bottom:** Full-width submit button with eco-points badge

### Eco Store
- **Layout:** Product grid (grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4)
- **Cards:** Image top (aspect-ratio-square), title, short description, eco-price badge
- **Spacing:** gap-6 between cards
- **Hover State:** Subtle lift (transform scale-105)

### Content Sections

**"How It Works":**
- **Layout:** Three-column process flow (grid-cols-1 md:grid-cols-3)
- **Elements:** Numbered steps with icons, short title, 2-3 line description
- **Visual Flow:** Connecting lines/arrows between steps (hidden on mobile)

**"Materials We Collect":**
- **Layout:** Grid of material cards (grid-cols-2 md:grid-cols-3 lg:grid-cols-5)
- **Cards:** Icon/image, material name, points per kg
- **Style:** Compact, scannable

**Leaderboard (Optional):**
- **Layout:** Podium-style top 3 + list below
- **Elements:** Avatar, username, total points, rank badge
- **List:** Alternating backgrounds for readability

### Forms & Inputs
- **Style:** Rounded corners (rounded-lg), clear labels above inputs
- **Spacing:** space-y-4 for form groups
- **Focus States:** Visible outline with environmental accent
- **Validation:** Inline error messages below fields

### Buttons
- **Primary CTA:** Large (px-8 py-3), rounded-lg, prominent
- **Secondary:** Outlined style, same size
- **Icon Buttons:** Square (w-10 h-10), centered icon
- **On Images:** Backdrop blur (backdrop-blur-md), semi-transparent background

### Cards
- **Standard:** Rounded corners (rounded-xl), shadow (shadow-sm to shadow-lg based on hierarchy)
- **Padding:** p-6 for content
- **Spacing:** Internal space-y-4 for card content

## Accessibility

- All interactive elements minimum 44x44px touch target
- Form labels explicitly connected to inputs
- ARIA labels for icon-only buttons
- Keyboard navigation support throughout
- Focus indicators clearly visible
- Semantic HTML structure (header, nav, main, section, footer)

## Responsive Behavior

**Breakpoints:**
- Mobile-first approach
- sm: 640px (2-column grids become single)
- md: 768px (Dashboards show side-by-side)
- lg: 1024px (Full multi-column layouts)
- xl: 1280px (Maximum spread for store grid)

**Pattern:**
- Stack vertically on mobile
- Two columns on tablet
- Multi-column on desktop
- Sidebar dashboards collapse to drawer on mobile

## Images

**Hero Image:**
- Large environmental illustration or photo (recycling in action, nature/technology blend)
- Position: Right side of hero, 40% width on desktop, full-width stacked on mobile
- Style: Modern, clean, optimistic tone

**Material Icons/Images:**
- Consistent style across all material types
- Clear, recognizable representations
- Size: 64x64px to 80x80px

**Store Product Images:**
- High-quality photos on white/neutral background
- Square aspect ratio (1:1)
- Consistent lighting and style

**Dashboard Avatars:**
- Circular (rounded-full)
- Size: 40x40px in lists, 80x80px in profiles

**Background Patterns:**
- Subtle organic/geometric patterns for hero
- Minimal, non-distracting
- Low opacity overlays

**Icon Library:** Heroicons (via CDN) for all UI icons - consistent stroke weight, 24x24px standard size