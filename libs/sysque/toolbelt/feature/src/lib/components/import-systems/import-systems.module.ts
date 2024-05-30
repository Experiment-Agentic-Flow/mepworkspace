/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxButtonModule, DxTooltipModule } from 'devextreme-angular';
import { ImportSystemsComponent } from './import-systems.component';
import { SysqueFrameModule } from '../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueAlertModule } from '../../../../../../shared/ui/src/lib/components/sysque-alert';

@NgModule({
  declarations: [ImportSystemsComponent],
  imports: [CommonModule, FormsModule, DxButtonModule, DxTooltipModule, SysqueFrameModule, SysqueAlertModule],
  exports: [ImportSystemsComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ImportSystemsModule {}
