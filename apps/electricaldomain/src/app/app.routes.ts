import { Route } from '@angular/router';

import { DistributionBoardComponent } from '../../../../libs/electricaldomain/distributionboard/feature/src/lib/components/distributionboard/distributionboard.component';
import { DistributionBoardDetailsComponent } from '../../../../libs/electricaldomain/distributionboard/feature/src/lib/components/distributionboard-details/distributionboard-details.component';
import { DistributionBoardIncomerProtectionComponent } from '../../../../libs/electricaldomain/distributionboard/feature/src/lib/components/distributionboard-incomerprotection/distributionboard-incomerprotection.component';
import { DistributionBoardLoadingMethodComponent } from '../../../../libs/electricaldomain/distributionboard/feature/src/lib/components/distributionboard-loadingmethod/distributionboard-loadingmethod.component';
import { ProtectivedeviceCombinationComponent } from '../../../../libs/electricaldomain/protectivedevice/feature/src/lib/components/protectivedevice-combination/protectivedevice-combination.component';
import { ProtectivedeviceSelectorComponent } from '../../../../libs/electricaldomain/protectivedevice/feature/src/lib/components/protectivedevice-selector/protectivedevice-selector.component';
import { SupplyComponent } from '../../../../libs/electricaldomain/supply/feature/src/lib/components/supply/supply.component';
import { SupplyProtectionComponent } from '../../../../libs/electricaldomain/supply/feature/src/lib/components/supply-protection/supply-protection.component';
import { CableConnectionComponent } from '../../../../libs/electricaldomain/cable/feature/src/lib/components/cable-connection/cable-connection.component';
import { CableDetailsComponent } from '../../../../libs/electricaldomain/cable/feature/src/lib/components/cable-details/cable-details.component';
import { CableGroupingComponent } from '../../../../libs/electricaldomain/cable/feature/src/lib/components/cable-grouping/cable-grouping.component';
import { CableProtectionComponent } from '../../../../libs/electricaldomain/cable/feature/src/lib/components/cable-protection/cable-protection.component';
import { CableComponent } from '../../../../libs/electricaldomain/cable/feature/src/lib/components/cable/cable.component';
import { LoadConnectionComponent } from '../../../../libs/electricaldomain/load/feature/src/lib/components/load-connection/load-connection.component';
import { LoadDetailsComponent } from '../../../../libs/electricaldomain/load/feature/src/lib/components/load-details/load-details.component';
import { LoadVoltageDropComponent } from '../../../../libs/electricaldomain/load/feature/src/lib/components/load-voltage-drop/load-voltage-drop.component';
import { LoadComponent } from '../../../../libs/electricaldomain/load/feature/src/lib/components/load/load.component';
import { SupplyConnectionVoltageComponent } from '../../../../libs/electricaldomain/supply/feature/src/lib/components/supply-connection-voltage/supply-connection-voltage.component';
import { SupplyFaultLevelsComponent } from '../../../../libs/electricaldomain/supply/feature/src/lib/components/supply-fault-levels/supply-fault-levels.component';

import { TopBarElements } from '../../../../libs/shared/application/navigation/model/src/lib/models/top-bar-elements';
import { RedirectComponent } from '../../../../libs/shared/utilities/routing/src/lib/guards/redirect.component';

import { PageNotFoundComponent } from '../../../../libs/electricaldomain/common/components/page-not-found/src/lib/page-not-found/page-not-found.component';
import { SingleLineDiagramComponent } from '../../../../libs/electricaldomain/singlelinediagram/feature/src/lib/components/singlelinediagram/singlelinediagram.component';
import { DesktopAccessTokenLoginGuard } from './guards/desktop-access-token-login.guard';
import { DesktopAccessTokenGuard } from './guards/desktop-access-token.guard';

import { ProtectivedeviceOcpdComponent } from '../../../../libs/electricaldomain/protectivedevice/feature/src/lib/components/protectivedevice-ocpd/protectivedevice-ocpd.component';
import { ProtectivedeviceAddonrcdComponent } from '../../../../libs/electricaldomain/protectivedevice/feature/src/lib/components/protectivedevice-addonrcd/protectivedevice-addonrcd.component';

