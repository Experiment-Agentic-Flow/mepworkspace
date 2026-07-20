# Automatic Fittings Generation - User Scenarios

## Overview

When drawing piping or ductwork runs, the system automatically suggests fittings (elbows, tees, reducers) at connection points. This document describes the scenarios covered by the automatic fittings feature.

**Important:** An automatic fitting is only generated when both lines connected to a point are created.

---

## How Drawing Works

When you draw on the canvas:

1. **First click:** Creates Point 1 (P1)
2. **Second click:** Creates Line 1 (L1) connecting to Point 2 (P2)
3. **Third click:** Creates Line 2 (L2) connecting to Point 3 (P3)
   - **Automatic fitting suggested at P2** (because both L1 and L2 are now connected to it)
4. **Fourth click:** Creates Line 3 (L3) connecting to Point 4 (P4)
   - **Automatic fitting suggested at P3** (because both L2 and L3 are now connected to it)

---

## Drawing Scenarios (When User Adds Annotations)

### 1. Standard Fitting Addition

**When:** User completes a second line at a point
**Result:** System suggests a fitting at that point (where both lines meet)

**Example:**

```
Click 1: [P1]
Click 2: [P1] → [L1] → [P2]
Click 3: [P1] → [L1] → [P2] → [L2] → [P3]
                       ↑
                  (NEW - fitting suggested at P2 because both L1 and L2 connect here)
```

### 2. Multi-Segment Run

**When:** User continues extending the run with additional clicks
**Result:** System suggests fittings at intermediate points (where two lines connect)

**Example:**

```
Click 1: [P1]
Click 2: [P1] → [L1] → [P2]
Click 3: [P1] → [L1] → [P2] → [L2] → [P3]
                       (fitting at P2)
Click 4: [P1] → [L1] → [P2] → [L2] → [P3] → [L3] → [P4]
                                      (fitting at P3)
```

### 3. Minimum Threshold (3 Annotations)

**When:** User has fewer than 3 total annotations
**Result:** No automatic fittings suggested yet (needs both lines at a point)

**Example:**

```
Click 1: [P1]                    ← 1 annotation, no fitting
Click 2: [P1] → [L1] → [P2]      ← 2 annotations, no fitting yet
```

### 4. Uncounted Line

**When:** User draws a line marked as "not counted"
**Result:** System tracks the connection but doesn't include this line when suggesting the fitting

**Visual:**

```
[P1] → [Line (not counted)] → [P2] → [L2] → [P3]
                                     (fitting at P2 suggested, but uncounted line not included)
```

### 5. Uncounted Point

**When:** User places a point marked as "not counted"
**Result:** System tracks the lines but doesn't suggest a fitting at the uncounted point

**Visual:**

```
[P1] → [L1] → [P2 (not counted)] → [L2] → [P3]
              (no fitting suggested at P2 because it's uncounted)
```

---

## Undo Scenarios (When User Removes Annotations)

### 6. Remove Straight Connection (No Bend)

**When:** User undoes the last point and line from a straight run
**Result:** System removes the fitting suggestion

**Example:**

```
Before: [P1] → [L1] → [P2] → [L2] → [P3]
After:  [P1] → [L1] → [P2]
        (fitting at P2 removed because only one line connects to it now)
```

### 7. Remove Connection with 90° Bend

**When:** User undoes from a run with an elbow (≥5 annotations, angle detected)
**Result:** System removes the elbow fitting suggestion

**Visual:**

```
Before:  [P1] → [L1] → [P2]     (5 annotations total)
                         ↓
                        [L2]
                         ↓
                        [P3]

After:   [P1] → [L1] → [P2]     (3 annotations, no bend)
         (elbow at P2 removed because only L1 connects to it now)
```

### 8. Remove Uncounted Point

**When:** User undoes a point that wasn't counted
**Result:** System updates tracking but no fitting to remove

### 9. Remove Uncounted Line

**When:** User undoes a line that wasn't counted
**Result:** System updates tracking accordingly

### 10. Remove Down to 1 Annotation

**When:** User undoes until only starting point remains
**Result:** All fittings removed, no active point tracking

**Example:**

```
Before: [P1] → [L1] → [P2]
After:  [P1]
        (all fittings cleared)
```

---

## Special Rules

### Drawing Change Detection

- **Rule:** If annotations move between different drawings, automatic fittings are NOT suggested
- **Why:** Prevents incorrect fitting suggestions across separate drawings

### Feature Toggle Behavior

- **Enabled:** System generates fittings as user draws
- **Disabled:** No automatic fitting suggestions, even with correct conditions

### Work Type Changes

- **From Count → Length:** System starts generating fittings
- **From Length → Count:** System stops generating and clears existing fittings

### Bend Detection Requirements

- Needs **5 or more annotations**
- All relevant points must be **counted**
- System calculates angle between line segments
- Only suggests elbow if angle **> 0°**

---

## Visual Examples

### Example 1: Straight Run (5 clicks, 4 annotations)

```
Click 1: [P1]
Click 2: [P1] → [L1] → [P2]
Click 3: [P1] → [L1] → [P2] → [L2] → [P3]
                       (straight fitting at P2)
Click 4: [P1] → [L1] → [P2] → [L2] → [P3] → [L3] → [P4]
                                      (straight fitting at P3)

System suggests:
- Straight fitting at P2 (after click 3)
- Straight fitting at P3 (after click 4)
```

### Example 2: 90° Elbow (5 annotations)

```
User draws:  [P1]──[L1]──[P2]
                         │
                        [L2]
                         │
                        [P3]

System detects: 90° angle between L1 and L2
System suggests: 90° elbow at P2 (when P3 is added)
```

### Example 3: Undo from Elbow

```
Before Undo: [P1]──[L1]──[P2]──[L2]──[P3]
                         │
                    (elbow at P2)

After Undo:  [P1]──[L1]──[P2]
                         │
              (fitting removed - only one line at P2)
```

---

## Key Takeaways

1. **Minimum 3 annotations** needed before suggesting fittings
2. **Count vs Uncounted** affects whether physical fittings are suggested
3. **Bend detection** requires 5+ annotations and angle calculation
4. **Drawing boundaries** prevent cross-drawing fitting suggestions
5. **Toggle state** must be enabled for feature to work
6. **Undo tracking** automatically removes fittings as annotations are removed
7. **Work type** must be "Length" for automatic fittings to activate

---

_Generated from test suite with 67 test cases achieving 100% code coverage_

## Running unit tests

Run `nx test hcui-takeoff-automatic-fittings-feature` to execute the unit tests.
