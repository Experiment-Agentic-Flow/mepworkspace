import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { ProjectsResolverService } from '@hcworkspace/sxui/procurement-projects/feature';
import { distributorsFeatureRoutes } from '@hcworkspace/shared/content/distributor/management/feature';
import { MepAuthenticateGuard, MepLoginAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/mep-license-v3/feature';
import { TopBarElements } from '@hcworkspace/shared/navigation/model';
import { menuType } from './menu/menu-type';
import { RedirectGuard } from '@hcworkspace/shared/application-guard/data-access';
import { AccessGuard } from '@hcworkspace/shared/application-guard/data-access';
import { LogoutComponent } from '@hcworkspace/shared/mep-authenticate/feature';

const routes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: '', redirectTo: 'projects', pathMatch: 'full' },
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
      import('@hcworkspace/shared/terms-of-service/feature').then((m) => m.SharedTermsOfServiceFeatureModule),
    data: {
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
    path: 'customers',
    canActivate: [MepAuthenticateGuard],
    component: MepCustomerComponent,
    data: {
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
    },
    resolve: { CustomerResolverService },
  },
  {
    path: 'projects',
    loadChildren: () =>
      import('@hcworkspace/sxui/procurement-projects/feature').then((m) => m.SxuiProcurementProjectsFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard],
    resolve: { ProjectsResolverService },
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'pricing',
    loadChildren: () =>
      import('@hcworkspace/shared/content/distributor/pricing/feature').then(
        (m) => m.SharedContentDistributorPricingFeatureModule
      ),
    data: {
      menuType:  menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'mydistributors',
    children: [...distributorsFeatureRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuMyDistributors'],
    },
  },
  {
    path: 'region',
    canActivate: [MepAuthenticateGuard],
    loadChildren: () =>
      import('@hcworkspace/shared/application-settings/feature').then((m) => m.SharedApplicationSettingsFeatureModule),
  },
  {
    path: 'companysettings',
    canActivate: [MepAuthenticateGuard],
    loadChildren: () =>
      import('@hcworkspace/shared/application-settings/feature').then((m) => m.SharedApplicationSettingsFeatureModule),
    data: {
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
    },
  },
  {
    path: 'apiError',
    loadChildren: () =>
    import('@hcworkspace/shared/error/feature').then((m) => m.SharedErrorFeatureModule),
    data: {
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
    },
  },
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [BrowserModule, RouterModule.forRoot(routes, { relativeLinkResolution: 'legacy' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
