import { Component, Input, Output, EventEmitter } from "@angular/core";
import { DataEntryMode } from "@hcworkspace/ecui/utils-common";
//import { TextInputLogic, TextInputLogicMode } from "common/components/TextInputLogic";
import { DataEntryLogic } from "./data-entry-logic";
//import { AutoCompleteComponent } from "common/components/AutoCompleteComponent";

//import { DataType } from '@grapecity/wijmo';
//import { NameSearchType, SearchProvider, SuggestionSelection } from "common/components/autoComplete/SearchProviders"
//import { FieldValueRec } from 'app/estimating/spreadsheet/view/ViewUtils'
//import { ColumnInfo } from 'app/estimating/spreadsheet/view/ViewInfo'

@Component({
    // tslint:disable-next-line: component-selector
    selector: "data-entry",
    templateUrl: "./data-entry.component.html",
    styleUrls: [
        ".//data-entry.component.css"
    ]
})
export class DataEntryComponent {
    @Input() id: string;
    @Input() logic: DataEntryLogic;
    @Input() isLocked = false;
    @Input() textColor = "";
    @Input() backgroundColor = "";
    // tslint:disable-next-line: no-output-on-prefix
    @Output() onFocusEvent = new EventEmitter();    
    // tslint:disable-next-line: no-output-on-prefix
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

        return this.logic.dataEntryInfo.fieldName !== "" && this.logic.dataEntryInfo.dataEntryMode === DataEntryMode.AutoComplete;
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

    /* Example of using BS4 template
    onItemClicked(event: MouseEvent) {
        event.stopPropagation();
    }*/
}