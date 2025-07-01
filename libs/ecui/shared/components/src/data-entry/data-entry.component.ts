import { Component, Input, Output, EventEmitter } from "@angular/core";
import { DataEntryMode } from '@hcworkspace/ecui/utils-common-model';
import { DataEntryLogic } from "./data-entry-logic";

@Component({
    selector: "data-entry",
    templateUrl: "./data-entry.component.html",
    styleUrls: [
        "./data-entry.component.css"
    ],
  standalone: false
})
export class DataEntryComponent {
    @Input() id: string;
    @Input() logic: DataEntryLogic;
    @Input() isCssMedium = true;
    @Input() isLocked = false;
    @Input() textColor = "";
    @Input() dataTestField = "";
    @Input() backgroundColor = "";
    @Output() onFocusEvent = new EventEmitter();    
    @Output() onFocusOutEvent = new EventEmitter();

    //TODO: this is not being used
    get label(): string {
        let value: string;
        if (this.logic)
            value = this.logic.label
        else
            value = "???";

        return value;
    }

    checkValidLogic(): boolean {
        if (!this.logic)
            console.log("missing logic");
        else if (!this.logic.dataEntryInfo)
            console.log("missing logic.dataEntryInfo");
        else
            return true;

        return false;
    }

    get isTextInput(): boolean {
        if (!this.checkValidLogic())
            return false;

        return this.logic.dataEntryInfo.fieldName !== "" && this.logic.dataEntryInfo.dataEntryMode === DataEntryMode.TextInput; 
    }

    get isAutoComplete(): boolean {
        if (!this.checkValidLogic())
            return false;

        return this.logic.dataEntryInfo.fieldName !== "" && (this.logic.dataEntryInfo.dataEntryMode === DataEntryMode.AutoComplete || this.logic.dataEntryInfo.dataEntryMode === DataEntryMode.UnitAutoComplete);
    }

    get isComboBox(): boolean {
        if (!this.checkValidLogic())
            return false;

        return this.logic.dataEntryInfo.fieldName !== "" && this.logic.dataEntryInfo.dataEntryMode === DataEntryMode.ComboBox;
    }

    get isCheckBoxComboBox(): boolean {
        if (!this.checkValidLogic())
            return false;

        return this.logic.dataEntryInfo.fieldName !== "" && this.logic.dataEntryInfo.dataEntryMode === DataEntryMode.CheckboxComboBox;
    }

    get isCustomCheckBox(): boolean {
        if (!this.checkValidLogic())
            return false;

        return this.logic.dataEntryInfo.fieldName !== "" && this.logic.dataEntryInfo.dataEntryMode === DataEntryMode.CustomCheckBox;
    }

    get isDateTimePicker(): boolean {
        if (!this.checkValidLogic())
            return false;

        return this.logic.dataEntryInfo.fieldName !== "" && this.logic.dataEntryInfo.dataEntryMode === DataEntryMode.DateTimePicker;
    }


    get isButton(): boolean {
        if (!this.checkValidLogic())
            return false;

        return this.logic.dataEntryInfo.fieldName !== "" && this.logic.dataEntryInfo.dataEntryMode === DataEntryMode.Button;
    }
    
    get isSpacer(): boolean {
        if (!this.checkValidLogic())
            return false;

        return this.logic.dataEntryInfo.fieldName === "";
    }

    get isReadOnly(): boolean {
         return  this.logic.dataEntryInfo.isReadOnly;
    }

    get disabled(): boolean {
        if(!this.logic.dataEntryInfo.isReadOnly) {
            // Forced disabled?
            if (this.logic.disabled) {
                return true;
            }

            if (this.logic.isNewItem  && ! this.logic.required) {
                return true;
            }

            if (this.logic.isNewItem === true && ! this.isTextInput) {
                return this.logic.required !== true;
            }

        return this.isLocked;
        }   
        
        return this.logic.disabled;
    }
}