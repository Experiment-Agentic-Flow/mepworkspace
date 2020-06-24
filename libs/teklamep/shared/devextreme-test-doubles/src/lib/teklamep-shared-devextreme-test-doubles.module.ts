/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DxDataGridTestDoubleComponent,
  DxoHeaderFilterTestDoubleComponent,
  DxiColumnTestDoubleComponent,
  DxoLoadPanelTestDoubleComponent,
  DxoPagerTestDoubleComponent,
  DxoSearchPanelTestDoubleComponent,
  DxoFilterPanelTestDoubleComponent,
  DxoFilterRowTestDoubleComponent,
  DxoPagingTestDoubleComponent,
  DxoEditingTestDoubleComponent,
  DxoTextsTestDoubleComponent,
  DxoSelectionTestDoubleComponent,
  DxoColumnChooserTestDoubleComponent,
  DxoExportTestDoubleComponent,
  DxoGroupingTestDoubleComponent,
  DxoGroupPanelTestDoubleComponent,
  DxoSummaryTestDoubleComponent,
  DxiGroupItemTestDoubleComponent,
  DxiSortByGroupSummaryInfoTestDoubleComponent,
  DxoFormatTestDoubleComponent,
  DxoScrollingTestDoubleComponent,
  DxoSortingTestDoubleComponent,
  DxoStateStoringTestDoubleComponent
} from './doubles/dx-data-grid.test-double';
import { DxiButtonTestDoubleComponent } from './doubles/dxi-button.test-double';
import { DxCheckBoxTestDoubleComponent } from './doubles/dx-check-box.test-double';
import { DxListTestDoubleComponent } from './doubles/dx-list.test-double';
import { DxScrollViewTestDoubleComponent } from './doubles/dx-scroll-view.test-double';
import { DxSelectBoxTestDoubleComponent } from './doubles/dx-select-box.test-double';
import { DxTemplateTestDoubleDirective } from './doubles/dx-template.test-double';
import { DxTextBoxTestDoubleComponent } from './doubles/dx-text-box.test-double';
import { DxTooltipTestDoubleComponent } from './doubles/dx-tooltip.test-double';
import { DxoAnimationTestDoubleComponent } from './doubles/dxo-animation.test-double';
import { DxAutocompleteTestDoubleComponent } from './doubles/dx-autocomplete.test-double';
import { DxTabPanelTestDoubleComponent } from './doubles/dx-tab-panel.test-double';
import { DxTagBoxTestDoubleComponent } from './doubles/dx-tag-box.test-double';
import { DxToastTestDoubleComponent } from './doubles/dx-toast.test-double';
import { DxTreeViewTestDoubleComponent } from './doubles/dx-tree-view.test-double';
import { DxButtonTestDoubleComponent } from './doubles/dx-button.test-double';

const exported = [
  DxDataGridTestDoubleComponent,
  DxoHeaderFilterTestDoubleComponent,
  DxiColumnTestDoubleComponent,
  DxoLoadPanelTestDoubleComponent,
  DxoPagerTestDoubleComponent,
  DxoSearchPanelTestDoubleComponent,
  DxoFilterPanelTestDoubleComponent,
  DxoFilterRowTestDoubleComponent,
  DxoPagingTestDoubleComponent,
  DxoEditingTestDoubleComponent,
  DxoTextsTestDoubleComponent,
  DxoSelectionTestDoubleComponent,
  DxoColumnChooserTestDoubleComponent,
  DxoExportTestDoubleComponent,
  DxoGroupingTestDoubleComponent,
  DxoGroupPanelTestDoubleComponent,
  DxoSummaryTestDoubleComponent,
  DxiGroupItemTestDoubleComponent,
  DxiSortByGroupSummaryInfoTestDoubleComponent,
  DxoFormatTestDoubleComponent,
  DxoScrollingTestDoubleComponent,
  DxoSortingTestDoubleComponent,
  DxoStateStoringTestDoubleComponent,
  DxiButtonTestDoubleComponent,
  DxButtonTestDoubleComponent,
  DxTemplateTestDoubleDirective,
  DxTextBoxTestDoubleComponent,
  DxSelectBoxTestDoubleComponent,
  DxListTestDoubleComponent,
  DxTooltipTestDoubleComponent,
  DxoAnimationTestDoubleComponent,
  DxCheckBoxTestDoubleComponent,
  DxScrollViewTestDoubleComponent,
  DxAutocompleteTestDoubleComponent,
  DxTabPanelTestDoubleComponent,
  DxTagBoxTestDoubleComponent,
  DxToastTestDoubleComponent,
  DxTreeViewTestDoubleComponent
];

@NgModule({
  imports: [CommonModule],
  declarations: exported,
  exports: exported
})
export class TeklamepSharedDevextremeTestDoublesModule {}
