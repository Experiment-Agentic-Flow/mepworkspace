import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { RouterModule, Route } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EstimateTakeoffComponent } from './containers/estimate-takeoff/estimate-takeoff.component';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';

export const estimateTakeoffRoutes: Route[] = [{ path: '', component: EstimateTakeoffComponent }];

@NgModule({
  imports: [CommonModule, RouterModule, HcuiEstimateTakeoffUiModule, SharedContentSearchFeatureModule],
  declarations: [EstimateTakeoffComponent]
})
export class HcuiEstimateTakeoffFeatureModule {}
