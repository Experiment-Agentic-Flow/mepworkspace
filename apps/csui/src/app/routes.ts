import { Routes } from '@angular/router';
import { LoginComponent } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  canActivateWithValidAuthentication,
  LogoutComponent,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { canActivateWithValidSelectedCustomerRegionAndAcceptedTerms } from '@hcworkspace/shared/application/guard/data-access';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { UserSettingsComponent } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { ProjectIdGuard, ShopGuard } from '@hcworkspace/shared/hvac/standards/data-access';
import {
  HvacProjectsComponent,
  MaterialsComponent,
  ShellComponent,
  StandardsComponent,
  UnderConstructionComponent,
} from '@hcworkspace/shared/hvac/standards/feature';
import { canActivateWithFeatureFlag } from '@hcworkspace/shared/legacy/utils-common';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/platform/mep-license/feature';
import { ProjectsResolverService } from '@hcworkspace/shared/platform/projects/feature';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { menuType } from './menu/menu-type';

export const routes: Routes = [
  {
    path: 'externalRedirect',
    component: RedirectComponent,
    data: {
      breadcrumb: { skip: true },
      topBarElements: <TopBarElements>{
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
    data: {
      breadcrumb: { skip: true },
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
    },
  },
  {
    path: 'login/:code',
    component: LoginComponent,
    data: {
      breadcrumb: { skip: true },
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
    },
  },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    component: ShellComponent,
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithFeatureFlag,
    ],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      featureFlagGuard: {
        name: 'CSUI_ShowSiteUnderConstruction',
        redirectTo: 'underconstruction',
        useDefaultRedirect: false,
      },
      menuType: menuType.home,
      //menuItemIds: ['menuCompanyHVAC'], The menu item ids is disabled since the user cannot navigate from the menu to the home page (since parent items cannot be navigated to)
    },
  },
  {
    path: 'materials',
    component: MaterialsComponent,
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithFeatureFlag,
      ShopGuard,
    ],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      featureFlagGuard: {
        name: 'CSUI_ShowSiteUnderConstruction',
        redirectTo: 'underconstruction',
        useDefaultRedirect: false,
      },
      menuType: menuType.home,
      menuItemIds: ['menuMaterials'],
    },
  },
  {
    path: 'standards',
    component: StandardsComponent,
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithFeatureFlag,
      ShopGuard,
    ],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      featureFlagGuard: {
        name: 'CSUI_ShowSiteUnderConstruction',
        redirectTo: 'underconstruction',
        useDefaultRedirect: false,
      },
      menuType: menuType.home,
      menuItemIds: ['menuStandards'],
    },
  },
  {
    path: 'projects',
    component: HvacProjectsComponent,
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithFeatureFlag,
      ShopGuard,
    ],
    resolve: { data: ProjectsResolverService },
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      featureFlagGuard: {
        name: 'CSUI_ShowSiteUnderConstruction',
        redirectTo: 'underconstruction',
        useDefaultRedirect: false,
      },
      menuType: menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'projects/:projectId/standards',
    component: StandardsComponent,
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithFeatureFlag,
      ShopGuard,
      ProjectIdGuard,
    ],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      featureFlagGuard: {
        name: 'CSUI_ShowSiteUnderConstruction',
        redirectTo: 'underconstruction',
        useDefaultRedirect: false,
      },
      menuType: menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'underconstruction',
    component: UnderConstructionComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: 'logout',
    component: LogoutComponent,
    data: {
      topBarElements: {
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: 'eula',
    loadChildren: () =>
      import('@hcworkspace/shared/platform/terms-of-service/feature').then((m) => m.SharedTermsOfServiceFeatureModule),
    data: {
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
    path: 'customers',
    canActivate: [canActivateWithValidAuthentication],
    component: MepCustomerComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      } as TopBarElements,
      isSidebarShown: false,
    },
    resolve: { CustomerResolverService },
  },
  {
    path: 'region',
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/shared/application-settings/feature').then((m) => m.SharedApplicationSettingsFeatureModule),
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: 'usersettings',
    canActivate: [canActivateWithValidAuthentication, canActivateWithFeatureFlag],
    component: UserSettingsComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      } as TopBarElements,
      isSidebarShown: false,
      featureFlagGuard: {
        name: 'CSUI_ShowSiteUnderConstruction',
        redirectTo: 'underconstruction',
        useDefaultRedirect: false,
      },
    },
  },
  {
    path: 'apiError',
    loadChildren: () =>
      import('@hcworkspace/shared/application/error/feature').then((m) => m.SharedApplicationErrorFeatureModule),
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
];
