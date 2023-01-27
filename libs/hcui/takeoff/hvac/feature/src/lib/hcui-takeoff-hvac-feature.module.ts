import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HvacTakeoffComponent } from './components/hvac-takeoff/hvac-takeoff.component';
import { TranslocoModule } from '@ngneat/transloco';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { HcuiTakeoffSharedFeatureModule } from '@hcworkspace/hcui/takeoff/shared/feature';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { Route, RouterModule } from '@angular/router';

export const takeoffHvacFeatureRoutes: Route[] = [
  {
    path: 'takeoff',
    component: HvacTakeoffComponent
  },
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    SharedContentSearchFeatureModule,
    HcuiTakeoffSharedFeatureModule,
    SharedEstimatingUserInterfaceContentModule,
    RouterModule.forChild(takeoffHvacFeatureRoutes)
  ],
  declarations: [
    HvacTakeoffComponent
  ],
  exports: [
    HvacTakeoffComponent
  ],
})
export class HcuiTakeoffHvacFeatureModule {}
