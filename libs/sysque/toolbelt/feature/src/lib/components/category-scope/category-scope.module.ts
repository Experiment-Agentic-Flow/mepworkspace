/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxContextMenuModule, DxPopupModule, DxProgressBarModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { CategoryScopeComponent } from './category-scope.component';
import { CATEGORY_SCOPE_FACADE_TOKEN } from 'libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/category-scope-facade-interface';
import { SysqueTooltipModule } from '../../../../../../shared/ui/src/lib/components/sysque-tooltip';
import { CategoryScopeFacade } from '../../+state/category-scope/category-scope-facade';
import { AddFittingBtnModule } from '../add-fitting-btn';
import { SysqueAlertModule } from '../../../../../../shared/ui/src/lib/components/sysque-alert';

@NgModule({
  declarations: [
    // CategoryScopeComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DxContextMenuModule,
    DxSelectBoxModule,
    DxTemplateModule,
    DxProgressBarModule,
    DxPopupModule,
    // SysqueTooltipModule,
    // AddFittingBtnModule,
    // SysqueAlertModule

  ],
  providers: [
    { provide: CATEGORY_SCOPE_FACADE_TOKEN, useClass: CategoryScopeFacade }
  ],
  exports: [
    // CategoryScopeComponent
  ]
})
export class CategoryScopeModule { }
