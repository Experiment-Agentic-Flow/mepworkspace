import { Routes } from '@angular/router';
import { MepLoginAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  LogoutComponent,
  canActivateWithValidAuthentication,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { AccessGuard } from '@hcworkspace/shared/application/guard/data-access';
import {
  AssembliesComponent,
  AssemblyBuilderComponent,
  AssemblyBuilderGuard,
} from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/platform/mep-license/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { CanDeactivateGuard, RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { ROUTE_PATHS } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AccessDeniedComponent } from '@hcworkspace/shared/application/error/feature';
import { TrimbleContentExplorerResolver } from '@hcworkspace/shared/estimating/item-library/feature';

export const routes: Routes = [
  { path: '', redirectTo: ROUTE_PATHS.ASSEMBLIES, pathMatch: 'full' },
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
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
    canActivate: [canActivateWithValidAuthentication, AccessGuard],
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
    canActivate: [canActivateWithValidAuthentication, AccessGuard, AssemblyBuilderGuard],
    canDeactivate: [CanDeactivateGuard],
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
