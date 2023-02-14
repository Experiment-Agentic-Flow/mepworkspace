import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffLibraryDataAccessModule } from '@hcworkspace/hcui/takeoff/library/data-access';
import { HcuiTakeoffSharedFeatureModule } from '@hcworkspace/hcui/takeoff/shared/feature';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoModule } from '@ngneat/transloco';
import { LibraryTakeoffPanelComponent } from './components/library-takeoff/library-takeoff-panel/library-takeoff-panel.component';
import { LibraryTakeoffComponent } from './components/library-takeoff/library-takeoff/library-takeoff.component';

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
    SharedEstimatingUserInterfaceContentModule,
    RouterModule.forChild(takeoffLibraryFeatureRoutes),
    HcuiTakeoffLibraryDataAccessModule,
  ],
  declarations: [LibraryTakeoffComponent, LibraryTakeoffPanelComponent],
  exports: [LibraryTakeoffComponent, LibraryTakeoffPanelComponent],
})
export class HcuiTakeoffLibraryFeatureModule {}
