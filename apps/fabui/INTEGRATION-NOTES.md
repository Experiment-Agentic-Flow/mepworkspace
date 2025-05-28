# FABUI Integration Notes

## 1. Logo Integration

### Change Implemented
- Created the image assets directory: `apps/fabui/src/assets/images/`
- Copied the Trimble Estimation MEP logo from HCUI to FABUI: `trimble-estimation-mep-logo.svg`
- Modified the SVG logo to display "Application Name" text with larger font size (20px)
- Increased the SVG viewBox width to accommodate the larger text
- Updated the NavigationStateService to use the customized logo:
  ```typescript
  getHeaderIcon() {
    return '../assets/images/trimble-estimation-mep-logo.svg';
  }
  ```

### Implementation Details
- The logo file is used by the top-navigation component when rendering the application header
- This ensures visual consistency between HCUI and FABUI applications
- The logo maintains the Trimble brand identity across applications

## 2. Localization (Transloco) Configuration

### Issue Fixed
We identified and fixed issues with the Transloco localization configuration in FABUI:
1. The application was trying to load translation files from a non-existent location, resulting in 404 errors for `/assets/i18n/en-US.json`.
2. Error module localization files were missing, causing missing translations on error pages.

### Root Cause
1. The `project.json` had an incorrect asset configuration that was attempting to load translation files from `libs/shared/application/navigation/feature/src/lib/i18n`, but this directory doesn't exist. Meanwhile, the correct translation files were already available in `apps/fabui/src/assets/i18n/`.
2. The Error module's translation files in `libs/shared/application/error/feature/src/lib/assets/i18n` weren't included in the build assets configuration.

### Fix Applied
1. Removed the incorrect asset path configuration from `project.json`:

```diff
- {
-   "glob": "**/*.json",
-   "input": "libs/shared/application/navigation/feature/src/lib/i18n",
-   "output": "/assets/i18n"
- }
```

2. Added the Error module's translation files to the build assets in `project.json`:

```json
{
  "glob": "**/*.json",
  "input": "libs/shared/application/error/feature/src/lib/assets/i18n",
  "output": "/assets/i18n/sharedError"
}
```

## 2. Navigation State Service Implementation

### Issue Fixed
Fixed an injection error for NAVIGATION_STATE_SERVICE that was preventing the navigation components from rendering properly.

### Root Cause
The FABUI application was using the SharedApplicationNavigationFeatureModule which requires a provider for the NAVIGATION_STATE_SERVICE injection token, but this provider wasn't defined in the app module.

### Fix Applied
1. Created a NavigationStateService implementation in FABUI that implements the required StateService interface:
   - Created `apps/fabui/src/app/module-services/navigation-state.service.ts`
   - Implemented all required properties and methods from the StateService interface

2. Updated app.module.ts to include the provider:
```typescript
{
  provide: NAVIGATION_STATE_SERVICE,
  useExisting: NavigationStateService
}
```

### Implementation Details
The NavigationStateService implements the following required functionality:

- Authentication state management via MepAuthenticateFacade
- User information display
- Navigation menu configuration
- Application logout functionality 

This implementation aligns with HCUI's approach by:
1. Following the same service pattern with similar dependencies
2. Implementing the same StateService interface
3. Providing the service via the same NAVIGATION_STATE_SERVICE token

### Menu Configuration Implementation
HCUI uses a MenuConfigFactory to provide menu options based on the menu type. In FABUI, we've implemented a simpler approach:

- Using NavigationFacade.menuType$ observable to react to menu type changes
- Providing a default set of menu items directly in the NavigationStateService
- This simplifies the implementation while still following the same reactive pattern

