import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { LiveCountGraphicalTakeoffComponent } from './containers/graphical-takeoff/live-count-graphical-takeoff.component';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/annotations/feature';

export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    component: LiveCountGraphicalTakeoffComponent,
    data: {
      estimatesGuard: { redirectTo: 'estimates' }
    }
  }
];

@NgModule({
  imports: [
    CommonModule,
    SharedAnnotationsFeatureModule,
    RouterModule.forChild(graphicalTakeoffRoutes)
  ],
  declarations: [LiveCountGraphicalTakeoffComponent],
  exports: [RouterModule]
})
export class LivecountGraphicalTakeoffFeatureModule {}
