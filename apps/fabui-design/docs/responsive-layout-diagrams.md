# FAB UI Responsive Layout Diagrams

**Visual reference for responsive behavior across breakpoints**

---

## Layout Overview by Breakpoint

### Desktop Layout (>1200px)

```
┌────────────────────────────────────────────────────────────────┐
│  [☰]  [🏠 Corsa]                            [AB Alex Brown ▼]  │ ← Top Nav (56px, fixed)
├────────────────┬───────────────────────────────────────────────┤
│                │                                               │
│   [🏠] Home    │   ┌──────────────────────────────────────┐   │
│                │   │  Page Header                         │   │
│   [📁] Project │   │  ┌──────────────┬─────────────────┐  │   │
│                │   │  │ Title        │   [➕ New Item] │  │   │
│   [⚙️] Settings│   │  │ Subtitle     │                 │  │   │
│                │   │  └──────────────┴─────────────────┘  │   │
│   [📊] Reports │   └──────────────────────────────────────┘   │
│                │                                               │
│   [❓] Help    │   ┌──────────────────────────────────────┐   │
│                │   │  Content Area                        │   │
│                │   │                                      │   │
│                │   │  • Cards                             │   │
│  Side Nav      │   │  • Tables                            │   │
│  (250px)       │   │  • Forms                             │   │
│                │   │                                      │   │
│  Expanded      │   │  (Scrollable vertical)               │   │
│  Icons+Labels  │   │                                      │   │
│                │   └──────────────────────────────────────┘   │
│                │                                               │
└────────────────┴───────────────────────────────────────────────┘
```

**Key Features:**
- ✅ Side nav: **250px**, fully expanded
- ✅ Icons + text labels visible
- ✅ Profile: Full name displayed
- ✅ Buttons: Icon + text
- ✅ Max spacing and padding

---

### Tablet Layout - Collapsed (769px - 1200px)

```
┌─────────────────────────────────────────────────────────────┐
│  [☰]  [🏠 Corsa]                        [AB Alex Brown ▼]   │ ← Top Nav (56px)
├────┬────────────────────────────────────────────────────────┤
│    │                                                        │
│ 🏠 │  ┌──────────────────────────────────────────────┐     │
│    │  │  Page Header                                 │     │
│ 📁 │  │  ┌──────────────────┬────────────────────┐   │     │
│    │  │  │ Title (smaller)  │              [➕]  │   │     │
│ ⚙️ │  │  │ Subtitle         │                    │   │     │
│    │  │  └──────────────────┴────────────────────┘   │     │
│ 📊 │  └──────────────────────────────────────────────┘     │
│    │                                                        │
│ ❓ │  ┌──────────────────────────────────────────────┐     │
│    │  │  Content Area                                │     │
│    │  │                                              │     │
│ 60 │  │  • Cards (responsive)                        │     │
│ px │  │  • Tables (may scroll horizontally)          │     │
│    │  │  • Forms (adjusted layout)                   │     │
│ I  │  │                                              │     │
│ C  │  │  (Scrollable vertical)                       │     │
│ O  │  │                                              │     │
│ N  │  └──────────────────────────────────────────────┘     │
│ S  │                                                        │
└────┴────────────────────────────────────────────────────────┘
```

**Key Features:**
- ✅ Side nav: **60px**, icon-only (collapsed by default)
- ✅ Icons only, no text labels
- ✅ Profile: Name visible
- ✅ Buttons: Icon only (text hidden)
- ✅ **Can expand:** Click hamburger to toggle to 250px

---

### Tablet Layout - Expanded (User clicked hamburger)

