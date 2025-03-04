import { Component, Output, EventEmitter } from '@angular/core';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import { PrintOptions } from "./print-options";

@Component({
  selector: 'twineworkspace-print-option',
    templateUrl: './print-option.component.html',
    styleUrls: [
        //'../../../../modals/bs-modal.css' //TODOSS - now in ui-common, do we actually need this?
      ],
  standalone: false
})
export class PrintOptionComponent {
    @Output() close = new EventEmitter<PrintOptions>();

    public printOptions = new PrintOptions();

    onKeyDown(event: KeyboardEvent) {
        if (event.key === KeyboardEventKey.Escape) 
          this.onCancel();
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