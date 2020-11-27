import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { GraphicalTakeoffComponent } from './containers/graphical-takeoff/graphical-takeoff.component';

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
  imports: [CommonModule],
  declarations: [GraphicalTakeoffComponent]
})
export class HcuiGraphicalTakeoffFeatureModule {}