```
┌─────────────────────────────────────────────────────────────┐
│  [☰]  [🏠 Corsa]                        [AB Alex Brown ▼]   │ ← Top Nav (56px)
├──────────────────┬──────────────────────────────────────────┤
│                  │                                          │
│   [🏠] Home      │  ┌────────────────────────────────────┐  │
│                  │  │  Page Header                       │  │
│   [📁] Project   │  │  ┌──────────┬──────────────────┐   │  │
│                  │  │  │ Title    │            [➕]  │   │  │
│   [⚙️] Settings  │  │  │ Subtitle │                  │   │  │
│                  │  │  └──────────┴──────────────────┘   │  │
│   [📊] Reports   │  └────────────────────────────────────┘  │
│                  │                                          │
│   [❓] Help      │  ┌────────────────────────────────────┐  │
│                  │  │  Content Area                      │  │
│                  │  │                                    │  │
│                  │  │  • Content pushed to the right     │  │
│  Side Nav        │  │  • Reduced horizontal space        │  │
│  (250px)         │  │                                    │  │
│                  │  │  (Scrollable vertical)             │  │
│  EXPANDED        │  │                                    │  │
│  Click again     │  └────────────────────────────────────┘  │
│  to collapse     │                                          │
└──────────────────┴──────────────────────────────────────────┘
```

**Key Features:**
- ✅ Side nav: **250px**, fully expanded
- ✅ Icons + text labels visible
- ✅ User clicked hamburger to expand
- ✅ Stays expanded until user collapses or resizes window
- ✅ Content area adjusts to reduced width

---

### Mobile Layout - Nav Closed (≤768px)

```
┌─────────────────────────────────────┐
│  [☰]  [🏠 Corsa]          [AB ▼]    │ ← Top Nav (56px)
├─────────────────────────────────────┤
│                                     │
│  ┌───────────────────────────────┐  │
│  │  Page Header                  │  │
│  │  ┌───────────┬────────────┐   │  │
│  │  │ Title     │       [➕] │   │  │
│  │  │ Subtitle  │            │   │  │
│  │  └───────────┴────────────┘   │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │  Content Area (Full Width)    │  │
│  │                               │  │
│  │  • Cards (single column)      │  │
│  │  • Tables (horizontal scroll) │  │
│  │  • Forms (single column)      │  │
│  │                               │  │
│  │  (Scrollable vertical)        │  │
│  │                               │  │
│  │                               │  │
│  │                               │  │
│  └───────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

**Key Features:**
- ✅ Side nav: **Hidden** (off-screen)
- ✅ Content: Full width
- ✅ Profile: Name hidden, avatar only
- ✅ Buttons: Icon only
- ✅ Optimized for touch
- ✅ Click hamburger to open nav

---

### Mobile Layout - Nav Open (≤768px)

```
┌─────────────────────────────────────┐
│  [☰]  [🏠 Corsa]          [AB ▼]    │ ← Top Nav (56px)
├──────────────┬──────────────────────┤
│              │█████████████████████ │
│  [🏠] Home   │█████████████████████ │ ← Dark backdrop
│              │█████████████████████ │   (50% opacity)
│  [📁] Project│█████████████████████ │   Click to close
│              │█████████████████████ │
│  [⚙️] Settings│████████████████████ │
│              │█████████████████████ │
│  [📊] Reports│█████████████████████ │
│              │█████████████████████ │
│  [❓] Help   │█████████████████████ │
│              │█████████████████████ │
│              │█████████████████████ │
│  250px       │█████████████████████ │
│  Overlay     │  (Backdrop overlay)   │
│  (Slides in) │  z-index: 1000        │
│  z-index:    │                       │
│  1001        │                       │
└──────────────┴──────────────────────┘
```

**Key Features:**
- ✅ Side nav: **Slide-in** from left (250px)
- ✅ Position: Absolute overlay
- ✅ Backdrop: Dark overlay (rgba(0,0,0,0.5))
- ✅ Animation: Smooth slide transition
- ✅ Close: Click backdrop or nav item
- ✅ Z-index: Nav (1001) above backdrop (1000)

---

## State Transition Diagrams

### Resize Transitions

```
Desktop (>1200px)          Tablet (769-1200px)        Mobile (≤768px)
┌──────────────┐          ┌──────────────┐           ┌──────────────┐
│              │          │              │           │              │
│  Side Nav    │          │  Side Nav    │           │  Side Nav    │
│  250px       │  ───→    │  60px        │  ───→     │  Hidden      │
│  Expanded    │ shrink   │  Collapsed   │ shrink    │  Slide-in    │
│              │          │  (toggle)    │           │              │
└──────────────┘          └──────────────┘           └──────────────┘
       ↑                         ↑                          │
       │                         │                          │
       └─────────────────────────┴──────────────────────────┘
                    expand on resize to larger breakpoint
