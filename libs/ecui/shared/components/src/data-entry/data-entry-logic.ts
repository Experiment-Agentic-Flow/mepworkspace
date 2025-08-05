import { FieldPath, FieldUtils, FormatParse } from "@hcworkspace/ecui/utils-common";
import { DataEntryMode, DataType, AlignText, ValueToText } from "@hcworkspace/ecui/utils-common-model";
import { SearchProvider, UnitSearchProvider, SuggestionSelection, UnitSearchType, NameSearchProvider, CodeAndNameSearchProvider } from '@hcworkspace/ecui/ui-common'
import { TextInputLogic, TextInputLogicMode } from '@hcworkspace/ecui/ui-common';
import { TextInputRulesCharacterTest } from "@hcworkspace/ecui/utils-common";
import { TextInputRules } from "@hcworkspace/ecui/utils-common";
import { FormulaSearchProvider } from "./formula-search-provider";

export class DataEntryLogic {
    dataEntryMode: DataEntryMode;
    textInputLogic: TextInputLogic;
    textInputEscapeKeyReverts: boolean;
    textInputRestoreFocusOnError: boolean;
    autoCompleteProvider: SearchProvider;
    autoCompleteInitialSelectedIndex = 0;
    comboBoxTextFieldName: string; // optional
    comboBoxSource: { id: string }[];
    comboBoxSelectedId: string;
    checkBoxComboBoxSelectedIds: string[] = [];
    checkBoxComboBoxHasOkCancel = false;
    includeMagicLabel: boolean;
    alwaysShowLabel: boolean;
    textColor = "";
    noBorder = false;
    showPlaceHolders: boolean;
    placeHolder: string;
    disabled: boolean;
    inheritBackground = false;
    errorStateChanged: (elementId: string, inErrorState: boolean) => void;
    required: boolean;
    get isNewItem() { return this.isNewItemFunc? this.isNewItemFunc() : undefined; }
    isNewItemFunc: () => boolean;
    shouldCompactSpaces = true;
    isBubbleErrorToolTip = false;
    isCustomCheckBoxChecked= false;
    colClassNumber: number;
    dateTimeValue: Date;
    dateTimeShowShort = true;
    dateTimeShowDate = true;
    dateTimeShowTime = true;
    dateTimeValidator = (date: Date) => true;
    
    public fieldLostFocus: (id: string, fieldName: string) => void;

    constructor(public id: string, public value: string | number | boolean | object | undefined, public dataEntryInfo: DataEntryInfo, public dataChanged: (id: string, fieldName: string, dataType: DataType, value: any) => void) {
        const dataEntryMode = dataEntryInfo.dataEntryMode;
        if (dataEntryMode === DataEntryMode.TextInput || dataEntryMode === DataEntryMode.AutoComplete  || dataEntryMode === DataEntryMode.UnitAutoComplete) {
            let mode = dataEntryInfo.textInputLogicMode ?? TextInputLogicMode.Text;
            let valueStringOrNumber: string | number;
            if (dataEntryInfo.dataType === DataType.Number) {
                mode = dataEntryInfo.textInputLogicMode ?? TextInputLogicMode.FloatingPoint;
                valueStringOrNumber = typeof value === "number" ? value : 0;
            } else {
                valueStringOrNumber = typeof value === "string" ? value : (value ? value.toString() : "");
            }

            this.textInputLogic = new TextInputLogic(mode, dataEntryInfo.format, undefined, this.textInputErrorStateChanged);
            this.textInputLogic.setInitialValue(valueStringOrNumber);
            this.textInputEscapeKeyReverts = true;
            this.textInputRestoreFocusOnError = false;

            // these are basic that you can get  for just sending in a textInputRules, if you need something more complicated implement it on the textInputLogic after you create this constructor completes
            if (this.dataEntryInfo.textInputRules) {
                this.textInputLogic.validatorKey = () => this.validateTextInputOnKey();
                this.textInputLogic.validatorBlur = () => this.validateTextInputOnBlur();
            }

            if (dataEntryMode === DataEntryMode.AutoComplete || dataEntryMode === DataEntryMode.UnitAutoComplete) {
                // Let the autocomplete show error since textInput may not wrap long message
                this.textInputLogic.showError = false;
            }
        } 

        this.dataEntryMode = dataEntryMode;

        // defaults
        this.includeMagicLabel = true;
        this.alwaysShowLabel = true;
        this.noBorder = false;
        //this.showPlaceHolders = true;
        this.isBubbleErrorToolTip = true;

        if (dataEntryMode === DataEntryMode.ComboBox) {
            this.comboBoxSource = [];
        }

        if (dataEntryMode === DataEntryMode.CheckboxComboBox) {
            this.comboBoxSource = [];
        }

        if (dataEntryMode === DataEntryMode.DateTimePicker) {
            if (dataEntryInfo.dateTimeValidator) {
                this.dateTimeValidator = dataEntryInfo.dateTimeValidator
            }
            
            if (value instanceof Date)
                this.dateTimeValue = value;
            else if (typeof value === "string") {
                if ( ! value)
                    this.dateTimeValue = undefined;
                else
                    this.dateTimeValue = new Date(value);
            }
        }        
    }

