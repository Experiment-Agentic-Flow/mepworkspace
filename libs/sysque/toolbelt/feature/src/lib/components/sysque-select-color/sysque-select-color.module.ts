/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxSelectBoxModule } from 'devextreme-angular';
import { SysqueSelectColorComponent } from './sysque-select-color.component';

@NgModule({
  declarations: [SysqueSelectColorComponent],
  imports: [CommonModule, DxSelectBoxModule],
  exports: [SysqueSelectColorComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SysqueSelectColorModule {}
