import { Component, Input, Output, EventEmitter, ChangeDetectorRef } from "@angular/core";
import { ComboBoxComponent } from "./ComboBoxComponent";

@Component({
    selector: "check-box-combo-box",
    templateUrl: "./CheckBoxComboBoxComponent.html",
    styleUrls: [
        "./DropDownList.css",
        "./CheckBoxComboBoxComponent.css",
        "./ComboBoxComponent.css"
    ],
    host: {
        // Need these for positioning
        "(document:wheel)": "onWheel($event)",
        "(body:scroll)": "onScroll($event)"
    }
})
export class CheckBoxComboBoxComponent extends ComboBoxComponent {
    @Output() onChecked = new EventEmitter<string>();
    @Output() onClosed = new EventEmitter<boolean>();
    @Input() checkedItemIds: string[];
    @Input() includeOkCancel: boolean;
    
    constructor(changeDetectionRef: ChangeDetectorRef) {
        super(changeDetectionRef);
    }

    get checkBoxItems(): boolean {
        return this.checkedItemIds != undefined;
    }

    public loadSelectedText() {
        let commaTextList = "";
        let countSelected = 0;
        if (this.source && Array.isArray(this.source) && this.source.forEach) {
            this.source.forEach(item => {
                if (this.checkedItemIds.any(id => id === item.id)) {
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
            this.onChecked.emit(item.id);
        }
    }

    public okClicked() {
        if (this.onClosed)
            this.onClosed.emit(true);
    }

    public cancelClicked() {
        if (this.onClosed)
            this.onClosed.emit(false);
    }

    get okButtonEnabled(): boolean {
        return true;
    }

    get cancelButtonEnabled(): boolean {
        return true;
    }

    public isChecked(item: { id: string }): boolean {
        return this.checkedItemIds && this.checkedItemIds.any(id => id === item.id);
    }

    public onSelect(item: any) {
        // do nothing
    }

    protected validateSelectedValue() {
        if (this.required){
            this.isError = this.checkedItemIds.length == 0;
        }
        super.validateSelectedValue();
    }
}
