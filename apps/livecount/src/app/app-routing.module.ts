import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { ChangeAssociatedProjectComponent, JobsComponent, jobsRoutes } from '@hcworkspace/livecount/jobs/feature';
import { ModelsResolver } from '@hcworkspace/livecount/models/feature';
import { ManageProjectComponent, projectRoutes } from '@hcworkspace/livecount/projects/feature';
import {
  MepAuthenticateGuard,
  MepLoginAuthenticateGuard,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogoutComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { AUX_OUTLET_NAME, TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { attachmentsFeatureRoutes } from '@hcworkspace/shared/estimating/attachments/feature';
import { DrawingsResolver, drawingRoutes } from '@hcworkspace/shared/estimating/drawings/feature';
import { FeatureFlagGuard } from '@hcworkspace/shared/legacy/utils-common';
import {
  CustomerResolverService,
  InvalidLicenseComponent,
  MepCustomerComponent,
} from '@hcworkspace/shared/platform/mep-license/feature';
import { ProjectsResolverService } from '@hcworkspace/shared/platform/projects/feature';
import { CanDeactivateGuard, RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { ApierrorComponent } from './apierror/apierror.component';
import { ROUTE_PATHS } from './app.constants';
import { menuType } from './menu/menu-type';
import { AccessGuard } from './services/guards/access.guard';
import { RedirectFeatureFlagGuard } from './services/guards/redirectfeatureflag.guard';
import { CustomerSelectionGuard } from './services/guards/customer-selection.guard';
import { JobsGuard } from './services/guards/jobs.guard';
import { ProjectGuard } from './services/guards/project.guard';
import { ConnectLicenseGuard } from './services/guards/connect-license.guard';
import { StandaloneBrowserAppGuard } from './services/guards/standalone-browser-app.guard';
import { SetJobComponent } from './set-job/set-job.component';
import { AllEstimatesResolverService } from '@hcworkspace/shared/estimating/estimates/feature';

const routes: Routes = [
  { path: '', redirectTo: ROUTE_PATHS.ALL_JOBS, pathMatch: 'full' },
  { path: ROUTE_PATHS.EXTERNAL_REDIRECT, component: RedirectGuard, canActivate: [RedirectGuard] },
  {
    path: ROUTE_PATHS.EULA,
    loadChildren: () =>
      import('@hcworkspace/shared/platform/terms-of-service/feature').then((m) => m.SharedTermsOfServiceFeatureModule),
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
    path: ROUTE_PATHS.CUSTOMERS,
    component: MepCustomerComponent,
    canActivate: [MepAuthenticateGuard, CustomerSelectionGuard],
    resolve: { CustomerResolverService },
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
    path: `${ROUTE_PATHS.SET_JOB}/:id`,
    component: SetJobComponent,
    canActivate: [MepAuthenticateGuard],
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
    path: ROUTE_PATHS.PROJECTS,
    children: [...projectRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    resolve: { ProjectsResolverService },
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: ROUTE_PATHS.JOBS,
    children: [...jobsRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, ProjectGuard],
    data: {
      projectGuard: { redirectTo: ROUTE_PATHS.PROJECTS },
      menuType: menuType.projects,
      menuItemIds: ['menuJobs'],
      showAllJobs: false,
    },
  },
  {
    path: ROUTE_PATHS.ALL_JOBS,
    component: JobsComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard, StandaloneBrowserAppGuard, ConnectLicenseGuard],
    canDeactivate: [CanDeactivateGuard],
    resolve: { ProjectsResolverService, AllEstimatesResolverService },
    data: {
      featureFlagGuard: { name: 'LC_AllJobsPage', redirectTo: ROUTE_PATHS.DRAWINGS, useDefaultRedirect: false },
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
    canActivate: [MepAuthenticateGuard, AccessGuard],
    outlet: AUX_OUTLET_NAME,
  },
  {
    path: ROUTE_PATHS.DRAWINGS,
    children: [...drawingRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, JobsGuard],
    resolve: [DrawingsResolver],
    data: {
      jobsGuard: { redirectTo: ROUTE_PATHS.JOBS },
      menuType: menuType.jobs,
      menuItemIds: ['menuDrawings'],
    },
  },
  {
    path: ROUTE_PATHS.MODELS,
    loadChildren: () => import('@hcworkspace/livecount/models/feature').then((m) => m.LivecountModelsFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard, JobsGuard, FeatureFlagGuard],
    resolve: [ModelsResolver],
    data: {
      jobsGuard: { redirectTo: ROUTE_PATHS.JOBS },
      menuType: menuType.jobs,
      menuItemIds: ['menuModels'],
      featureFlagGuard: { name: 'LC_3dQuantityTakeoff', redirectTo: ROUTE_PATHS.JOBS, useDefaultRedirect: false },
    },
  },
  {
    path: ROUTE_PATHS.GRAPHICAL_TAKEOFF,
    loadChildren: () =>
      import('@hcworkspace/livecount/graphical-takeoff/feature').then((m) => m.LivecountGraphicalTakeoffFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard, JobsGuard, RedirectFeatureFlagGuard],
    data: {
      jobsGuard: { redirectTo: ROUTE_PATHS.JOBS },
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
    canActivate: [MepAuthenticateGuard, AccessGuard, JobsGuard, FeatureFlagGuard],
    resolve: [ModelsResolver],
    data: {
      jobsGuard: { redirectTo: ROUTE_PATHS.JOBS },
      menuType: menuType.jobs,
      menuItemIds: ['menuQuantityTakeoff'],
      featureFlagGuard: { name: 'LC_3dQuantityTakeoff', redirectTo: ROUTE_PATHS.JOBS, useDefaultRedirect: false },
    },
  },
  {
    path: ROUTE_PATHS.QUANTITY_TAKEOFF_3D_MODEL,
    loadChildren: () =>
      import('@hcworkspace/livecount/quantity-takeoff/feature').then((m) => m.QuantityTakeoffFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard, JobsGuard, FeatureFlagGuard],
    resolve: [ModelsResolver],
    data: {
      jobsGuard: { redirectTo: ROUTE_PATHS.JOBS },
      menuType: menuType.jobs,
      menuItemIds: ['menuQuantityTakeoff'],
      featureFlagGuard: { name: 'LC_3dQuantityTakeoff', redirectTo: ROUTE_PATHS.JOBS, useDefaultRedirect: false },
    },
  },
  {
    path: ROUTE_PATHS.MANAGE_PROJECT,
    component: ManageProjectComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard],
    outlet: AUX_OUTLET_NAME,
  },
  {
    path: ROUTE_PATHS.SETTINGS,
    loadChildren: () =>
      import('@hcworkspace/shared/estimating/graphical-takeoff-settings-feature').then(
        (m) => m.SharedGraphicalTakeoffSettingsFeatureModule
      ),
    canActivate: [MepAuthenticateGuard, AccessGuard],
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
  { path: ROUTE_PATHS.TAKEOFF, redirectTo: ROUTE_PATHS.GRAPHICAL_TAKEOFF, pathMatch: 'full' },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  {
    // this route is used for Classic/CM
    path: 'home/login',
    component: MepLoginAuthenticateGuard,
    canActivate: [MepLoginAuthenticateGuard],
  },
  {
    // this route is used for Anywhere
    path: 'home/login2',
    component: MepLoginAuthenticateGuard,
    canActivate: [MepLoginAuthenticateGuard],
  },
  {
    path: ROUTE_PATHS.REGION,
    canActivate: [MepAuthenticateGuard],
    loadChildren: () =>
      import('@hcworkspace/shared/application-settings/feature').then((m) => m.SharedApplicationSettingsFeatureModule),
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
  {
    path: ROUTE_PATHS.COMPANY_SETTINGS,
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
    path: ROUTE_PATHS.API_ERROR,
    component: ApierrorComponent,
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
  {
    path: ROUTE_PATHS.DRAWING_VIEWER,
    loadChildren: () =>
      import('@hcworkspace/shared/estimating/graphical-takeoff/feature').then((m) => m.DetachedGraphicalTakeoffModule),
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
    path: ROUTE_PATHS.INVALID_LICENSE,
    component: InvalidLicenseComponent,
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
    path: ROUTE_PATHS.LOGOUT,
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
    path: ROUTE_PATHS.ATTACHMENTS,
    children: [...attachmentsFeatureRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, ProjectGuard],
    data: {
      projectGuard: { redirectTo: ROUTE_PATHS.PROJECTS },
      menuType: menuType.jobs,
      menuItemIds: ['menuDocumentManager'],
    },
  },
  // this route MUST be always the last one
  { path: '**', redirectTo: '' },
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [BrowserModule, RouterModule.forRoot(routes, { paramsInheritanceStrategy: 'always' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
