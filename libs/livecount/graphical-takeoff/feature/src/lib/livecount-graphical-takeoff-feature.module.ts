import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { GraphicalTakeoffComponent } from './containers/graphical-takeoff/graphical-takeoff.component';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/annotations/feature';

export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    component: GraphicalTakeoffComponent,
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
  declarations: [GraphicalTakeoffComponent],
  exports: [RouterModule]
})
export class LivecountGraphicalTakeoffFeatureModule {}
