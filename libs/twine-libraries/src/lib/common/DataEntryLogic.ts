import { TextInputLogicMode } from "./textinput/TextInputLogic";
import { TextInputLogic } from "./textinput/TextInputLogic";
import { DataType } from 'wijmo/wijmo';
import { TextInputRules, TextInputRulesCharacterTest } from "../utils/textinputrules/textinputrules"
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { SearchProvider, UnitSearchProvider, SuggestionSelection } from "./autoComplete/SearchProviders"
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';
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
    autoCompleteProvider: SearchProvider;
    comboBoxSource: { id: string }[];
    comboBoxSelectedId: string = undefined;
    checkBoxComboBoxSelectedIds: string[] = [];
    checkBoxComboBoxHasOkCancel = false;
    includeMagicLabel: boolean;
    alwaysShowLabel: boolean;
    noBorder: boolean = false;
    showPlaceHolders: boolean;
    placeHolder: string;
    disabled: boolean;
    errorStateChanged: (elementId: string, inErrorState: boolean) => void;
    required: boolean;
    item: ItemVM;
    shouldCompactSpaces: boolean = true;

    get isNewItem(): boolean {
        return this.item && this.item.isNewRow;
    }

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
            
            // these are basic that you can get  for just sending in a textInputRules, if you need something more complicated implement it on the textInputLogic after you create this constructor completes
            if (this.dataEntryInfo.textInputRules) {
                this.textInputLogic.validatorKey = () => this.validateTextInputOnKey();
                this.textInputLogic.validatorBlur = () => this.validateTextInputOnBlur();
            }

            if (dataEntryMode === DataEntryMode.AutoComplete) {
                // Let AC show error since TI may not wrap long message
                this.textInputLogic.showError = false;
            }
        }
        
        // defaults
        this.includeMagicLabel = true;
        this.alwaysShowLabel = true;
        this.noBorder = false;
        this.showPlaceHolders = true;

        if (dataEntryMode === DataEntryMode.ComboBox) {
            this.comboBoxSource = [];
        }

        if (dataEntryMode === DataEntryMode.CheckboxComboBox) {
            this.comboBoxSource = [];
        }
    }

    update(value: string | number | boolean | Date | undefined) {
        const dataEntryMode = this.dataEntryInfo.dataEntryMode;
        if (dataEntryMode === DataEntryMode.TextInput || dataEntryMode === DataEntryMode.AutoComplete) {
            let valueStringOrNumber: string | number;
            if (this.dataEntryInfo.dataType === DataType.Number) {
                valueStringOrNumber = typeof value === "number" ? value : 0;
            } else {
                valueStringOrNumber = typeof value === "string" ? value : (value ? value.toString() : "");
            }

            this.textInputLogic.setValueDirect(valueStringOrNumber);
        } else if (dataEntryMode === DataEntryMode.ComboBox) {
            if (value === null || value === undefined) 
                this.comboBoxSelectedId = undefined;
            else if (typeof value === "string")
                this.comboBoxSelectedId = value;
        } else if (dataEntryMode === DataEntryMode.CheckboxComboBox) {
            if (Array.isArray(value) && (value.length == 0 || typeof value[0] == "string"))
                this.checkBoxComboBoxSelectedIds = value;
        }
    }

    private doCharacterSetTest(value: string): string {
        let errorCode = "";

        switch (this.dataEntryInfo.textInputRules.characterTest) {
            case TextInputRulesCharacterTest.isControlCharacterFree: {
                if ( !value.isControlCharacterFree())
                    errorCode = "FieldDataError_FieldMustBeControlCharacterFree";
            
                break;
                }
            case TextInputRulesCharacterTest.isAlphaNumericSpecials: {
                if ( !value.isAlphaNumericSpecials())
                    errorCode = "FieldDataError_FieldMustBeSpecial";
            
                break;
                }
            case TextInputRulesCharacterTest.isAlphaNumericSpecials1: {
                if ( !value.isAlphaNumericSpecials1())
                    errorCode = "FieldDataError_FieldMustBeSpecial1";
            
                break;
                }
            case TextInputRulesCharacterTest.isAlphaNumericSpecials2: {
                if ( !value.isAlphaNumericSpecials2())
                    errorCode = "FieldDataError_FieldMustBeSpecial2";
            
                break;
                }
             case TextInputRulesCharacterTest.isAlphaNumericSpecials3: {
                 if ( !value.isAlphaNumericSpecials3())
                     errorCode = "FieldDataError_FieldMustBeSpecial3";
            
                 break;
                 }
            }
        
        return errorCode;
    }

    validateTextInputOnKey(): boolean {
        const value = this.textInputLogic.value;
        let errorCode = "";
        let errorArgs = {};

        errorCode = this.doCharacterSetTest(value);
     
        if  ( ! errorCode) {
            const maxLength = this.dataEntryInfo.textInputRules.maxLength;
            
            if (maxLength != undefined && value.length  > maxLength) {
                errorCode = "FieldDataError_FieldMustBeFewerChars"; 
                errorArgs = { maxLength: maxLength };
            }
        }

        if (this.errorStateChanged) {
            if ((this.textInputLogic.errorCode === "") !== (errorCode === ""))
                this.errorStateChanged(this.id, errorCode !== "");
        }

        this.textInputLogic.errorCode = errorCode;
        this.textInputLogic.errorArgs = errorArgs;

        if (!errorCode && this.dataEntryInfo.dataEntryMode === DataEntryMode.AutoComplete && this.textInputLogic.hasValue) {
            const ret = this.autoCompleteProvider.suggest(this.textInputLogic.value);
            if (ret == 0) {
                this.textInputLogic.errorCode = "FieldDataError_NoMatchesFound";
            }
        }
        
        return errorCode === "";
    }

    validateTextInputOnBlur(): boolean {
        if (this.textInputLogic.hasError) {
            return false;
        }

        const minLength = this.dataEntryInfo.textInputRules.minLength;
        const maxLength = this.dataEntryInfo.textInputRules.maxLength;
        
        const value = this.textInputLogic.value;
        let errorCode = "";
        let errorArgs = {};

        // just in case the user pasted data into the edit control, do a character set test
        errorCode = this.doCharacterSetTest(value);

        if ( ! errorCode) {
            if (maxLength != undefined && value.length  > maxLength) {
                errorCode = "FieldDataError_FieldMustBeFewerChars"; 
                errorArgs = { maxLength: maxLength }; 
            } else if (minLength != undefined && value.length  < minLength) {
                errorCode = "FieldDataError_FieldMustBeMoreChars"; 
                errorArgs = { minLength: minLength }; 
            }
        }
        
        if (this.errorStateChanged) {
            if ((this.textInputLogic.errorCode === "") !== (errorCode === ""))
                this.errorStateChanged(this.id, errorCode !== "");
        }

        this.textInputLogic.errorCode = errorCode;
        this.textInputLogic.errorArgs = errorArgs;
        return errorCode === "";
    }

    setupUints(units: UnitDto[]) {
        const provider = new UnitSearchProvider();
        this.autoCompleteProvider = provider;

        if (units) {
            provider.setItems(units);
            provider.reloadSuggestions();
        }
    }

    onSuggestionSelected(selected: SuggestionSelection) {
        const value = this.autoCompleteProvider.getSelectedValue(selected);
        this.textInputLogic.value = value;
        this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, value);
    }

    onSuggestionEntered(acId: string) {
        if (this.dataEntryInfo.dataType == DataType.Number) {
            if (this.textInputLogic.hasValue) {
                //this.dataChanged(acId, this.dataEntryInfo.fieldName, this.textInputLogic.floatingPointValue);
            }
        }
        else {
            if (this.textInputLogic.hasValue) {
                const value = this.autoCompleteProvider.getEnteredValue(this.textInputLogic.value);
                if (value) {
                    this.dataChanged(acId, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, value);
                } else {
                    this.textInputLogic.errorCode = "FieldDataError_NoMatchesFound"
                }
            } else {
                this.dataChanged(acId, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, '');
            }
        }
    }

    onComboChanged(selected: { id: string, name: string }) {
        this.comboBoxSelectedId = selected.id;
        if (this.dataEntryInfo.fieldName) {
            // TODO: for now assume the field is the id, but will need to extend this
            this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, this.comboBoxSelectedId);
        }
    }

    onEditCompleted(id: string, changed: boolean) {
        if (changed) {
            if (this.dataEntryInfo.dataType === DataType.Number)
                this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, this.textInputLogic.floatingPointValue);
            else
                this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, this.textInputLogic.value);
        }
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

    get comboBoxText() {
        if (!this.comboBoxSelectedId) {
            return this.label;
        }
        return this.comboBoxSource.mustFind(i => i.id === this.comboBoxSelectedId)["name"];
    }

    get checkBoxComboBoxTexts() {
        if (this.checkBoxComboBoxSelectedIds.length == 0) {
            return this.label;
        }

        let str = "";
        for(let i = 0; i < this.checkBoxComboBoxSelectedIds.length; i++) {
            if (i > 0) {
                str += ", ";
            }
            str += this.comboBoxSource.mustFind(s => s.id === this.checkBoxComboBoxSelectedIds[i])["name"];
        }
        return str;
    }

    get label(): string {
        return this.dataEntryInfo.fieldDisplayName;
    }

    get maxLength(): number {
        return this.dataEntryInfo.textInputRules ? this.dataEntryInfo.textInputRules.maxLength : undefined;
    }

    get width(): string {
        return (typeof this.dataEntryInfo.width === "number")? 
            this.dataEntryInfo.width + "px" : 
            (this.dataEntryInfo.width.indexOf("%") != -1? "100%" : this.dataEntryInfo.width);
    }

    get isLocked(): boolean {
        return this.dataEntryInfo.locked;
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
    dataEntryMode: DataEntryMode;
    textInputRules?: TextInputRules;
    required: boolean;
    
    constructor(
        dataEntryMode: DataEntryMode,
        fieldName: string,
        dataType: DataType,
        fieldDisplayName: string,
        width: any = 60,
        align: string = "left",
        format?: string,
        textInputRules?: TextInputRules,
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
        this.textInputRules = textInputRules;
    }
}