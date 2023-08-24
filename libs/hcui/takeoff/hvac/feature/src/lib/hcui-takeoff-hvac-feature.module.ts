import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HvacTakeoffComponent } from './components/hvac-takeoff/hvac-takeoff.component';
import { HvacTakeoffPanelComponent } from './components/hvac-takeoff-panel/hvac-takeoff-panel.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffHvacDataAccessModule } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { HvacTakeoffDetailComponent } from './components/hvac-takeoff-detail/hvac-takeoff-detail.component';
import { HvacTakeoffDimensionsComponent } from './components/hvac-takeoff-dimensions/hvac-takeoff-dimensions.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { DxNumberBoxModule, DxToolbarModule } from 'devextreme-angular';
import { HvacTakeoffDimensionsRowComponent } from './components/hvac-takeoff-dimensions-row/hvac-takeoff-dimensions-row.component';
import { SharedUserInterfaceMepDynamicFormModule } from '@hcworkspace/shared/user-interface/mep-dynamic-form';
import { HcuiWbsFeatureModule } from '@hcworkspace/hcui/wbs/feature';
import { HvacTakeoffToolbarComponent } from './components/hvac-takeoff-toolbar/hvac-takeoff-toolbar.component';
import { HvacTakeoffSectionsComponent } from './components/hvac-takeoff-sections/hvac-takeoff-sections.component';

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
    HcuiTakeoffCoreFeatureModule,
    SharedEstimatingUserInterfaceContentModule,
    RouterModule.forChild(takeoffHvacFeatureRoutes),
    DxNumberBoxModule,
    SharedUserInterfaceMepDynamicFormModule,
    HcuiWbsFeatureModule,
    DxToolbarModule,
  ],
  declarations: [
    HvacTakeoffComponent,
    HvacTakeoffPanelComponent,
    HvacTakeoffDetailComponent,
    HvacTakeoffDimensionsComponent,
    HvacTakeoffDimensionsRowComponent,
    HvacTakeoffToolbarComponent,
    HvacTakeoffSectionsComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
  exports: [HvacTakeoffComponent],
})
export class HcuiTakeoffHvacFeatureModule {}
