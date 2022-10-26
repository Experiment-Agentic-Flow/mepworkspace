import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { LiveCountGraphicalTakeoffComponent } from './containers/graphical-takeoff/live-count-graphical-takeoff.component';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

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
    RouterModule.forChild(graphicalTakeoffRoutes),
    SharedLegacyUiModule,
  ],
  declarations: [LiveCountGraphicalTakeoffComponent],
  exports: [RouterModule],
})
export class LivecountGraphicalTakeoffFeatureModule {}
