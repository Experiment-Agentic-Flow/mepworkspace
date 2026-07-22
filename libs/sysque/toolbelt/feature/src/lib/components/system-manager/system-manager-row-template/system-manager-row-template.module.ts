/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SystemManagerRowTemplateComponent } from './system-manager-row-template.component';
import { FormsModule } from '@angular/forms';
import { SysqueContextMenuModule } from '../../../../../../../shared/ui/src/lib/components/sysque-context-menu';

@NgModule({
  declarations: [SystemManagerRowTemplateComponent],
  imports: [CommonModule, FormsModule, SysqueContextMenuModule],
  exports: [SystemManagerRowTemplateComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SystemManagerRowTemplateModule {}
