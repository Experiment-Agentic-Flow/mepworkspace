/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RemoveSystemCategoryComponent } from './remove-system-category.component';
import { RouterModule, Routes } from '@angular/router';
import { SysqueFrameModule } from 'libs/sysque/shared/ui/src/lib/components/sysque-frame';
import { DxButtonModule } from 'devextreme-angular';

const routes: Routes = [
  {
    path: 'dialog/remove-system-dialog',
    component: RemoveSystemCategoryComponent,
    data: { isSystemOperation: true },
  },
  {
    path: 'dialog/remove-category-dialog',
    component: RemoveSystemCategoryComponent,
    data: { isSystemOperation: false },
  }
];

@NgModule({
  declarations: [RemoveSystemCategoryComponent],
  imports: [CommonModule, RouterModule.forChild(routes), SysqueFrameModule, DxButtonModule],
  exports: [RemoveSystemCategoryComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class RemoveSystemCategoryModule {}
