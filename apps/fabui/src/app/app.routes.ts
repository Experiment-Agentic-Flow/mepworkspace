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
import { provideWorkPackagesState } from '@hcworkspace/fabui/work-packages/data-access';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { modusPreloadResolver } from './module-services/modus-preload.resolver';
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
    loadComponent: () => import('@hcworkspace/fabui/projects/feature').then((m) => m.ProjectListPageComponent),
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    resolve: { modusReady: modusPreloadResolver },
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
    loadComponent: () => import('@hcworkspace/fabui/projects/feature').then((m) => m.ProjectDetailsPageComponent),
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    resolve: { modusReady: modusPreloadResolver },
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
    loadComponent: () => import('@hcworkspace/fabui/projects/feature').then((m) => m.ProjectWizardPageComponent),
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    resolve: { modusReady: modusPreloadResolver },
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
    loadComponent: () => import('@hcworkspace/fabui/projects/feature').then((m) => m.ProjectEditorPageComponent),
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    resolve: { modusReady: modusPreloadResolver },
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
    loadComponent: () => import('@hcworkspace/fabui/viewer3D/feature').then((m) => m.Viewer3DComponent),
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    resolve: { modusReady: modusPreloadResolver },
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
    loadComponent: () => import('@hcworkspace/fabui/viewer3D/feature').then((m) => m.DetachedBOMPanelComponent),
    // Detached route uses opener-aware auth to avoid login redirect race in popup windows.
    canActivate: [canCaptureReturnUrl, canActivateDetachedBom],
    canDeactivate: [canDeactivateDetachedBomStay],
    resolve: { modusReady: modusPreloadResolver },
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

    },
  },
  {
    path: 'settings',
    loadComponent: () => import('@hcworkspace/fabui/settings/feature').then((m) => m.SettingsPageComponent),
    canActivate: [canCaptureReturnUrl, canActivateWithValidAuthentication],
    resolve: { modusReady: modusPreloadResolver },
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