```

### User Interaction Flow

```
Mobile View (≤768px):
─────────────────────

Initial State:  [Nav Hidden]
      ↓ (Click hamburger)
Opened State:   [Nav Slides In] + [Backdrop Visible]
      ↓ (Click nav item OR Click backdrop)
Closed State:   [Nav Slides Out] + [Backdrop Fades]
      ↓
Back to:        [Nav Hidden]


Tablet View (769-1200px):
─────────────────────────

Initial State:  [Nav 60px - Icons Only]
      ↓ (Click hamburger)
Expanded:       [Nav 250px - Icons + Labels]
      ↓ (Click hamburger again)
Collapsed:      [Nav 60px - Icons Only]
      ↓ (Stays in current state until clicked)
Loop:           [Toggle between 60px ↔ 250px]


Desktop View (>1200px):
───────────────────────

Initial State:  [Nav 250px - Expanded]
      ↓ (Click hamburger - optional)
Collapsed:      [Nav 60px - Icons Only]
      ↓ (Click hamburger again)
Expanded:       [Nav 250px - Icons + Labels]
      ↓ (Typically stays expanded)
Default:        [Nav 250px - Expanded]
```

---

## Component-Level Responsive Behavior

### Page Header Component

```
Desktop (>1200px):
┌──────────────────────────────────────────────────────┐
│  Page Title (1.5rem, 600 weight)         [icon text] │
│  Subtitle (0.875rem)                                 │
└──────────────────────────────────────────────────────┘
      ↓ Content stays inline, button shows full text


Mobile (≤768px):
┌──────────────────────────────────────────────────────┐
│  Page Title (1.125rem, 600)                    [icon]│
│  Subtitle (0.75rem, still visible)                   │
└──────────────────────────────────────────────────────┘
      ↓ Content stays inline, button shows icon only
```

### Card Components

```
Desktop (3 columns):
┌────────┐  ┌────────┐  ┌────────┐
│ Card 1 │  │ Card 2 │  │ Card 3 │
│        │  │        │  │        │
└────────┘  └────────┘  └────────┘

Tablet (2 columns):
┌────────┐  ┌────────┐
│ Card 1 │  │ Card 2 │
└────────┘  └────────┘
┌────────┐
│ Card 3 │
└────────┘

Mobile (1 column):
┌────────┐
│ Card 1 │
└────────┘
┌────────┐
│ Card 2 │
└────────┘
┌────────┐
│ Card 3 │
└────────┘
```

### Form Layouts

```
Desktop (2-column form):
┌──────────────────────────────┐
│ [Field 1      ] [Field 2    ]│
│ [Field 3      ] [Field 4    ]│
│ [Field 5 - Full Width       ]│
│                 [Cancel] [OK]│
└──────────────────────────────┘

Mobile (1-column form):
┌──────────────────┐
│ [Field 1        ]│
│ [Field 2        ]│
│ [Field 3        ]│
│ [Field 4        ]│
│ [Field 5        ]│
│ [Cancel]    [OK]│
└──────────────────┘
```

---

## Animation & Transitions

### Side Navigation Transitions

**Desktop/Tablet Toggle:**
```css
transition: width 0.3s ease, min-width 0.3s ease;

/* Smooth width change from 60px ↔ 250px */
```

**Mobile Slide-In:**
```css
transition: transform 0.3s ease;
transform: translateX(-100%);  /* Hidden */
transform: translateX(0);       /* Visible */

/* Smooth slide animation */
```

**Backdrop Fade:**
```css
transition: opacity 0.3s ease;
opacity: 0;          /* Hidden */
opacity: 1;          /* Visible */

/* Smooth fade in/out */
```

### Touch Targets

```
Minimum Touch Target: 40×40px

