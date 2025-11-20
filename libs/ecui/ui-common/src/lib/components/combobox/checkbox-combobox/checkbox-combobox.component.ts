import { Component, Input, Output, EventEmitter, ChangeDetectorRef } from "@angular/core";
import { ComboBoxComponent } from "../combobox.component";
import { NgClass, NgIf, NgFor } from "@angular/common";
import { CustomCheckBoxComponent } from "../../custom-checkbox/custom-checkbox.component";

@Component({
    selector: "check-box-combo-box",
    templateUrl: "./checkbox-combobox.component.html",
    styleUrls: [
        "./../dropdown-list.css",
        "./checkbox-combobox.component.css",
        "./../combobox.component.css"
    ],
    host: {
        // Need these for positioning
        "(document:wheel)": "onWheel($event)",
        "(body:scroll)": "onScroll($event)"
    },
    imports: [NgClass, NgIf, NgFor, CustomCheckBoxComponent]
})
export class CheckBoxComboBoxComponent extends ComboBoxComponent {
    @Output() checkBoxChanged = new EventEmitter<string>();
    @Output() buttonClicked = new EventEmitter<boolean>();
    @Input() checkedItemIds: string[];
    @Input() includeOkCancel: boolean;
    @Input() isCssNoBorder = false;
    @Input() fontSize = "14px";

    constructor(changeDetectionRef: ChangeDetectorRef) {
        super(changeDetectionRef);
    }

    get checkBoxItems(): boolean {
        return this.checkedItemIds !== undefined;
    }

    get borderBottom() {
        if (this.hasError)
            return "2px solid #E72B2D";
        else if (this.focused)
            return "2px solid #009AD9";
        else if (!this.isCssNoBorder)
            return "1px solid #EAEAEF";

        return "none";
    }

    get backgroundColor() {
        if (this.disabled)
            return "#F9F9FB";

        return "white";
    }

    get color() {
        if (this.disabled)
            return "#9D9DA6";

        return "#363545";
    }

    public loadSelectedText() {
        let commaTextList = "";
        let countSelected = 0;
        if (this.source && Array.isArray(this.source) && this.source.forEach) {
            this.source.forEach(item => {
                if (this.checkedItemIds.some(id => id === item.id)) {
                    commaTextList += ", " + item.name;
                    countSelected++;
                }
            });

            this.selectedText = commaTextList.substring(2);
        }

        if (countSelected === 0)
            this.selectedText = "";//this.placeHolder ? this.placeHolder : "(none selected)"; // TODO - rethink this
    }


    public checkBoxClicked(item: { id: string }) {
        if (this.checkedItemIds) {
            const index = this.checkedItemIds.indexOf(item.id);
            if (index < 0)
                this.checkedItemIds.push(item.id);
            else
                this.checkedItemIds.splice(index, 1);

            this.loadSelectedText();
            this.checkBoxChanged.emit(item.id);
        }
    }

    public okClicked() {
        if (this.buttonClicked)
            this.buttonClicked.emit(true);
    }

    public cancelClicked() {
        if (this.buttonClicked)
            this.buttonClicked.emit(false);
    }

    get okButtonEnabled(): boolean {
        return true;
    }

    get cancelButtonEnabled(): boolean {
        return true;
    }

    public isChecked(item: { id: string }): boolean {
        return this.checkedItemIds && this.checkedItemIds.some(id => id === item.id);
    }

    public onSelect(item: any) {
        // do nothing
    }
}
