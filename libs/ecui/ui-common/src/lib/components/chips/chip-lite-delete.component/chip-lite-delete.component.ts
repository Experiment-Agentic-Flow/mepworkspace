import { Component, Output, EventEmitter, ViewEncapsulation, Input } from "@angular/core"
import { KeyboardEventKey } from '../../common/keyboard';
import { ChipLiteComponent } from "../chip-lite.component/chip-lite.component";
import { NgStyle, NgIf } from "@angular/common";

/**
 * Light weight chip with a label and delete event.
 */
@Component({
    selector: "chip-lite-delete",
    templateUrl: "./chip-lite-delete.component.html",
    styleUrls: [
        "./../chip-lite.component/chip-lite.component.css",
        "./chip-lite-delete.component.css"
    ],
    encapsulation: ViewEncapsulation.None,
    imports: [NgStyle, NgIf]
})
export class ChipLiteDeleteComponent extends ChipLiteComponent{

    @Input() id: string;
    @Input() isReadOnly = true;
    @Input() customized = false;
    @Input() isSvgIcon = true;

    /**
     * Raised when a delete has been requested.
     */
    @Output() delete = new EventEmitter<any>();

    focused = false;

    /**
     * Raises the delete event.
     */
    executeDelete() {
        this.delete.emit();
    }

    onKeyUp(event: KeyboardEvent) {
        if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
            this.executeDelete();
        }
    }
}
