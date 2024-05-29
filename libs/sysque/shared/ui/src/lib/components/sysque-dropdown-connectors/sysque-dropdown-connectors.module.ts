/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysqueDropdownConnectorsComponent } from './sysque-dropdown-connectors.component';
import { SysqueSelectBoxModule } from '../sysque-select-box';

@NgModule({
  declarations: [
    SysqueDropdownConnectorsComponent
  ],
  imports: [
    CommonModule, 
    // SysqueSelectBoxModule
  ],
  exports: [
    // SysqueDropdownConnectorsComponent
  ],
})
export class SysqueDropdownConnectorsModule {}
