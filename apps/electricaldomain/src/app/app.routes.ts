import { Route } from '@angular/router';
import { ProjectSummaryComponent } from '@hcworkspace/electricaldomain/controlpanel/feature';
import {
  DistributionboardComponent,
  DistributionboardDetailsComponent,
  DistributionboardEarthingComponent,
  DistributionboardLoadingMethodComponent,
  DistributionboardProtectionComponent
} from '@hcworkspace/electricaldomain/distributionboard/feature';
import { SupplyComponent, SupplyComponentModus } from '@hcworkspace/electricaldomain/supply/feature';
import { CableConnectionComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable-connection/cable-connection.component';
import { CableDetailsComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable-details/cable-details.component';
import { CableGroupingComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable-grouping/cable-grouping.component';
import { CableOverviewComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable-overview/cable-overview.component';
import { CableComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable/cable.component';
import { CableOldComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable/cable.old.component';
import { LoadConnectionComponent } from 'libs/electricaldomain/load/feature/src/lib/components/load-connection/load-connection.component';
import { LoadDetailsComponent } from 'libs/electricaldomain/load/feature/src/lib/components/load-details/load-details.component';
import { LoadVoltageDropComponent } from 'libs/electricaldomain/load/feature/src/lib/components/load-voltage-drop/load-voltage-drop.component';
import { LoadComponent } from 'libs/electricaldomain/load/feature/src/lib/components/load/load.component';
import { SupplyConnectionVoltageComponent } from 'libs/electricaldomain/supply/feature/src/lib/components/supply-connection-voltage/supply-connection-voltage.component';
import { SupplyFaultLevelsComponentSd } from 'libs/electricaldomain/supply/feature/src/lib/components/supply-fault-levels/supply-fault-levels-sd.component';
import { SupplyOverviewComponent } from 'libs/electricaldomain/supply/feature/src/lib/components/supply-overview/supply-overview.component';

import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { DesktopAccessTokenLoginGuard } from './guards/desktop-access-token-login.guard';
import { DesktopAccessTokenGuard } from './guards/desktop-access-token.guard';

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
      { path: "connection", component: CableConnectionComponent },
    ],
    canActivate : [DesktopAccessTokenGuard]
  },
  {
    path: 'load/:projectId/:loadId',
    //loadComponent: () => import('libs/electricaldomain/load/feature/src/lib/components/load/load.component').then(mod => mod.LoadComponent),
    component: LoadComponent,
    children: [
      { path: "Details", component: LoadDetailsComponent },
      { path: "Connection", component: LoadConnectionComponent },
      { path: "VoltageDrop", component: LoadVoltageDropComponent }
    ],
    canActivate : [DesktopAccessTokenGuard]
  },
  {
    path: 'db/:projectId/:dbId',
    //loadComponent: () => import('libs/electricaldomain/load/feature/src/lib/components/load/load.component').then(mod => mod.LoadComponent),
    component: DistributionboardComponent,
    children: [
      { path: "details", component: DistributionboardDetailsComponent },
      { path: "boardloadingmethod", component: DistributionboardLoadingMethodComponent },
      { path: "earthing", component: DistributionboardEarthingComponent },
      { path: "protection", component: DistributionboardProtectionComponent },
    ],
    canActivate : [DesktopAccessTokenGuard]
  }
];
