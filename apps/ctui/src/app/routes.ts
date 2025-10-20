import { Routes } from '@angular/router';
import { LoginComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import {
  canActivateWithValidAuthentication,
  LogoutComponent,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { AccessDeniedComponent } from '@hcworkspace/shared/application/error/feature';
import { canActivateWithValidSelectedCustomerRegionAndAcceptedTerms } from '@hcworkspace/shared/application/guard/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { ROUTE_PATHS } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import {
  AssembliesComponent,
  AssemblyBuilderComponent,
  canActivateAssemblyBuilder,
} from '@hcworkspace/shared/estimating/content/assembly-library/feature';
import { TrimbleContentExplorerResolver } from '@hcworkspace/shared/estimating/content/item-library/feature';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/platform/mep-license/feature';
import { canDeactivate, RedirectComponent } from '@hcworkspace/shared/utilities/routing';

export const routes: Routes = [
  { path: '', redirectTo: ROUTE_PATHS.ASSEMBLIES, pathMatch: 'full' },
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
  {
    path: 'logout',
    component: LogoutComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: ROUTE_PATHS.ASSEMBLIES,
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    component: AssembliesComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
      assembliesGuard: { redirectTo: 'accessDenied/unableAccess' },
    },
  },
  {
    path: ROUTE_PATHS.ASSEMBLY_BUILDER,
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateAssemblyBuilder,
    ],
    canDeactivate: [canDeactivate],
    component: AssemblyBuilderComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
        isApplicationIconInteractive: true,
      } as TopBarElements,
      isSidebarShown: false,
      assembliesGuard: { redirectTo: 'accessDenied/unableAccess' },
      assemblyBuilderGuard: { redirectTo: ROUTE_PATHS.ASSEMBLIES },
    },
    resolve: { TrimbleContentExplorerResolver },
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
    path: 'companysettings',
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/shared/application-settings/feature').then((m) => m.SharedApplicationSettingsFeatureModule),
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: false,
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
  {
    path: 'accessDenied/:scope',
    component: AccessDeniedComponent,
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
