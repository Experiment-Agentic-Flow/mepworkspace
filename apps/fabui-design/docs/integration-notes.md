# FABUI Integration Notes

## Overview

This document summarizes the changes made to the `fabui` Angular application to integrate authentication (mep-authenticate), NgRx state management, Transloco-based localization, navigation state service, error handling, styling, and more.

---

## 1. Authentication Integration

### Added mep-authenticate config

- Created `mep-authenticate-data-access.config.ts` using environment variables for TPaaS, redirect, client ID, etc.
- Provided this config in `AppModule` via `SharedMepAuthenticateDataAccessModule.forRoot()`.

### Environment files

- Created/updated `environment.ts` and `environment.prod.ts` with required authentication config values.
- **Added a `type` property to both environment files** (`type: 'dev'` for development, `type: 'prod'` for production) to match the pattern used in HCUI. This property is now used to determine the environment type for DI tokens and endpoint selection.

### App shell/layout

- Updated `app.component.html` to use `<mep-layout>` and `<router-outlet>` for proper shell and routed content.
- Imported `SharedApplicationNavigationFeatureModule` to provide the shell and navigation components.

### Routing

- Updated `app.routes.ts` to redirect unauthenticated users to the login page and to use a `/home` route for post-login landing.
- Added an essential `apiError` route to match other applications in the workspace:
  ```typescript
  {
    path: 'apiError',
    loadChildren: () =>
      import('@hcworkspace/shared/application/error/feature').then((m) => m.SharedApplicationErrorFeatureModule),
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
    },
  }
  ```
- This route is crucial for consistent error handling throughout the application ecosystem.

### Home route navigation configuration

- The `/home` route now loads the `HomePageComponent` (formerly hello world), which uses the `HomeComponent` (formerly hello-world component).
- The sidebar is shown, the application icon is interactive, and Gainsight is hidden for the home route:
  ```typescript
  {
    path: 'home',
    loadComponent: () => import('./home-page.component').then(m => m.HomePageComponent),
    canActivate: [canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
    },
  },
  ```

### Effect-based post-login redirect

- FABUI uses an NgRx effect in the app to handle post-login redirection, matching the HCUI pattern.
- After successful login, the effect listens for `SetToken` and `LoginIsValid` actions from the shared mep-authenticate library. When either is dispatched, the effect checks for a `returnUrl` query parameter. If present, it redirects to that URL; otherwise, it redirects to `/home`.
- The shared library (`mep-authenticate`) is now fully decoupled from app-specific logic. No app-specific imports or references exist in the shared library. All redirect logic is handled in the app.
- This enables deep linking and a user-friendly post-login experience.

## 2. NgRx State Management

- **Store setup:**
  - Added minimal NgRx root state in `+state/app.reducer.ts`.
  - Imported `StoreModule.forRoot`, `EffectsModule.forRoot`, `StoreDevtoolsModule`, and `StoreRouterConnectingModule` in `AppModule`.
- **TypeScript compatibility:**
  - Fixed module errors in reducer file by ensuring an empty export.

## 3. Environment Tokens

- **Provided ENVIRONMENT_TYPE and ENVIRONMENT_REGION:**
  - Added providers in `AppModule` for `ENVIRONMENT_TYPE` and `ENVIRONMENT_REGION` using values from the environment file, as required by shared platform libraries.
  - **ENVIRONMENT_TYPE is now set using `environment.type`, matching the approach in HCUI.**

## 4. Logo Integration

### Change Implemented

- Created the image assets directory: `apps/fabui-design/src/assets/images/`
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

## 5. Localization (Transloco) Configuration

### Issue Fixed

We identified and fixed issues with the Transloco localization configuration in FABUI:

1. The application was trying to load translation files from a non-existent location, resulting in 404 errors for `/assets/i18n/en-US.json`.
2. Error module localization files were missing, causing missing translations on error pages.

### Root Cause

1. The `project.json` had an incorrect asset configuration that was attempting to load translation files from `libs/shared/application/navigation/feature/src/lib/i18n`, but this directory doesn't exist. Meanwhile, the correct translation files were already available in `apps/fabui-design/src/assets/i18n/`.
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

