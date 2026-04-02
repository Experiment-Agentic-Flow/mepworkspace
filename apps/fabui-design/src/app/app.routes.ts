import { Route } from '@angular/router';
import {
  LoginComponent,
  LogoutComponent,
  canActivateWithValidAuthentication,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { CustomerResolverService } from '@hcworkspace/shared/platform/mep-license/feature';
import { RedirectComponent, canDeactivate } from '@hcworkspace/shared/utilities/routing';
import { canActivateDetachedBom } from './guards/detached-bom-auth.guard';
import { canDeactivateDetachedBomStay } from './guards/detached-bom-stay.guard';
import { canActivateDetachedLoginRedirect } from './guards/detached-login-redirect.guard';
import { canActivateAfterSessionValidation } from './guards/session-validation.guard';
import { menuType } from './menu/menu-type';
import { MepCustomerComponent } from './mep-customer/mep-customer.component';

export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home',
  },
  {
    path: 'customers',
    component: MepCustomerComponent,
    canActivate: [canActivateAfterSessionValidation, canActivateWithValidAuthentication],
    resolve: { CustomerResolverService },
    data: {
      breadcrumb: { skip: true },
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
    canActivate: [canActivateAfterSessionValidation, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: ['home'],
    },
  },
  {
    path: 'work-packages',
    loadComponent: () =>
      import('@hcworkspace/fabui-design/work-packages/feature').then((m) => m.WorkPackagesPageComponent),
    canActivate: [canActivateAfterSessionValidation, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: ['workPackages'],
    },
  },
  {
    path: 'projects',
    loadComponent: () => import('@hcworkspace/fabui-design/projects/feature').then((m) => m.ProjectsPageComponent),
    canActivate: [canActivateAfterSessionValidation, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: ['projects'],
    },
  },
  {
    path: 'projects/create',
    loadComponent: () =>
      import('@hcworkspace/fabui-design/projects/feature').then((m) => m.CreateProjectWizardPageComponent),
    canActivate: [canActivateAfterSessionValidation, canActivateWithValidAuthentication],
    canDeactivate: [canDeactivate],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: ['projects'],
    },
  },
  {
    path: 'projects/:slug',
    loadComponent: () => import('@hcworkspace/fabui-design/projects/feature').then((m) => m.ProjectDetailsComponent),
    canActivate: [canActivateAfterSessionValidation, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: ['projects'],
    },
  },
  {
    path: 'projects/:slug/settings',
    loadComponent: () => import('@hcworkspace/fabui-design/projects/feature').then((m) => m.ProjectSettingsComponent),
    canActivate: [canActivateAfterSessionValidation, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: ['projects'],
    },
  },
  {
    path: 'settings',
    loadComponent: () => import('@hcworkspace/fabui-design/settings/feature').then((m) => m.SettingsPageComponent),
    canActivate: [canActivateAfterSessionValidation, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: ['settings'],
    },
  },
  {
    path: 'viewer-3d',
    loadComponent: () => import('@hcworkspace/fabui-design/viewer-3d/feature').then((m) => m.Viewer3dPageComponent),
    canActivate: [canActivateAfterSessionValidation, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: ['viewer3d'],
    },
  },
  {
    path: 'focus',
    loadComponent: () => import('@hcworkspace/fabui-design/focus/feature').then((m) => m.FocusPageComponent),
    canActivate: [canActivateAfterSessionValidation, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: ['focus'],
    },
  },
  {
    path: 'dev/viewer-3d',
    loadComponent: () => import('@hcworkspace/fabui-design/viewer-3d/feature').then((m) => m.Viewer3dPageComponent),
    canActivate: [canActivateAfterSessionValidation, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: ['viewer3d'],
    },
  },
  {
    path: 'dev/ui-components',
    loadComponent: () => import('@hcworkspace/fabui-design/shared/feature').then((m) => m.UiComponentsDemoComponent),
    canActivate: [canActivateAfterSessionValidation, canActivateWithValidAuthentication],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: ['uiComponentsDemo'],
    },
  },
  {
    path: 'bom-detached',
    loadComponent: () => import('@hcworkspace/fabui-design/viewer-3d/feature').then((m) => m.BomDetachedPageComponent),
    // Detached route uses opener-aware auth to avoid login redirect race in popup windows.
    canActivate: [canActivateDetachedBom],
    canDeactivate: [canDeactivateDetachedBomStay],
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
];
