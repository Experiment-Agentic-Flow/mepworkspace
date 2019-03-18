import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridTestDoubleComponent, DxoHeaderFilterTestDoubleComponent, DxoFilterPanelTestDoubleComponent,
  DxoPagingTestDoubleComponent, DxoColumnTestDoubleComponent, DxoSearchPanelTestDoubleComponent, 
  DxoEditingTestDoubleComponent, DxoTextsTestDoubleComponent, DxoSelectionTestDoubleComponent, DxoColumnChooserTestDoubleComponent, DxoExportTestDoubleComponent } from './doubles/dx-data-grid.test-double';
import { DxButtonTestDoubleComponent } from './doubles/dx-button.test-double';
import { DxFormTestDoubleComponent, DxoLabelTestDoubleComponent, DxiItemTestDoubleComponent, DxValidatorRuleTestDoubleComponent, DxValidationSummaryTestDoubleComponent } from './doubles/dx-form.test-double';
import { DxTemplateTestDoubleDirective } from './doubles/dx-template.test-double';
import { DxTextBoxTestDoubleComponent } from './doubles/dx-text-box.test-double';
import { DxSelectBoxTestDoubleComponent } from './doubles/dx-select-box.test-double';
import { DxPopupTestDoubleComponent, DxoPositionTestDoubleComponent } from './doubles/dx-popup.test-double';
import { DxResizableTestDoubleComponent } from './doubles/dx-resizable.test-double';
import { DxTooltipTestDoubleComponent } from './doubles/dx-tooltip.test-double';
import { DxiValidationRuleTestDoubleComponent } from './doubles/dxi-validationrule.test-double';

const exported = [DxDataGridTestDoubleComponent, DxoHeaderFilterTestDoubleComponent,
  DxoFilterPanelTestDoubleComponent, DxoPagingTestDoubleComponent, DxoColumnTestDoubleComponent,
  DxPopupTestDoubleComponent, DxButtonTestDoubleComponent, DxFormTestDoubleComponent, DxoLabelTestDoubleComponent,
  DxiItemTestDoubleComponent, DxiValidationRuleTestDoubleComponent, DxTemplateTestDoubleDirective,
  DxoSearchPanelTestDoubleComponent, DxTextBoxTestDoubleComponent,
  DxSelectBoxTestDoubleComponent, DxValidatorRuleTestDoubleComponent,
  DxPopupTestDoubleComponent, DxoEditingTestDoubleComponent, DxoTextsTestDoubleComponent,
  DxResizableTestDoubleComponent, DxoPositionTestDoubleComponent, DxValidationSummaryTestDoubleComponent,
  DxTooltipTestDoubleComponent, DxoSelectionTestDoubleComponent, DxoColumnChooserTestDoubleComponent, DxoExportTestDoubleComponent
];


@NgModule({
  imports: [CommonModule],
  declarations: exported,
  exports: exported
})
export class DevextremeTestDoublesModule {}
