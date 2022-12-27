import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import {
  MepAuthenticateGuard,
  MepLoginAuthenticateGuard,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogoutComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { AccessGuard } from '@hcworkspace/shared/application/guard/data-access';
import {
  AssembliesComponent,
  AssembliesGuard,
  AssemblyBuilderComponent,
  AssemblyBuilderGuard,
  AssemblyItemsResolverService,
} from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/platform/mep-license/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { CanDeactivateGuard, RedirectGuard } from '@hcworkspace/shared/utilities/routing';

const routes: Routes = [
  { path: '', redirectTo: 'assemblies', pathMatch: 'full' },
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
    path: 'assemblies',
    canActivate: [MepAuthenticateGuard, AccessGuard, AssembliesGuard],
    component: AssembliesComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
      assembliesGuard: { redirectTo: 'apiError/accessDenied' },
    },
  },
  {
    path: 'assembly-builder',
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
      assembliesGuard: { redirectTo: 'apiError/accessDenied' },
      assemblyBuilderGuard: { redirectTo: 'assemblies' },
    },
  },
  {
    path: 'assembly-builder/:assemblyId',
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
      assembliesGuard: { redirectTo: 'apiError/accessDenied' },
      assemblyBuilderGuard: { redirectTo: 'assemblies' },
    },
  //  resolve: { AssemblyItemsResolverService },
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
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [BrowserModule, RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
