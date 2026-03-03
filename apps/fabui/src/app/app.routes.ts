import { Route } from '@angular/router';
import {
  LoginComponent,
  LogoutComponent,
  canActivateWithValidAuthentication,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { menuType } from './menu/menu-type';
import { canCaptureReturnUrl } from './guards/return-url.guard';

//---
import { ProjectListPageComponent } from '@hcworkspace/fabui/projects/feature';
import { ProjectDetailsPageComponent } from '@hcworkspace/fabui/projects/feature';
import { ProjectWizardPageComponent } from '@hcworkspace/fabui/projects/feature';
import { ProjectEditorPageComponent } from '@hcworkspace/fabui/projects/feature';
//import { Viewer3DPageComponent } from '@hcworkspace/fabui/viewer3D/feature';
//---

export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home',
  },
  {
    path: 'externalRedirect',
    component: RedirectComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
    },
  },
  {
    path: 'login',
    component: LoginComponent,
    // Note: After successful login, FABUI should redirect to the 'returnUrl' query param if present, otherwise to 'home'.
    // This matches the HCUI pattern and supports deep linking.
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
    },
  },
  {
    path: 'login/:code',
    component: LoginComponent,
    // Note: After successful login, FABUI should redirect to the 'returnUrl' query param if present, otherwise to 'home'.
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
    },
  },
  {
    path: 'logout',
    component: LogoutComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
      redirectUrl: '/login',
    },
  },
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
  },
  {
    path: 'home',
    loadComponent: () => import('./home-page.component').then((m) => m.HomePageComponent),
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
    },
  },
  {
    path: 'projects',
    loadComponent: () => ProjectListPageComponent,
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
    },
  },
  {
    path: 'projects/:projectId',
    loadComponent: () => ProjectDetailsPageComponent,
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
    },
  },
  {
    path: 'projects/new/wizard',
    loadComponent: () => ProjectWizardPageComponent,
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
    },
  },
  {
    path: 'projects/:projectId/editor',
    loadComponent: () => ProjectEditorPageComponent,
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
    },
  },
  {
    path: '3Dviewer',
    loadComponent: () =>
      import('libs/fabui/viewer-3d/feature/src/lib/components/viewer-3d/viewer-3d.component').then(
        (m) => m.Viewer3DComponent
      ),
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
    },
  },
  {
    path: 'detached-bom',
    loadComponent: () =>
      import('libs/fabui/viewer-3d/feature/src/lib/components/viewer-3d/side-panel/detached-bom-panel/detached-bom-panel.component').then(
        (m) => m.DetachedBOMPanelComponent
      ),
    // Authentication required but token synced from parent window in background
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
        isUserMenuHidden: true,
        isNotificationHidden: true,
        isBreadcrumbHidden: true,
      },
      isSidebarShown: false,
      isNavigationHidden: true,
      isMenuHidden: true,
      layout: 'minimal'
    },
  },
  {
    path: 'sandbox/viewer-3d',
    loadComponent: () =>
      import('libs/fabui/sandbox/feature/src/lib/components/viewer-3d/viewer-3d-page.component').then(
        (m) => m.Viewer3dPageComponent
      ),
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
    },
  },
];