### Transloco Setup

- Added Transloco configuration and loader in `AppModule` (using `TranslocoHttpLoader`).
- Provided the `TRANSLOCO_TRANSPILER` using `DefaultTranspiler` to resolve DI errors.
- Created translation files:
  - `assets/i18n/en-US.json`: Full language-region specific translations
  - `assets/i18n/en.json`: Language-only fallback for simpler locale codes

### Current Transloco Configuration

1. **File Structure**

   - Translation files are stored in: `apps/fabui-design/src/assets/i18n/`
   - Available files: `en-US.json`, `en.json`

2. **Loader Implementation**

   - TranslocoHttpLoader is defined in: `apps/fabui-design/src/app/transloco.loader.ts`
   - The loader looks for files at: `/assets/i18n/${lang}.json`

3. **Angular Configuration**

   - Uses the modern functional API with `provideTransloco()` in `app.module.ts`
   - Imports TranslocoModule and TranslocoLocaleModule

4. **Asset Configuration**
   - Translation files are included via: `"apps/fabui-design/src/assets"` in the project.json
   - Error module translations added via: `"libs/shared/application/error/feature/src/lib/assets/i18n"` -> `"/assets/i18n/sharedError"`

### Locale vs. File Name Issue

- Fixed 404 error for missing translation files by providing language-only translation files (e.g., `en.json`) in addition to language-region specific files (e.g., `en-US.json`).
- This addresses an issue where the application would try to load `/assets/i18n/en.json` but only find `/assets/i18n/en-US.json`.

### Translation File Structure

- The base application uses the following translation namespaces:
  - Root level: Basic app-wide translations
  - `menu`: Navigation and sidebar-related translations
  - `takeoff.footer`: Footer-related translations including keyboard shortcuts

## 6. Navigation State Service Implementation

### Issue Fixed

Fixed an injection error for NAVIGATION_STATE_SERVICE that was preventing the navigation components from rendering properly.

### Root Cause

The FABUI application was using the SharedApplicationNavigationFeatureModule which requires a provider for the NAVIGATION_STATE_SERVICE injection token, but this provider wasn't defined in the app module.

### Fix Applied

1. Created a NavigationStateService implementation in FABUI that implements the required StateService interface:

   - Created `apps/fabui-design/src/app/module-services/navigation-state.service.ts`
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
  menuTop: Menu[]; // Menu items displayed at the top of the navigation
  menuBottom: Menu[]; // Menu items displayed at the bottom of the navigation
  noMenuMessage?: string; // Optional message when no menu items are available
}

interface Menu {
  id: string; // Unique identifier for the menu item
  text: string; // Display text
  link: string; // Navigation URL
  icon: string; // Icon identifier
  items: Menu[]; // Submenu items
  isSeparator?: boolean; // Whether this item is a separator
  dataProductId: string; // For tracking usage
}
```

Our implementation provides basic menu items in both menuTop and menuBottom sections.

## 7. Component Cleanup and Naming

- **Removed nx-welcome component** as it is not needed in the application.
- **Renamed hello world components:**
  - `hello-world.component.ts` → `home.component.ts` (selector: `fabui-home`)
  - `hello-world-page.component.ts` → `home-page.component.ts` (selector: `fabui-home-page`)
  - All references and route configuration updated accordingly.

## 8. Error Handling Components

### ApiErrorComponent Fix

Fixed a runtime error in the ApiErrorComponent related to an NgFor directive: "Cannot find a differ supporting object" error.

#### Root Cause

The ApiErrorComponent was using an NgFor directive in its template, but the component didn't have a corresponding array property defined.

#### Fix Applied

Added the missing array property to the ApiErrorComponent:

```typescript
export class ApiErrorComponent {
  // Make sure apiError is an array if it's being used in NgFor
  apiError: any[] = [];

