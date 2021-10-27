import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { HcuiDrawingsFeatureModule } from '@hcworkspace/hcui/drawings/feature';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { TranslocoModule } from '@ngneat/transloco';
import { GraphicalTakeoffComponent } from './containers/graphical-takeoff/graphical-takeoff.component';
import { TakeoffBottomPanelComponent } from './components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { HcuiEstimateTakeoffFeatureModule } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/annotations/feature';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';

export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    component: GraphicalTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    HcuiEstimateTakeoffFeatureModule,
    HcuiEstimateTakeoffUiModule.forRoot(),
    HcuiDrawingsFeatureModule,
    TranslocoModule,
    SharedAnnotationsFeatureModule,
    SharedUserInterfaceMepSliderPanelModule,
    RouterModule.forChild(graphicalTakeoffRoutes)
  ],
  declarations: [GraphicalTakeoffComponent, TakeoffBottomPanelComponent],
  exports: [RouterModule]
})
export class HcuiGraphicalTakeoffFeatureModule {}