export const appRoutes: Route[] = [
  {
    path: 'externalRedirect',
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
    path: 'login',
    component: DesktopAccessTokenLoginGuard,
    canActivate: [DesktopAccessTokenLoginGuard],
  },
  { path: 'login/:code', component: DesktopAccessTokenLoginGuard, canActivate: [DesktopAccessTokenLoginGuard] },
  {
    path: 'supply/:projectId/:supplyId',
    component: SupplyComponent,
    //loadChildren: () => import('@hcworkspace/electricaldomain/supply/feature').then((m) => m.ElectricaldomainSupplyFeatureModule),
    children: [
      { path: 'faultconditions', component: SupplyFaultLevelsComponent },
      { path: 'faultconditions/', redirectTo: 'faultconditions', pathMatch: 'prefix' },
      { path: 'connectionvoltage', component: SupplyConnectionVoltageComponent },
      { path: 'connectionvoltage/', redirectTo: 'connectionvoltage', pathMatch: 'prefix' },
      { path: 'protection', component: SupplyProtectionComponent },
      { path: 'protection/', redirectTo: 'protection', pathMatch: 'prefix' },
      { path: '', redirectTo: 'connectionvoltage', pathMatch: 'full' },
      { path: '**', redirectTo: 'connectionvoltage', pathMatch: 'full' },
    ],
    canActivate: [DesktopAccessTokenGuard],
  },
  {
    path: 'project',
    loadChildren: () =>
      import('../../../../libs/electricaldomain/controlpanel/feature/src/lib/electricaldomain-controlpanel-feature.module').then(
        (m) => m.ElectricaldomainControlpanelFeatureModule
      ),
    data: {
      routeTranslationKey: 'project',
    },
    canActivate: [DesktopAccessTokenGuard],
  },
  {
    path: 'cable/:projectId/:cableId',
    //loadChildren: () => import('libs/electricaldomain/cable/feature/src/lib/components/cable/cable.component').then((m) => m.CableComponent),
    component: CableComponent,
    children: [
      { path: 'details', component: CableDetailsComponent },
      { path: 'details/', redirectTo: 'details', pathMatch: 'prefix' },
      { path: 'grouping', component: CableGroupingComponent },
      { path: 'grouping/', redirectTo: 'grouping', pathMatch: 'prefix' },
      { path: 'connection', component: CableConnectionComponent },
      { path: 'connection/', redirectTo: 'connection', pathMatch: 'prefix' },
      { path: 'protection', component: CableProtectionComponent },
      { path: 'protection/', redirectTo: 'protection', pathMatch: 'prefix' },
      { path: '', redirectTo: 'details', pathMatch: 'full' },
      { path: '**', redirectTo: 'details', pathMatch: 'full' },
    ],
    canActivate: [DesktopAccessTokenGuard],
  },
  {
    path: 'load/:projectId/:loadId',
    //loadComponent: () => import('libs/electricaldomain/load/feature/src/lib/components/load/load.component').then(mod => mod.LoadComponent),
    component: LoadComponent,
    children: [
      { path: 'details', component: LoadDetailsComponent },
      { path: 'connection', component: LoadConnectionComponent },
      { path: 'connection/', redirectTo: 'connection', pathMatch: 'prefix' },
      { path: 'voltageDrop', component: LoadVoltageDropComponent },
      { path: 'voltageDrop/', redirectTo: 'voltageDrop', pathMatch: 'prefix' },
      { path: '', redirectTo: 'details', pathMatch: 'full' },
      { path: '**', redirectTo: 'details', pathMatch: 'full' },
    ],
    canActivate: [DesktopAccessTokenGuard],
  },
  {
    path: 'db/:projectId/:dbId',
    //loadComponent: () => import('libs/electricaldomain/load/feature/src/lib/components/load/load.component').then(mod => mod.LoadComponent),
    component: DistributionBoardComponent,
    children: [
      { path: 'details', component: DistributionBoardDetailsComponent },
      { path: 'boardloadingmethod', component: DistributionBoardLoadingMethodComponent },
      { path: 'boardloadingmethod/', redirectTo: 'boardloadingmethod', pathMatch: 'prefix' },
      { path: 'incomerprotection', component: DistributionBoardIncomerProtectionComponent },
      { path: 'incomerprotection/', redirectTo: 'incomerprotection', pathMatch: 'prefix' },
      { path: '', redirectTo: 'details', pathMatch: 'full' },
      { path: '**', redirectTo: 'details', pathMatch: 'full' },
    ],
    canActivate: [DesktopAccessTokenGuard],
  },
  {
    path: 'singlelinediagram/:projectId',
    loadChildren: () =>
      import('../../../../libs/electricaldomain/singlelinediagram/feature/src/lib/electricaldomain-singlelinediagram-feature.module').then(
        (m) => m.ElectricaldomainSinglelinediagramFeatureModule
      ),
    data: {
      routeTranslationKey: 'singlelinediagram',
      component: SingleLineDiagramComponent,
    },
    canActivate: [DesktopAccessTokenGuard],
  },
  {
    path: 'pd/selector',
    component: ProtectivedeviceSelectorComponent,
    canActivate: [DesktopAccessTokenGuard],
  },
  {
    path: 'pd/combination/:projectId/:ownerId/:locationId',
    component: ProtectivedeviceCombinationComponent,
    canActivate: [DesktopAccessTokenGuard],
  },
  {
    path: 'pd/ocpd/:projectId/:ownerId/:locationId',
    component: ProtectivedeviceOcpdComponent,
    canActivate: [DesktopAccessTokenGuard],
  },
  {
    path: 'pd/addonrcd/:projectId/:ownerId/:locationId',
    component: ProtectivedeviceAddonrcdComponent,
    canActivate: [DesktopAccessTokenGuard],
  },
  //This should always be the last entry in the Paths
  //because Routes work on a first-match principle.
  {
    path: '**',
    component: PageNotFoundComponent,
    canActivate: [DesktopAccessTokenGuard],
  },
];
