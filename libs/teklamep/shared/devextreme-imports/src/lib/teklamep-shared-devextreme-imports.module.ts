/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { NgModule } from '@angular/core';
import { DxListModule } from 'devextreme-angular/ui/list';
import { DxSelectBoxModule } from 'devextreme-angular/ui/select-box';
import { DxTreeViewModule } from 'devextreme-angular/ui/tree-view';
import { DxTooltipModule } from 'devextreme-angular/ui/tooltip';
import { DxTextBoxModule } from 'devextreme-angular/ui/text-box';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { DxTagBoxModule } from 'devextreme-angular/ui/tag-box';
import { DxTabPanelModule } from 'devextreme-angular/ui/tab-panel';
import { DxCheckBoxModule } from 'devextreme-angular/ui/check-box';
import { DxTemplateModule } from 'devextreme-angular/core';
import { DxAutocompleteModule } from 'devextreme-angular/ui/autocomplete';
import { DxScrollViewModule } from 'devextreme-angular/ui/scroll-view';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { DxToastModule } from 'devextreme-angular/ui/toast';
import { DxRangeSliderModule } from 'devextreme-angular';

@NgModule({
  imports: [
    DxListModule,
    DxSelectBoxModule,
    DxTreeViewModule,
    DxTooltipModule,
    DxTextBoxModule,
    DxDataGridModule,
    DxTagBoxModule,
    DxTabPanelModule,
    DxCheckBoxModule,
    DxTemplateModule,
    DxAutocompleteModule,
    DxScrollViewModule,
    DxButtonModule,
    DxToastModule,
    DxRangeSliderModule
  ],
  exports: [
    DxListModule,
    DxSelectBoxModule,
    DxTreeViewModule,
    DxTooltipModule,
    DxTextBoxModule,
    DxDataGridModule,
    DxTagBoxModule,
    DxTabPanelModule,
    DxCheckBoxModule,
    DxTemplateModule,
    DxAutocompleteModule,
    DxScrollViewModule,
    DxButtonModule,
    DxToastModule,
    DxRangeSliderModule
  ]
})
export class TeklamepSharedDevextremeImportsModule {}
