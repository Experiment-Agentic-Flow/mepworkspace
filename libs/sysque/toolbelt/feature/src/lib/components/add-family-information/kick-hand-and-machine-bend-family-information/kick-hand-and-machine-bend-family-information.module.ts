/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysquePropertiesListModule } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueDropdownConnectorsModule } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-connectors';
import { SysqueToggleButtonModule } from '../../../../../../../shared/ui/src/lib/components/sysque-switch-button';
import { SysqueTextBoxDescriptionModule } from '../../../../../../../shared/ui/src/lib/components/sysque-text-area-description';
import { SysqueDatagridSizeRangeModule } from '../../../../../../../shared/ui/src/lib/components/sysque-datagrid-size-range';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { DxButtonModule, DxTabPanelModule } from 'devextreme-angular';
import { RouterModule, Routes } from '@angular/router';
import { KickHandAndMachineBendFamilyInformation } from './kick-hand-and-machine-bend-family-information.component';


const routes: Routes = [{ path: 'dialog/kick-hand-and-machine-bend-family-information-dialog', component: KickHandAndMachineBendFamilyInformation }];

@NgModule({
  declarations: [KickHandAndMachineBendFamilyInformation],
  imports: [
    CommonModule, 
    SysquePropertiesListModule,
    SysqueDropdownConnectorsModule,
    SysqueToggleButtonModule,
    SysqueTextBoxDescriptionModule,
    SysqueDatagridSizeRangeModule,
    DxButtonModule, 
    DxTabPanelModule,
    SysqueAlertModule, 
    RouterModule.forChild(routes)],
  exports: [KickHandAndMachineBendFamilyInformation],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class KickHandAndMachineBendFamilyInformationModule {}
