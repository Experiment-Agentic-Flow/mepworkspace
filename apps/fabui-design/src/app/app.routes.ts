import { inject } from '@angular/core';
import { CanActivateFn, Route, Router } from '@angular/router';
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
import { canCaptureReturnUrl } from './guards/return-url.guard';
import { environment } from '../environments/environment';
import { menuType } from './menu/menu-type';
import { MepCustomerComponent } from './mep-customer/mep-customer.component';
import { FeatureFlagKey, FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';

const authGuards = environment.localAuthBypass ? [] : [canActivateWithValidAuthentication];
const appAuthGuards = [canCaptureReturnUrl, ...authGuards];

const canActivateFeature =
  (key: FeatureFlagKey): CanActivateFn =>
  () => {
    const featureVisibility = inject(FeatureVisibilityService);
    return featureVisibility.isVisible(key)() ? true : inject(Router).createUrlTree(['/home']);
  };

export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home',
  },
  {
    path: 'customers',
    component: MepCustomerComponent,
    canActivate: authGuards,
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
    redirectTo: 'login',
  },
  {
    path: 'home',
    loadComponent: () => import('./home-page.component').then((m) => m.HomePageComponent),
    canActivate: [...appAuthGuards, canActivateFeature('homePage')],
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
    canActivate: [...appAuthGuards, canActivateFeature('workPackagesPage')],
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
    path: 'workshop-overview',
    loadComponent: () =>
      import('@hcworkspace/fabui-design/work-packages/feature').then((m) => m.WorkshopOverviewPageComponent),
    canActivate: [...appAuthGuards, canActivateFeature('workshopOverview')],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: ['workshopOverview'],
    },
  },
  {
    path: 'shop',
    loadComponent: () => import('@hcworkspace/fabui-design/shop-floor/feature').then((m) => m.ShopFloorPageComponent),
    canActivate: [...appAuthGuards, canActivateFeature('shopFloor')],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
      menuType: menuType.home,
      menuItemIds: [],
    },
  },
  {
    path: 'projects',
    loadComponent: () => import('@hcworkspace/fabui-design/projects/feature').then((m) => m.ProjectsPageComponent),
    canActivate: [...appAuthGuards, canActivateFeature('projectsPage')],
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
    canActivate: [...appAuthGuards, canActivateFeature('projectsPage'), canActivateFeature('projectCreate')],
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
    path: 'projects/:id',
    loadComponent: () => import('@hcworkspace/fabui-design/projects/feature').then((m) => m.ProjectDetailsComponent),
    canActivate: [...appAuthGuards, canActivateFeature('projectsPage')],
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
    path: 'projects/:id/settings',
    loadComponent: () => import('@hcworkspace/fabui-design/projects/feature').then((m) => m.ProjectSettingsComponent),
    canActivate: [...appAuthGuards, canActivateFeature('projectsPage'), canActivateFeature('projectSettings')],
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
    canActivate: [...appAuthGuards, canActivateFeature('settingsPage')],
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
    canActivate: [...appAuthGuards, canActivateFeature('viewer3d')],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: [],
    },
  },
  {
    path: 'focus',
    loadComponent: () => import('@hcworkspace/fabui-design/focus/feature').then((m) => m.FocusPageComponent),
    canActivate: [...appAuthGuards, canActivateFeature('focus')],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: [],
    },
  },
  {
    // Shop-context focus view: same component as /focus but no sidebar,
    // URL starts with /shop so the layout keeps the shop worker avatar and hides side nav.
    path: 'shop-focus',
    loadComponent: () => import('@hcworkspace/fabui-design/focus/feature').then((m) => m.FocusPageComponent),
    canActivate: [...appAuthGuards, canActivateFeature('focus')],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
      menuType: menuType.home,
      menuItemIds: [],
    },
  },
  {
    path: 'dev/viewer-3d',
    loadComponent: () => import('@hcworkspace/fabui-design/viewer-3d/feature').then((m) => m.Viewer3dPageComponent),
    canActivate: [...appAuthGuards, canActivateFeature('viewer3d')],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: true,
      menuType: menuType.home,
      menuItemIds: [],
    },
  },
  {
    path: 'dev/ui-components',
    loadComponent: () => import('@hcworkspace/fabui-design/shared/feature').then((m) => m.UiComponentsDemoComponent),
    canActivate: [...appAuthGuards, canActivateFeature('uiComponentsDemo')],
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
    canActivate: [canCaptureReturnUrl, canActivateDetachedBom, canActivateFeature('viewer3d')],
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
