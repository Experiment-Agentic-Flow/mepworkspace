import { Component, Output, EventEmitter, ViewEncapsulation } from "@angular/core"
import { ChipLiteComponent } from "../chip-lite.component/chip-lite.component";

/**
 * Light weight chip with a label, selected state and selected event.
 */
@Component({
  // tslint:disable-next-line: component-selector
    selector: "chip-lite-select",
    templateUrl: "./chip-lite-select.component.html",
    styleUrls: [
        "./../chip-lite.component/chip-lite.component.css",
        "./chip-lite-select.component.css"
    ],
    encapsulation: ViewEncapsulation.None,
  standalone: false
})
export class ChipLiteSelectComponent extends ChipLiteComponent {

    /**
     * Raised when the selected state changes.  With contain the new value.
     */
    @Output() selected: EventEmitter<boolean> = new EventEmitter<boolean>();

    /**
     * Whether or not the chip is selected.
     */
    isSelected: boolean = false;

    /**
     * Toggles the selected state to the opposite value.
     */
    toggleSelected() {
        this.isSelected = !this.isSelected;
        this.selected.emit(this.isSelected);
    }
}
