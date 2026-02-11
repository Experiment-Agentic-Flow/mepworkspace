import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { HcuiTakeoffAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { HcuiTakeoffCustomItemsFeatureModule } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { HcuiTakeoffEstimateAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { HcuiTakeoffFavoritesFeatureModule } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { HcuiTakeoffHvacFeatureModule } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { HcuiTakeoffLibraryFeatureModule } from '@hcworkspace/hcui/takeoff/library/feature';
import { HcuiTakeoffRecommendedFeatureModule } from '@hcworkspace/hcui/takeoff/recommended/feature';
import { HcuiWbsFeatureModule } from '@hcworkspace/hcui/wbs/feature';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { HcuiTakeoffEstimateDataAccessModule } from '@hcworkspace/takeoff/estimate/data-access';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import {
  DxButtonModule,
  DxCheckBoxModule,
  DxDataGridModule,
  DxPopupModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { DxSelectBoxModule } from 'devextreme-angular/ui/select-box';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { TakeoffAuditTrailGridConfigFactory } from './components/takeoff-audit-trail-grid/configuration/takeoff-audit-trail-grid-config-factory';
import { TakeoffAuditTrailGridComponent } from './components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component';
import { TakeoffReplaceItemComponent } from './components/takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { TakeoffReplaceAssemblyComponent } from './components/takeoff-replace-assembly/takeoff-replace-assembly.component';
import { TakeoffAuditTrailComponent } from './components/takeoff-audit-trail/takeoff-audit-trail.component';
import { TakeoffContainerComponent } from './components/takeoff-container/takeoff-container.component';
import { AdaptiveLayoutTakeoffContainerComponent } from './components/adaptive-layout-takeoff-container/adaptive-layout-takeoff-container.component';
import { TakeoffItemToReplaceGridComponent } from './components/takeoff-item-to-replace-grid/takeoff-item-to-replace-grid.component';
import { TakeoffAssemblyToReplaceGridComponent } from './components/takeoff-assembly-to-replace-grid/takeoff-assembly-to-replace-grid.component';
import { TakeoffSelectedReplacementItemGridComponent } from './components/takeoff-selected-replacement-item-grid/takeoff-selected-replacement-item-grid.component';
import { ReplaceSizeCellTemplateComponent } from './components/templates/replace-size-cell-template/replace-size-cell-template.component';
import { ReplaceSizeEditCellTemplateComponent } from './components/templates/replace-size-edit-cell-template/replace-size-edit-cell-template.component';
import { SourceCellTemplateComponent } from './components/templates/source-cell-template/source-cell-template.component';
import { UnableToEditAssemblyPopup } from './components/unable-to-edit-assembly-pop-up/unable-to-edit-assembly-pop-up.component';
import { EstimateTakeoffComponent } from './containers/estimate-takeoff/estimate-takeoff.component';
import { featureScopeFactory } from './transloco.scope';
import { TypicalDropdownComponent } from '@hcworkspace/hcui/takeoff/typicals/feature';
import { TakeoffDuplicateMultipleItemsComponent } from './components/takeoff-duplicate-multiple-items/takeoff-duplicate-multiple-items.component';
import { TakeoffAuditTrailMasterDetailFactoryComponent } from './components/takeoff-audit-trail-master-detail-factory/takeoff-audit-trail-master-detail-factory.component';
import { TakeoffAuditTrailAssemblyDetailGridComponent } from './components/takeoff-audit-trail-assembly-detail-grid/takeoff-audit-trail-assembly-detail-grid.component';
import { TakeoffAuditTrailTypicalDetailGridComponent } from './components/takeoff-audit-trail-typical-detail-grid/takeoff-audit-trail-typical-detail-grid.component';
import { MepNoDataPlaceholderComponent } from '@hcworkspace/shared/user-interface/mep-no-data-placeholder';
import { TakeoffChangeWorkBreakdownsComponent } from './components/takeoff-change-work-breakdowns/takeoff-change-work-breakdowns.component';
import { AngularSplitModule } from 'angular-split';
import { TakeoffContainerSwitcherComponent } from './components/takeoff-container-switcher/takeoff-container-switcher.component';
import { CountLengthCellTemplateComponent } from '@hcworkspace/hcui/takeoff/shared/ui';
import { TakeoffSelectedReplacementAssemblyGridComponent } from './components/takeoff-selected-replacement-assembly-grid/takeoff-selected-replacement-assembly-grid.component';

@NgModule({
  imports: [
    // WbsTagCellTemplateComponent,
    // LineItemWbsEditCellTemplateComponent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HcuiTakeoffEstimateUiModule.forRoot(),
    SharedContentUnifiedSearchFeatureModule,
    DxDataGridModule,
    NgSelectModule,
    FeatureToggleModule,
    HcuiSharedLegacyUiModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxButtonModule,
    HcuiWbsFeatureModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedLegacyUiModule,
    SharedDrawingsFeatureModule,
    DxTooltipModule,
    DxCheckBoxModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    HcuiTakeoffEstimateDataAccessModule,
    SharedUserInterfaceMepDialogModule,
    DxSelectBoxModule,
    SharedUserInterfaceToggleButtonModule,
    HcuiTakeoffCustomItemsFeatureModule,
    HcuiTakeoffEstimateAssembliesFeatureModule,
    SharedUserInterfaceMepSpinnerModule,
    HcuiTakeoffCoreFeatureModule,
    HcuiTakeoffAssembliesFeatureModule,
    HcuiTakeoffFavoritesFeatureModule,
    HcuiTakeoffHvacFeatureModule,
    HcuiTakeoffLibraryFeatureModule,
    DxPopupModule,
    HcuiTakeoffRecommendedFeatureModule,
    TypicalDropdownComponent,
    TakeoffDuplicateMultipleItemsComponent,
    TakeoffChangeWorkBreakdownsComponent,
    MepNoDataPlaceholderComponent,
    AngularSplitModule,
    CountLengthCellTemplateComponent,
    TakeoffReplaceAssemblyComponent,
    TakeoffAssemblyToReplaceGridComponent,
    TakeoffSelectedReplacementAssemblyGridComponent  
],
  declarations: [
    EstimateTakeoffComponent,
    TakeoffAuditTrailComponent,
    TakeoffAuditTrailGridComponent,
    TakeoffReplaceItemComponent,
    TakeoffItemToReplaceGridComponent,
    TakeoffSelectedReplacementItemGridComponent,
    ReplaceSizeEditCellTemplateComponent,
    ReplaceSizeCellTemplateComponent,
    SourceCellTemplateComponent,
    TakeoffContainerComponent,
    AdaptiveLayoutTakeoffContainerComponent,
    UnableToEditAssemblyPopup,
    TakeoffAuditTrailMasterDetailFactoryComponent,
    TakeoffAuditTrailAssemblyDetailGridComponent,
    TakeoffAuditTrailTypicalDetailGridComponent,
    TakeoffContainerSwitcherComponent
  ],
  providers: [
    TakeoffAuditTrailGridConfigFactory,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  exports: [
    TakeoffAuditTrailComponent,
    TakeoffReplaceItemComponent,
    TakeoffContainerComponent,
    AdaptiveLayoutTakeoffContainerComponent,
    EstimateTakeoffComponent,
    TakeoffContainerSwitcherComponent
  ],
})
export class HcuiTakeoffEstimateFeatureModule {}
