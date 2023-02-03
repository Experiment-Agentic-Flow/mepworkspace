import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { LiveCountGraphicalTakeoffComponent } from './containers/graphical-takeoff/live-count-graphical-takeoff.component';

export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    component: LiveCountGraphicalTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    SharedAnnotationsFeatureModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    RouterModule.forChild(graphicalTakeoffRoutes),
    SharedLegacyUiModule,
  ],
  declarations: [LiveCountGraphicalTakeoffComponent],
  exports: [RouterModule],
})
export class LivecountGraphicalTakeoffFeatureModule {}
