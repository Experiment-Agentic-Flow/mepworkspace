import { Route, RouterModule } from '@angular/router';
import { SupplyComponent, SupplyComponentModus } from '@hcworkspace/electricaldomain/supply/feature';
import { ProjectSummaryComponent } from '@hcworkspace/electricaldomain/controlpanel/feature';
import { CableOldComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable/cable.old.component';
import { CableComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable/cable.component';
import { LoadComponent } from 'libs/electricaldomain/load/feature/src/lib/components/load/load.component';
import { LoadDetailsComponent } from 'libs/electricaldomain/load/feature/src/lib/components/load-details/load-details.component';
import { CableDetailsComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable-details/cable-details.component';
import { CableGroupingComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable-grouping/cable-grouping.component';
import { CableOverviewComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable-overview/cable-overview.component';
import { SupplyFaultLevelsComponentSd } from 'libs/electricaldomain/supply/feature/src/lib/components/supply-fault-levels/supply-fault-levels-sd.component';
import { SupplyOverviewComponent } from 'libs/electricaldomain/supply/feature/src/lib/components/supply-overview/supply-overview.component';
import { SupplyConnectionVoltageComponent } from 'libs/electricaldomain/supply/feature/src/lib/components/supply-connection-voltage/supply-connection-voltage.component';

import { DesktopAccessTokenLoginGuard } from './guards/desktop-access-token-login.guard'
import { DesktopAccessTokenGuard } from './guards/desktop-access-token.guard'
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

export const appRoutes: Route[] = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  {
    path: 'login',
    component: DesktopAccessTokenLoginGuard,
    canActivate: [DesktopAccessTokenLoginGuard],
  },
  { path: 'login/:code', component: DesktopAccessTokenLoginGuard, canActivate: [DesktopAccessTokenLoginGuard] },
  {
    path: 'supply/:projectId/:supplyId',
    component: SupplyComponentModus,
    //loadChildren: () => import('@hcworkspace/electricaldomain/supply/feature').then((m) => m.ElectricaldomainSupplyFeatureModule),
    //canActivate: [MepAuthenticateGuard, AccessGuard],
    //resolve: { ProjectsResolverService, EstimatesResolverService, user: UserResolverService },
    children: [
      // { path: "supply", component: SupplyComponent},
      { path: "overview", component: SupplyOverviewComponent },
      { path: "faultconditions", component: SupplyFaultLevelsComponentSd },
      { path: "connectionvoltage", component: SupplyConnectionVoltageComponent },
    ],
    canActivate : [DesktopAccessTokenGuard]
  },
  {
    path: 'supplyold/:projectId/:supplyId',
    loadChildren: () => import('@hcworkspace/electricaldomain/supply/feature').then((m) => m.ElectricaldomainSupplyFeatureModule),
    //canActivate: [MepAuthenticateGuard, AccessGuard],
    //resolve: { ProjectsResolverService, EstimatesResolverService, user: UserResolverService },
    data: {
      routeTranslationKey: 'supply',
      component: SupplyComponent
      //     breadcrumb: { skip: true },
      //     featureFlagGuard: { name: 'TruEst_Projects', redirectTo: '', useDefaultRedirect: true },
      //     menuType: menuType.home,
      //     menuItemIds: ['menuProjects'],
    },
    canActivate : [DesktopAccessTokenGuard]
  },
  {
    path: 'projectsummary/:projectId',
    loadChildren: () => import('@hcworkspace/electricaldomain/controlpanel/feature').then((m) => m.ElectricaldomainControlpanelFeatureModule),
    //canActivate: [MepAuthenticateGuard, AccessGuard],
    //resolve: { ProjectsResolverService, EstimatesResolverService, user: UserResolverService },
    data: {
      routeTranslationKey: 'projectsummary',
      component: ProjectSummaryComponent
      //     breadcrumb: { skip: true },
      //     featureFlagGuard: { name: 'TruEst_Projects', redirectTo: '', useDefaultRedirect: true },
      //     menuType: menuType.home,
      //     menuItemIds: ['menuProjects'],
    },
    canActivate : [DesktopAccessTokenGuard]
  },
  {
    path: 'cableold/:projectId/:cableId',
    loadChildren: () => import('@hcworkspace/electricaldomain/cable/feature').then((m) => m.ElectricaldomainCableFeatureModule),
    data: {
      routeTranslationKey: 'cableold',
      component: CableOldComponent
    },
    canActivate : [DesktopAccessTokenGuard]
  },
  {
    path: 'cable/:projectId/:cableId',
    //loadChildren: () => import('libs/electricaldomain/cable/feature/src/lib/components/cable/cable.component').then((m) => m.CableComponent),
    component: CableComponent,
    children: [
      { path: "overview", component: CableOverviewComponent },
      { path: "details", component: CableDetailsComponent },
      { path: "grouping", component: CableGroupingComponent },
    ],
    canActivate : [DesktopAccessTokenGuard]
  },
  {
    path: 'load/:projectId/:loadId',
    //loadComponent: () => import('libs/electricaldomain/load/feature/src/lib/components/load/load.component').then(mod => mod.LoadComponent),
    component: LoadComponent,
    children: [
      { path: "Details", component: LoadDetailsComponent }
    ],
    canActivate : [DesktopAccessTokenGuard]
  }
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [BrowserModule, RouterModule.forRoot(appRoutes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
