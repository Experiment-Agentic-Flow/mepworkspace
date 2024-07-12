/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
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
import { RouterModule, Routes } from '@angular/router';
import { LineGraphicsModule } from '../line-graphics';
import { SysqueContextMenuModule } from '../../../../../../../shared/ui/src/lib/components/sysque-context-menu';
import { CreateServiceTypeModule } from '../create-service-type';
import { DeleteServiceTypeModule } from '../delete-service-type';

const routes: Routes = [{ path: 'dialog/cable-tray-family-information-dialog', component: CableTrayFamilyInformation }];

@NgModule({
  declarations: [CableTrayFamilyInformation],
  imports: [
    CommonModule,
    SysquePropertiesListModule,
    SysqueNumberBoxOptionsLineModule,
    SysqueDropdownServiceTypeModule,
    SysqueDropdownConnectorsModule,
    SysqueToggleButtonModule,
    SysqueTextBoxDescriptionModule,
    SysqueDatagridSizeRangeModule,
    SysqueAlertModule,
    DxButtonModule,
    LineGraphicsModule,
    CreateServiceTypeModule,
    DeleteServiceTypeModule,
    SysqueContextMenuModule,
    RouterModule.forChild(routes)
  ],
  exports: [CableTrayFamilyInformation],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CableTrayFamilyInformationModule {}
