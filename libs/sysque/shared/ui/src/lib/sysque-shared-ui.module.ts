/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DxPopupComponent,
  DxPopupModule,
  DxSelectBoxModule,
  DxTabPanelModule,
  DxTabsModule,
  DxTemplateModule,
  DxProgressBarModule,
  DxTooltipModule,
  DxScrollViewModule,
  DxButtonModule,
  DxNumberBoxModule,
  DxRadioGroupModule,
  DxCheckBoxModule,
  DxTextBoxModule,
  DxTextAreaModule,
  DxDataGridModule
} from 'devextreme-angular';

import { SysQuePopupComponent } from './components/sysque-popup/sysque-popup.component';
import { SysqueSelectBoxComponent } from './components/sysque-select-box/sysque-select-box.component';
import { SysqueCheckBoxContainerComponent } from './components/sysque-check-box-container/sysque-check-box-container.component';
import { FormsModule } from '@angular/forms';
import { SysqueAlertComponent } from './components/sysque-alert/sysque-alert.component';
import { SysqueTooltipComponent } from './components/sysque-tooltip/sysque-tooltip.component';
import { SysqueMsgPopupComponent } from './components/sysque-msg-popup/sysque-msg-popup.component';
import { SysqueTabComponent } from './components/sysque-tab/sysque-tab.component';
import { SysqueOptionsLineComponent } from './components/sysque-options-line/sysque-options-line.component';
import { SysqueProgressBarComponent } from './components/sysque-progress-bar/sysque-progress-bar.component';
import { SysQueContextMenuComponent } from './components/sysque-context-menu/sysque-context-menu.component';
import { SysqueDropdownOptionsLineComponent } from './components/sysque-dropdown-options-line/sysque-dropdown-options-line.component';
import { SysqueRadioButtonOptionsLineComponent } from './components/sysque-radio-button-options-line/sysque-radio-button-options-line.component';
import { SysqueLocationOptionsLineComponent } from './components/sysque-location-options-line/sysque-location-options-line.component';
import { SysqueCheckboxOptionsLineComponent } from './components/sysque-check-box-options-line/sysque-check-box-options-line.component';
import { SysqueNumberBoxOptionsLineComponent } from './components/sysque-number-box-options-line/sysque-number-box-options-line.component';
import { SysquePropertiesListComponent } from './components/sysque-properties-list/sysque-properties-list.component';
import { SysqueDropdownServiceTypeComponent } from './components/sysque-dropdown-service-type/sysque-dropdown-service-type.component';
import { SysqueTextBoxDescriptionComponent } from './components/sysque-text-area-description/sysque-text-area-description.component';
import { SysqueToggleButtonComponent } from './components/sysque-switch-button/sysque-switch-button.component';
import { SysqueDropdownConnectorsComponent } from './components/sysque-dropdown-connectors/sysque-dropdown-connectors.component';
import { SysqueDatagridSizeRangeComponent } from './components/sysque-datagrid-size-range/sysque-datagrid-size-range.component';
import { SysqueAddButtonComponent } from './components/sysque-add-button/sysque-add-button.component';

@NgModule({
  imports: [
    CommonModule,
    DxPopupModule,
    DxSelectBoxModule,
    FormsModule,
    DxTemplateModule,
    DxTabPanelModule,
    DxTabsModule,
    DxTooltipModule,
    DxScrollViewModule,
    DxProgressBarModule,
    DxButtonModule,
    DxNumberBoxModule,
    DxRadioGroupModule,
    DxCheckBoxModule,
    DxTextBoxModule,
    DxTextAreaModule,
    DxDataGridModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  declarations: [
    SysQuePopupComponent,
    SysqueSelectBoxComponent,
    SysqueCheckBoxContainerComponent,
    SysqueAlertComponent,
    SysqueTooltipComponent,
    SysqueTabComponent,
    SysqueOptionsLineComponent,
    SysqueProgressBarComponent,
    SysqueMsgPopupComponent,
    SysqueProgressBarComponent,
    SysQueContextMenuComponent,
    SysqueOptionsLineComponent,
    SysqueDropdownOptionsLineComponent,
    SysqueNumberBoxOptionsLineComponent,
    SysqueRadioButtonOptionsLineComponent,
    SysqueCheckboxOptionsLineComponent,
    SysqueLocationOptionsLineComponent,
    SysquePropertiesListComponent,
    SysqueDropdownServiceTypeComponent,
    SysqueTextBoxDescriptionComponent,
    SysqueToggleButtonComponent,
    SysqueDropdownConnectorsComponent,
    SysqueDatagridSizeRangeComponent,
    SysqueAddButtonComponent
  ],
  exports: [
    SysQuePopupComponent,
    DxPopupComponent,
    SysqueSelectBoxComponent,
    SysqueCheckBoxContainerComponent,
    SysqueAlertComponent,
    SysqueTabComponent,
    SysqueTooltipComponent,
    SysqueOptionsLineComponent,
    SysqueProgressBarComponent,
    SysqueMsgPopupComponent,
    DxButtonModule,
    SysqueProgressBarComponent,
    SysQueContextMenuComponent,
    SysqueOptionsLineComponent,
    SysqueDropdownOptionsLineComponent,
    SysqueNumberBoxOptionsLineComponent,
    SysqueRadioButtonOptionsLineComponent,
    SysqueCheckboxOptionsLineComponent,
    SysqueLocationOptionsLineComponent,
    SysquePropertiesListComponent,
    SysqueDropdownServiceTypeComponent,
    SysqueTextBoxDescriptionComponent,
    SysqueToggleButtonComponent,
    SysqueDropdownConnectorsComponent,
    SysqueDatagridSizeRangeComponent,
    SysqueAddButtonComponent
  ],
})
export class SysQueSharedUiModule {}
