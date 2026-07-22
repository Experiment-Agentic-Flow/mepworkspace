/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FittingPrioritizationRowTemplateComponent } from './fitting-prioritization-row-template.component';
import { FormsModule } from '@angular/forms';
import { SysqueContextMenuModule } from '../../../../../../../shared/ui/src/lib/components/sysque-context-menu';

@NgModule({
  declarations: [FittingPrioritizationRowTemplateComponent],
  imports: [CommonModule, FormsModule, SysqueContextMenuModule],
  exports: [FittingPrioritizationRowTemplateComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FittingPrioritizationRowTemplateModule {}