  // Existing properties...
}
```

This ensures that the component initializes with an empty array instead of an undefined value, which was causing the NgFor error.

### AccessDeniedComponent Fix

Fixed translation issues in the AccessDeniedComponent that would cause missing translations for the access denied page.

#### Root Cause

There was a mismatch between the component's scope configuration and the structure of the translation files. The AccessDeniedComponent was trying to access translations with incorrect keys based on the scope definition.

#### Fix Applied

1. Updated the AccessDeniedComponent's translocoScopeName to use the correct scope:

```typescript
export class AccessDeniedComponent implements OnInit, OnDestroy {
  translocoScopeName = 'sharedError';
  // ...
}
```

2. Modified the template to access the nested translation keys correctly:

```html
<div id="accessDeniedTitleMessage">{{ t('accessDenied.accessDeniedTitle') }}</div>
<div id="accessDeniedMessage">{{ t('accessDenied.accessDeniedMessage') }}</div>
```

This change ensures that the component can correctly access the nested translations in the sharedError scope.

## 9. Styling and Theme Implementation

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

## 10. DevExtreme License Configuration

- **License Key Setup:**
  - DevExtreme requires a valid license key starting with version 23.2.
  - The license key is accessed through the `DEVEXTREME_LICENSE_KEY` environment variable.
  - During development, set this environment variable in your terminal before serving the app:
    ```powershell
    $env:DEVEXTREME_LICENSE_KEY="your-license-key-here"
    ```
  - For VS Code debugging, the key is specified in the launch configuration (`.vscode/launch.json`).
- **License Validation:**
  - License validation occurs through the `validateDevExtremeLicense()` function imported from 'devextreme-validator'.
  - This function is called in the app component immediately before the `@Component` declaration.
  - The setup script `setup-dx.mjs` creates the necessary license file during installation.

## 11. Environment Configuration Updates

- **consumerKey and productId:**
  - Updated `environment.ts` to use the same `consumerKey` and `productId` values as the hcui app for development/testing.
  - **Note:** These values are temporary and must be changed when fabui is registered as its own OpenID application.
  - Added an inline comment in `environment.ts` to clarify this requirement.

## 12. Summary of All Fixes

### Localization Improvements

- Fixed incorrect asset configuration in project.json by removing non-existent path
- Added Error module's translation files to the build assets for proper localization
- Fixed AccessDeniedComponent to use the correct translation scope and key paths
- Ensured consistent translation file loading for both application-level and feature-level translations

### Component Fixes

- Added missing array property to ApiErrorComponent to resolve NgFor error
- Updated access-denied component to properly handle nested translation keys
- Removed nx-welcome component and renamed hello-world to home

### Navigation State Service Implementation

- Created custom NavigationStateService for FABUI matching HCUI's pattern
- Added proper provider for the NAVIGATION_STATE_SERVICE token
- Implemented menu configuration via navigationFacade

### Authentication and Routing

- Added proper authentication configuration
- Implemented effect-based post-login redirect system
- Ensured the shared library (mep-authenticate) is decoupled from app-specific logic
- Added necessary error routes and home route with proper navigation configuration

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
6. Authentication flow and post-login redirect
7. Environment configuration

All error pages should now display properly with the correct translations, navigation components should display correctly with proper styling, and the overall application should have a consistent look and feel matching the Trimble design system.

## 13. Future Considerations

- Consider sharing translation files between applications if the terminology should be consistent
- For navigation-specific translations that should be shared, consider moving them to the navigation feature library and updating asset configurations accordingly
- If the ApiErrorComponent error persists, consider updating any other instances or usages of this component

## 14. Removed Legacy Hello-World Components

### Issue Fixed

Removed unused legacy hello-world components that were no longer needed after the application restructuring.

### Implementation Details

- Deleted `apps/fabui-design/src/app/hello-world.component.ts`
- Deleted `apps/fabui-design/src/app/hello-world-page.component.ts`

### Reason for Removal

These components were previously renamed to `home.component.ts` and `home-page.component.ts` respectively, and the old files were left in the codebase accidentally. The application now correctly uses the home components:

- The `/home` route loads the `HomePageComponent`, which uses the `HomeComponent`
- As documented earlier in these notes, the hello-world components were renamed but the old files weren't deleted:
  - `hello-world.component.ts` → `home.component.ts` (selector: `fabui-home`)
  - `hello-world-page.component.ts` → `home-page.component.ts` (selector: `fabui-home-page`)

This cleanup removes redundant code and reduces confusion by eliminating files that are no longer referenced by the application.

## 15. BOM Panel Detached Window Route Configuration

### Issue Fixed

Fixed an issue where clicking the "Open in new window" button (window_dock_undock icon) in the BOM panel would redirect to the home page instead of opening the detached BOM panel window.

### Root Cause

The `/bom-detached` route was missing from the `fabui-design` app's routing configuration (`apps/fabui-design/src/app/app.routes.ts`). When the detach button tried to open `/bom-detached?detached=true&panel=bom`, Angular couldn't find the route and redirected to the default route (home).

### Fix Applied

Added the `/bom-detached` route to `apps/fabui-design/src/app/app.routes.ts`:

```typescript
{
  path: 'bom-detached',
  loadComponent: () =>
    import('libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/components/bom-detached-page/bom-detached-page.component').then(
      (m) => m.BomDetachedPageComponent
    ),
  canActivate: [canActivateWithValidAuthentication],
  data: {
    topBarElements: {
      isToggleAndTitleHidden: true,
      isApplicationIconInteractive: false,
      isGainsightHidden: true,
      isUserSettingsHidden: true,
    },
    isSidebarShown: false,
  },
}
```

### Important Configuration Requirements

1. **Route Path**: Must be exactly `/bom-detached` to match the URL generated in `bom-panel.component.ts` `detachPanel()` method
2. **Component Path**: For `fabui-design` app, the component is located at:
   - `libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/components/bom-detached-page/bom-detached-page.component`
3. **Authentication**: Route requires `canActivateWithValidAuthentication` guard
4. **Layout Configuration**: Route data hides top bar and sidebar for clean detached window experience
5. **App Component**: `app.component.ts` must exclude `/bom-detached` from showing the main layout (already configured)
6. **Auth Redirect Effects**: `AuthRedirectEffects` must include `/bom-detached` in `noRedirectRoutes` array (already configured)

### Related Files

- Route configuration: `apps/fabui-design/src/app/app.routes.ts`
- Component: `libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/components/bom-detached-page/bom-detached-page.component.ts`
- BOM Panel: `libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/components/bom-panel/bom-panel.component.ts`
- Auth redirect: `apps/fabui-design/src/app/+state/auth-redirect.effects.ts`
- Documentation: `libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/components/bom-panel/README.md`

### Note for Future Development

When adding the BOM panel feature to other apps (like `fabui`), ensure the `/bom-detached` route is configured with the correct component import path for that app. The `fabui` app already has this route configured pointing to `libs/fabui-design/sandbox/feature/src/lib/components/detached-bom-page/detached-bom-page.component`.

## 16. Fixed Logout Functionality

### Issue Fixed

Fixed an issue with the logout functionality where the logout process was hanging instead of properly redirecting to the login screen.

### Root Cause

The logout URL in the environment configuration was incorrectly pointing back to the application's logout route (`http://localhost:4200/logout`), creating a circular reference:

1. The user clicks logout
2. The application navigates to the /logout route which shows the LogoutComponent
3. The logout effect tries to redirect to the external TPaaS logout URL with a post-logout redirect back to the application's logout URL
4. This creates an infinite loop where the app keeps redirecting between its own logout component and the external TPaaS logout endpoint

### Fix Applied

Updated the `logoutUrl` in both environment files to point directly to the TPaaS logout endpoint instead of back to the application:

1. Development environment (`environment.ts`):

```diff
- logoutUrl: 'http://localhost:4200/logout',
+ logoutUrl: 'https://stage.id.trimblecloud.com/logout',
```

2. Production environment (`environment.prod.ts`):

```diff
- logoutUrl: 'https://your-production-domain.com/logout',
+ logoutUrl: 'https://id.trimblecloud.com/logout',
```

### Implementation Details

- The fixed configuration properly follows the TPaaS logout flow
- After logout, the user is redirected to the login page as expected
- This matches the behavior in other applications like HCUI
- The logout process now works correctly with the proper redirect to the login page
