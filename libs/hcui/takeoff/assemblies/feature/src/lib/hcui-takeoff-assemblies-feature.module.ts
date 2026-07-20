import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { AssembliesTakeoffSearchConfigApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
import { HcuiTakeoffAssembliesDataAccessModule } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { HcuiTakeoffCustomItemsFeatureModule } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { HcuiWbsFeatureModule, WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { SharedContentListManagementDataAccessModule } from '@hcworkspace/shared/content/list-management/data-access';
import { SharedContentProviderAssemblyLibraryAssembliesDataAccessModule } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DataLoadErrorComponent } from '@hcworkspace/shared/user-interface/error-templates';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { AssembliesTakeoffSearchConfigApiService } from './api-services/assemblies-takeoff-search-config-api.service';
import { AssemblyItemSearchComponent } from './components/assembly-item-search/assembly-item-search.component';
import { AssemblyItemsGridComponent } from './components/assembly-items-grid/assembly-items-grid.component';
import { AssemblyTakeoffDetailComponent } from './components/assembly-takeoff-detail/assembly-takeoff-detail.component';
import { AssemblyTakeoffPanelComponent } from './components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { EditAssemblyPanelComponent } from './components/edit-assembly-panel/edit-assembly-panel.component';
import { AssemblyTakeoffSearchComponent } from './container/assembly-takeoff-search/assembly-takeoff-search.component';
import { DesignationTakeoffSearchComponent } from './container/designation-takeoff-search/designation-takeoff-search.component';
import { featureScopeFactory } from './transloco.scope';
import { SpecializedTakeoffSearchComponent } from './container/specialized-takeoff-search/specialized-takeoff-search.component';
import { SpecializedTakeoffPanelComponent } from './components/specialized-takeoff-panel/specialized-takeoff-panel.component';
import { AssemblyTotalPricingAndLaborComponent } from './components/assembly-total-pricing-and-labor/assembly-total-pricing-and-labor.component';
import { AutocountDesignationPanelComponent } from './components/autocount-designation-panel/autocount-designation-panel.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    SharedContentUnifiedSearchFeatureModule,
    SharedContentListManagementDataAccessModule,
    SharedContentProviderAssemblyLibraryAssembliesDataAccessModule,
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
    WbsSelectComponent,
    AssemblyItemSearchComponent,
    AssemblyTakeoffDetailComponent,
    AssemblyItemsGridComponent,
    SpecializedTakeoffSearchComponent,
    SpecializedTakeoffPanelComponent,
    AssemblyTotalPricingAndLaborComponent,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    AssemblyTakeoffSearchComponent,
    AssemblyTakeoffPanelComponent,
    EditAssemblyPanelComponent,
    DesignationTakeoffSearchComponent,
    AutocountDesignationPanelComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: AssembliesTakeoffSearchConfigApi, useExisting: AssembliesTakeoffSearchConfigApiService },
  ],
  exports: [
    AssemblyTakeoffSearchComponent,
    AssemblyTakeoffDetailComponent,
    AssemblyTakeoffPanelComponent,
    AssemblyItemSearchComponent,
    AssemblyItemsGridComponent,
    EditAssemblyPanelComponent,
    DesignationTakeoffSearchComponent,
    SpecializedTakeoffSearchComponent,
    SpecializedTakeoffPanelComponent,
    AssemblyTotalPricingAndLaborComponent,
    AutocountDesignationPanelComponent,
  ],
})
export class HcuiTakeoffAssembliesFeatureModule {}
