import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HcuiTakeoffAssembliesDataAccessModule } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { AssemblyTakeoffDetailComponent } from './components/assembly-takeoff-detail/assembly-takeoff-detail.component';
import { AssemblyTakeoffPanelComponent } from './components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { AssemblyTakeoffSearchComponent } from './container/assembly-takeoff-search/assembly-takeoff-search.component';
import { featureScopeFactory } from './transloco.scope';
import { AssemblyItemsGridComponent } from './components/assembly-items-grid/assembly-items-grid.component';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { HcuiTakeoffCustomItemsFeatureModule } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { AssemblyItemSearchComponent } from './components/assembly-item-search/assembly-item-search.component';
import { HcuiWbsFeatureModule, WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { EditAssemblyPanelComponent } from './components/edit-assembly-panel/edit-assembly-panel.component';
import { DataLoadErrorComponent } from '@hcworkspace/shared/user-interface/error-templates';
import { DesignationTakeoffSearchComponent } from './container/designation-takeoff-search/designation-takeoff-search.component';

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
    HcuiSharedLegacyUiModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSliderPanelModule,
    HcuiTakeoffEstimateUiModule,
    HcuiTakeoffCustomItemsFeatureModule,
    HcuiWbsFeatureModule,
    DataLoadErrorComponent,
    WbsSelectComponent
  ],
  declarations: [
    AssemblyTakeoffSearchComponent,
    AssemblyTakeoffPanelComponent,
    AssemblyTakeoffDetailComponent,
    AssemblyItemsGridComponent,
    AssemblyItemSearchComponent,
    EditAssemblyPanelComponent,
    DesignationTakeoffSearchComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  exports: [AssemblyTakeoffSearchComponent, AssemblyTakeoffDetailComponent, AssemblyTakeoffPanelComponent, EditAssemblyPanelComponent, DesignationTakeoffSearchComponent],
})
export class HcuiTakeoffAssembliesFeatureModule {}
