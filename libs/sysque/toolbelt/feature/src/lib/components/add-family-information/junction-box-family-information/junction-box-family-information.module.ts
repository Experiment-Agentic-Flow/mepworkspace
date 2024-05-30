/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { JunctionBoxFamilyInformation } from './junction-box-family-information.component';
import { CommonModule } from '@angular/common';
import { SysquePropertiesListModule } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueNumberBoxOptionsLineModule } from '../../../../../../../shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueDropdownConnectorsModule } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-connectors';
import { SysqueToggleButtonModule } from '../../../../../../../shared/ui/src/lib/components/sysque-switch-button';
import { SysqueTextBoxDescriptionModule } from '../../../../../../../shared/ui/src/lib/components/sysque-text-area-description';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { DxButtonModule } from 'devextreme-angular';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: 'dialog/junction-box-family-information-dialog', component: JunctionBoxFamilyInformation },
];

@NgModule({
  declarations: [JunctionBoxFamilyInformation],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SysquePropertiesListModule,
    SysqueNumberBoxOptionsLineModule,
    SysqueTextBoxDescriptionModule,
    SysqueToggleButtonModule,
    SysqueDropdownConnectorsModule,
    SysqueAlertModule,
    DxButtonModule
  ],
  exports: [JunctionBoxFamilyInformation],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class JunctionBoxFamilyInformationModule {}
