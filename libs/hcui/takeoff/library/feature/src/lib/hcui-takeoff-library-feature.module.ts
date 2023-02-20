import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffLibraryDataAccessModule } from '@hcworkspace/hcui/takeoff/library/data-access';
import { HcuiTakeoffSharedFeatureModule } from '@hcworkspace/hcui/takeoff/shared/feature';
import { HcuiWbsFeatureModule } from '@hcworkspace/hcui/wbs/feature';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoModule } from '@ngneat/transloco';
import { LibraryTakeoffDetailComponent } from './components/library-takeoff-detail/library-takeoff-detail.component';
import { LibraryTakeoffPanelComponent } from './components/library-takeoff-panel/library-takeoff-panel.component';
import { LibraryTakeoffComponent } from './components/library-takeoff/library-takeoff.component';
import { HcuiTakeoffAutomaticFittingsFeatureModule } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';

export const takeoffLibraryFeatureRoutes: Route[] = [
  {
    path: 'takeoff',
    component: LibraryTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    HcuiTakeoffAutomaticFittingsFeatureModule,
    HcuiTakeoffLibraryDataAccessModule,
    HcuiTakeoffSharedFeatureModule,
    ReactiveFormsModule,
    RouterModule.forChild(takeoffLibraryFeatureRoutes),
    SharedContentSearchFeatureModule,
    SharedEstimatingUserInterfaceContentModule,
    TranslocoModule,
    HcuiWbsFeatureModule,
  ],
  declarations: [LibraryTakeoffComponent, LibraryTakeoffPanelComponent, LibraryTakeoffDetailComponent],
  exports: [LibraryTakeoffComponent, LibraryTakeoffPanelComponent, LibraryTakeoffDetailComponent],
})
export class HcuiTakeoffLibraryFeatureModule {}
