import { Route } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EstimateTakeoffComponent } from './containers/estimate-takeoff/estimate-takeoff.component';


export const estimateTakeoffRoutes: Route[] = [
  { path: '', component: EstimateTakeoffComponent }
];


@NgModule({
  imports: [CommonModule],
  declarations: [EstimateTakeoffComponent]
})
export class HcuiEstimateTakeoffFeatureModule {}
