import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridTestDoubleComponent, DxoHeaderFilterTestDoubleComponent, DxoFilterPanelTestDoubleComponent,
  DxoPagingTestDoubleComponent, DxoColumnTestDoubleComponent, DxoSearchPanelTestDoubleComponent, 
  DxoEditingTestDoubleComponent, DxoTextsTestDoubleComponent, DxoSelectionTestDoubleComponent } from './dx-data-grid.test-double';
import { DxButtonTestDoubleComponent } from './dx-button.test-double';
import { DxFormTestDoubleComponent, DxoLabelTestDoubleComponent, DxiItemTestDoubleComponent, DxiValidationRuleTestDoubleComponent, DxValidatorRuleTestDoubleComponent, DxValidationSummaryTestDoubleComponent } from './dx-form.test-double';
import { DxTemplateTestDoubleDirective } from './dx-template.test-double';
import { DxTextBoxTestDoubleComponent } from './dx-text-box.test-double';
import { DxSelectBoxTestDoubleComponent } from './dx-select-box.test-double';
import { DxPopupTestDoubleComponent, DxoPositionTestDoubleComponent } from './dx-popup.test-double';
import { DxResizableTestDoubleComponent } from './dx-resizable.test-double';
import { DxTooltipTestDoubleComponent } from './dx-tooltip.test-double';

const exported = [DxDataGridTestDoubleComponent, DxoHeaderFilterTestDoubleComponent,
  DxoFilterPanelTestDoubleComponent, DxoPagingTestDoubleComponent, DxoColumnTestDoubleComponent,
  DxPopupTestDoubleComponent, DxButtonTestDoubleComponent, DxFormTestDoubleComponent, DxoLabelTestDoubleComponent,
  DxiItemTestDoubleComponent, DxiValidationRuleTestDoubleComponent, DxTemplateTestDoubleDirective,
  DxoSearchPanelTestDoubleComponent, DxTextBoxTestDoubleComponent,
  DxSelectBoxTestDoubleComponent, DxValidatorRuleTestDoubleComponent,
  DxPopupTestDoubleComponent, DxoEditingTestDoubleComponent, DxoTextsTestDoubleComponent,
  DxResizableTestDoubleComponent, DxoPositionTestDoubleComponent, DxValidationSummaryTestDoubleComponent,
  DxTooltipTestDoubleComponent, DxoSelectionTestDoubleComponent
];


@NgModule({
  imports: [CommonModule],
  declarations: exported,
  exports: exported
})
export class DevextremeTestDoublesModule {}
