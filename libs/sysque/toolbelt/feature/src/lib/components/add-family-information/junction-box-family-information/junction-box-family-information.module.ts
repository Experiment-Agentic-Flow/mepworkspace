/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JunctionBoxFamilyInformation } from './junction-box-family-information.component';
import { RouterModule, Routes } from '@angular/router';
import { SysquePropertiesListModule } from 'libs/sysque/shared/ui/src/lib/components/sysque-properties-list';
import { SysqueNumberBoxOptionsLineModule } from 'libs/sysque/shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueTextBoxDescriptionModule } from 'libs/sysque/shared/ui/src/lib/components/sysque-text-area-description';
import { SysqueToggleButtonModule } from 'libs/sysque/shared/ui/src/lib/components/sysque-switch-button';
import { SysqueDropdownConnectorsModule } from 'libs/sysque/shared/ui/src/lib/components/sysque-dropdown-connectors';
import { SysqueAlertModule } from 'libs/sysque/shared/ui/src/lib/components/sysque-alert';
import { DxButtonModule } from 'devextreme-angular';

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
