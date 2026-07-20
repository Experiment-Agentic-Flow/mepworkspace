import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import {
  ChangeAssociatedProjectComponent,
  JobsComponent,
  jobsRoutes,
  AllJobsBreadcrumbResolver,
} from '@hcworkspace/livecount/jobs/feature';
import { ModelsResolver } from '@hcworkspace/livecount/models/feature';
import {
  ManageProjectComponent,
  projectRoutes,
  ProjectsBreadcrumbResolver,
} from '@hcworkspace/livecount/projects/feature';
import { QuantityTakeoffResolver, CustomPropertiesResolver } from '@hcworkspace/livecount/quantity-takeoff/feature';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import {
  LoginComponent,
  LogoutComponent,
  canActivateWithValidAuthentication,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { AUX_OUTLET_NAME, TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { attachmentsFeatureRoutes } from '@hcworkspace/shared/estimating/attachments/feature';
import { drawingRoutes, drawingsResolver } from '@hcworkspace/shared/estimating/drawings/feature';
import { AllEstimatesResolverService } from '@hcworkspace/shared/estimating/estimates/feature';
import { canActivateWithFeatureFlag } from '@hcworkspace/shared/legacy/utils-common';
import {
  CustomerResolverService,
  InvalidLicenseComponent,
  MepCustomerComponent,
} from '@hcworkspace/shared/platform/mep-license/feature';
import { ProjectsResolverService } from '@hcworkspace/shared/platform/projects/feature';
import { RedirectComponent, canDeactivate } from '@hcworkspace/shared/utilities/routing';
import { LiveCountEmbedLoginComponent } from './login/livecount-embed-login.component';
import { menuType } from './menu/menu-type';
import { canActivateCustomerSelection } from './services/guards/customer-selection.guard';
import { canActivateWithActiveDrawings } from './services/guards/with-active-drawings.guard';
import { canActivateWithConnectLicense } from './services/guards/with-connect-license.guard';
import { canActivateWithSelectedJob } from './services/guards/with-selected-job.guard';
import { canActivateWithSelectedProject } from './services/guards/with-selected-project.guard';
import { canActivateWithStandaloneBrowserApp } from './services/guards/with-standalone-browser-app.guard';
import { canActivateWithValidSelectedCustomerAndRegion } from './services/guards/with-valid-selected-customer-and-region.guard';
import { canActivateWithoutFeatureFlag } from './services/guards/without-feature-flag.guard';
import { SetJobErrorComponent } from './set-job-error/set-job-error.component';
import { SetJobComponent } from './set-job/set-job.component';

const routes: Routes = [
  { path: '', redirectTo: ROUTE_PATHS.ALL_JOBS, pathMatch: 'full' },
  {
    path: ROUTE_PATHS.EXTERNAL_REDIRECT,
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
    path: ROUTE_PATHS.EULA,
    loadChildren: () =>
      import('@hcworkspace/shared/platform/terms-of-service/feature').then((m) => m.SharedTermsOfServiceFeatureModule),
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
    path: ROUTE_PATHS.CUSTOMERS,
    component: MepCustomerComponent,
    canActivate: [canActivateWithValidAuthentication, canActivateCustomerSelection],
    resolve: { CustomerResolverService },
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
    path: `${ROUTE_PATHS.SET_JOB}/:id`,
    component: SetJobComponent,
    canActivate: [canActivateWithValidAuthentication],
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
    path: ROUTE_PATHS.SET_JOB_ERROR,
    component: SetJobErrorComponent,
    data: {
      breadcrumb: { skip: true },
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
    },
  },
  {
    path: ROUTE_PATHS.PROJECTS,
    children: [...projectRoutes],
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerAndRegion],
    resolve: { ProjectsResolverService, breadcrumbData: ProjectsBreadcrumbResolver },
    data: {
      breadcrumb: {
        showBreadcrumb: true,
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      menuType: menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: ROUTE_PATHS.JOBS,
    children: [...jobsRoutes],
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerAndRegion,
      canActivateWithSelectedProject,
    ],
    data: {
      breadcrumb: { skip: true },
      projectGuard: { redirectTo: ROUTE_PATHS.PROJECTS },
      menuType: menuType.projects,
      menuItemIds: ['menuJobs'],
      showAllJobs: false,
    },
  },
  {
    path: ROUTE_PATHS.ALL_JOBS,
    component: JobsComponent,
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerAndRegion,
      canActivateWithStandaloneBrowserApp,
      canActivateWithConnectLicense,
    ],
    canDeactivate: [canDeactivate],
    resolve: { ProjectsResolverService, AllEstimatesResolverService, breadcrumbData: AllJobsBreadcrumbResolver },
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
        showBreadcrumb: true,
      },
      standaloneBrowserAppGuard: { redirectTo: ROUTE_PATHS.DRAWINGS },
      connectLicenseGuard: { redirectTo: ROUTE_PATHS.JOBS },
      menuType: menuType.home,
      menuItemIds: ['menuAllJobs'],
      showAllJobs: true,
    },
  },
  {
    path: ROUTE_PATHS.CHANGE_ASSOCIATED_PROJECT,
    component: ChangeAssociatedProjectComponent,
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerAndRegion],
    outlet: AUX_OUTLET_NAME,
    data: {
      breadcrumb: { skip: true },
    },
  },
  {
    path: ROUTE_PATHS.DRAWINGS,
    children: [...drawingRoutes],
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerAndRegion,
      canActivateWithSelectedJob,
    ],
    resolve: [drawingsResolver],
    data: {
      breadcrumb: { skip: true },
      jobsGuard: { redirectTo: ROUTE_PATHS.JOBS },
      menuType: menuType.jobs,
      menuItemIds: ['menuDrawings'],
    },
  },
  {
    path: ROUTE_PATHS.MODELS,
    loadChildren: () => import('@hcworkspace/livecount/models/feature').then((m) => m.LivecountModelsFeatureModule),
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerAndRegion,
      canActivateWithSelectedJob,
      canActivateWithFeatureFlag,
    ],
    resolve: [ModelsResolver],
    data: {
      breadcrumb: { skip: true },
      jobsGuard: { redirectTo: ROUTE_PATHS.JOBS },
      menuType: menuType.jobs,
      menuItemIds: ['menuModels'],
      featureFlagGuard: { name: 'LC_3dQuantityTakeoff', redirectTo: ROUTE_PATHS.JOBS, useDefaultRedirect: false },
      includeFileDownloadURL: false,
      checkNewVersionAvailability: true,
    },
  },
  {
    path: ROUTE_PATHS.GRAPHICAL_TAKEOFF,
    loadChildren: () =>
      import('@hcworkspace/livecount/graphical-takeoff/feature').then((m) => m.LivecountGraphicalTakeoffFeatureModule),
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerAndRegion,
      canActivateWithSelectedJob,
      canActivateWithActiveDrawings,
      canActivateWithoutFeatureFlag,
    ],
    data: {
      breadcrumb: { skip: true },
      jobsGuard: { redirectTo: ROUTE_PATHS.JOBS },
      drawingsGuard: { redirectTo: ROUTE_PATHS.DRAWINGS },
      menuType: menuType.jobs,
      menuItemIds: ['menuGraphicalTakeoff'],
      redirectFeatureFlagGuard: {
        name: 'LC_3dQuantityTakeoff',
        redirectTo: ROUTE_PATHS.QUANTITY_TAKEOFF,
        useDefaultRedirect: false,
      },
    },
  },
  {
    path: ROUTE_PATHS.QUANTITY_TAKEOFF,
    loadChildren: () =>
      import('@hcworkspace/livecount/quantity-takeoff/feature').then((m) => m.QuantityTakeoffFeatureModule),
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerAndRegion,
      canActivateWithSelectedJob,
      canActivateWithFeatureFlag,
    ],
    resolve: [ModelsResolver, drawingsResolver, QuantityTakeoffResolver, CustomPropertiesResolver],
    data: {
      breadcrumb: { skip: true },
      jobsGuard: { redirectTo: ROUTE_PATHS.JOBS },
      menuType: menuType.jobs,
      menuItemIds: ['menuQuantityTakeoff'],
      featureFlagGuard: { name: 'LC_3dQuantityTakeoff', redirectTo: ROUTE_PATHS.JOBS, useDefaultRedirect: false },
      includeFileDownloadURL: true,
      checkNewVersionAvailability: false,
    },
  },
  {
    path: ROUTE_PATHS.MANAGE_PROJECT,
    component: ManageProjectComponent,
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerAndRegion],
    outlet: AUX_OUTLET_NAME,
    data: {
      breadcrumb: { skip: true },
    },
  },
  {
    path: ROUTE_PATHS.SETTINGS,
    loadChildren: () =>
      import('@hcworkspace/shared/estimating/user-company-settings/feature').then(
        (m) => m.SharedUserCompanySettingsFeatureModule
      ),
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerAndRegion],
    data: {
      breadcrumb: { skip: true },
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
    },
  },
  { path: ROUTE_PATHS.TAKEOFF, redirectTo: ROUTE_PATHS.GRAPHICAL_TAKEOFF, pathMatch: 'full' },
  {
    path: ROUTE_PATHS.LOGIN,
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
    // this route is used for Classic/CM
    // DEPRECATED: encourage consumers to use /embed instead
    path: ROUTE_PATHS.HOME_LOGIN,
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
    // this route is used for Anywhere
    // DEPRECATED: encourage consumers to use /embed instead
    path: ROUTE_PATHS.HOME_LOGIN2,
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
    path: ROUTE_PATHS.EMBED_LOGIN,
    component: LiveCountEmbedLoginComponent,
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
    path: ROUTE_PATHS.REGION,
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/shared/application-settings/feature').then((m) => m.SharedApplicationSettingsFeatureModule),
    data: {
      breadcrumb: { skip: true },
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
    },
  },
  {
    path: ROUTE_PATHS.COMPANY_SETTINGS,
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/shared/application-settings/feature').then((m) => m.SharedApplicationSettingsFeatureModule),
    data: {
      breadcrumb: { skip: true },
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
    path: ROUTE_PATHS.API_ERROR,
    loadChildren: () =>
      import('@hcworkspace/shared/application/error/feature').then((m) => m.SharedApplicationErrorFeatureModule),
    data: {
      breadcrumb: { skip: true },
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
    path: ROUTE_PATHS.DRAWING_VIEWER,
    loadChildren: () =>
      import('@hcworkspace/shared/estimating/graphical-takeoff/feature').then((m) => m.DetachedGraphicalTakeoffModule),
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
    path: ROUTE_PATHS.INVALID_LICENSE,
    component: InvalidLicenseComponent,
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
    path: ROUTE_PATHS.LOGOUT,
    component: LogoutComponent,
    data: {
      breadcrumb: { skip: true },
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
    path: ROUTE_PATHS.ATTACHMENTS,
    children: [...attachmentsFeatureRoutes],
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerAndRegion,
      canActivateWithSelectedProject,
    ],
    data: {
      breadcrumb: { skip: true },
      projectGuard: { redirectTo: ROUTE_PATHS.PROJECTS },
      menuType: menuType.jobs,
      menuItemIds: ['menuDocumentManager'],
    },
  },
  // this route MUST be always the last one
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [BrowserModule, RouterModule.forRoot(routes, { paramsInheritanceStrategy: 'always' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
