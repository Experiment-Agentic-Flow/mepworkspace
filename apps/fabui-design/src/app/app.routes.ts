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
    },
  },
  {
    path: 'projects',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/projects-demo/projects-demo-page.component').then(
        (m) => m.ProjectsDemoPageComponent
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
    },
  },
  {
    path: 'projects/create',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/create-project-wizard/create-project-wizard-page.component').then(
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
    },
  },
  {
    path: 'projects/:slug',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/project-details/project-details.component').then(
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
    },
  },
  {
    path: 'projects/:slug/settings',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/project-settings/project-settings.component').then(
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
    },
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/settings/settings-page.component').then(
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
    },
  },
  {
    path: 'viewer-3d',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/viewer-3d-page.component').then(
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
    },
  },
  {
    path: 'dev/viewer-3d',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/viewer-3d-page.component').then(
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
    },
  },
  {
    path: 'dev/ui-components',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/ui-components-demo/ui-components-demo.component').then(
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
    },
  },
  // Legacy sandbox routes - kept for backward compatibility
  {
    path: 'sandbox/projects/create',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/create-project-wizard/create-project-wizard-page.component').then(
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
    },
  },
  // Legacy sandbox routes - kept for backward compatibility
  {
    path: 'sandbox/projects',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/projects-demo/projects-demo-page.component').then(
        (m) => m.ProjectsDemoPageComponent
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
    },
  },
  {
    path: 'sandbox/projects/:slug',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/project-details/project-details.component').then(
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
    },
  },
  {
    path: 'sandbox/projects/:slug/settings',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/project-settings/project-settings.component').then(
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
    },
  },
  // Legacy sandbox routes - kept for backward compatibility
  {
    path: 'sandbox/settings',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/settings/settings-page.component').then(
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
    },
  },
  // Legacy sandbox routes - kept for backward compatibility
  {
    path: 'sandbox/viewer-3d',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/viewer-3d-page.component').then(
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
    },
  },
  {
    path: 'sandbox/ui-components',
    loadComponent: () =>
      import('libs/fabui-design/sandbox/feature/src/lib/components/ui-components-demo/ui-components-demo.component').then(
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
    },
  },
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
  },
];
