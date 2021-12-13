import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { Route, RouterModule, Routes } from '@angular/router';
import { MepAuthenticateGuard, MepLoginAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';

// TODO: these libraries shared with hcui are not in a shared scope
import { MepCustomerComponent, CustomerResolverService } from '@hcworkspace/shared/mep-license/feature';
import { EstimatesComponent, EstimatesResolverService, UserResolverService } from '@hcworkspace/hcui/estimates/feature';
import { drawingRoutes, DrawingsResolver } from '@hcworkspace/shared/drawings/feature';
import { CustomerGuard } from './services/guards/customer.guard';
import { JobsGuard } from './services/guards/jobs.guard'
import { ROUTE_PATHS } from './app.constants';
import { LiveCountMenuType, TopBarElements } from '@hcworkspace/shared/navigation/model';
import { RegionSelectionComponent } from '@hcworkspace/application-settings';
import { AccessGuard } from './services/guards/access.guard';

const jobsRoutes: Route[] = [
  {
    path: '',
    component: EstimatesComponent,
    resolve: {
      EstimatesResolverService,
      user: UserResolverService,
    }
  }
];

const routes: Routes = [
  { path: '', redirectTo: ROUTE_PATHS.JOBS, pathMatch: 'full' },
  {
    path: ROUTE_PATHS.CUSTOMERS,
    component: MepCustomerComponent,
    canActivate: [MepAuthenticateGuard],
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
    path: ROUTE_PATHS.JOBS, children: [...jobsRoutes],
    canActivate: [MepAuthenticateGuard],
    data: {
      menuType: LiveCountMenuType.Home,
      menuItemIds: ['menuJobs']
    }
  },
  {
    path: ROUTE_PATHS.DRAWINGS,
    children: [...drawingRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, JobsGuard],
    resolve: [DrawingsResolver],
    data: {
      jobsGuard: { redirectTo: ROUTE_PATHS.JOBS },
      menuType: LiveCountMenuType.Jobs,
      menuItemIds: ['menuDrawings'],
    },
  },
  {
    path: ROUTE_PATHS.GRAPHICAL_TAKEOFF,
    loadChildren: () =>
      import('@hcworkspace/livecount/graphical-takeoff/feature').then((m) => m.LivecountGraphicalTakeoffFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard, JobsGuard],
    data: {
      jobsGuard: { redirectTo: ROUTE_PATHS.JOBS },
      menuType: LiveCountMenuType.Jobs,
      menuItemIds: ['menuGraphicalTakeoff'],
    },
  },
  {
    path: 'settings',
    loadChildren: () =>
      import('@hcworkspace/shared/user-settings/feature').then((m) => m.SharedUserSettingsFeatureModule),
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
  {
    path: ROUTE_PATHS.TAKEOFF,
    canActivate: [MepAuthenticateGuard, AccessGuard],
    redirectTo: ROUTE_PATHS.GRAPHICAL_TAKEOFF,
    pathMatch: 'full'
  },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'home/login2', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  {
    path: 'region',
    component: RegionSelectionComponent,
    canActivate: [MepAuthenticateGuard],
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
    path: 'companysettings',
    component: RegionSelectionComponent,
    canActivate: [MepAuthenticateGuard],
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
];

@NgModule({
  declarations: [],
  imports: [BrowserModule, RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule { }
