/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DxAccordionModule,
  DxButtonModule,
  DxDropDownBoxModule,
  DxFileUploaderModule,
  DxListModule,
  DxMenuModule,
  DxNumberBoxModule,
  DxPopupModule,
  DxSelectBoxModule,
  DxSwitchModule,
  DxTemplateModule,
  DxScrollViewModule,
  DxTreeViewModule,
  DxTooltipModule,
  DxContextMenuModule,
  DxTextBoxModule,
  DxDataGridModule,
  DxRadioGroupModule
} from 'devextreme-angular';
import { ShiftSegmentComponent } from './shift-segment/shift-segment.component';
import { SwitchWithLabelVComponent } from './switch-with-label-v/switch-with-label-v.component';
import { DxoItemDraggingModule, DxoLabelModule } from 'devextreme-angular/ui/nested';
import { RotateElementComponent } from './rotate-element/rotate-element.component';
import { ElectricalToolbeltComponent } from './tool-belt/electrical-toolbelt.component';
import { AppShellComponent } from './app-shell/app-shell.component';
import { SysquePopupAdDirective } from './app-shell/sysque-popup-adDirective';
import { DeleteSystemCategoryComponent } from './delete-system-category/delete-system-category.component';
import { SysqueSystemCategoryOptionsComponent } from './sysque-system-category-options/sysque-system-category-options.component';
import { FormsModule } from '@angular/forms';
import { AboutDialogComponent } from './components/workspace/about-dialog/about-dialog.component';
import { ImportScheduleComponent } from './components/tools/import-schedule/import-schedule.component';
import { SystemPanelFrameComponent } from './components/system-panel-frame/system-panel-frame.component';
import { CableTraySystemComponent } from './components/system-options/cable-tray-system/cable-tray-system.component';
import { SelectSystemComponent } from './components/select-system/select-system.component';
import { PanelSystemComponent } from './components/system-options/panel-system/panel-system.component';
import { CategoryScopeComponent } from './components/category-scope/category-scope.component';
import { RootPathSelectorComponent } from './components/root-path-selector/root-path-selector.component';
import { ApplyPanelDataComponent } from './components/detailing/apply-panel-data/apply-panel-data.component';
import { ConfigurationLocationComponent } from './components/workspace/configuration-location/configuration-location.component';
import { ConvertOptionsComponent } from './components/workspace/convert-options/convert-options.component';
import { AddFittingTabComponent } from './components/add-fitting-tab/add-fitting-tab.component';
import { CurateSearchComponent } from './components/add-fitting-tab/curate-search/curate-search.component';
import { FittingTreeViewComponent } from './components/add-fitting-tab/fitting-tree-view/fitting-tree-view.component';
import { AddFittingBtnComponent } from './components/add-fitting-btn/add-fitting-btn.component';
import { PopupRoutingComponent } from './popup-routing/popup-routing.component';
import { ApplyIdComponent } from './components/detailing/apply-id/apply-id.component';
import { AddFittingPopupComponent } from './components/add-fitting-popup/add-fitting-popup.component';
import { ManageBtnComponent } from './components/manage-btn/manage-btn.component';
import { SelectCategoryComponent } from './components/select-category/select-category.component';
import { NoAccessComponent } from './components/no-access/no-access.component';
import { ResultContainerComponent } from './components/result-container/result-container.component';
import { ElectricalSettingsComponent } from './components/tools/electrical-settings/electrical-settings.component';
import { MatTabsModule } from '@angular/material/tabs';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SysqueSelectColorComponent } from './components/sysque-select-color/sysque-select-color.component';
import { RangeNumberBoxComponent } from './components/circuit-parameter-container/range-number-box/range-number-box.component';
import { ManageModeComponent } from './components/manage-mode/manage-mode.component';
import { AddFittingModeComponent } from './components/add-fitting-mode/add-fitting-mode.component';
import { AnnotationSettingsComponent } from './components/workspace/annotation-settings/annotation-settings.component';
import { AnnotationSettingsTabComponent } from './components/workspace/annotation-settings/annotation-settings-tab/annotation-settings-tab.component';
import { CableTrayComponent } from './components/workspace/annotation-settings/annotation-settings-tab/cable-tray/cable-tray.component';
import { ConduitSettingsComponent } from './components/workspace/annotation-settings/annotation-settings-tab/conduit-settings/conduit-settings.component';
import { DxProgressBarModule } from "devextreme-angular";
import { AddFittingPanelFrameComponent } from './components/add-fitting-panel-frame/add-fitting-panel-frame.component';
import { ManageModeSrcPanelFrameComponent } from './components/manage-mode-src-panel-frame/manage-mode-src-panel-frame.component';
import { CircuitParameterContainerComponent } from './components/circuit-parameter-container/circuit-parameter-container.component';
import { CircuitFilterComponent } from './components/circuit-parameter-container/circuit-filter/circuit-filter.component';
import { ConduitFilterComponent } from './components/circuit-parameter-container/conduit-filter/conduit-filter.component';
import { ContainmentFilterComponent } from './components/circuit-parameter-container/containment-filter/containment-filter.component';
import { PanelCircuitFilterComponent } from './components/circuit-parameter-container/panel-circuit-filter/panel-circuit-filter.component';

