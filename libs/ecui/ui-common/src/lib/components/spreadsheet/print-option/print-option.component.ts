import { Component, Output, EventEmitter } from '@angular/core';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';

@Component({
    selector: 'twineworkspace-print-option',
    templateUrl: './print-option.component.html',
    styleUrls: [
        '../../modals/bs-modal.css'
      ]
})
export class PrintOptionComponent {
    @Output() close = new EventEmitter<boolean>();

    showGridlines: boolean = false;

    onKeyDown(event: KeyboardEvent) {
        if (event.key === KeyboardEventKey.Escape) this.onCancel();
    }

    toggleShow() {
        this.showGridlines = !this.showGridlines;
    }

    onCancel() {
        this.close.emit(undefined);
    }

    onOk() {
        this.close.emit(this.showGridlines);
    }
}