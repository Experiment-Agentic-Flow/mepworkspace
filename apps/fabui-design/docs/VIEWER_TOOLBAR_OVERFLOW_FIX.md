# Connect Toolbar Overflow Fix - Implementation Guide

## Problem Statement

When custom buttons (Assembly Manager, Settings) are added to the Connect toolbar via DOM manipulation, they disappear when the screen is resized but **do not appear in the overflow menu (ellipsis dropdown)**.

## Current Implementation

From `libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/viewer-3d.component.ts`:

```typescript
// Custom buttons are added like this:
const assemblyButton = document.createElement('button');
assemblyButton.className = 'connect-icon';
assemblyButton.setAttribute('data-icon', 'bolt');
assemblyButton.title = 'Assembly Manager';
// ... styling and event handlers ...
toolbar.appendChild(assemblyButton); // or insertBefore
```

## Root Cause

The Connect toolbar's overflow system likely:
1. Only tracks buttons it creates internally
2. Doesn't include custom buttons added via DOM manipulation in overflow calculations
3. Doesn't add custom buttons to the overflow menu when they're hidden

## Solution: Fix in Viewer Monorepo

### Location to Modify

Find the Connect toolbar component in the viewer monorepo. Look for:
- Toolbar overflow/responsive logic
- Overflow menu creation code
- Button visibility calculations

### Changes Needed

#### 1. Include All Buttons in Overflow Calculations

**Current behavior:** Toolbar only considers buttons it created

**Fix:** Query ALL buttons in `.connect-toolbar`, including custom ones:

```typescript
// Instead of:
const toolbarButtons = this.internalButtons;

// Use:
const toolbarButtons = this.toolbarElement.querySelectorAll('button, .connect-icon');
// or
const toolbarButtons = Array.from(this.toolbarElement.children).filter(el => 
  el.tagName === 'BUTTON' || el.classList.contains('connect-icon')
);
```

#### 2. Add Custom Buttons to Overflow Menu

**Current behavior:** Overflow menu only includes internal buttons

**Fix:** When creating overflow menu items, include custom buttons:

```typescript
// When building overflow menu:
const hiddenButtons = this.getHiddenButtons(); // Should include custom buttons
hiddenButtons.forEach(button => {
  if (button.hasAttribute('data-icon')) {
    // Create menu item for this button
    const menuItem = this.createOverflowMenuItem(button);
    overflowMenu.appendChild(menuItem);
  }
});
```

#### 3. Preserve Click Handlers

**Important:** When buttons are moved to overflow menu, ensure their click handlers are preserved:

```typescript
// When creating overflow menu item from button:
function createOverflowMenuItem(button: HTMLElement): HTMLElement {
  const menuItem = document.createElement('button');
  menuItem.setAttribute('role', 'menuitem');
  
  // Copy button attributes
  if (button.hasAttribute('data-icon')) {
    menuItem.setAttribute('data-icon', button.getAttribute('data-icon')!);
  }
  menuItem.title = button.title || button.getAttribute('aria-label') || '';
  
  // Copy icon/content
  const icon = button.querySelector('i');
  if (icon) {
    const newIcon = icon.cloneNode(true) as HTMLElement;
    menuItem.appendChild(newIcon);
  }
  
  // Preserve click handler
  menuItem.addEventListener('click', (e) => {
    e.stopPropagation();
    // Trigger original button's click
    button.click();
    // Or call the handler directly if stored
  });
  
  return menuItem;
}
```

#### 4. Watch for Dynamically Added Buttons

**Optional enhancement:** Use MutationObserver to detect when custom buttons are added:

```typescript
// Watch for new buttons being added
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node as HTMLElement;
        if (element.tagName === 'BUTTON' || element.classList.contains('connect-icon')) {
          // Recalculate overflow
          this.updateOverflow();
        }
      }
    });
  });
});

observer.observe(this.toolbarElement, {
  childList: true,
  subtree: true
});
```

### Implementation Checklist

- [ ] Modify overflow calculation to include all buttons (not just internal ones)
- [ ] Update overflow menu creation to include custom buttons
- [ ] Ensure custom button click handlers work in overflow menu
- [ ] Test with dynamically added buttons (Assembly Manager, Settings)
- [ ] Test responsive behavior (resize window, buttons should appear in overflow)
- [ ] Ensure overflow menu closes after clicking a custom button

### Testing

1. Add custom buttons to toolbar (Assembly Manager with `data-icon="bolt"`, Settings with `data-icon="settings"`)
2. Resize browser window to small width
3. Verify buttons disappear from main toolbar
4. Verify buttons appear in overflow menu (ellipsis dropdown)
5. Click buttons in overflow menu - they should work correctly
6. Resize back to large width - buttons should reappear in main toolbar

### Files to Look For

In the viewer monorepo, search for:
- `connect-toolbar` component/class
- Overflow/responsive toolbar logic
- Menu creation code
- Button visibility calculations
- `more_vert` or ellipsis menu code

### Example Code Structure

The fix should be in code that looks something like:

```typescript
class ConnectToolbar {
  private toolbarElement: HTMLElement;
  private internalButtons: Button[];
  
  // This method needs to be updated:
  private calculateOverflow(): void {
    // OLD: Only considers internalButtons
    // NEW: Consider ALL buttons in toolbarElement
  }
  
  // This method needs to be updated:
  private createOverflowMenu(): void {
    // OLD: Only adds internalButtons to menu
    // NEW: Add ALL hidden buttons, including custom ones
  }
}
```

## Notes

- Custom buttons are identified by being in `.connect-toolbar` with class `connect-icon` or tag `button`
- They may have `data-icon` attribute for icon identification
- They're inserted before the settings button or at the end of the toolbar
- The overflow menu should maintain their styling and functionality

## Related Files in This Repo

- `libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/viewer-3d.component.ts` - Where custom buttons are added
- `libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/viewer-3d.component.scss` - Toolbar styling

