import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffLibraryDataAccessModule } from '@hcworkspace/hcui/takeoff/library/data-access';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoModule } from '@ngneat/transloco';
import { LibraryTakeoffDetailComponent } from './components/library-takeoff-detail/library-takeoff-detail.component';
import { LibraryTakeoffPanelComponent } from './components/library-takeoff-panel/library-takeoff-panel.component';
import { LibraryTakeoffSearchComponent } from './container/library-takeoff-search/library-takeoff-search.component';
import { HcuiTakeoffAutomaticFittingsFeatureModule } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { HcuiWbsFeatureModule } from '@hcworkspace/hcui/wbs/feature';

export const takeoffLibraryFeatureRoutes: Route[] = [
  {
    path: 'library-takeoff',
    component: LibraryTakeoffSearchComponent,
    data: {
      breadcrumb: { skip: true },
    },
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    HcuiTakeoffAutomaticFittingsFeatureModule,
    HcuiTakeoffLibraryDataAccessModule,
    HcuiTakeoffCoreFeatureModule,
    ReactiveFormsModule,
    RouterModule.forChild(takeoffLibraryFeatureRoutes),
    SharedContentUnifiedSearchFeatureModule,
    SharedEstimatingUserInterfaceContentModule,
    TranslocoModule,
    HcuiWbsFeatureModule,
  ],
  declarations: [LibraryTakeoffSearchComponent, LibraryTakeoffPanelComponent, LibraryTakeoffDetailComponent],
  exports: [LibraryTakeoffSearchComponent, LibraryTakeoffPanelComponent, LibraryTakeoffDetailComponent],
})
export class HcuiTakeoffLibraryFeatureModule {}
