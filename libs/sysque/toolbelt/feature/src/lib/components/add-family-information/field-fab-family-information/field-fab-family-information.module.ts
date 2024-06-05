/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxButtonModule } from 'devextreme-angular';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { FieldFabFamilyInformation } from './field-fab-family-information.component';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [{ path: 'dialog/field-fab-family-information-dialog', component: FieldFabFamilyInformation }];

@NgModule({
  declarations: [FieldFabFamilyInformation],
  imports: [CommonModule, DxButtonModule, SysqueAlertModule, RouterModule.forChild(routes)],
  exports: [FieldFabFamilyInformation],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class FieldFabFamilyInformationModule {}