import { CableTrayElevationTagComponent } from './components/workspace/annotation-settings/annotation-settings-tab/cable-tray/tag-options/elevation-tag/cable-tray-elevation-tag.component';
import { CableTrayItemNumberTagComponent } from './components/workspace/annotation-settings/annotation-settings-tab/cable-tray/tag-options/item-number-tag/cable-tray-item-number-tag.component';
import { CableTraySpoolTagComponent } from './components/workspace/annotation-settings/annotation-settings-tab/cable-tray/tag-options/spool-tag/cable-tray-spool-tag.component';
import { CableTraySizeTagComponent } from './components/workspace/annotation-settings/annotation-settings-tab/cable-tray/tag-options/size-tag/cable-tray-size-tag.component';
import { ConduitSettingsElevationTagComponent } from './components/workspace/annotation-settings/annotation-settings-tab/conduit-settings/tag-options/elevation-tag/conduit-settings-elevation-tag.component';
import { ConduitSettingsItemNumberTagComponent } from './components/workspace/annotation-settings/annotation-settings-tab/conduit-settings/tag-options/item-number-tag/conduit-settings-item-number-tag.component';
import { ConduitSettingsSizeTagComponent } from './components/workspace/annotation-settings/annotation-settings-tab/conduit-settings/tag-options/size-tag/conduit-settings-size-tag.component';
import { ConduitSettingsSpoolTagComponent } from './components/workspace/annotation-settings/annotation-settings-tab/conduit-settings/tag-options/spool-tag/conduit-settings-spool-tag.component';
import { ManageModeDestPanelFrameComponent } from './components/manage-mode-dest-panel-frame/manage-mode-dest-panel-frame.component';
import { CableTrayFamilyInformation } from './components/add-family-information/cable-tray-family-information/cable-tray-family-information.component';
import { FieldFabFamilyInformation } from './components/add-family-information/field-fab-family-information/field-fab-family-information.component';
import { SystemManagerComponent } from './components/system-manager/system-manager.component';
import { SystemManagerRowTemplateComponent } from './components/system-manager/system-manager-row-template/system-manager-row-template.component';
import { AddNewSpecificationComponent } from './components/add-new-specification/add-new-specification.component';
import { ProjectDataComponent } from './components/add-family-information/project-data/project-data-component';
import { SysqueTextButtonModule } from '../../../../shared/ui/src/lib/components/sysque-text-button/sysque-text-button.module';
import { AssignProjectParameterValuesComponent } from './components/assign-project-parameter-values/assign-project-parameter-values.component';
import { ConduitHangerTabComponent } from './components/conduit-hanger/conduit-hanger-tab.component';
import { ConduitHangerAttributesComponent } from './components/conduit-hanger/conduit-hanger-attributes/conduit-hanger-attributes.component';
import { AddProjectParameterComponent } from './components/add-project-parameter/add-project-parameter.component';
import { ImportSystemsComponent } from './components/import-systems/import-systems.component';
import { ConduitFamilyInformation } from './components/add-family-information/conduit-family-information/conduit-family-information.component';
import { JunctionBoxFamilyInformation } from './components/add-family-information/junction-box-family-information/junction-box-family-information.component';
import { SysQueSharedUiModule } from '../../../../shared/ui/src/lib/sysque-shared-ui.module';

