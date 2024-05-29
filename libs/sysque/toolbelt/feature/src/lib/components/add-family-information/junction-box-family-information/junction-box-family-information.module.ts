/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from "@angular/core";
import { JunctionBoxFamilyInformation } from "./junction-box-family-information.component";
import { CommonModule } from "@angular/common";
import { SysquePropertiesListModule } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueNumberBoxOptionsLineModule } from '../../../../../../../shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueDropdownConnectorsModule } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-connectors';
import { SysqueToggleButtonModule } from '../../../../../../../shared/ui/src/lib/components/sysque-switch-button';
import { SysqueTextBoxDescriptionModule } from '../../../../../../../shared/ui/src/lib/components/sysque-text-area-description';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { DxButtonModule } from 'devextreme-angular';

@NgModule({
    declarations: [
      //JunctionBoxFamilyInformation
    ],
    imports: [
      CommonModule,
      // SysquePropertiesListModule,
      // SysqueNumberBoxOptionsLineModule,
      // SysqueDropdownConnectorsModule,
      // SysqueToggleButtonModule,
      // SysqueTextBoxDescriptionModule,
      // SysqueAlertModule,
      DxButtonModule
    ],
    exports: [
      //JunctionBoxFamilyInformation
    ]
})

export class JunctionBoxFamilyInformationModule { }