import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HvacTakeoffComponent } from './components/hvac-takeoff/hvac-takeoff.component';
import { HvacTakeoffPanelComponent } from './components/hvac-takeoff-panel/hvac-takeoff-panel.component';
import { TranslocoModule } from '@ngneat/transloco';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { HcuiTakeoffSharedFeatureModule } from '@hcworkspace/hcui/takeoff/shared/feature';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffHvacDataAccessModule } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { HvacTakeoffDetailComponent } from './components/hvac-takeoff-detail/hvac-takeoff-detail.component';

export const takeoffHvacFeatureRoutes: Route[] = [
  {
    path: 'takeoff',
    component: HvacTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    ReactiveFormsModule,
    FormsModule,
    SharedContentUnifiedSearchFeatureModule,
    HcuiTakeoffHvacDataAccessModule,
    HcuiTakeoffSharedFeatureModule,
    SharedEstimatingUserInterfaceContentModule,
    RouterModule.forChild(takeoffHvacFeatureRoutes),
  ],
  declarations: [HvacTakeoffComponent, HvacTakeoffPanelComponent, HvacTakeoffDetailComponent],
  exports: [HvacTakeoffComponent, HvacTakeoffPanelComponent, HvacTakeoffDetailComponent],
})
export class HcuiTakeoffHvacFeatureModule {}
