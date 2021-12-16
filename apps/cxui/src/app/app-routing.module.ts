import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { Route, RouterModule, Routes } from '@angular/router';
import { MepAuthenticateGuard, MepLoginAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/mep-license-v3/feature';
import { CxuiMenuType, TopBarElements } from '@hcworkspace/shared/navigation/model';
import { RedirectGuard } from './services/redirect.guard';
import { distributorsFeatureRoutes } from '@hcworkspace/shared/content/distributor/management/feature';
import { LandingPageComponent, ProjectsComponent } from '@hcworkspace/cxui/procurement-projects/feature';
import { ProjectsResolverService } from '@hcworkspace/shared/projects/feature';

const projectRoutes: Route[] = [
  {
    path: '',
    canActivate: [MepAuthenticateGuard],
    component: ProjectsComponent,
    data: {
      menuType: CxuiMenuType.Home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: ':projectId',
    pathMatch: 'full',
    component: LandingPageComponent,
    data: {
      menuType: CxuiMenuType.Home,
      menuItemIds: ['menuProjects'],
    },
  },
];

const routes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: '', redirectTo: 'projects', pathMatch: 'full' },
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
    import('@hcworkspace/cxui/procurement-projects/feature').then((m) => m.CxuiProcurementProjectsFeatureModule),
    canActivate: [MepAuthenticateGuard],
    resolve: { ProjectsResolverService },
    data: {
      menuType: CxuiMenuType.Home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'mydistributors',
    children: [...distributorsFeatureRoutes],
    canActivate: [MepAuthenticateGuard],
    data: {
      menuType: CxuiMenuType.Home,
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
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [BrowserModule, RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
