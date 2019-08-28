export { CustomCheckBoxComponent } from "../../../../../libs/twine-libraries/src/lib/common/checkbox/CustomCheckBoxComponent";
/*
import { Component, Input, Output, EventEmitter } from "@angular/core";
import { Key } from "wijmo/wijmo";

// Custom checkbox that works with Edge, which can't render heavy check mark (U+2714)
// Its hover and focus states should be like those of icon button
@Component({
    selector: "custom-checkbox",
    inputs: ["id", "value", "checked", "disabled"],
    outputs: ["onCheckbox"],
    templateUrl: "./CustomCheckBoxComponent.html",
    styleUrls: [
        "./CustomCheckBoxComponent.css"
    ]
})
export class CustomCheckBoxComponent {
    @Output() onFocusEvent = new EventEmitter();

    id: string;
    value: any;
    // See this and other for indeterminate
    // https://css-tricks.com/indeterminate-checkboxes/
    checked = false;
    disabled = false;
    onCheckbox = new EventEmitter<any>();

    // States; public for tests
    hovering = false;
    focusing = false;
    // Also for space/enter keydown
    clicking = false;

    // And their colors/opacities
    readonly focusingColor = "#177DB6";
    readonly hoveringColor = "#E2E2E7";
    readonly focusingOpacity = 0.15;
    readonly hoveringOpacity = 0.5;

    get showCircle() {
        return !this.disabled && (this.hovering || this.focusing);
    }

    // Prefer clicking to hover to focus
    get circleColor() {
        return this.hovering ? this.hoveringColor : this.focusingColor;
    }

    get circleOpacity() {
        return this.hovering ? this.hoveringOpacity : this.focusingOpacity;
    }

    onMouseEnter() {
        if (!this.disabled)
            this.hovering = true;
    }

    onMouseLeave() {
        if (!this.disabled)
            this.hovering = false;
    }

    onFocus() {
        this.focusing = true;
        this.onFocusEvent.next();
    }

    onFocusOut() {
        this.focusing = false;
    }

    onMouseDown(cb: HTMLInputElement) {
        if (!this.disabled) {
            this.clicking = true;
            this.checkboxClicked();
            // Set focus to cb since FF/Edge don't do it
            cb.focus();
        }
    }

    onMouseUp() {
        if (!this.disabled)
            this.clicking = false;
    }

    onKeyDown(event: KeyboardEvent) {
        if (!this.disabled && (event.keyCode === Key.Enter || event.keyCode === Key.Space))
            this.clicking = true;
    }

    onKeyUp(event: KeyboardEvent) {
        if (!this.disabled && (event.keyCode === Key.Enter || event.keyCode === Key.Space)) {
            this.clicking = false;
            //console.log(`ccb(${this.id}).onClick: checked=${this.checked}, cb.checked=${cb.checked}`)
            this.checkboxClicked();
        }
    }

    private checkboxClicked() {
        this.checked = !this.checked;
        //console.log(`checkboxClicked: ${this.checked}`)
        this.onCheckbox.next(event);
    }
}
*/