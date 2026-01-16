# Native HTML Elements Audit (Custom CSS)

**Last Updated:** December 2024  
**Purpose:** Overview of all native HTML elements using custom CSS instead of Modus or DevExtreme components

---

## 📊 Summary by Component

| Component | `<select>` | `<input>` | `<button>` | `<textarea>` | `<label>` | Total |
|-----------|-----------|----------|------------|--------------|-----------|-------|
| **projects.component.html** | 9 | 9 | 3 | 1 | Multiple | ~25+ |
| **work-packages.component.html** | 1 | 6 | 6 | 0 | Multiple | ~15+ |
| **home.component.html** | 5 | 0 | 0 | 0 | 0 | 5 |
| **planner.component.html** | 1 | 0 | 0 | 0 | 0 | 1 |
| **enhanced-split-modal.component.html** | 3 | 1 | 1 | 0 | 0 | 5 |
| **modal.component.html** | 0 | 0 | 1 | 0 | 0 | 1 |
| **TOTAL** | **19** | **16** | **11** | **1** | **Multiple** | **~50+** |

---

## 📝 Detailed Breakdown

### 1. **projects.component.html** (~25+ instances)

#### **Filter Dropdowns (Top Bar)**
- ✅ **3 native `<select>` elements:**
  - Status Filter (line 109) - `class="filter-select"`
  - Priority Filter (line 124) - `class="filter-select"`
  - Sort By Filter (line 139) - `class="filter-select"`

- ✅ **1 native `<input type="checkbox">`:**
  - Show Archived toggle (line 152) - `class="checkbox-item"`

#### **Modal Form - Quick Create Tab**
- ✅ **3 native `<select>` elements:**
  - Assign to Shop (line 407) - `class="field-select"`
  - Status (line 569) - `class="field-select"`
  - Priority (line 572) - `class="field-select"`
  - Building Type (line 586) - `class="field-select"`

- ✅ **4 native `<input type="radio">` elements:**
  - ProjectSight Mode - Create (line 438)
  - ProjectSight Mode - Link (line 448)
  - Trimble Connect Mode - Create (line 488)
  - Trimble Connect Mode - Link (line 498)

- ✅ **1 native `<button>` element:**
  - Upload Photo button (line 399) - `class="upload-button"`

#### **Modal Form - Advanced Settings Tab**
- ✅ **6 native `<select>` elements:**
  - Primary Material (line 633)
  - Material Type (line 646)
  - Shipping Country (line 858)
  - Contract Type (line 940)
  - Additional Country (line 1141)

- ✅ **6 native `<input type="text">` elements:**
  - Notary Name (line 1054)
  - Notary State (line 1063)
  - Notary County (line 1072)
  - Additional Province/State (line 1108)
  - Additional Territory (line 1118)
  - Additional Region (line 1130)

- ✅ **1 native `<input type="date">`:**
  - Commission Expires (line 1084)

- ✅ **1 native `<textarea>` element:**
  - Additional Notes (line 1168) - `class="field-textarea"`

#### **Modal Tabs**
- ✅ **2 native `<button>` elements:**
  - Quick Create tab (line 323) - `class="tab-button"`
  - Advanced Settings tab (line 329) - `class="tab-button"`

#### **Accordion Headers**
- ✅ **Multiple native `<button>` elements:**
  - All accordion section headers (multiple instances) - `class="accordion-header"`

---

### 2. **work-packages.component.html** (~15+ instances)

#### **Filter Controls**
- ✅ **1 native `<select>` element:**
  - Time Range Filter (line 67) - `class="filter-select"`

- ✅ **6 native `<button>` elements:**
  - Status dropdown trigger (line 78) - `class="filter-dropdown-trigger"`
  - Priority dropdown trigger (line 112) - `class="filter-dropdown-trigger"`
  - Project dropdown trigger (line 146) - `class="filter-dropdown-trigger"`
  - Station dropdown trigger (line 180) - `class="filter-dropdown-trigger"`
  - (Plus 2 more filter dropdown triggers)

