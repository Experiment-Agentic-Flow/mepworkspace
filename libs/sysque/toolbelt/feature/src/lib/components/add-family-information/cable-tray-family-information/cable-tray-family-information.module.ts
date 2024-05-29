/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableTrayFamilyInformation } from './cable-tray-family-information.component';
import { SysquePropertiesListModule } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueNumberBoxOptionsLineModule } from '../../../../../../../shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueDropdownServiceTypeModule } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-service-type';
import { SysqueDropdownConnectorsModule } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-connectors';
import { SysqueToggleButtonModule } from '../../../../../../../shared/ui/src/lib/components/sysque-switch-button';
import { SysqueTextBoxDescriptionModule } from '../../../../../../../shared/ui/src/lib/components/sysque-text-area-description';
import { SysqueDatagridSizeRangeModule } from '../../../../../../../shared/ui/src/lib/components/sysque-datagrid-size-range';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { DxButtonModule } from 'devextreme-angular';

@NgModule({
  declarations: [
    // CableTrayFamilyInformation
  ],
  imports: [
    CommonModule,
    // SysquePropertiesListModule,
    // SysqueNumberBoxOptionsLineModule,
    // SysqueDropdownServiceTypeModule,
    // SysqueDropdownConnectorsModule,
    // SysqueToggleButtonModule,
    // SysqueTextBoxDescriptionModule,
    // SysqueDatagridSizeRangeModule,
    // SysqueAlertModule,
    DxButtonModule
  ],
  exports: [
    // CableTrayFamilyInformation
  ]
})
export class CableTrayFamilyInformationModule { }