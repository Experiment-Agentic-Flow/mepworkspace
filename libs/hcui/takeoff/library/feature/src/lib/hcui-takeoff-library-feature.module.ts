import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffSharedFeatureModule } from '@hcworkspace/hcui/takeoff/shared/feature';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { TranslocoModule } from '@ngneat/transloco';
import { LibraryTakeoffComponent } from './components/library-takeoff/library-takeoff.component';

export const takeoffLibraryFeatureRoutes: Route[] = [
  {
    path: 'takeoff',
    component: LibraryTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    SharedContentSearchFeatureModule,
    HcuiTakeoffSharedFeatureModule,
    RouterModule.forChild(takeoffLibraryFeatureRoutes),
  ],
  declarations: [LibraryTakeoffComponent],
  exports: [LibraryTakeoffComponent],
})
export class HcuiTakeoffLibraryFeatureModule {}
