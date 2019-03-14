import { Component, Output, EventEmitter, ViewEncapsulation } from "@angular/core"
import { ChipLiteComponent } from "./ChipLiteComponent";

/**
 * Light weight chip with a label and delete event.
 */
@Component({
    selector: "chip-lite-delete",
    templateUrl: "./ChipLiteDeleteComponent.html",
    styleUrls: [
        "./ChipLite.css",
        "./ChipLiteDeleteComponent.css"
    ],
    encapsulation: ViewEncapsulation.None
})
export class ChipLiteDeleteComponent extends ChipLiteComponent{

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
}