@NgModule({
  imports: [
    CommonModule,
    BrowserAnimationsModule,
    DxButtonModule,
    DxoLabelModule,
    DxSwitchModule,
    DxListModule,
    DxAccordionModule,
    DxNumberBoxModule,
    DxPopupModule,
    DxTemplateModule,
    FormsModule,
    DxSelectBoxModule,
    DxFileUploaderModule,
    DxScrollViewModule,
    DxDropDownBoxModule,
    DxMenuModule,
    DxTreeViewModule,
    MatTabsModule,
    DxContextMenuModule,
    DxSwitchModule,
    DxTooltipModule,
    DxTextBoxModule,
    DxProgressBarModule,
    DxDataGridModule,
    DxListModule,
    DxRadioGroupModule,
    SysqueTextButtonModule,
    DxoItemDraggingModule,
    SysQueSharedUiModule
  ],
  declarations: [
    ShiftSegmentComponent,
    SwitchWithLabelVComponent,
    ElectricalToolbeltComponent,
    RotateElementComponent,
    AboutDialogComponent,
    AppShellComponent,
    SelectSystemComponent,
    SysquePopupAdDirective,
    ImportScheduleComponent,
    SystemPanelFrameComponent,
    CableTraySystemComponent,
    PanelSystemComponent,
    CategoryScopeComponent,
    RootPathSelectorComponent,
    ApplyPanelDataComponent,
    ConfigurationLocationComponent,
    AddFittingTabComponent,
    CurateSearchComponent,
    ConvertOptionsComponent,
    FittingTreeViewComponent,
    AddFittingBtnComponent,
    PopupRoutingComponent,
    ApplyIdComponent,
    AddFittingPopupComponent,
    ManageBtnComponent,
    SelectCategoryComponent,
    NoAccessComponent,
    ElectricalSettingsComponent,
    ResultContainerComponent,
    SysqueSelectColorComponent,
    RangeNumberBoxComponent,
    AddFittingModeComponent,
    ManageModeComponent,
    AnnotationSettingsComponent,
    AnnotationSettingsTabComponent,
    CableTrayComponent,
    ConduitSettingsComponent,
    AddFittingPanelFrameComponent,
    ManageModeSrcPanelFrameComponent,
    ManageModeDestPanelFrameComponent,
    CableTrayElevationTagComponent,
    CableTrayItemNumberTagComponent,
    CableTraySizeTagComponent,
    CableTraySpoolTagComponent,
    ConduitSettingsElevationTagComponent,
    ConduitSettingsItemNumberTagComponent,
    ConduitSettingsSizeTagComponent,
    ConduitSettingsSpoolTagComponent,
    CircuitParameterContainerComponent,
    CircuitFilterComponent,
    ConduitFilterComponent,
    ContainmentFilterComponent,
    PanelCircuitFilterComponent,
    CableTrayFamilyInformation,
    FieldFabFamilyInformation,
    SystemManagerComponent,
    SystemManagerRowTemplateComponent,
    AddNewSpecificationComponent,
    DeleteSystemCategoryComponent,
    SysqueSystemCategoryOptionsComponent,
    ProjectDataComponent,
    AssignProjectParameterValuesComponent,
    ConduitHangerTabComponent,
    ConduitHangerAttributesComponent,
    AddProjectParameterComponent,
    ImportSystemsComponent,
    ConduitFamilyInformation,
    JunctionBoxFamilyInformation
  ],
  exports: [
    ShiftSegmentComponent,
    SwitchWithLabelVComponent,
    ElectricalToolbeltComponent,
    RotateElementComponent,
    AboutDialogComponent,
    AppShellComponent,
    SelectSystemComponent,
    SysquePopupAdDirective,
    ImportScheduleComponent,
    CategoryScopeComponent,
    PanelSystemComponent,
    CableTraySystemComponent,
    ConfigurationLocationComponent,
    AddFittingTabComponent,
    CurateSearchComponent,
    ConvertOptionsComponent,
    FittingTreeViewComponent,
    AddFittingBtnComponent,
    PopupRoutingComponent,
    ApplyIdComponent,
    AddFittingPopupComponent,
    ManageBtnComponent,
    SelectCategoryComponent,
    NoAccessComponent,
    ResultContainerComponent,
    ElectricalSettingsComponent,
    SysqueSelectColorComponent,
    RangeNumberBoxComponent,
    AnnotationSettingsComponent,
    AnnotationSettingsTabComponent,
    CableTrayComponent,
    ConduitSettingsComponent,
    AddFittingPanelFrameComponent,
    ManageModeSrcPanelFrameComponent,
    ManageModeDestPanelFrameComponent,
    CableTrayElevationTagComponent,
    CableTrayItemNumberTagComponent,
    CableTraySizeTagComponent,
    CableTraySpoolTagComponent,
    ConduitSettingsElevationTagComponent,
    ConduitSettingsItemNumberTagComponent,
    ConduitSettingsSizeTagComponent,
    ConduitSettingsSpoolTagComponent,
    CircuitParameterContainerComponent,
    CircuitFilterComponent,
    ConduitFilterComponent,
    ContainmentFilterComponent,
    PanelCircuitFilterComponent,
    CableTrayFamilyInformation,
    FieldFabFamilyInformation,
    SystemManagerComponent,
    SystemManagerRowTemplateComponent,
    AddNewSpecificationComponent,
    DeleteSystemCategoryComponent,
    SysqueSystemCategoryOptionsComponent,
    ProjectDataComponent,
    AssignProjectParameterValuesComponent,
    AddProjectParameterComponent,
    ConduitHangerTabComponent,
    ConduitHangerAttributesComponent,
    ImportSystemsComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SysqueToolbeltFeatureModule {}
