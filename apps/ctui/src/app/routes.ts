import { Routes } from '@angular/router';
import {
  MepAuthenticateGuard,
  MepLoginAuthenticateGuard,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogoutComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { AccessGuard } from '@hcworkspace/shared/application/guard/data-access';
import {
  AssembliesComponent as AssembliesComponentOld,
  AssembliesGuard as AssembliesGuardOld,
  AssembliesResolver as AssembliesResolverOld,
  AssemblyBuilderComponent as AssemblyBuilderComponentOld,
  AssemblyBuilderGuard as AssemblyBuilderGuardOld,
} from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import {
  AssembliesComponent,
  AssembliesGuard,
  AssembliesResolver,
  AssemblyBuilderComponent,
  AssemblyBuilderGuard,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/feature';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/platform/mep-license/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { CanDeactivateGuard, RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { ROUTE_PATHS as ROUTE_PATHS_OLD } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { ROUTE_PATHS } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { AccessDeniedComponent } from '@hcworkspace/shared/application/error/feature';
import { AntiFeatureFlagGuard, FeatureFlagGuard } from '@hcworkspace/shared/legacy/utils-common';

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
    canActivate: [MepAuthenticateGuard, AccessGuard, AssembliesGuardOld, AntiFeatureFlagGuard],
    component: AssembliesComponentOld,
    resolve: { AssembliesResolverOld },
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
      assembliesGuard: { redirectTo: 'accessDenied/unableAccess' },
      antiFeatureFlagGuard: { name: 'CT_TrimbleCreatorReplacement', redirectTo: ROUTE_PATHS.ASSEMBLIES_NEW, useDefaultRedirect: false },
    },
  },
  {
    path: ROUTE_PATHS.ASSEMBLIES_NEW,
    canActivate: [MepAuthenticateGuard, AccessGuard, AssembliesGuard, FeatureFlagGuard],
    component: AssembliesComponent,
    resolve: { AssembliesResolver },
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
      assembliesGuard: { redirectTo: 'accessDenied/unableAccess' },      
      featureFlagGuard: { name: 'CT_TrimbleCreatorReplacement', redirectTo: ROUTE_PATHS.ASSEMBLIES, useDefaultRedirect: false },
    },
  },
  {
    path: ROUTE_PATHS.ASSEMBLY_BUILDER,
    canActivate: [MepAuthenticateGuard, AccessGuard, AssembliesGuardOld, AssemblyBuilderGuardOld],
    canDeactivate: [CanDeactivateGuard],
    component: AssemblyBuilderComponentOld,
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
  },
  {
    path: ROUTE_PATHS.ASSEMBLY_BUILDER_NEW,
    canActivate: [MepAuthenticateGuard, AccessGuard, AssembliesGuard, AssemblyBuilderGuard],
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
      assemblyBuilderGuard: { redirectTo: ROUTE_PATHS.ASSEMBLIES_NEW },
    },
  },
  {
    path: 'customers',
    canActivate: [MepAuthenticateGuard],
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
    canActivate: [MepAuthenticateGuard],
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
    canActivate: [MepAuthenticateGuard],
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