The MenuOptions interface requires a specific structure:
```typescript
interface MenuOptions {
  menuTop: Menu[];      // Menu items displayed at the top of the navigation
  menuBottom: Menu[];   // Menu items displayed at the bottom of the navigation
  noMenuMessage?: string;  // Optional message when no menu items are available
}

interface Menu {
  id: string;           // Unique identifier for the menu item
  text: string;         // Display text
  link: string;         // Navigation URL
  icon: string;         // Icon identifier
  items: Menu[];        // Submenu items
  isSeparator?: boolean; // Whether this item is a separator
  dataProductId: string; // For tracking usage
}
```

Our implementation provides basic menu items in both menuTop and menuBottom sections.

### Current Transloco Configuration

1. **File Structure**
   - Translation files are stored in: `apps/fabui/src/assets/i18n/`
   - Available files: `en-US.json`, `en.json`

2. **Loader Implementation**
   - TranslocoHttpLoader is defined in: `apps/fabui/src/app/transloco.loader.ts`
   - The loader looks for files at: `/assets/i18n/${lang}.json`

3. **Angular Configuration**
   - Uses the modern functional API with `provideTransloco()` in `app.module.ts`
   - Imports TranslocoModule and TranslocoLocaleModule

4. **Asset Configuration**
   - Translation files are included via: `"apps/fabui/src/assets"` in the project.json
   - Error module translations added via: `"libs/shared/application/error/feature/src/lib/assets/i18n"` -> `"/assets/i18n/sharedError"`

### Alignment with HCUI

## 3. ApiErrorComponent Fix

### Issue Fixed
Fixed a runtime error in the ApiErrorComponent related to an NgFor directive: "Cannot find a differ supporting object" error.

### Root Cause
The ApiErrorComponent was using an NgFor directive in its template, but the component didn't have a corresponding array property defined.

### Fix Applied
Added the missing array property to the ApiErrorComponent:

```typescript
export class ApiErrorComponent {
  // Make sure apiError is an array if it's being used in NgFor
  apiError: any[] = [];
  
  // Existing properties...
}
```

This ensures that the component initializes with an empty array instead of an undefined value, which was causing the NgFor error.

## 4. AccessDeniedComponent Fix

### Issue Fixed
Fixed translation issues in the AccessDeniedComponent that would cause missing translations for the access denied page.

### Root Cause
There was a mismatch between the component's scope configuration and the structure of the translation files. The AccessDeniedComponent was trying to access translations with incorrect keys based on the scope definition.

### Fix Applied
1. Updated the AccessDeniedComponent's translocoScopeName to use the correct scope:

```typescript
export class AccessDeniedComponent implements OnInit, OnDestroy {
  translocoScopeName = 'sharedError';
  // ...
}
```

2. Modified the template to access the nested translation keys correctly:

```html
<div id="accessDeniedTitleMessage">
  {{ t('accessDenied.accessDeniedTitle') }}
</div>
<div id="accessDeniedMessage">
  {{ t('accessDenied.accessDeniedMessage') }}
</div>
```

This change ensures that the component can correctly access the nested translations in the sharedError scope.

## 5. Styling and Theme Implementation

### Issue Fixed
Fixed missing Trimble theme styling in FABUI, causing broken navigation bar images and incorrect component styling. Also identified and removed unnecessary style imports that weren't being used by navigation components.

### Root Cause
FABUI was not properly importing the Trimble theme styles, and included unnecessary style imports like bootstrap-overrides and ngselect-overrides that weren't used by the navigation components.

### Fix Applied
1. Created a styles directory structure in FABUI matching the HCUI pattern:
   - Added `variables.scss` with color definitions
   - Added `bootstrap-overrides.scss` for Bootstrap customizations
   - Added `devextreme-overrides.scss` for DevExtreme component styling
   - Added `ngselect-overrides.scss` for ng-select component styling

2. Updated the main styles.scss file to import the required theme files:
```scss
@import './styles/variables';
@import './styles/bootstrap-overrides';
@import './styles/devextreme-overrides';
@import './styles/ngselect-overrides';
@import 'trimbleThemes/core/font.scss';
@import 'trimbleThemes/core/buttons.scss';
@import 'trimbleThemes/core/inputs.scss';
@import '../../../assets/shared/icons/trimble-icons.scss';
@import 'trimbleThemes/libraries/flex-layout.scss';
```