- ✅ **6 native `<input type="checkbox">` elements:**
  - Status filter checkboxes (multiple) - `class="dropdown-checkbox-item"`
  - Priority filter checkboxes (multiple) - `class="dropdown-checkbox-item"`
  - Project filter checkboxes (multiple) - `class="dropdown-checkbox-item"`
  - Station filter checkboxes (multiple) - `class="dropdown-checkbox-item"`
  - Show Completed toggle (line 217)
  - Show On Hold toggle (line 222)

---

### 3. **home.component.html** (5 instances)

#### **Dashboard Filters**
- ✅ **5 native `<select>` elements:**
  - Date Range Filter (line 19) - `class="filter-select"`
  - Workshops Filter (line 33) - `class="filter-select"`
  - Projects Filter (line 47) - `class="filter-select"`
  - Departments Filter (line 61) - `class="filter-select"`
  - Advanced Filter (line 75) - `class="filter-select advanced"`

---

### 4. **planner.component.html** (1 instance)

#### **Filter Controls**
- ✅ **1 native `<select>` element:**
  - Unscheduled Filter (line 60) - `class="filter-select"`

---

### 5. **enhanced-split-modal.component.html** (5 instances)

#### **Split Parts Table**
- ✅ **1 native `<input type="number">`:**
  - Hours input (line 45) - `class="hours-input"`

- ✅ **3 native `<select>` elements:**
  - Department/Work Area dropdown (line 58) - `class="dropdown-select"`
  - Station dropdown (line 71) - `class="dropdown-select"`
  - Week/Schedule dropdown (line 85) - `class="dropdown-select"`

- ✅ **1 native `<button>` element:**
  - Remove split part button (line 99) - `class="remove-button"`

---

### 6. **modal.component.html** (1 instance)

#### **Modal Close Button**
- ✅ **1 native `<button>` element:**
  - Close modal button (line 18) - `class="modal-close-button"`
  - Uses SVG icon (not Modus icon component)

---

## 🎨 Custom CSS Classes Used

### Select Elements
- `filter-select` - Used for filter dropdowns
- `filter-select advanced` - Advanced filter variant
- `field-select` - Used in form fields
- `dropdown-select` - Used in split modal table

### Input Elements
- `field-input` - Used for text inputs
- `field-textarea` - Used for textarea
- `hours-input` - Used for number input in split modal
- Checkbox/radio inputs use wrapper classes:
  - `checkbox-item`
  - `radio-label`
  - `dropdown-checkbox-item`

### Button Elements
- `filter-dropdown-trigger` - Filter dropdown buttons
- `upload-button` - Photo upload button
- `tab-button` - Modal tab buttons
- `accordion-header` - Accordion section headers
- `remove-button` - Remove split part button
- `modal-close-button` - Modal close button

### Labels
- `field-label` - Standard form label
- `field-label-bold` - Bold form label
- `checkbox-label` - Checkbox label text
- `radio-label` - Radio button label

---

## 🔍 Patterns Identified

### ✅ **Should Consider Modus Replacement:**
1. **Filter Selects** - All filter dropdowns (high priority)
2. **Form Selects** - All form field selects (high priority)
3. **Text Inputs** - Notary information fields
4. **Radio Buttons** - ProjectSight & Trimble Connect modes
5. **Modal Close Button** - Could use Modus icon button

### ⚠️ **May Stay Custom (Functional Reasons):**
1. **Custom Multi-Select Dropdowns** - Work packages filters (complex functionality)
2. **Accordion Headers** - Custom accordion implementation
3. **Tab Buttons** - Modal tab switcher
4. **Split Modal Table Inputs** - Compact table layout

### 📝 **Notes:**
- Some elements use Modus icons (`<i class="modus-icons">`) for visual consistency
- Many custom elements are styled to match Modus design system
- DevExtreme is used for data grids only
- Some native elements are part of complex custom components (e.g., multi-select dropdowns)

---

## 📍 File Locations

```
libs/fabui/learning/feature/src/lib/components/
├── projects/
│   └── projects.component.html (~25+ native elements)
├── work-packages/
│   └── work-packages.component.html (~15+ native elements)
├── home/
│   └── home.component.html (5 native elements)
├── planner/
│   ├── planner.component.html (1 native element)
│   └── enhanced-split-modal/
│       └── enhanced-split-modal.component.html (5 native elements)
└── shared/modal/
    └── modal.component.html (1 native element)
```

---

**Total Estimated Native HTML Elements: ~50+ instances**

