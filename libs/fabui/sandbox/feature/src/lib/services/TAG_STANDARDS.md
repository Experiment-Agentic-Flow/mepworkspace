# FAB UI Tag Standards

> **Single Source of Truth for Tag/Badge Implementation**

This document defines the official tag and badge standards for FAB UI. All developers must follow these standards to ensure consistency, proper visual hierarchy, and maintainability across the application.

## 📋 Quick Start

```typescript
import { TagStandardsService, TagCategory, TagType } from './services/tag-standards.service';

constructor(private tagStandards: TagStandardsService) {}

// Automatically determine tag type from category
const tagType = this.tagStandards.getTagTypeFromCategory(TagCategory.Priority);

// Check if tag uses semantic colors
const usesSemantic = this.tagStandards.usesSemanticColors(tagType);

// Get semantic colors for dropdown
const colors = this.tagStandards.getSemanticColors();
```

## 🎯 Core Principles

1. **Semantic Meaning Over Visual Preference** - Tag styling is determined by the tag's semantic meaning (category), not arbitrary visual choices
2. **Automatic Styling** - Users select a category, the system automatically applies the correct visual implementation
3. **Consistency** - Same tag types look identical throughout the entire application
4. **Limited Palette for Common Tags** - Status/Priority/User Defined tags use 6 Modus semantic colors only
5. **Custom Colors for Departments** - Only Department tags use unlimited custom colors for unique identification

## 📊 Category → Tag Type Mapping

| Category | Tag Type | Implementation | Colors | Visual Style | Use Cases |
|----------|----------|----------------|--------|--------------|-----------|
| **Priority** | Priority | Modus WC | Semantic Only | Rectangular badges | Urgent, High, Normal, Low |
| **Status** | Status | Modus WC | Semantic Only | Rectangular badges | Active, In Progress, Complete |
| **Skill** | User Defined | Modus WC | Semantic Only | Pill-shaped | Welding, HVAC, Electrical |
| **Location** | User Defined | Modus WC | Semantic Only | Pill-shaped | Building A, Floor 3 |
| **Phase** | User Defined | Modus WC | Semantic Only | Pill-shaped | Design, Fabrication, Assembly |
| **Equipment/Material/Quality** | Count & Metric | Modus WC | Semantic Only | Counter badges | Usage counts, metrics |
| **Department** | Department | Custom CSS | Custom Colors | Pills with icon | Welding, Assembly, QA |
| **Type** | Scope & Metadata | Custom CSS | Custom Colors | Outlined badges | Global, Workshop, Project |

## 🎨 Color Standards

### Semantic Colors (Limited Palette)

**Used for**: Status, Priority, User Defined, Count tags

```typescript
const SEMANTIC_COLORS = [
  { value: '#1e8a44', label: 'Success / Active', modusProp: 'success' },
  { value: '#0063a3', label: 'Primary / Normal', modusProp: 'primary' },
  { value: '#fbad26', label: 'Secondary / Amber', modusProp: 'secondary' },
  { value: '#e87722', label: 'Warning / High', modusProp: 'warning' },
  { value: '#da212c', label: 'Danger / Urgent', modusProp: 'danger' },
  { value: '#6a6e79', label: 'Tertiary / Low', modusProp: 'tertiary' },
];
```

### Custom Colors

**Used for**: Department tags only

- Users can select any color
- Each department should have a unique, recognizable color
- Configured in Shop Structure settings

## 🔧 Implementation Guide

### For Tag Content (Actual Tags)

```html
<!-- Priority/Status Tags (Modus WC) -->
<modus-wc-badge [color]="getModusColor(tag.color)">
  {{ tag.name }}
</modus-wc-badge>

<!-- User Defined Pills (Modus WC) -->
<modus-wc-badge color="tertiary" variant="counter">
  {{ tag.name }}
</modus-wc-badge>

<!-- Department Tags (Custom CSS) -->
<span class="department-tag" [style.--dept-color]="tag.color">
  <modus-wc-icon name="map_marker" size="12"></modus-wc-icon>
  {{ tag.name }}
</span>

<!-- Scope Badges (Custom CSS) -->
<span class="scope-badge scope-global">Global</span>
<span class="scope-badge scope-workshop">Workshop</span>
<span class="scope-badge scope-project">Project</span>
```

### For UI Chrome/Metadata (Not Tag Content)

**Simplified approach for badges used in UI (counts, labels, metadata):**

```html
<!-- Usage counts with text -->
<modus-wc-badge color="tertiary" size="md">23 uses</modus-wc-badge>

<!-- Informational labels -->
<modus-wc-badge color="tertiary" size="md" variant="counter">Project</modus-wc-badge>

<!-- Small numeric counts -->
<modus-wc-badge color="tertiary" size="small" variant="counter">4</modus-wc-badge>
```

## ✅ DO

- ✅ Use `TagStandardsService.getTagTypeFromCategory()` to determine tag type
- ✅ Use semantic color dropdown for Status/Priority/User Defined tags
- ✅ Use Department category **only** for workshop departments
- ✅ Follow the preferred implementation indicated by ✨
- ✅ Keep tag names concise (1-3 words)
- ✅ Import `TagStandardsService` in new components that display tags

## ❌ DON'T

- ❌ Don't manually override tag styles
- ❌ Don't use custom colors for non-Department tags
- ❌ Don't create duplicate tags with different colors
- ❌ Don't mix custom CSS and Modus WC for the same category
- ❌ Don't use Department tags for non-workshop entities
- ❌ Don't bypass `TagStandardsService` - always use it

## 🚀 Migration Guide

### Updating Existing Components

1. **Import the service:**
   ```typescript
   import { TagStandardsService } from './services/tag-standards.service';
   ```

2. **Inject in constructor:**
   ```typescript
   constructor(private tagStandards: TagStandardsService) {}
   ```

3. **Use service methods:**
   ```typescript
   // Determine tag type
   const tagType = this.tagStandards.getTagTypeFromCategory(tag.category);
   
   // Check color requirements
   const needsSemantic = this.tagStandards.usesSemanticColors(tagType);
   
   // Get available colors
   const colors = needsSemantic 
     ? this.tagStandards.getSemanticColors()
     : [/* custom color picker */];
   ```

4. **Update templates to use correct implementations** (see examples above)

## 🧪 Validation

The service includes validation to catch standard violations:

```typescript
const validation = this.tagStandards.validateTag({
  category: TagCategory.Priority,
  color: '#1e8a44' // Valid semantic color
});

if (!validation.valid) {
  console.error('Tag standard violations:', validation.errors);
}
```

## 📚 Reference

- **Visual Examples**: Settings > Tag Storybook
- **Service Implementation**: `libs/fabui/sandbox/feature/src/lib/services/tag-standards.service.ts`
- **Live Example**: Settings > Tags (tag cards display)

## 🤝 Getting Help

If you're unsure which tag type to use:
1. Refer to the Tag Storybook (Settings > 🎨 Tag Storybook)
2. Check the Official Tag Standards section at the bottom of the storybook
3. Use `TagStandardsService.getImplementationGuidance(tagType)` for hints

---

**Last Updated**: December 2024  
**Version**: 1.0.0  
**Status**: ✅ Official Standard

