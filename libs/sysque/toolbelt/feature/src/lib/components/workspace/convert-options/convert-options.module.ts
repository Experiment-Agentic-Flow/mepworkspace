/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConvertOptionsComponent } from './convert-options.component';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';

@NgModule({
  declarations: [
    // ConvertOptionsComponent
  ],
  imports: [
    CommonModule, 
    // SysqueFrameModule
  ],
  exports: [
    // ConvertOptionsComponent
  ]
})
export class ConvertOptionsModule { }