┌─────────────────┐
│                 │
│   [Icon/Button] │  ← Minimum 40px height
│                 │
└─────────────────┘
       ↑
    40px min width
```

---

## Responsive Spacing

### Desktop (>1200px)
```
Page Container:
├── Padding: 2rem (32px)
├── Section Gap: 1.5rem (24px)
└── Card Padding: 1.5rem (24px)
```

### Tablet (769-1200px)
```
Page Container:
├── Padding: 1.5rem (24px)
├── Section Gap: 1.25rem (20px)
└── Card Padding: 1.25rem (20px)
```

### Mobile (≤768px)
```
Page Container:
├── Padding: 1rem (16px)
├── Section Gap: 1rem (16px)
└── Card Padding: 1rem (16px)
```

---

## Z-Index Layering

```
┌─────────────────────────────────────┐  ← Top
│  Modals/Dialogs        z-index: 2000│
├─────────────────────────────────────┤
│  Tooltips/Popovers     z-index: 1500│
├─────────────────────────────────────┤
│  Dropdowns             z-index: 1200│
├─────────────────────────────────────┤
│  Mobile Nav Overlay    z-index: 1001│
├─────────────────────────────────────┤
│  Mobile Backdrop       z-index: 1000│
├─────────────────────────────────────┤
│  Top Nav Bar           z-index: 1000│
├─────────────────────────────────────┤
│  Profile Dropdown      z-index: 1000│
├─────────────────────────────────────┤
│  Side Nav (Desktop)    z-index: 10  │
├─────────────────────────────────────┤
│  Main Content          z-index: 1   │
└─────────────────────────────────────┘  ← Bottom
```

---

## Testing Matrix

### Breakpoint Testing

```
Test at these exact widths:
├── 375px   → iPhone SE (smallest modern phone)
├── 390px   → iPhone 12/13
├── 412px   → Android (common)
├── 768px   → EXACT breakpoint (mobile/tablet boundary)
├── 769px   → EXACT breakpoint (just above mobile)
├── 1024px  → iPad Pro landscape
├── 1200px  → EXACT breakpoint (tablet/desktop boundary)
├── 1201px  → EXACT breakpoint (just above tablet)
├── 1366px  → Small laptop
└── 1920px  → Standard desktop
```

### Device Rotation Testing

```
Portrait Mode:           Landscape Mode:
┌───────────┐           ┌─────────────────────┐
│           │           │                     │
│  Mobile   │           │  Mobile Landscape   │
│  Portrait │           │                     │
│           │           └─────────────────────┘
│           │
└───────────┘
```

---

## Quick Visual Reference

### Side Nav Width Summary

```
Device      Default      Expanded     Collapsed
────────────────────────────────────────────────
Desktop     250px        250px        60px (manual)
Tablet      60px         250px        60px
Mobile      Hidden       250px        Hidden
            (overlay)    (overlay)    (default)
```

### Typography Scale Summary

```
Element         Desktop     Tablet      Mobile
──────────────────────────────────────────────
H1 Title        1.5rem      1.375rem    1.125rem
Subtitle        0.875rem    0.8125rem   0.75rem
Body            0.875rem    0.875rem    0.8125rem
```

### Button Display Summary

```
Screen Size     Icon    Text    Touch Target
──────────────────────────────────────────────
Desktop         ✓       ✓       Standard
Tablet          ✓       ✗       Standard
Mobile          ✓       ✗       ≥40×40px
```

---

## Implementation Files Reference

```
Layout Component:
├── fabui-layout.component.ts        ← Responsive logic
├── fabui-layout.component.html      ← Template structure
└── fabui-layout.component.scss      ← Breakpoint styles

Documentation:
├── responsive-design-guide.md       ← Comprehensive guide
├── responsive-quick-reference.md    ← Quick patterns
└── responsive-layout-diagrams.md    ← This file (visuals)
```

---

**Last Updated:** November 13, 2025  
**Status:** ✅ Production Ready  
**Purpose:** Visual reference for responsive behavior

