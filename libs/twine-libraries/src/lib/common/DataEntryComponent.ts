import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from "@angular/core";
//import { TextInputLogic, TextInputLogicMode } from "common/components/TextInputLogic";
import { DataEntryLogic } from "./DataEntryLogic";
import { DataEntryMode } from "./DataEntryLogic";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { nameof } from "../utils/nameof"; 
//import { AutoCompleteComponent } from "common/components/AutoCompleteComponent";

//import { DataType } from 'wijmo/wijmo';
//import { NameSearchType, SearchProvider, SuggestionSelection } from "common/components/autoComplete/SearchProviders"
//import { FieldValueRec } from 'app/estimating/spreadsheet/view/ViewUtils'
//import { ColumnInfo } from 'app/estimating/spreadsheet/view/ViewInfo'

@Component({
    selector: "data-entry",
    templateUrl: "./DataEntryComponent.html",
    styleUrls: [
        "./DataEntryComponent.css"
    ]
})
export class DataEntryComponent implements OnInit, OnChanges {
    @Input() id: string;
    @Input() logic: DataEntryLogic;
    @Output() onFocusEvent = new EventEmitter();    
    @Output() onFocusOutEvent = new EventEmitter();

    // Experimental
    @Input() active = true;
    @Input() useOptimize = false;
    @Input() isLocked: boolean = false;

    ngOnChanges(changes: SimpleChanges) {
        //console.log("DataEntryComponent ngOnChanges:" + JSON.stringify(Object.keys(changes)));
    }

    ngOnInit() {
    }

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
      return  (this.logic.isNewItem  && ! this.logic.required);
    }

    get disabled(): boolean {
        // TODO: Remove when ready
        if (this.logic.dataEntryInfo.fieldName == nameof<Item>("formulaId")) {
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

    get dummies(): DummyUnit[] {
        const units: DummyUnit[] = [];

        let n = 1;
        ["Feet", "Meter"].forEach(name => {
            let unit = new DummyUnit();
            unit.name = name;
            unit.id = "" + n;
            n++;
            units.push(unit);
        });
        
        return units;
    }
}

export class DummyUnit {
    id: string;
    name: string;
}