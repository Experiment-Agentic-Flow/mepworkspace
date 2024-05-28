/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableTraySizeTagComponent } from './cable-tray-size-tag.component';
import { SysqueDropdownOptionsLineModule } from '../../../../../../../../../../../shared/ui/src/lib/components/sysque-dropdown-options-line';
import { SysqueNumberBoxOptionsLineModule } from '../../../../../../../../../../../shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueRadioButtonOptionsLineModule } from '../../../../../../../../../../../shared/ui/src/lib/components/sysque-radio-button-options-line';
import { SysqueCheckBoxOptionsLineModule } from '../../../../../../../../../../../shared/ui/src/lib/components/sysque-check-box-options-line';
import { SysqueLocationOptionsLineModule } from '../../../../../../../../../../../shared/ui/src/lib/components/sysque-location-options-line';

@NgModule({
  declarations: [
    // CableTraySizeTagComponent
  ],
  imports: [
    CommonModule,
    // SysqueDropdownOptionsLineModule,
    // SysqueNumberBoxOptionsLineModule,
    // SysqueRadioButtonOptionsLineModule,
    // SysqueCheckBoxOptionsLineModule,
    // SysqueLocationOptionsLineModule
  ],
  exports: [
    // CableTraySizeTagComponent
  ]
})
export class CableTraySizeTagModule { }