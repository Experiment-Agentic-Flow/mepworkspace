import { Route } from '@angular/router';
import { ProjectSummaryComponent, CreateProjectComponent } from '@hcworkspace/electricaldomain/controlpanel/feature';
import {
  DistributionBoardComponent,
  DistributionBoardDetailsComponent,
  DistributionBoardEarthingComponent,
  DistributionBoardLoadingMethodComponent,
  DistributionBoardProtectionComponent
} from '@hcworkspace/electricaldomain/distributionboard/feature';
import { ProtectivedeviceSelectorComponent} from '@hcworkspace/electricaldomain/protectivedevice/feature';
import { ProtectivedeviceCombinationComponent} from '@hcworkspace/electricaldomain/protectivedevice/feature';
import { SupplyComponent, SupplyComponentModus } from '@hcworkspace/electricaldomain/supply/feature';
import { CableConnectionComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable-connection/cable-connection.component';
import { CableDetailsComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable-details/cable-details.component';
import { CableGroupingComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable-grouping/cable-grouping.component';
import { CableOverviewComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable-overview/cable-overview.component';
import { CableComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable/cable.component';
import { LoadConnectionComponent } from 'libs/electricaldomain/load/feature/src/lib/components/load-connection/load-connection.component';
import { LoadDetailsComponent } from 'libs/electricaldomain/load/feature/src/lib/components/load-details/load-details.component';
import { LoadVoltageDropComponent } from 'libs/electricaldomain/load/feature/src/lib/components/load-voltage-drop/load-voltage-drop.component';
import { LoadComponent } from 'libs/electricaldomain/load/feature/src/lib/components/load/load.component';
import { SupplyConnectionVoltageComponent } from 'libs/electricaldomain/supply/feature/src/lib/components/supply-connection-voltage/supply-connection-voltage.component';
import { SupplyFaultLevelsComponentSd } from 'libs/electricaldomain/supply/feature/src/lib/components/supply-fault-levels/supply-fault-levels-sd.component';
import { SupplyOverviewComponent } from 'libs/electricaldomain/supply/feature/src/lib/components/supply-overview/supply-overview.component';

import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { SingleLineDiagramComponent } from 'libs/electricaldomain/singlelinediagram/feature/src/lib/components/singlelinediagram/singlelinediagram.component';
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
    path: 'project',
    loadChildren: () => import('@hcworkspace/electricaldomain/controlpanel/feature').then((m) => m.ElectricaldomainControlpanelFeatureModule),
    data: {
      routeTranslationKey: 'project',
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
      { path: "details", component: LoadDetailsComponent },
      { path: "connection", component: LoadConnectionComponent },
      { path: "voltageDrop", component: LoadVoltageDropComponent }
    ],
    canActivate : [DesktopAccessTokenGuard]
  },
  {
    path: 'db/:projectId/:dbId',
    //loadComponent: () => import('libs/electricaldomain/load/feature/src/lib/components/load/load.component').then(mod => mod.LoadComponent),
    component: DistributionBoardComponent,
    children: [
      { path: "details", component: DistributionBoardDetailsComponent },
      { path: "boardloadingmethod", component: DistributionBoardLoadingMethodComponent },
      { path: "earthing", component: DistributionBoardEarthingComponent },
      { path: "protection", component: DistributionBoardProtectionComponent },
    ],
    canActivate : [DesktopAccessTokenGuard]
  },
  {
    path: 'singlelinediagram/:projectId',
    loadChildren: () => import('@hcworkspace/electricaldomain/singlelinediagram/feature').then((m) => m.ElectricaldomainSinglelinediagramFeatureModule),
    //canActivate: [MepAuthenticateGuard, AccessGuard],
    //resolve: { ProjectsResolverService, EstimatesResolverService, user: UserResolverService },
    data: {
      routeTranslationKey: 'singlelinediagram',
      component: SingleLineDiagramComponent
      //     breadcrumb: { skip: true },
      //     featureFlagGuard: { name: 'TruEst_Projects', redirectTo: '', useDefaultRedirect: true },
      //     menuType: menuType.home,
      //     menuItemIds: ['menuProjects'],
    },
    canActivate : [DesktopAccessTokenGuard]
  },
  {
    path: 'pd/selector',
    component: ProtectivedeviceSelectorComponent,
    canActivate : [DesktopAccessTokenGuard]
  },
  {
    path: 'pd/combination/:projectId/:ownerId/:locationId',
    component: ProtectivedeviceCombinationComponent,
    canActivate: [DesktopAccessTokenGuard]
  },
];
