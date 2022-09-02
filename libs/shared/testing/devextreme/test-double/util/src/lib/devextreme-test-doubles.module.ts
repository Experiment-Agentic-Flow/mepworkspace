/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DxDataGridTestDoubleComponent,
  DxoHeaderFilterTestDoubleComponent,
  DxoPagingTestDoubleComponent,
  DxiColumnTestDoubleComponent,
  DxoSearchPanelTestDoubleComponent,
  DxoEditingTestDoubleComponent,
  DxoTextsTestDoubleComponent,
  DxoSelectionTestDoubleComponent,
  DxoColumnChooserTestDoubleComponent,
  DxoExportTestDoubleComponent,
  DxiGroupItemTestDoubleComponent,
  DxoGroupPanelTestDoubleComponent,
  DxoSummaryTestDoubleComponent,
  DxoFilterPanelTestDoubleComponent,
  DxoGroupingTestDoubleComponent,
  DxoFormatTestDoubleComponent,
  DxoFilterRowTestDoubleComponent,
  DxoScrollingTestDoubleComponent,
  DxoPagerTestDoubleComponent,
  DxoLoadPanelTestDoubleComponent,
  DxoSortingTestDoubleComponent,
  DxoStateStoringTestDoubleComponent,
  DxiSortByGroupSummaryInfoTestDoubleComponent
} from './doubles/dx-data-grid.test-double';

import { DxiValidationRuleTestDoubleComponent } from './doubles/dxi-validation-rule.test-double';
import { DxButtonTestDoubleComponent } from './doubles/dx-button.test-double';
import {
  DxFormTestDoubleComponent,
  DxiItemTestDoubleComponent,
  DxoLabelTestDoubleComponent
} from './doubles/dx-form.test-double';
import { DxValidationSummaryTestDoubleComponent } from './doubles/dx-validation-summary.test-double';
import { DxTemplateTestDoubleDirective } from './doubles/dx-template.test-double';
import { DxTextBoxTestDoubleComponent } from './doubles/dx-text-box.test-double';
import { DxSelectBoxTestDoubleComponent } from './doubles/dx-select-box.test-double';
import { DxPopupTestDoubleComponent, DxoPositionTestDoubleComponent } from './doubles/dx-popup.test-double';
import { DxResizableTestDoubleComponent } from './doubles/dx-resizable.test-double';
import { DxTooltipTestDoubleComponent } from './doubles/dx-tooltip.test-double';
import { DxCheckBoxTestDoubleComponent } from './doubles/dx-check-box.test-double';
import { DxValidationGroupTestDoubleComponent } from './doubles/dx-validation-group.test-double';
import { DxValidatorTestDoubleComponent } from './doubles/dx-validator.test-double';
import { DxNumberBoxTestDoubleComponent } from './doubles/dx-number-box.test-double';
import { DxLookupTestDoubleComponent } from './doubles/dx-lookup.test-double';
import { DxListTestDoubleComponent } from './doubles/dx-list.test-double';
import { DxPopoverTestDoubleComponent } from './doubles/dx-popover.test-double';
import { DxMenuTestDoubleComponent } from './doubles/dx-menu.test-double';
import { DxDropDownBoxComponent } from 'devextreme-angular/ui/drop-down-box';
import { DxoSearchEditorOptionTestDoubleComponent } from './doubles/dxo-search-editor-options';
import { DxScrollViewTestDoubleComponent } from './doubles/dx-scroll-view.test-double';
import { DxDropDownButtonTestDoubleComponent } from './doubles/dx-dropdown-box.test-double';
import { DxTreeListTestDoubleComponent } from './doubles/dx-treelist.test-double';
import { DxDxoRowDraggingTestDoubleComponent } from './doubles/dx-dxo-row-dragging.test-double';
import { DxAutocompleteTestDoubleComponent } from './doubles/dx-autocomplete.test-double';
import { DxTabPanelTestDoubleComponent } from './doubles/dx-tab-panel.test-double';
import { DxTagBoxTestDoubleComponent } from './doubles/dx-tag-box.test-double';
import { DxToastTestDoubleComponent } from './doubles/dx-toast.test-double';
import { DxTreeViewTestDoubleComponent } from './doubles/dx-tree-view.test-double';
import { DxiButtonTestDoubleComponent } from './doubles/dxi-button.test-double';
import { DxoAnimationTestDoubleComponent } from './doubles/dxo-animation.test-double';
import { DxAccordionTestDoubleComponent } from './doubles/dx-accordion.test-double';
import { DxSliderTestDoubleComponent } from './doubles/dx-slider.test-double';
import { DxoTooltipTestDoubleComponent } from './doubles/dxo-tooltip.test-double';

