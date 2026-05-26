import { Route } from '@angular/router';
import {
  LoginComponent,
  LogoutComponent,
  canActivateWithValidAuthentication,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { CustomerResolverService } from '@hcworkspace/shared/platform/mep-license/feature';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { canActivateApiErrorForAuthCallback } from './guards/auth-callback-error.guard';
import { canActivateDetachedBom } from './guards/detached-bom-auth.guard';
import { canDeactivateDetachedBomStay } from './guards/detached-bom-stay.guard';
import { canActivateDetachedLoginRedirect } from './guards/detached-login-redirect.guard';
import { canCaptureReturnUrl } from './guards/return-url.guard';
import { menuType } from './menu/menu-type';
import { MepCustomerComponent } from './mep-customer/mep-customer.component';
import {
  MODUS_DETACHED_BOM_PRELOAD_COMPONENTS,
  MODUS_PROJECTS_DETAILS_PRELOAD_COMPONENTS,
  MODUS_PROJECTS_EDITOR_PRELOAD_COMPONENTS,
  MODUS_PROJECTS_LIST_PRELOAD_COMPONENTS,
  MODUS_PROJECTS_WIZARD_PRELOAD_COMPONENTS,
  MODUS_SETTINGS_PRELOAD_COMPONENTS,
  MODUS_VIEWER_3D_PRELOAD_COMPONENTS,
} from './module-services/modus-preload.service';

import {
  ProjectDetailsPageComponent,
  ProjectEditorPageComponent,
  ProjectListPageComponent,
  ProjectWizardPageComponent,
} from '@hcworkspace/fabui/projects/feature';
import { provideWorkPackagesState } from '@hcworkspace/fabui/work-packages/data-access';
import {
  DetachedBOMPanelComponent,
  //Viewer3DPageComponent,
  Viewer3DComponent,
} from '@hcworkspace/fabui/viewer3D/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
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
    path: 'customers',
    component: MepCustomerComponent,
    canActivate: [canActivateWithValidAuthentication],
    resolve: { CustomerResolverService },
    data: {
      breadcrumb: { skip: true },
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [canActivateDetachedLoginRedirect],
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
    canActivate: [canActivateDetachedLoginRedirect],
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
    },
  },
  {
    path: 'apiError',
    canActivate: [canActivateApiErrorForAuthCallback],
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
      modusPreload: MODUS_PROJECTS_LIST_PRELOAD_COMPONENTS,
    },
  },
  {
    path: 'work-packages',
    loadComponent: () =>
      import('@hcworkspace/fabui/work-packages/feature').then((m) => m.WorkPackagesComponent),
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    title: 'Work Packages',
    providers: [provideWorkPackagesState()],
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
    path: 'projects/:projectId/work-packages',
    loadComponent: () =>
      import('@hcworkspace/fabui/work-packages/feature').then((m) => m.WorkPackagesByProjectComponent),
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    title: 'Work Packages',
    providers: [provideWorkPackagesState()],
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
      modusPreload: MODUS_PROJECTS_DETAILS_PRELOAD_COMPONENTS,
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
      modusPreload: MODUS_PROJECTS_WIZARD_PRELOAD_COMPONENTS,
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
      modusPreload: MODUS_PROJECTS_EDITOR_PRELOAD_COMPONENTS,
    },
  },
  {
    path: '3Dviewer',
    loadComponent: () => Viewer3DComponent,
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
      modusPreload: MODUS_VIEWER_3D_PRELOAD_COMPONENTS,
    },
  },
  {
    path: 'detached-bom',
    loadComponent: () => DetachedBOMPanelComponent,
    // Detached route uses opener-aware auth to avoid login redirect race in popup windows.
    canActivate: [canCaptureReturnUrl, canActivateDetachedBom],
    canDeactivate: [canDeactivateDetachedBomStay],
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
      layout: 'minimal',
      modusPreload: MODUS_DETACHED_BOM_PRELOAD_COMPONENTS,
    },
  },
  {
    path: 'settings',
    loadComponent: () => import('@hcworkspace/fabui/settings/feature').then((m) => m.SettingsPageComponent),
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
      modusPreload: MODUS_SETTINGS_PRELOAD_COMPONENTS,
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
