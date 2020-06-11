import { Component, Output, EventEmitter, ViewEncapsulation, Input } from "@angular/core"
import { Key } from '@grapecity/wijmo';
import { ChipLiteComponent } from "./chip-lite.component";

/**
 * Light weight chip with a label and delete event.
 */
@Component({
    selector: "chip-lite-delete",
    templateUrl: "./chip-lite-delete.component.html",
    styleUrls: [
        "./chip-lite.component.css",
        "./chip-lite-delete.component.css"
    ],
    encapsulation: ViewEncapsulation.None
})
export class ChipLiteDeleteComponent extends ChipLiteComponent{

    @Input() id: string;
    @Input() isReadOnly: boolean = true;
    @Input() applyBgColor: boolean = false;
    @Input() applyLabelColor: boolean = false;

    /**
     * Raised when a delete has been requested.
     */
    @Output() delete = new EventEmitter<any>();

    /**
     * Raises the delete event.
     */
    executeDelete() {
        this.delete.emit();
    }

    onKeyUp(event: KeyboardEvent) {
        if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
            this.executeDelete();
        }
    }
}
