# Tag Standards Cheat Sheet 🚀

Quick reference for implementing tags in FAB UI.

## Import & Setup

```typescript
import { TagStandardsService, TagCategory, TagType } from '@fabui/sandbox/feature';

constructor(private tagStandards: TagStandardsService) {}
```

## Common Patterns

### 1. Creating a Tag

```typescript
// User selects category, system determines tag type automatically
const tagType = this.tagStandards.getTagTypeFromCategory(category);

// Show appropriate color picker
const usesSemantic = this.tagStandards.usesSemanticColors(tagType);
const colors = usesSemantic 
  ? this.tagStandards.getSemanticColors()  // Dropdown with 6 colors
  : [];  // Full color picker
```

### 2. Displaying a Tag

```html
<!-- Modus WC (Status/Priority/User Defined) -->
<modus-wc-badge color="tertiary" variant="counter">
  {{ tag.name }}
</modus-wc-badge>

<!-- Custom CSS (Department) -->
<span class="department-tag" [style.--dept-color]="tag.color">
  <modus-wc-icon name="map_marker" size="12"></modus-wc-icon>
  {{ tag.name }}
</span>

<!-- Custom CSS (Scope) -->
<span class="scope-badge scope-global">Global</span>
```

### 3. UI Metadata Badges

```html
<!-- All metadata uses same style -->
<modus-wc-badge color="tertiary" size="md" variant="counter">
  {{ label }}
</modus-wc-badge>
```

## Quick Decision Tree

```
Need to display a tag?
├─ Is it the actual tag content?
│  ├─ Check tag.category
│  └─ Use TagStandardsService.getTagTypeFromCategory()
│     ├─ Status/Priority → Modus WC badge
│     ├─ User Defined → Modus WC pill (variant="counter")
│     ├─ Department → Custom CSS .department-tag
│     └─ Scope → Custom CSS .scope-badge
│
└─ Is it UI chrome (count, label, metadata)?
   └─ Use: <modus-wc-badge color="tertiary" size="md" variant="counter">
```

## Color Rules (Simple)

- **Status/Priority/User Tags** → Pick from 6 semantic colors
- **Department Tags** → Any color (custom picker)
- **UI Chrome** → Always `tertiary`

## Visual Reference

See **Settings > 🎨 Tag Storybook** for live examples of all tag types.

---

**When in doubt**: Import `TagStandardsService` and call methods instead of guessing!

