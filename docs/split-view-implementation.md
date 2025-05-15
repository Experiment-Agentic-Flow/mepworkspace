# Split View Implementation Documentation

## Overview

This document describes the implementation of the split view feature in the HCUI application. The split view functionality allows users to see both search panels and audit trail panels simultaneously when in separate windows mode.

## Key Components

### 1. TabbedTakeoffContainerComponent

The core component that implements the split view functionality. This component:
- Provides a tabbed interface to switch between "Classic View" and "Split View"
- The Split View tab is only shown when in separate windows mode
- In Split View mode, displays a vertically split panel with search on top and audit trail on bottom
- Includes features for maximizing/minimizing the audit trail panel

**Location**: `libs/hcui/takeoff/estimate/feature/src/lib/components/tabbed-takeoff-container/`

### 2. EstimateTakeoffComponent

This component acts as a container for the tabbed takeoff container in the estimate-takeoff route.
- Manages the split window mode state
- Determines when the application should be in separate windows mode
- Passes the appropriate flags to the TabbedTakeoffContainerComponent

**Location**: `libs/hcui/takeoff/estimate/feature/src/lib/containers/estimate-takeoff/`

### 3. SplitWindowTakeoffComponent

This component handles the split window takeoff route, which is activated when the user chooses separate windows from graphical takeoff.
- Always operates in split window mode
- Uses the TabbedTakeoffContainerComponent with split view enabled
- Provides audit trail and search functionality in the separate application window

**Location**: `libs/hcui/takeoff/split-window/feature/src/lib/containers/split-window-takeoff/`

## Key Implementation Details

### Split View Activation Logic

The split view is controlled by the `isSplitWindowMode` property, which:
- Should be set to `true` when the application is in separate windows mode
- This is different from `isWindowDrawingDetached`, which only indicates if the drawing window is detached

### Current Routes Supporting Split View

1. **estimate-takeoff**: Standard route for estimate takeoff
2. **split-window-takeoff**: Route activated when separating windows from graphical takeoff

### TabbedTakeoffContainerComponent Split View Features

- Vertical split panel using `angular-split`
- Maximizable audit trail panel
- Double-click gutter to toggle maximize/restore
- Custom gutter with toggle button
- Preserved state when switching panels
- Auto-refresh of audit trail

### CSS Implementation

The split view uses specific styling to ensure consistent appearance:
- Custom styling for the tab buttons
- Styling for the split container and gutter
- Responsive heights for the panels

## Feature Flags Integration

The split view implementation integrates with the application's feature flag system, which controls the availability of various features within the application.

### Feature Flag Architecture

1. **Definition**: Feature flags are defined in module-specific constant files (e.g., `libs/hcui/takeoff/estimate/takeoff-flags.ts`)
2. **Access**: The `FeatureFlagsApi` provides a standardized way to access feature flags
3. **Implementation**: Feature flags are implemented using NgRx for state management
4. **Usage**: Components use the `getFlagStatus` method to check if features are enabled

### Relevant Feature Flags

While the split view functionality itself is not controlled by a feature flag, it interacts with several features that are flag-controlled:

- `TruEst_HVAC`: Controls the visibility of HVAC takeoff functionality
- `TruEst_Designations`: Controls the visibility of designations takeoff functionality
- `TruEst_AutomaticFittings`: Controls the availability of automatic fittings functionality
- `TruEst_DEV_RecommendedProducts`: Controls the visibility of recommended products functionality

### Adding Split View Feature Flag

If desired, the split view functionality could be placed behind a feature flag by:

1. Adding a new flag to `libs/hcui/takeoff/estimate/takeoff-flags.ts`:
   ```typescript
   TruEst_SplitView: 'TruEst_SplitView'
   ```

2. Modifying the `EstimateTakeoffComponent` to check this flag:
   ```typescript
   isSplitViewEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_SplitView);
   ```

3. Using the flag to control the availability of split view mode:
   ```typescript
   // Only enable split view mode if the feature flag is enabled
   this.separateWindowsModeSubject.next(this.isSplitViewEnabled() && someOtherCondition);
   ```

## Usage Guidelines

1. When implementing a new component that needs split view functionality:
   - Use the `TabbedTakeoffContainerComponent` instead of `TakeoffContainerComponent`
   - Pass a `isSplitWindowMode` flag to control when split view tabs should appear
   - Ensure the component correctly refreshes content when switching views or panels

2. When modifying existing implementation:
   - Ensure changes preserve the ability to toggle between views
   - Maintain the maximizable audit trail panel functionality
   - Test both in classic view and split view modes

## Recent Changes

1. **Initial Implementation**:
   - Added tabbed interface to switch between Classic and Split views
   - Implemented vertically split panel with search and audit trail
   - Added maximize/restore functionality for audit trail panel

2. **EstimateTakeoffComponent Enhancements**:
   - Added proper support for determining separate windows mode
   - Fixed issues with navigation and panel switching
   - Ensured proper refresh of panels when switching views

3. **SplitWindowTakeoffComponent Support**:
   - Updated the component to use TabbedTakeoffContainerComponent
   - Ensured always-on split window mode
   - Added consistent styling for split view elements

## Troubleshooting

Common issues and their solutions:

1. **Split view tab not appearing**:
   - Ensure `isSplitWindowMode` is being set correctly (should be true when in separate windows mode)
   - Check the component is using `TabbedTakeoffContainerComponent` rather than `TakeoffContainerComponent`

2. **Content not refreshing when switching panels**:
   - Ensure the component implements proper refresh logic for both views

3. **Split view not preserving state during navigation**:
   - Check that the active view type is properly maintained during route changes

## Future Enhancements

Planned improvements:
- Allow user to customize split sizes and save preferences
- Add support for more configurable panel arrangements
- Improve performance of panel switching in split view 