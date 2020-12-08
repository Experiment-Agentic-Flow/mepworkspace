import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { GraphicalTakeoffComponent } from './containers/graphical-takeoff/graphical-takeoff.component';
import { GraphicalPanelBottomComponent } from './components/graphical-panel-bottom/graphical-panel-bottom.component';
import { UiCommonModule } from '@hcworkspace/ui-common';

export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    component: GraphicalTakeoffComponent,
    canActivate: [FeatureFlagGuard],
    canActivateChild: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_NewGraphicalTakeoff' }}
  }
];

@NgModule({
  imports: [CommonModule, HcuiEstimateTakeoffUiModule, UiCommonModule],
  declarations: [GraphicalTakeoffComponent, GraphicalPanelBottomComponent]
})
export class HcuiGraphicalTakeoffFeatureModule {}
