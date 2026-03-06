import { Route } from '@angular/router';
import {
  LoginComponent,
  LogoutComponent,
  canActivateWithValidAuthentication,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { RedirectComponent, canDeactivate } from '@hcworkspace/shared/utilities/routing';
import { menuType } from './menu/menu-type';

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
    canActivate: [canActivateWithValidAuthentication],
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
      import('@hcworkspace/fabui-design/work-packages/feature').then(
        (m) => m.WorkPackagesPageComponent
      ),
    canActivate: [canActivateWithValidAuthentication],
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
    loadComponent: () =>
      import('@hcworkspace/fabui-design/projects/feature').then(
        (m) => m.ProjectsPageComponent
      ),
    canActivate: [canActivateWithValidAuthentication],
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
      import('@hcworkspace/fabui-design/projects/feature').then(
        (m) => m.CreateProjectWizardPageComponent
      ),
    canActivate: [canActivateWithValidAuthentication],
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
    loadComponent: () =>
      import('@hcworkspace/fabui-design/projects/feature').then(
        (m) => m.ProjectDetailsComponent
      ),
    canActivate: [canActivateWithValidAuthentication],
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
    loadComponent: () =>
      import('@hcworkspace/fabui-design/projects/feature').then(
        (m) => m.ProjectSettingsComponent
      ),
    canActivate: [canActivateWithValidAuthentication],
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
    loadComponent: () =>
      import('@hcworkspace/fabui-design/settings/feature').then(
        (m) => m.SettingsPageComponent
      ),
    canActivate: [canActivateWithValidAuthentication],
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
    loadComponent: () =>
      import('@hcworkspace/fabui-design/viewer-3d/feature').then(
        (m) => m.Viewer3dPageComponent
      ),
    canActivate: [canActivateWithValidAuthentication],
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
    loadComponent: () =>
      import('@hcworkspace/fabui-design/focus/feature').then(
        (m) => m.FocusPageComponent
      ),
    canActivate: [canActivateWithValidAuthentication],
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
    loadComponent: () =>
      import('@hcworkspace/fabui-design/viewer-3d/feature').then(
        (m) => m.Viewer3dPageComponent
      ),
    canActivate: [canActivateWithValidAuthentication],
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
    loadComponent: () =>
      import('@hcworkspace/fabui-design/shared/feature').then(
        (m) => m.UiComponentsDemoComponent
      ),
    canActivate: [canActivateWithValidAuthentication],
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
    loadComponent: () =>
      import('@hcworkspace/fabui-design/viewer-3d/feature').then(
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
  },
];
