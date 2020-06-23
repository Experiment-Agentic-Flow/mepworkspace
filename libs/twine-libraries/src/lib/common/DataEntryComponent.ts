import { Component, Input, Output, EventEmitter } from "@angular/core";
//import { TextInputLogic, TextInputLogicMode } from "common/components/TextInputLogic";
import { DataEntryLogic } from "./DataEntryLogic";
import { DataEntryMode } from "./DataEntryLogic";
//import { AutoCompleteComponent } from "common/components/AutoCompleteComponent";

//import { DataType } from '@grapecity/wijmo';
//import { NameSearchType, SearchProvider, SuggestionSelection } from "common/components/autoComplete/SearchProviders"
//import { FieldValueRec } from 'app/estimating/spreadsheet/view/ViewUtils'
//import { ColumnInfo } from 'app/estimating/spreadsheet/view/ViewInfo'
3
@Component({
    selector: "data-entry",
    templateUrl: "./DataEntryComponent.html",
    styleUrls: [
        "./DataEntryComponent.css"
    ]
})
export class DataEntryComponent {
    @Input() id: string;
    @Input() logic: DataEntryLogic;
    @Output() onFocusEvent = new EventEmitter();    
    @Output() onFocusOutEvent = new EventEmitter();
    @Input() isLocked: boolean = false;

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

        return this.logic.dataEntryInfo.fieldName != "" && this.logic.dataEntryInfo.dataEntryMode === DataEntryMode.TextInput; 
    }

    get isAutoComplete(): boolean {
        if (!this.checkValidLogic())
            return false;

        return this.logic.dataEntryInfo.fieldName != "" && this.logic.dataEntryInfo.dataEntryMode === DataEntryMode.AutoComplete;
    }

    get isComboBox(): boolean {
        if (!this.checkValidLogic())
            return false;

        return this.logic.dataEntryInfo.fieldName != "" && this.logic.dataEntryInfo.dataEntryMode === DataEntryMode.ComboBox;
    }

    get isCheckBoxComboBox(): boolean {
        if (!this.checkValidLogic())
            return false;

        return this.logic.dataEntryInfo.fieldName != "" && this.logic.dataEntryInfo.dataEntryMode === DataEntryMode.CheckboxComboBox;
    }

    get isSpacer(): boolean {
        if (!this.checkValidLogic())
            return false;

        return this.logic.dataEntryInfo.fieldName == "";
    }

    get isReadOnly(): boolean {
      return  ((this.logic.isNewItem  && ! this.logic.required) || (this.logic.dataEntryInfo.isReadOnly));
    }

    get disabled(): boolean {
        // Forced disabled?
        if (this.logic.disabled) {
            return true;
        }
        if (this.logic.isNewItem === true && ! this.isTextInput) {
            return this.logic.required !== true;
        }
        return this.isLocked;
    }

    /* Example of using BS4 template
    onItemClicked(event: MouseEvent) {
        event.stopPropagation();
    }*/
}