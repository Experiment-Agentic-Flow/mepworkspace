import { Component, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CustomCheckBoxComponent, KeyboardEventKey, PrimaryButtonComponent } from '@hcworkspace/ecui/ui-common';
import { PrintOptions } from './print-options';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'twineworkspace-print-option',
  templateUrl: './print-option.component.html',
  styleUrls: ['../../../../../../ui-common/src/lib/components/modals/bs-modal.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoDirective, CustomCheckBoxComponent, PrimaryButtonComponent],
})
export class PrintOptionComponent {
  @Output() close = new EventEmitter<PrintOptions>();

  public printOptions = new PrintOptions();

  onKeyDown(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Escape) {
      this.onCancel();
    }
  }

  toggleShowGridlines() {
    this.printOptions.showGridlines = !this.printOptions.showGridlines;
  }

  toggleIndentLevels() {
    this.printOptions.indentLevels = !this.printOptions.indentLevels;
  }

  toggleIncludeGrandTotal() {
    this.printOptions.includeGrandTotal = !this.printOptions.includeGrandTotal;
  }

  toggleUseSpreadsheetColors() {
    this.printOptions.useSpreadsheetColors = !this.printOptions.useSpreadsheetColors;
  }

  onCancel() {
    this.close.emit(undefined);
  }

  onOk() {
    this.close.emit(this.printOptions);
  }
}