const exported = [
  DxDataGridTestDoubleComponent,
  DxoHeaderFilterTestDoubleComponent,
  DxoPositionTestDoubleComponent,
  DxoFilterPanelTestDoubleComponent,
  DxoPagingTestDoubleComponent,
  DxiColumnTestDoubleComponent,
  DxButtonTestDoubleComponent,
  DxFormTestDoubleComponent,
  DxoLabelTestDoubleComponent,
  DxiItemTestDoubleComponent,
  DxiValidationRuleTestDoubleComponent,
  DxTemplateTestDoubleDirective,
  DxoSearchPanelTestDoubleComponent,
  DxTextBoxTestDoubleComponent,
  DxMenuTestDoubleComponent,
  DxSelectBoxTestDoubleComponent,
  DxoPagerTestDoubleComponent,
  DxListTestDoubleComponent,
  DxoLoadPanelTestDoubleComponent,
  DxPopupTestDoubleComponent,
  DxoEditingTestDoubleComponent,
  DxoTextsTestDoubleComponent,
  DxResizableTestDoubleComponent,
  DxValidationSummaryTestDoubleComponent,
  DxTooltipTestDoubleComponent,
  DxoSelectionTestDoubleComponent,
  DxoColumnChooserTestDoubleComponent,
  DxoExportTestDoubleComponent,
  DxiGroupItemTestDoubleComponent,
  DxoGroupPanelTestDoubleComponent,
  DxoSummaryTestDoubleComponent,
  DxoGroupingTestDoubleComponent,
  DxoFormatTestDoubleComponent,
  DxoFilterRowTestDoubleComponent,
  DxoScrollingTestDoubleComponent,
  DxCheckBoxTestDoubleComponent,
  DxValidatorTestDoubleComponent,
  DxValidationSummaryTestDoubleComponent,
  DxValidationGroupTestDoubleComponent,
  DxoFilterRowTestDoubleComponent,
  DxoScrollingTestDoubleComponent,
  DxNumberBoxTestDoubleComponent,
  DxLookupTestDoubleComponent,
  DxPopoverTestDoubleComponent,
  DxoSortingTestDoubleComponent,
  DxDropDownBoxComponent,
  DxoSearchEditorOptionTestDoubleComponent,
  DxoStateStoringTestDoubleComponent,
  DxiSortByGroupSummaryInfoTestDoubleComponent,
  DxScrollViewTestDoubleComponent,
  DxDropDownButtonTestDoubleComponent,
  DxTreeListTestDoubleComponent,
  DxDxoRowDraggingTestDoubleComponent,
  DxAutocompleteTestDoubleComponent,
  DxTabPanelTestDoubleComponent,
  DxTagBoxTestDoubleComponent,
  DxToastTestDoubleComponent,
  DxTreeViewTestDoubleComponent,
  DxiButtonTestDoubleComponent,
  DxoAnimationTestDoubleComponent,
  DxAccordionTestDoubleComponent,
  DxSliderTestDoubleComponent,
  DxoTooltipTestDoubleComponent
];

@NgModule({
  imports: [CommonModule],
  declarations: exported,
  exports: exported
})
export class DevextremeTestDoublesModule {}