    private textInputErrorStateChanged = (inErrorState: boolean) => {
       if (this.errorStateChanged) {
         this.errorStateChanged(this.id, inErrorState);
       }
    }

    update(value: string | number | boolean | Date | undefined) {
        const dataEntryMode = this.dataEntryInfo.dataEntryMode;
        if (dataEntryMode === DataEntryMode.TextInput || dataEntryMode === DataEntryMode.AutoComplete || dataEntryMode === DataEntryMode.UnitAutoComplete) {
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
            if (Array.isArray(value) && (value.length === 0 || typeof value[0] === "string"))
                this.checkBoxComboBoxSelectedIds = value;
        }
    }

    private doCharacterSetTest(value: string): string {
        let errorCode = "";

        switch (this.dataEntryInfo.textInputRules.characterTest) {
            case TextInputRulesCharacterTest.isControlCharacterFree: {
                if ( !value?.isControlCharacterFree())
                    errorCode = "fieldMustBeCtrlCharFree";

                break;
                }
            case TextInputRulesCharacterTest.isAlphaNumericSpecials: {
                if ( !value.isAlphaNumericSpecials())
                    errorCode = "fieldMustBeSpecial";

                break;
                }
            case TextInputRulesCharacterTest.isAlphaNumericSpecials1: {
                if ( !value.isAlphaNumericSpecials1())
                    errorCode = "fieldMustBeSpecial1";

                break;
                }
            case TextInputRulesCharacterTest.isAlphaNumericSpecials2: {
                if ( !value.isAlphaNumericSpecials2())
                    errorCode = "fieldMustBeSpecial2";

                break;
                }
             case TextInputRulesCharacterTest.isAlphaNumericSpecials3: {
                 if ( !value.isAlphaNumericSpecials3())
                     errorCode = "fieldMustBeSpecial3";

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

            if (maxLength !== undefined && value.length  > maxLength) {
                errorCode = "fieldMustBeFewerChars";
                errorArgs = { maxLength: maxLength };
            }
        }

        if (!errorCode && (this.dataEntryInfo.dataEntryMode === DataEntryMode.AutoComplete || this.dataEntryInfo.dataEntryMode === DataEntryMode.UnitAutoComplete) && this.textInputLogic.hasValue) {
          const ret = this.autoCompleteProvider.suggest(this.textInputLogic.value);
          if (ret === 0) {
              errorCode = "noMatchesFound";
          }
        }

        /* We do not validate number entry until the edit has been completed 
        if(!errorCode && this.dataEntryInfo.dataType === DataType.Number && this.textInputLogic.hasValue){
            if (!TextInputValidator.isNumber(this.textInputLogic.value)) {
                errorCode = 'fieldMustBeNumeric';
              }
        }
        */
        if (this.errorStateChanged) {
            if ((this.textInputLogic.errorCode === "") !== (errorCode === ""))
                this.errorStateChanged(this.id, errorCode !== "");
        }

        this.textInputLogic.errorCode = errorCode;
        this.textInputLogic.errorArgs = errorArgs;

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
            if (maxLength !== undefined && value.length  > maxLength) {
                errorCode = "fieldMustBeFewerChars";
                errorArgs = { maxLength: maxLength };
            } else if (minLength !== undefined && value.length  < minLength) {
                errorCode = "fieldMustBeMoreChars";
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

    
    setUpBooleanFieldComboBox(source: { id: string, name: string }[]) {
        if (source.length > 0) 
            this.comboBoxSource = source;
    }

    setUpUnitAutoComplete(units: {code: string}[]) {
        const provider = new UnitSearchProvider();
        this.autoCompleteProvider = provider;

        if (units) {
            provider.setItems(units);
            provider.reloadSuggestions();
        }
    }

    setUpCrews(crews: {id: string, code: string, name: string}[]) {
      const provider = new CodeAndNameSearchProvider();
      this.autoCompleteProvider = provider;

      if (crews) {
          provider.setItems(crews);
          provider.reloadSuggestions();
      }
    }

    setUpLabEqDatabases(databases: {id: string, name: string}[]) {
      const provider = new NameSearchProvider();
      this.autoCompleteProvider = provider;

      if (databases) {
          provider.setItems(databases);
          provider.reloadSuggestions();
      }
    }

    setUpLabEqRateTables(rateTables: {id: string, name: string}[]) {
      const provider = new NameSearchProvider();
      this.autoCompleteProvider = provider;

      if (rateTables) {
          provider.setItems(rateTables);
          provider.reloadSuggestions();
      }
    }

    setUpLabEqRateTableColumns(rateTableColumns: {name: string}[]) {
      const provider = new NameSearchProvider();
      this.autoCompleteProvider = provider;

      if (rateTableColumns) {
          provider.setItems(rateTableColumns);
          provider.reloadSuggestions();
      }
    }

    setupByNameAutoComplete(namedObjects: {name: string}[]) {
      const provider = new NameSearchProvider();
      this.autoCompleteProvider = provider;

      if (namedObjects) {
          provider.setItems(namedObjects);
          provider.reloadSuggestions();
      }
    }

    // formulaId is the assigned formula
    setUpFormulas(formulas: { id: string, name: string}[]) {
        const provider = new FormulaSearchProvider();
        this.autoCompleteProvider = provider;

        if (formulas) {
            provider.setItems(formulas);
            provider.reloadSuggestions();
        }
    }

    onSuggestionSelected(selected: SuggestionSelection) {
        const value = this.autoCompleteProvider.getSelectedValue(selected);
        this.textInputLogic.value = value;

        // For CL item unit we just need to pass string value to dataChanged
        if (selected.suggestion instanceof UnitSearchType) {
          this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, value);
        }
        else {
          const valueObject = this.autoCompleteProvider.getSelectedObject(selected);
          this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, valueObject);
        }

        if (this.errorStateChanged) {
          this.errorStateChanged(selected.sender, false);
        }
    }

    onSuggestionEntered(acId: string) {
        if (this.dataEntryInfo.dataType === DataType.Number) {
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
                    this.textInputLogic.errorCode = "noMatchesFound"
                }
            } else {
                this.dataChanged(acId, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, '');
            }
        }
    }

    onComboChanged(selected: { id: string, name: string }) {
        this.comboBoxSelectedId = selected.id;
        const selectedItem = this.comboBoxSource.find(i=>i.id === selected.id)
        if (this.dataEntryInfo.fieldName) {
            if(this.dataEntryInfo.dataType === DataType.Boolean) {
                let value: boolean;
                const lowerText = FieldUtils.toLocaleLowerCase(this.comboBoxSelectedId);
                if(lowerText === 'true' || lowerText === FieldUtils.toLocaleLowerCase(FormatParse.getYesText())) {
                    value = true;
                } else {
                    value = false;
                }
                this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, value);
            } 
            else {
            // TODO: for now assume the field is the id, but will need to extend this
              this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, selectedItem.id);
            }
        }
    }

    onCustomCheckbox() {
        this.isCustomCheckBoxChecked = !this.isCustomCheckBoxChecked;
        if(this.isCustomCheckBoxChecked) {
            this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, true);
        } else {
            this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, false);
        }
    }

    onEditCompleted(id: string, changed: boolean) {
        if (changed && this.dataChanged) {
            if (this.dataEntryInfo.dataType === DataType.Number)
                this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, this.textInputLogic.floatingPointValue);
            else
                this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, this.textInputLogic.value);
        }
    }

    onButtonClick(){
        this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, true);
    }

    onFocusOut(id: string) {
        if (this.fieldLostFocus)
            this.fieldLostFocus(this.id, this.dataEntryInfo.fieldName);
    }

    onCheckboxComboChanged(selected: { id: number}) {
        // as currently designed the checkBoxComboBoxSelectedIds were passed in are get maintained on
        if (this.dataEntryInfo.fieldName && ! this.checkBoxComboBoxHasOkCancel) {
            this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, this.checkBoxComboBoxSelectedIds);
        }
    }

    onButtonClicked(acceptChanges) {
        // as currently designed the checkBoxComboBoxSelectedIds were passed in are get maintained on
        if (this.dataEntryInfo.fieldName && this.checkBoxComboBoxHasOkCancel && acceptChanges) {
            this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, this.checkBoxComboBoxSelectedIds);
        }
    }

    onDateValueChanged(date: Date) {
        let value: string; 
        if (date instanceof Date)
            value = date.toISOString();

        this.dataChanged(this.id, this.dataEntryInfo.fieldName, this.dataEntryInfo.dataType, value);
    }

    // it is not the job of DataEntryLogic to do number validation, TextInputComponent does it
    /*
    validateNumberTextInputOnKey() {
        let errorCode = "";

        if(!errorCode && this.dataEntryInfo.dataType === DataType.Number && this.textInputLogic.hasValue){
            if (!TextInputValidator.isNumber(this.textInputLogic.value)) {
                errorCode = 'fieldMustBeNumeric';
              }
        }

        this.textInputLogic.errorCode = errorCode;

        return errorCode === "";
    }*/
    
    get comboBoxText() {
        let text = "";
        if (this.comboBoxSelectedId != undefined) {
            const found = this.comboBoxSource.find(item => item.id === this.comboBoxSelectedId);
            if (found) {
                const fieldName = this.comboBoxTextFieldName ? this.comboBoxTextFieldName : "name";
                const value = FieldPath.getValueFromPropertyPath(found, fieldName);
                text = (value ?? "").toString();
            }
        }

        return text;
    }

    get checkBoxComboBoxTexts() {
        if (this.checkBoxComboBoxSelectedIds.length === 0) {
            return "";//return this.label;
        }

        let str = "";
        for(let i = 0; i < this.checkBoxComboBoxSelectedIds.length; i++) {
            if (i > 0) {
                str += ", ";
            }
            let text = "";
            const found = this.comboBoxSource.find(item => item.id === this.checkBoxComboBoxSelectedIds[i]);
            if (found) {
                const fieldName = this.comboBoxTextFieldName ? this.comboBoxTextFieldName : "name";
                const value = FieldPath.getValueFromPropertyPath(found, fieldName);
                text = (value ?? "").toString();
            }

            str += text;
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
            (this.dataEntryInfo.width.indexOf("%") !== -1? "100%" : this.dataEntryInfo.width);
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
    dataTestField?: string = "";
    dataType: DataType;
    align: AlignText;
    width: any;
    colClassNumber: number;
    format: string;
    isReadOnly: boolean;
    nonEditable: boolean; // is this column typeable into, based on the data
    hidden: boolean;
    visible: boolean;
    locked: boolean; // has the user locked out editing, even though the data type allows it
    dataEntryMode: DataEntryMode;
    textInputLogicMode?: TextInputLogicMode;
    textInputRules?: TextInputRules;
    required: boolean;
    valueToTextMap?: ValueToText[];
    dateTimeValidator?: (date: Date) => boolean;
    
    constructor(
        dataEntryMode: DataEntryMode,
        fieldName: string,
        dataType: DataType,
        fieldDisplayName: string,
        width: any = 60,
        align: AlignText = "left",
        format?: string,
        textInputLogicMode?: TextInputLogicMode,
        textInputRules?: TextInputRules,
        isReadOnly: boolean = false,
        valueToTextMap?: ValueToText[]) {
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
        this.textInputLogicMode = textInputLogicMode,
        this.valueToTextMap = valueToTextMap;
    }
}
