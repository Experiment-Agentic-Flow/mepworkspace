import { TextInputLogic, TextInputLogicMode } from "./textinput/TextInputLogic";
import { DataType } from 'wijmo/wijmo';

//TODO: add autocomplete stuff back
//import { NameSearchType, SearchProvider, SuggestionSelection } from "common/components/autoComplete/SearchProviders"

//TODO: restore this at some point
//import { ColumnInfo } from 'app/estimating/spreadsheet/view/ViewInfo'


// TODO: move this
export enum DataEntryMode {
    None = 0,
    TextInput = 1,
    AutoComplete = 2,
    ComboBox = 3,
    CheckboxComboBox = 4,
}

export class DataEntryLogic {
    textInputLogic: TextInputLogic;
    textInputEscapeKeyReverts: boolean;
    textInputRestoreFocusOnError: boolean;
    //autoCompleteProvider: SearchProvider;
    comboBoxSource: { id: string }[];
    comboBoxSelectedId: string = undefined;
    checkBoxComboBoxSelectedIds: string[] = [];
    checkBoxComboBoxHasOkCancel = false;
    includeMagicLabel: boolean;
    alwaysShowLabel: boolean;
    noBorder: boolean;

    constructor(public id: string, public value: string | number | boolean | Date | undefined, public dataEntryInfo: DataEntryInfo, public dataChanged: (id: string, fieldName: string, dataType: DataType, value: any) => void) {
        const dataEntryMode = dataEntryInfo.dataEntryMode;

        if (dataEntryMode === DataEntryMode.TextInput || dataEntryMode === DataEntryMode.AutoComplete) {
            let mode = TextInputLogicMode.Text;
            let valueStringOrNumber: string | number;
            if (dataEntryInfo.dataType === DataType.Number) {
                mode = TextInputLogicMode.FloatingPoint;
                valueStringOrNumber = typeof value === "number" ? value : 0;
            } else {
                valueStringOrNumber = typeof value === "string" ? value : (value ? value.toString() : "");
            }

            this.textInputLogic = new TextInputLogic(mode, dataEntryInfo.format);
            this.textInputLogic.setInitialValue(valueStringOrNumber);
            this.textInputEscapeKeyReverts = true;
            this.textInputRestoreFocusOnError = false;

        }
        
        // defaults
        this.includeMagicLabel = true;
        this.alwaysShowLabel = true;
        this.noBorder = false;
        
        //if (dataEntryMode === DataEntryMode.AutoComplete) {
        //    this.autoCompleteProvider = new SearchProvider();
        //}

        if (dataEntryMode === DataEntryMode.ComboBox) {
            this.comboBoxSource = [];
        }

        if (dataEntryMode === DataEntryMode.CheckboxComboBox) {
            this.comboBoxSource = [];
        }
    }

    /* TODO: restore autocomplete
    onSuggestionSelected(selected: SuggestionSelection) {
        let entry = (selected.suggestion as NameSearchType<{ id: number, name: string }>).getValue();
        this.textInputLogic.value = Object.throwIfUndefined(entry.name);
        this.dataChanged(this.id, this.dataEntryInfo.fieldName, entry.name);
    }

    onSuggestionEntered(id: string) {
        if (this.textInputLogic.hasValue) {
            if (this.dataEntryInfo.dataType == DataType.Number) {
                this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.textInputLogic.floatingPointValue);
            }
            else {
                this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.textInputLogic.value);
            }
        }
    }
    */

    onComboChanged(selected: { id: string, name: string }) {
        this.comboBoxSelectedId = selected.id;
        if (this.dataEntryInfo.fieldName) {
            // TODO: for now assume the field is the id, but will need to extend this
            this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, this.comboBoxSelectedId);
        }
    }

    onTextChanged(id: string) {
        if (this.dataEntryInfo.dataType === DataType.Number)
            this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, this.textInputLogic.floatingPointValue);
        else
            this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, this.textInputLogic.value);
    }

    onCheckboxComboChanged(selected: { id: number}) {
        // as currently designed the checkBoxComboBoxSelectedIds were passed in are get maintained on 
        if (this.dataEntryInfo.fieldName && ! this.checkBoxComboBoxHasOkCancel) {
            this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, this.checkBoxComboBoxSelectedIds);
        }
    }

    onCheckboxComboClosed(acceptChanges) {
        // as currently designed the checkBoxComboBoxSelectedIds were passed in are get maintained on 
        if (this.dataEntryInfo.fieldName && this.checkBoxComboBoxHasOkCancel && acceptChanges) {
            this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, this.checkBoxComboBoxSelectedIds);
        }
    }

    get label(): string {
        return this.dataEntryInfo.fieldDisplayName;
    }

    get maxLength(): number {
        return this.dataEntryInfo.maxLength;
    }

    get widthInPx(): string {
        return this.dataEntryInfo.width + "px";
    }

    get isLocked(): boolean {
        return this.dataEntryInfo.isReadOnly || this.dataEntryInfo.locked;
    }

    get hasValue(): boolean {
        return true;
    }
}

export class DataEntryInfo { // TODO: restore: implements ColumnInfo {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    align: string;
    width: any;
    format: string;
    isReadOnly: boolean;
    nonEditable: boolean; // is this column typeable into, based on the data
    hidden: boolean;
    visible: boolean;
    locked: boolean; // has the user locked out editing, even though the data type allows it
    maxLength: number;
    dataEntryMode: DataEntryMode;

    constructor(
        dataEntryMode: DataEntryMode,
        fieldName: string,
        dataType: DataType,
        fieldDisplayName: string,
        width: any = 60,
        align: string = "left",
        format?: string,
        isReadOnly: boolean = false) {
        //this.index = index;
        this.dataEntryMode = dataEntryMode;
        this.dataType = dataType;
        this.fieldDisplayName = fieldDisplayName;
        this.fieldName = fieldName;
        this.width = width;
        this.align = align;
        this.isReadOnly = isReadOnly;
        this.format = format ? format : "";
        this.hidden = false;
        this.nonEditable = false;
        this.locked = false;
        this.visible = true;
        this.maxLength = 1024; // TODO: just an idea, maybe find better solution  
    }
}
