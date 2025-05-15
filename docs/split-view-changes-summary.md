# Split View Implementation - Changes Summary

This document summarizes the specific changes made to implement the split view functionality in the HCUI application.

## 1. Changes to TabbedTakeoffContainerComponent

### Modified Files:
- `libs/hcui/takeoff/estimate/feature/src/lib/components/tabbed-takeoff-container/tabbed-takeoff-container.component.ts`
- `libs/hcui/takeoff/estimate/feature/src/lib/components/tabbed-takeoff-container/tabbed-takeoff-container.component.html`
- `libs/hcui/takeoff/estimate/feature/src/lib/components/tabbed-takeoff-container/tabbed-takeoff-container.component.scss`

### Key Changes:
1. Added a new input property `isSplitWindowMode` to control when the split view tab is displayed
2. Implemented getter/setter for `isSplitWindowMode` to properly track changes
3. Added the view switching mechanism via the `changeViewType` method
4. Implemented `refreshAuditTrail` method to ensure content is updated when switching views
5. Added split view layout in the HTML template with vertically split panels
6. Implemented maximize/restore functionality for the audit trail panel
7. Added support for double-click on the gutter to toggle maximize/restore
8. Enhanced the handling of panel changes to preserve the active view type

## 2. Changes to EstimateTakeoffComponent

### Modified Files:
- `libs/hcui/takeoff/estimate/feature/src/lib/containers/estimate-takeoff/estimate-takeoff.component.ts`
- `libs/hcui/takeoff/estimate/feature/src/lib/containers/estimate-takeoff/estimate-takeoff.component.html`

### Key Changes:
1. Replaced the previously incorrect logic that tied `isSplitWindowMode` to `isWindowDrawingDetached`
2. Created `separateWindowsModeSubject` (renamed from `isSplitWindowModeSubject`) that defaults to `true`
3. Ensured the split view is correctly activated when in separate windows mode
4. Added logic to automatically switch to split view when separate windows mode is enabled
5. Added `toggleSeparateWindowsMode` method for testing
6. Removed debug display from the HTML template

## 3. Changes to SplitWindowTakeoffComponent

### Modified Files:
- `libs/hcui/takeoff/split-window/feature/src/lib/containers/split-window-takeoff/split-window-takeoff.component.ts`
- `libs/hcui/takeoff/split-window/feature/src/lib/containers/split-window-takeoff/split-window-takeoff.component.html`
- `libs/hcui/takeoff/split-window/feature/src/lib/containers/split-window-takeoff/split-window-takeoff.component.scss`

### Key Changes:
1. Added `isSplitWindowMode$` BehaviorSubject set permanently to `true`
2. Replaced `mep-takeoff-container` with `mep-tabbed-takeoff-container` in the template
3. Added all required inputs to the tabbed container component including:
   - `showHvacTakeoff$`
   - `showAssembliesTakeoff$`
   - `showEstimateAssembliesTakeoff$`
   - `showRecommendedTakeoff$`
   - `designationsEnabled`
   - `isAutoFittingsEnabled$`
   - `isSplitWindowMode`
4. Enhanced the CSS to properly style the tabbed container and split view

## 4. Documentation

### New Files:
- `docs/split-view-implementation.md` - Detailed documentation of the split view implementation
- `docs/split-view-changes-summary.md` - Summary of specific changes made (this document)

## Core Concepts Changed

1. **Separate Windows Mode vs Window Drawing Detached**
   - Clarified that `isSplitWindowMode` should be based on whether the application is in separate windows mode
   - This is different from `isWindowDrawingDetached` which indicates if the drawing window itself is detached

2. **Consistent Implementation Across Routes**
   - Ensured both the estimate-takeoff and split-window-takeoff routes use the same TabbedTakeoffContainerComponent
   - Applied consistent styling and behavior in both contexts

3. **View State Preservation**
   - Added logic to preserve the active view and panel selection during navigation
   - Ensured proper refresh of content when switching between views or panels

## Feature Flag Integration

The current implementation doesn't place the split view functionality behind a feature flag. However, this could be added in the future for more controlled rollout or A/B testing by:

### Proposed Changes:

1. **Add a new feature flag** in `libs/hcui/takeoff/estimate/takeoff-flags.ts`:
   ```typescript
   export const FeatureFlags = {
     // Existing flags...
     TruEst_SplitView: 'TruEst_SplitView',
   };
   ```

2. **Update EstimateTakeoffComponent** to use the feature flag:
   ```typescript
   constructor(
     // Existing dependencies...
     private featureFlagsApi: FeatureFlagsApi,
   ) {
     // Create a signal for the feature flag
     this.isSplitViewEnabled = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_SplitView);
     
     // Only enable split view mode if the feature flag is enabled
     this.isSplitWindowMode$ = combineLatest([
       this.separateWindowsModeSubject,
       this.isSplitViewEnabled
     ]).pipe(
       map(([isSeparateWindow, isFeatureEnabled]) => isSeparateWindow && isFeatureEnabled)
     );
   }
   ```

3. **Update SplitWindowTakeoffComponent** similarly to respect the feature flag.

4. **Update documentation** to indicate that the feature is flag-controlled.

### Benefits of Using a Feature Flag:

- Allows for controlled rollout of the split view feature
- Facilitates A/B testing to gauge user acceptance
- Provides a quick way to disable the feature if issues arise
- Follows the existing pattern for feature control in the application

## Future Maintenance Notes

When making further changes to the split view functionality:

1. Update both `docs/split-view-implementation.md` and `docs/split-view-changes-summary.md` with the new changes
2. Ensure any new routes or components that need split view functionality follow the same pattern
3. Test changes in both classic view and split view modes
4. Remember that split view should be available whenever the application is in separate windows mode 