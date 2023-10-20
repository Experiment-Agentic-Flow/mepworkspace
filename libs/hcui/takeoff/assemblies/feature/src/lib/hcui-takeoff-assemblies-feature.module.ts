import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffAssembliesDataAccessModule } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { AssemblyTakeoffDetailComponent } from './components/assembly-takeoff-detail/assembly-takeoff-detail.component';
import { AssemblyTakeoffPanelComponent } from './components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { AssemblyTakeoffSearchComponent } from './container/assembly-takeoff-search/assembly-takeoff-search.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { AssemblyItemsGridComponent } from './components/assembly-items-grid/assembly-items-grid.component';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { HcuiTakeoffCustomItemsFeatureModule } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { AssemblyItemSearchComponent } from './components/assembly-item-search/assembly-item-search.component';
import { HcuiWbsFeatureModule } from '@hcworkspace/hcui/wbs/feature';
import { EditAssemblyPanelComponent } from './components/edit-assembly-panel/edit-assembly-panel.component';

export const takeoffAssemblyTakeoffFeatureRoutes: Route[] = [
  {
    path: 'assemblytakeoff',
    component: AssemblyTakeoffSearchComponent,
    data: {
      breadcrumb: { skip: true },
    },
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    SharedContentUnifiedSearchFeatureModule,
    HcuiTakeoffCoreFeatureModule,
    HcuiTakeoffAssembliesDataAccessModule,
    SharedEstimatingUserInterfaceContentModule,
    RouterModule.forChild(takeoffAssemblyTakeoffFeatureRoutes),
    HcuiSharedLegacyUiModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSliderPanelModule,
    HcuiTakeoffEstimateUiModule,
    HcuiTakeoffCustomItemsFeatureModule,
    HcuiWbsFeatureModule,
  ],
  declarations: [
    AssemblyTakeoffSearchComponent,
    AssemblyTakeoffPanelComponent,
    AssemblyTakeoffDetailComponent,
    AssemblyItemsGridComponent,
    AssemblyItemSearchComponent,
    EditAssemblyPanelComponent,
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
  exports: [AssemblyTakeoffSearchComponent, AssemblyTakeoffDetailComponent, AssemblyTakeoffPanelComponent, EditAssemblyPanelComponent],
})
export class HcuiTakeoffAssembliesFeatureModule {}
