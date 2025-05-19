# Adaptive View Implementation Documentation

## Overview

This document describes the implementation of the adaptive view feature in the HCUI application. The adaptive view functionality automatically switches between classic and split views based on window mode and feature flags, allowing users to see both search panels and audit trail panels simultaneously when appropriate.

## Key Components

### 1. AdaptiveTakeoffContainerComponent

The core component that implements the adaptive view functionality. This component:
- Automatically switches between "Classic View" and "Split View" based on window mode and feature flags
- In Classic View mode, displays a single panel with either search or audit trail
- In Split View mode, displays a vertically split panel with search on top and audit trail on bottom
- Includes features for maximizing/minimizing the audit trail panel
- Automatically adapts its display based on separate windows mode and feature flags

**Location**: `libs/hcui/takeoff/estimate/feature/src/lib/components/adaptive-takeoff-container/`

### 2. EstimateTakeoffComponent

This component acts as a container for the adaptive takeoff container in the estimate-takeoff route.
- Manages the adaptive view mode state
- Determines when the application should be in separate windows mode
- Passes the appropriate flags to the AdaptiveTakeoffContainerComponent
- Initializes in classic view mode by default
- Only switches to split view when both conditions are met:
  1. The `MD-Split-Audit` feature flag is enabled
  2. The windows are actually detached (tracked by `isWindowDrawingDetached$`)

**Location**: `libs/hcui/takeoff/estimate/feature/src/lib/containers/estimate-takeoff/`

### 3. SplitWindowTakeoffComponent

This component handles the split window takeoff route, which is activated when the user chooses separate windows from graphical takeoff.
- Always operates in split view mode
- Uses the AdaptiveTakeoffContainerComponent with split view enabled
- Provides audit trail and search functionality in the separate application window

**Location**: `libs/hcui/takeoff/split-window/feature/src/lib/containers/split-window-takeoff/`

## Key Implementation Details

### Adaptive View Activation Logic

The view mode is controlled by two main factors:

1. **Feature Flag**: The `MD-Split-Audit` feature flag must be enabled
2. **Window Mode**: The application must be in separate windows mode

The view selection is determined by a computed signal that combines both conditions:
```typescript
private readonly shouldUseSplitView = computed(() => 
  this.separateWindowsMode() && this.isSplitAuditEnabled()
);
```

### Window Mode Management

- The window mode is initialized to `false` by default, ensuring classic view on startup
- The mode is updated based on the `isWindowDrawingDetached$` observable from the `SplitWindowDrawingFacade`
- Changes to window mode are tracked using a `BehaviorSubject` with proper state management

### Current Routes Supporting Adaptive View

1. **estimate-takeoff**: Standard route for estimate takeoff
   - Starts in classic view mode
   - Switches to split view only when feature flag is enabled and windows are detached
2. **split-window-takeoff**: Route activated when separating windows from graphical takeoff
   - Always shows split view (as this is always in separate windows mode)

### AdaptiveTakeoffContainerComponent Features

- Automatic view selection based on window mode and feature flags
- Vertical split panel using `angular-split` when in split view mode
- Maximizable audit trail panel
- Double-click gutter to toggle maximize/restore
- Custom gutter with toggle button
- Preserved state when switching panels
- Auto-refresh of audit trail

### CSS Implementation

The adaptive view uses specific styling to ensure consistent appearance:
- Styling for the split container and gutter
- Responsive heights for the panels
- Clean and intuitive interface
- Smooth transitions between view modes

## Feature Flags Integration

The adaptive view implementation integrates with the application's feature flag system, which controls the availability of various features within the application.

### Feature Flag Architecture

1. **Definition**: Feature flags are defined in module-specific constant files (e.g., `libs/hcui/takeoff/estimate/takeoff-flags.ts`)
2. **Access**: The `FeatureFlagsApi` provides a standardized way to access feature flags
3. **Implementation**: Feature flags are implemented using NgRx for state management
4. **Usage**: Components use the `getFlagStatus` method to check if features are enabled

### MD-Split-Audit Feature Flag

The `MD-Split-Audit` feature flag controls the adaptive view behavior:

1. **Purpose**: 
   - Controls whether the application can use split view mode when in separate windows
   - When disabled, the application will always use classic view mode
   - When enabled, the application will use split view mode when windows are detached

2. **Implementation**:
   - Flag defined in `libs/hcui/takeoff/estimate/takeoff-flags.ts` as `MD_Split_Audit`
   - The `EstimateTakeoffComponent` uses this flag to determine view mode
   - View selection is automatic based on both feature flag and window mode

3. **Routes Affected**:
   - `/estimate-takeoff`: Shows split view only when feature flag is enabled and windows are detached
   - `/split-window-takeoff`: Always shows split view (as this is always in separate windows mode)
   - No effect on graphical takeoff routes

4. **Benefits**:
   - Provides a way to control the adaptive view feature rollout
   - Allows for easy toggling between classic and split views
   - Maintains backward compatibility with existing functionality

## Usage Guidelines

1. When implementing a new component that needs adaptive view functionality:
   - Use the `AdaptiveTakeoffContainerComponent` instead of `TakeoffContainerComponent`
   - Pass a `isSplitWindowMode` flag to control when the component should use split view
   - Ensure the component correctly refreshes content when switching views or panels

2. When testing adaptive view functionality:
   - Verify that classic view is shown by default
   - Confirm that split view appears only when both conditions are met:
     - Feature flag is enabled
     - Windows are detached
   - Test the maximize/minimize functionality in split view
   - Verify that state is preserved when switching between views

## Recent Changes

1. **Initial Implementation**:
   - Added adaptive view switching based on window mode and feature flags
   - Implemented vertically split panel with search and audit trail
   - Added maximize/restore functionality for audit trail panel

2. **EstimateTakeoffComponent Enhancements**:
   - Added proper support for determining separate windows mode
   - Fixed issues with navigation and panel switching
   - Ensured proper refresh of panels when switching views

3. **SplitWindowTakeoffComponent Support**:
   - Updated the component to use AdaptiveTakeoffContainerComponent
   - Ensured always-on split window mode
   - Added consistent styling for split view elements

4. **Component Rename and Simplification**:
   - Renamed from `TabbedTakeoffContainerComponent` to `AdaptiveTakeoffContainerComponent`
   - Removed manual tabs in favor of automatic view selection
   - Simplified the implementation to always use the appropriate view based on window mode

## Troubleshooting

Common issues and their solutions:

1. **Split view not appearing in separate windows mode**:
   - Ensure `isSplitWindowMode` is being set correctly (should be true when in separate windows mode)
   - Check the component is using `AdaptiveTakeoffContainerComponent`
   - Verify the feature flag is enabled

2. **Content not refreshing when switching panels**:
   - Ensure the component implements proper refresh logic for both views

3. **View not preserving state during navigation**:
   - Check that the active view type is properly maintained during route changes

## Future Enhancements

Planned improvements:
- Allow user to customize split sizes and save preferences
- Add support for more configurable panel arrangements
- Improve performance of panel switching in adaptive view
- Add smooth transitions between view modes 