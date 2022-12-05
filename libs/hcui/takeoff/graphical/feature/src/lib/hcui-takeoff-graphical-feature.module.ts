import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoModule } from '@ngneat/transloco';
import { GraphicalTakeoffComponent } from './containers/graphical-takeoff/graphical-takeoff.component';
import { TakeoffBottomPanelComponent } from './components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { HcuiTakeoffEstimateFeatureModule } from '@hcworkspace/takeoff/estimate/feature';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { AngularSplitModule } from 'angular-split';
import { HcuiTakeoffHvacFeatureModule } from '@hcworkspace/hcui/takeoff/hvac/feature';

export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    component: GraphicalTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    HcuiTakeoffEstimateFeatureModule,
    HcuiTakeoffEstimateUiModule.forRoot(),
    TranslocoModule,
    SharedAnnotationsFeatureModule,
    SharedUserInterfaceMepSliderPanelModule,
    RouterModule.forChild(graphicalTakeoffRoutes),
    SharedLegacyUiModule,
    AngularSplitModule,
    HcuiTakeoffHvacFeatureModule
  ],
  declarations: [GraphicalTakeoffComponent, TakeoffBottomPanelComponent],
  exports: [RouterModule],
})
export class HcuiTakeoffGraphicalFeatureModule {}