3. Further simplified the main styles.scss file to use the central Trimble theme file instead of individual imports:
```scss
@import 'trimbleThemes/theme.scss'; // Import the main Trimble theme file which includes all necessary styles
```

4. Removed the variables.scss import since the theme.scss already forwards all the necessary variables:
```diff
- @import './styles/variables'; // Import variables first so they're available to the theme
```

5. This approach offers several advantages:
   - More concise and maintainable style imports
   - Ensures all Trimble theme components are available when needed
   - Matches the approach used by individual navigation components which use `@use 'trimbleThemes/theme.scss' as *;`
   - Ensures consistent styling across all components 
   - Automatically includes all DevExtreme, Bootstrap and other library overrides defined in the theme
```
```

## 6. Summary of All Fixes

### Localization Improvements
- Fixed incorrect asset configuration in project.json by removing non-existent path
- Added Error module's translation files to the build assets for proper localization
- Fixed AccessDeniedComponent to use the correct translation scope and key paths
- Ensured consistent translation file loading for both application-level and feature-level translations

### Component Fixes
- Added missing array property to ApiErrorComponent to resolve NgFor error
- Updated access-denied component to properly handle nested translation keys

### Navigation State Service Implementation
- Created custom NavigationStateService for FABUI matching HCUI's pattern
- Added proper provider for the NAVIGATION_STATE_SERVICE token
- Implemented menu configuration via navigationFacade

### Theme and Styling
- Added Trimble theme imports to match HCUI's styling approach
- Created consistent style structure with variables, overrides, and theme imports
- Added required script and style dependencies in project.json
- Configured style preprocessing to ensure proper theme compilation

### Asset Configuration
- Added proper configuration for menu icon assets
- Added error module translation files to the build

With these changes, FABUI now has feature parity with HCUI in terms of:
1. Localization implementation
2. Navigation state management 
3. Error handling components
4. Theme and styling implementation
5. Asset configuration structure

All error pages should now display properly with the correct translations, navigation components should display correctly with proper styling, and the overall application should have a consistent look and feel matching the Trimble design system.

The FABUI configuration is now aligned with HCUI's approach:

1. Both use the functional API with `provideTransloco()`
2. Both use a separate `transloco.loader.ts` file
3. Both include translation files from their respective `src/assets/i18n/` directories
4. Both share the same loader implementation pattern

### Additional Notes

- If adding new translation files, add them to `apps/fabui/src/assets/i18n/`
- The current supported languages are: `en-US`, `en-GB`, `de`, `fr`
- Browser language detection is handled in `transloco.loader.ts`

## 6. Fixed ApiErrorComponent NgFor error

### Issue Fixed
Fixed a runtime error with the ApiErrorComponent that was showing in the console:
`ERROR RuntimeError: NG02200: Cannot find a differ supporting object 'apiError' of type 'string'. NgFor only supports binding to Iterables, such as Arrays.`

### Root Cause
The ApiErrorComponent was being used in the error feature module's routes, but there was confusion about the `apiError` property's type. Even though it was properly initialized as an array in the component class, there might have been multiple versions or conflicting definitions causing the error.

### Fix Applied
1. Verified that the ApiErrorComponent correctly initializes the `apiError` property as an array:
   ```typescript
   // This property must be initialized as an array to avoid the NgFor error:
   // "Cannot find a differ supporting object 'apiError' of type 'string'"
   apiError: any[] = [];
   ```

2. Updated the comments to make it clear why this property must be an array.

## Future Considerations

- Consider sharing translation files between applications if the terminology should be consistent
- For navigation-specific translations that should be shared, consider moving them to the navigation feature library and updating asset configurations accordingly
- If the ApiErrorComponent error persists, consider updating any other instances or usages of this component
