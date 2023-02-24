import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffSharedFeatureModule } from '@hcworkspace/hcui/takeoff/shared/feature';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoModule } from '@ngneat/transloco';
import { AssemblyTakeoffComponent } from './container/assembly-takeoff-search/assembly-takeoff.component';

export const takeoffAssemblyTakeoffFeatureRoutes: Route[] = [
  {
    path: 'takeoff',
    component: AssemblyTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    SharedContentSearchFeatureModule,
    HcuiTakeoffSharedFeatureModule,
    SharedEstimatingUserInterfaceContentModule,
    RouterModule.forChild(takeoffAssemblyTakeoffFeatureRoutes),
  ],
  declarations: [AssemblyTakeoffComponent],
  exports: [AssemblyTakeoffComponent],
})
export class HcuiTakeoffAssembliesFeatureModule {}
