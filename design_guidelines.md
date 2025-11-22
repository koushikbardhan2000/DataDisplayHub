# Admin Dashboard Design Guidelines

## Design Approach
**Selected System:** Material Design + Ant Design principles for enterprise admin interfaces
**Justification:** Data-heavy admin tools require clear hierarchy, efficient workflows, and mobile-responsive tables. These systems excel at information density while maintaining usability.

## Core Design Principles
1. **Information Density:** Maximize data visibility without overwhelming users
2. **Action Clarity:** CRUD operations must be immediately discoverable
3. **Mobile-First Responsive:** Tables and forms adapt seamlessly to smartphone screens
4. **Scan-ability:** Quick visual parsing of contact records and status

## Typography System

**Font Stack:** Inter (primary), system-ui fallback via Google Fonts CDN
- **Page Headers:** text-3xl font-bold (Dashboard, Contacts Management)
- **Section Titles:** text-xl font-semibold (Statistics cards, table headers)
- **Data Labels:** text-sm font-medium uppercase tracking-wide
- **Table Content:** text-base font-normal
- **Body Text:** text-sm leading-relaxed
- **Metadata:** text-xs (timestamps, file sizes)

## Layout System

**Spacing Primitives:** Tailwind units of **2, 4, 6, 8, 12, 16**
- Container padding: p-4 (mobile), p-6 (tablet), p-8 (desktop)
- Section spacing: space-y-6 (mobile), space-y-8 (desktop)
- Card padding: p-4 or p-6
- Button spacing: px-4 py-2 or px-6 py-3
- Table cell padding: px-4 py-3

**Grid System:**
- Dashboard stats: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4
- Main layout: Single column with max-w-7xl mx-auto
- Form layouts: Single column mobile, 2-column desktop (grid-cols-1 md:grid-cols-2)

## Component Library

### Navigation Bar
- Fixed top position with shadow-sm
- Horizontal layout: Logo left, nav links center, user actions right
- Mobile: Hamburger menu revealing slide-out drawer
- Height: h-16
- Links: text-sm font-medium with padding px-4 py-2

### Header
- Simple app branding area with title and optional subtitle
- Height: auto with py-6
- Breadcrumbs for navigation context

### Footer
- Minimal: Copyright, version info, support link
- Fixed bottom or static depending on content height
- py-4 with border-t

### Dashboard Cards (Statistics)
- Elevated cards with rounded-lg shadow-md
- Icon + Label + Large Number layout
- Metrics: Total Contacts, Pending, This Week, With Files
- Hover: subtle shadow-lg transition
- p-6 with space-y-2 internal spacing

### Data Table (Contacts Display)
**Desktop View:**
- Full-width table with sticky header
- Columns: ID, Name, Email, Phone, Message (truncated), Files, Submitted At, Actions
- Row hover state with subtle background change
- Alternating row backgrounds for scan-ability
- px-4 py-3 cell padding

**Mobile View:**
- Card-based layout (each row becomes a card)
- Stack fields vertically with labels
- Action buttons at bottom of each card
- space-y-4 between cards

### Action Buttons
**Primary Actions:** Add New Contact - rounded-md px-6 py-3 font-medium
**Row Actions:** Icon buttons for Edit (pencil), Delete (trash), Download (arrow-down)
- Icon size: w-5 h-5 from Heroicons
- Compact: p-2 rounded-md
**File Download:** Outlined button with download icon, visible only when file_path exists

### Forms (Add/Edit Contact)
**Modal Overlay:** Full-screen on mobile, centered modal on desktop (max-w-2xl)
- Form fields: Full-width inputs with labels above
- Input height: h-12 with px-4
- Textarea height: h-32 for message field
- File upload: Bordered drop zone with upload icon
- Submit/Cancel buttons: flex justify-end gap-4
- Validation: Inline error messages text-sm below fields

### Delete Confirmation
- Small modal (max-w-md)
- Warning icon, confirmation text, two buttons (Cancel/Delete)
- p-6 spacing

### Empty States
- Centered content with icon, heading, descriptive text, and CTA
- Display when no contacts exist

## Icons
**Library:** Heroicons via CDN (outline for navigation, solid for actions)
- Navigation: home, database, user-circle
- Actions: pencil (edit), trash (delete), arrow-down-tray (download), plus (add)
- Status: check-circle, exclamation-triangle
- Size: w-5 h-5 standard, w-6 h-6 for emphasis

## Mobile Responsiveness Strategy

**Breakpoints:**
- Mobile: Base styles (< 768px)
- Tablet: md: (768px+)
- Desktop: lg: (1024px+)

**Key Adaptations:**
- Navigation: Hamburger menu on mobile
- Statistics: Stack vertically on mobile (grid-cols-1)
- Table: Transform to cards on mobile
- Forms: Full-width on mobile with larger touch targets (min h-12)
- Modals: Full-screen on mobile, overlay on desktop
- Button text: May hide on mobile, show icon only
- Spacing: Reduce padding by half on mobile (p-4 instead of p-8)

## Images
No hero images. This is a functional admin dashboard.

**Icons only:** Using Heroicons for all visual indicators throughout the interface.