/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysquePropertiesListModule } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueNumberBoxOptionsLineModule } from '../../../../../../../shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueDropdownConnectorsModule } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-connectors';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { DxButtonModule } from 'devextreme-angular';
import { RouterModule, Routes } from '@angular/router';
import { SysquePdfLocationModule } from 'libs/sysque/shared/ui/src/lib/components/sysque-pdf-location';
import { DeviceEquipmentFamilyInformation } from './device-equipment-family-information.component';

const routes: Routes = [
  { path: 'dialog/device-equipment-family-information-dialog', component: DeviceEquipmentFamilyInformation },
];

@NgModule({
  declarations: [DeviceEquipmentFamilyInformation],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SysquePropertiesListModule,
    SysqueNumberBoxOptionsLineModule,
    SysqueDropdownConnectorsModule,
    SysquePdfLocationModule,
    SysqueAlertModule,
    DxButtonModule
  ],
  exports: [DeviceEquipmentFamilyInformation],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DeviceEquipmentFamilyInformationModule {}