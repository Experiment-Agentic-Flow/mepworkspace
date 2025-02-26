import { Component, OnInit, Input, Output, EventEmitter, SimpleChanges, OnDestroy, AfterViewChecked, OnChanges } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Variable, VariableChoice } from '@hcworkspace/ecui/shared/formulas/model';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { VariableUtilities } from '../../variables/variable-utilities';
import { FieldPath, FieldUtils, FocusHelper, FormatParse } from '@hcworkspace/ecui/utils-common'
import { TextInputLogic, TextInputLogicMode, UnitSearchProvider, SuggestionSelection, TextInputValidator, TextInputErrorCodes, TableGetRowInfo, MoreKeys, DropdownItem, TableValidateInputField, TableComponent } from '@hcworkspace/ecui/ui-common';
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { DataType, SimpleColumnInfo } from '@hcworkspace/ecui/utils-common-model';

@Component({
  // tslint:disable-next-line: component-selector
    selector: 'edit-variable',
    templateUrl: './edit-variable.component.html',
    styleUrls: ['./edit-variable.component.scss'],
  standalone: false
})
export class EditVariableComponent implements OnInit, OnDestroy, OnChanges, AfterViewChecked {
    @Input() id: string;
    @Input() variableToEdit: Variable;
    @Input() autoSelectNameOnLoad = false;
    @Input() allVariables: Variable[];
    @Input() isAssemblyNameHasError = false;

    variable: Variable = new Variable(); // just to make some UTs happier
    variables: Variable[] = []; // just to make some UTs happier
    variableNameLogic: TextInputLogic = new TextInputLogic();
    //itemDescriptionLogic: TextInputLogic = new TextInputLogic();
    maximumLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
    minimumLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
    initialValueLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
    showAddItemScreen: boolean;
    //attributeWbsTypeIds: string[] = [];
    variableUnitLogic: TextInputLogic = new TextInputLogic();
    unitSearchProvider: UnitSearchProvider = new UnitSearchProvider();
    unitEscapeKeyReverts = true;
    note: string;
    backgroundColor = "#FFFFFF";
    variableNameMax = Variable.constraints.name.maxLength;
    focusHelper = new FocusHelper();
    setActiveTabIndex = -1;
    maxLength: number = Variable.constraints.value.maxLength;
    choicesTableGetRowInfo = new TableGetRowInfo();
    choicesMoreMenuItems: DropdownItem[] = [];
    variableChoiceRows: VariableChoiceRow[] = [];
    selectedVariableChoiceRow: VariableChoiceRow;
    validateChoiceInputField: TableValidateInputField;
    choicesColumnInfos: SimpleColumnInfo[] = [];

    @Output() fieldChanged = new EventEmitter<{ fieldName: string, oldValue: string | number, newValue: string | number }>();
    @Output() disableButtonOnError = new EventEmitter();
    @Output() tabSelectionReset = new EventEmitter<boolean>();
    @Output() choiceAdded = new EventEmitter<VariableChoice>();
    @Output() choiceDeleted = new EventEmitter<number>();
    @Output() choiceChanged = new EventEmitter<{ code: number, fieldName: string, oldValue: string | number, newValue: string | number }>();
    @Output() choicesReordered = new EventEmitter<VariableChoice[]>();

    private translationLanguageChanged: TranslationLanguageChanged;
    private variableUtilities: VariableUtilities;
    constructor(
        private unitRepository: UnitRepository,
        private translation: TranslocoService) {

        this.variables = [];
        this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
        this.variableUtilities = new VariableUtilities(translation);

        this.choicesTableGetRowInfo.getDragDropInfo = (row: VariableChoice) => this.getChoiceRowDragDropInfo(row);      
        this.validateChoiceInputField = new TableValidateInputField();
        this.validateChoiceInputField.testChangedValue = (vcr: VariableChoiceRow, fieldName: string, newValue: any) => { return this.validateChoiceFieldChange(vcr, fieldName, newValue);};
    }

    setFieldValues(event: Variable) {
        this.variableUnitLogic = new TextInputLogic();
        this.minimumLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
        this.maximumLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
        this.initialValueLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);

        this.variableNameLogic.setInitialValue(event.name, true);
        this.variableUnitLogic.errorCode = "";
        this.variableUnitLogic.setInitialValue(event.unit);
        this.note = event.note ? event.note : "";
        this.minimumLogic.setInitialValue(event.minimum);
        this.maximumLogic.setInitialValue(event.maximum);
        this.initialValueLogic.setInitialValue(event.initialValue);

        if (event.choices)
          this.variableChoiceRows = event.choices.map(vc => new VariableChoiceRow(vc));

        if (this.autoSelectNameOnLoad)
            this.focusHelper.requestFocusAndSelectOnId("variableName");
    }

    languageChanged() {
        this.loadChoicesMoreMenu();
        this.createChoiceColumnInfos();      
        this.minimumLogic.localeChanged();
        this.maximumLogic.localeChanged();
        this.initialValueLogic.localeChanged();
    }

    ngOnDestroy() {
        this.translationLanguageChanged.destroy();
    }

    ngAfterViewChecked() {
        this.focusHelper.setFocusOnPendingId();
    }

    // we are using ngOnChanges (rtahre than setters on @Input) so we can control the order of dealing with changes
    ngOnChanges(changes: SimpleChanges) {
        const keys = Object.keys(changes);
        let allVariables: Variable[];
        let variableToEdit: Variable;
        let autoSelectNameOnLoad;

        keys.forEach(key => {
            if (key === FieldPath.nameof<EditVariableComponent>("autoSelectNameOnLoad"))
                autoSelectNameOnLoad = changes[key].currentValue;

            if (key === FieldPath.nameof<EditVariableComponent>("variableToEdit"))
                variableToEdit = changes[key].currentValue;

            if (key === FieldPath.nameof<EditVariableComponent>("allVariables"))
                allVariables = changes[key].currentValue;
        });

        //make sure this is processed first!
        if (autoSelectNameOnLoad !== undefined) {
            this.autoSelectNameOnLoad = autoSelectNameOnLoad;
            this.setActiveTabIndex = autoSelectNameOnLoad ? 0 : -1;
            this.tabSelectionReset.emit(false);
          }

        // then this
        if (variableToEdit !== undefined) {
            this.variable = variableToEdit;

            if (this.variables)
                this.variables.remove(this.variable);

            this.setFieldValues(this.variable);
        }

        // and finally this
        if (allVariables !== undefined) {
            this.variables = [...allVariables];

            this.variables.remove(this.variable);
        }
    }

  ngOnInit() {
    this.variableNameLogic.validatorBlur = () => this.validateVariableNameBlur();
    this.variableNameLogic.validatorKey = () => this.validateVariableNameKey();
    //this.minimumLogic.validatorKey = () => this.validateNumberOnKey(this.minimumLogic);
    //this.maximumLogic.validatorKey = () => this.validateNumberOnKey(this.maximumLogic);
    //this.initialValueLogic.validatorKey = () => this.validateNumberOnKey(this.initialValueLogic);
    this.unitRepository.getUnits().subscribe(units => this.unitSearchProvider.setItems(units) );
  }

  onChange(fieldName: string, newValue: string | number) {
    const oldValue = this.variable[fieldName];
    this.variable[fieldName] = newValue;

    if (oldValue !== newValue)
      this.fieldChanged.emit({ fieldName: fieldName, oldValue: oldValue, newValue: newValue });
  }

  private checkName(logic: TextInputLogic): boolean {
    // Due to bug 2709 commented this
    // const error = this.variableUtilities.validateName(this.variable, this.variableNameLogic.value, this.allVariables);
   // this.variableNameLogic.errorCode = error.errorCode;
    // this.variableNameLogic.errorArgs = error.errorArgs;
    
    // restoring error checking
    const error = this.variableUtilities.validateName(this.variable, this.variableNameLogic.value, this.allVariables);
    this.variableNameLogic.errorCode = error.errorCode;
    this.variableNameLogic.errorArgs = error.errorArgs;

    return logic.errorCode === "" || logic.errorCode === undefined;
  }

  onNameChange() {
    if (! this.variableNameLogic.errorCode && this.checkName(this.variableNameLogic))
      this.onChange(FieldPath.nameof<Variable>("name"), this.variableNameLogic.value);
  }

  private changedMinMaxInit(fieldName: string, logic: TextInputLogic): boolean {
    if (this.variable[fieldName] === logic.floatingPointValue)
      return false; // not changed

    const minimum = this.minimumLogic.floatingPointValue;
    const maximum = this.maximumLogic.floatingPointValue;
    const initialValue = this.initialValueLogic.floatingPointValue;

    // clear all errors, and then may set an error on the field that was edited
    this.initialValueLogic.errorCode = "";
    this.initialValueLogic.errorArgs = {};
    this.minimumLogic.errorCode = "";
    this.minimumLogic.errorArgs = {};
    this.maximumLogic.errorCode = "";
    this.maximumLogic.errorArgs = {};

    // We have decided for now to not do validation of min/max/init.  There
    // are too many edge cases and it is just not worth the time at this point.  Maybe revisit some day
    //let error = this.variableUtilities.validateMinMaxInit(minimum, maximum, initialValue, fieldName);
    //logic.errorCode = error.errorCode;
    //logic.errorArgs = error.errorArgs;
    logic.errorCode = "";
    logic.errorArgs = {};

    if (logic.errorCode === "" || logic.errorCode === undefined) {
      if (this.variable.minimum !== minimum)
        this.onChange(FieldPath.nameof<Variable>("minimum"), minimum);

      if (this.variable.maximum !== maximum)
        this.onChange(FieldPath.nameof<Variable>("maximum"), maximum);

      if (this.variable.initialValue !== initialValue)
        this.onChange(FieldPath.nameof<Variable>("initialValue"), initialValue);
    }
  }

  onMinimumChange() {
    this.changedMinMaxInit(FieldPath.nameof<Variable>("minimum"), this.minimumLogic);
  }

  onMaximumChange() {
    this.changedMinMaxInit(FieldPath.nameof<Variable>("maximum"), this.maximumLogic);
  }

  onInitialValueChange() {
    this.changedMinMaxInit(FieldPath.nameof<Variable>("initialValue"), this.initialValueLogic);
  }

  onNoteFocusOut() {
    const newValue = this.note ?? "";
    const oldValue = this.variableToEdit.note ?? "";

    if (newValue !== oldValue)
      this.onChange(FieldPath.nameof<Variable>("note"), newValue);
  }

  private unitChanged(oldValue: string, newValue: string) {
    if (newValue === undefined)
      newValue = "";

    const changed = oldValue !== newValue;
    if (changed) {
        if (this.variable)
          this.variable.unit = newValue;

        this.fieldChanged.emit({ fieldName: FieldPath.nameof<Variable>("unit"), newValue: newValue, oldValue: oldValue });
    }
  }

  onUnitSelected(selected: SuggestionSelection) {
    const newValue = this.unitSearchProvider.getSelectedValue(selected);
    const oldValue = this.variable.unit;
    this.variableUnitLogic.value = newValue;

    this.unitChanged(oldValue, newValue);
  }

  onUnitEntered() {
    this.variableUnitLogic.errorCode = "";
    if (this.variableUnitLogic.hasValue) {
      const value = this.unitSearchProvider.getEnteredValue(this.variableUnitLogic.value);
      if (!value) {
        this.variableUnitLogic.errorCode = "noMatchesFound";
      }
    }

    if ( ! this.variableUnitLogic.errorCode) {
      const oldValue = this.variable.unit;
      const newValue = this.variableUnitLogic.value ?? "";

      this.unitChanged(oldValue, newValue);
    }
  }

  validateVariableNameBlur(): boolean {
    if (this.variableNameLogic.hasValue) {
      if (this.variableNameLogic.value.length > this.variableNameMax) {
        this.variableNameLogic.errorCode = "fieldMustBeFewerChars";
        this.variableNameLogic.errorArgs = { maxLength: this.variableNameMax };
        return false;
      }
     else if (this.allVariables && this.variableNameLogic.value) {
        const name = this.variableNameLogic.value.trim();
        const lower = FieldUtils.toLocaleLowerCase(name);
        let newName = true;
        if (this.allVariables && this.variableToEdit.name && FieldUtils.sameLocaleLowerCase(this.variableToEdit.name.trim(), lower)) {
          newName = false;
        }
        if (this.allVariables.any(v => FieldUtils.sameLocaleLowerCase(v.name.trim(), lower) && newName)) {
          this.variableNameLogic.errorCode = "variableNameAlreadyExists";
          return false;
        }
      }
      else {
        this.variableNameLogic.errorCode = "";
        return true;
      }
    } else {
      this.variableNameLogic.errorCode = "fieldIsRequired";
      return false;
    }
  }

  validateVariableNameKey() {
    if (this.variableNameLogic.hasValue) {
        const results = this.variableUtilities.validateNameOnKey(this.variable, this.variableNameLogic.value);
        if (results.errorCode) {
            this.variableNameLogic.errorCode = results.errorCode;
            this.variableNameLogic.errorArgs = results.errorArgs;
            return false;
        }
    }

    this.variableNameLogic.errorCode = "";
    return true;
  }

  //validateNumberOnKey(textInput: TextInputLogic): boolean {
  //  return EstimateValidator.validateProjectSizeKey(textInput, Variable.constraints.value.maxLength);
  //}

  onUnitFocus() {
    this.unitSearchProvider.reloadSuggestions();
  }

  get toolTipVariableName() {
    return this.variableNameLogic.hasValue ? this.variableNameLogic.value : "";
  }

  get toolTipNote() {
    return this.note ? this.note : "";
  }

  get toolTipMaximum() {
    return this.maximumLogic.hasValue ? this.maximumLogic.value : "";
  }

  get toolTipMinimum() {
    return this.minimumLogic.hasValue ? this.minimumLogic.value : "";
  }

  get toolTipVariableUnitLogic() {
    return this.variableUnitLogic.hasValue ? this.variableUnitLogic.value : "";
  }
  get toolTipInitialValue() {
    return this.initialValueLogic.hasValue ? this.initialValueLogic.value : "";
  }

  createChoiceColumnInfos() {
    this.choicesColumnInfos = [
      this.createChoiceColumnInfo(
        FieldPath.nameof<VariableChoice>("code"),
        this.translation.translate("costLibrary.variableChoices.columns.value"),
        30,
        DataType.Number,
        "V8:Z+" // variable length, show zeros
      ),
      this.createChoiceColumnInfo(
        FieldPath.nameof<VariableChoice>("name"),
        this.translation.translate("costLibrary.variableChoices.columns.name"),
        70,
        DataType.String,
        ""
      ),
    ];
  }

  createChoiceColumnInfo(
    fieldName: string,
    label: string,
    width: number,
    dataType: DataType,
    format?: string): SimpleColumnInfo {
    const align = dataType === DataType.Number ? "right" : "left";
    const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, align, format);

    columnInfo.label = label;
    if (fieldName === FieldPath.nameof<VariableChoice>("code"))
      columnInfo.placeholder = this.translation.translate("enterFieldDisplayNamePlaceholder", columnInfo);
    else
      columnInfo.placeholder = this.translation.translate("enterOptionalFieldDisplayNamePlaceholder", columnInfo);

    return columnInfo;
  }  

  onChoiceRowClick(event: {row: VariableChoiceRow, textInputFieldName: string} ) {
    this.selectedVariableChoiceRow = event.row;
  }

  onNonChoiceRowClick() {
    this.selectedVariableChoiceRow = undefined;
  }  

  addVariableChoice() {

    const choice = new VariableChoice();
    choice.code = 1;
    choice.name = "";
  
    this.createVariableChoice(choice);
  }
  
  createVariableChoice(choice: VariableChoice) {
    this.variableChoiceRows.forEach(vcr => {
      if (vcr.code >= choice.code) 
        choice.code = vcr.code + 1;
    });

    choice.order = this.variableChoiceRows.length === 0 ? 1 :  this.variableChoiceRows.map(row => row.order).max() + 1;
    
    const choiceRow = new VariableChoiceRow(choice, true);
    //const oldChoices = this.variableChoiceRows.map(vcr => vcr.variableChoice);
    this.selectedVariableChoiceRow = choiceRow;

    this.variableChoiceRows = [...this.variableChoiceRows, choiceRow];
    this.variableToEdit.choices = this.variableChoiceRows.map(vcr => vcr.variableChoice);
    //const newChoices = this.variableChoiceRows.map(vcr => vcr.variableChoice);

    this.choiceAdded.emit(choice);
    //this.fieldChanged.emit({fieldName: FieldPath.nameof<Variable>("choices"), oldValue: oldChoices, newValue: newChoices});
    this.focusHelper.requestFocusOnId(TableComponent.getTextInputId(choiceRow.id, 0));   
  }

  getChoiceRowDragDropInfo = (row: VariableChoice): {isRowToDrag: boolean} => {
    const dragDropInfo = {isRowToDrag: false}
    dragDropInfo.isRowToDrag = true;
    
    return dragDropInfo;
  }  

  onChoiceTextEditChanged(event: {row: VariableChoiceRow, fieldName: string, newValueUnused: string}) {
    const choiceRow = event.row;
    // const oldChoices = this.variableChoiceRows.map(vcr => vcr.variableChoice);
    // const oldChoice = new VariableChoice();
    // Object.assign(oldChoice, choiceRow.variableChoice);
    // oldChoices.replace(choiceRow.variableChoice, oldChoice);

    if (event.fieldName === "code") {
      const oldCode = choiceRow.code;
      const newCode = choiceRow.codeLogic.floatingPointValue;

      if (oldCode != newCode) {
        const duplicate = this.variableChoiceRows.any(vcr => vcr.code === newCode);
        if (duplicate)
          choiceRow.codeLogic.errorCode = "codeAlreadyExists2";
        else {
          choiceRow.code = newCode;
          choiceRow.codeLogic.errorCode = "";
          this.choiceChanged.emit({ code: oldCode, fieldName: event.fieldName, newValue: newCode, oldValue: oldCode });
        }
      }
    } else if (event.fieldName === "name") {
      const oldName = choiceRow.name;
      const newName = choiceRow.nameLogic.value.trim();
      if (oldName != newName) {
        choiceRow.name = newName;
        choiceRow.nameLogic.errorCode = "";
        this.choiceChanged.emit({ code: choiceRow.code, fieldName: event.fieldName, newValue: newName, oldValue: oldName });

        // update if trimming removed spaces
        if (choiceRow.nameLogic.value !== newName) 
          choiceRow.nameLogic.value = newName;        
      }
    }
  }

  choiceOrderChanged(event: {previousIndex: number, currentIndex: number, updatedTableRows: VariableChoiceRow[]}): boolean {
    this.variableChoiceRows = [...event.updatedTableRows];

    //OK, now we have to reorder.  Start at 1, not 0.  This is our standard behaviour - 0 means no order specified
    let order = 1;
    this.variableChoiceRows.forEach(choice => {
      if (choice.order !== order) {
        choice.order = order;
      }

      ++order;
    });

    this.variableChoiceRows = [...this.variableChoiceRows];
    this.variableToEdit.choices = this.variableChoiceRows.map(vcr => vcr.variableChoice);

    this.choicesReordered.emit(this.variableToEdit.choices);

    this.selectedVariableChoiceRow = this.variableChoiceRows[event.currentIndex];
    return true;
  }

  deleteChoice(choiceRow: VariableChoiceRow) {
    let index = this.variableChoiceRows.indexOf(choiceRow); 
    this.variableChoiceRows.remove(choiceRow);
    this.variableToEdit.choices = this.variableChoiceRows.map(vcr => vcr.variableChoice);

    this.choiceDeleted.emit(choiceRow.code);

    this.validateInitialValue();

    if (index >= this.variableChoiceRows.length)
        index = this.variableChoiceRows.length - 1;

    this.selectedVariableChoiceRow = index >= 0 ? this.variableChoiceRows[index] : undefined;
  }

  duplicateChoice(choiceRow: VariableChoiceRow) {
    const dupChoice = new VariableChoice();
    dupChoice.code = 1;
    dupChoice.order = 1;
    dupChoice.name = FieldUtils.getCopyOfName(choiceRow.name, 
      this.variableChoiceRows.map(e => e.name), 
      VariableChoice.constraints.name.maxLength, 
      this.translation.translate("copyOf"), 
      this.translation.translate("copyCountOf"));
    this.createVariableChoice(dupChoice);
  }

  invokeCommandOnChoice(event: { row: VariableChoiceRow, menuItem: string }) {
    if (event) {
      this.selectedVariableChoiceRow = event.row;
      const command = event.menuItem;
      if (event.row) {
        const choiceRow = event.row;

        if (command === MoreKeys.Duplicate) {
          this.duplicateChoice(choiceRow);
        } else if (command === MoreKeys.Delete) {
          this.deleteChoice(choiceRow);
        }
      }
    }
  }

  validateInitialValue() {
    if (this.variableToEdit.initialValue) {
      const match = this.variableToEdit.choices.firstOrDefault(c => c.code === this.variableToEdit.initialValue);
      if ( ! match) {
        this.variableToEdit.initialValue = 0;
        this.initialValueLogic.setValueDirect(this.variableToEdit.initialValue);
      }
    }
  }

  validateChoiceFieldChange(row: VariableChoiceRow, fieldName: string, newValue: string): { errorCode: string, errorArgs: object } {
    const value = newValue.trim();
    const error = { errorCode: "", errorArgs: {} };

    if (fieldName == FieldPath.nameof<VariableChoiceRow>("code")) {

      if ( ! row.isNewItem && ! value)
        error.errorCode = "fieldIsRequired";
      else {
        const newCode = FormatParse.parseFloat(value);
        const match = this.variableChoiceRows.firstOrDefault(vcr => vcr.code === newCode);
        if (match && match !== row) {
          error.errorCode = "codeAlreadyExists2";        
        } 
      }  
    }

    return error;
  }    

  loadChoicesMoreMenu() {
    this.choicesMoreMenuItems.clear();
    let moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.choicesMoreMenuItems.push(moreMenuItems);

    moreMenuItems = new DropdownItem(this.translation.translate('duplicate'));
    moreMenuItems.key = MoreKeys.Duplicate;
    this.choicesMoreMenuItems.push(moreMenuItems);
  }
}

export class VariableChoiceRow {
  public variableChoice: VariableChoice;
  public isNewItem = false;
  public nameLogic: TextInputLogic = new TextInputLogic();
  public codeLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);

  constructor(variableChoice: VariableChoice, isNewItem = false) {
    this.isNewItem = isNewItem;
    
    this.variableChoice = variableChoice;
    this.nameLogic.validatorKey = () => this.validateNameKey();
  }

  validateNameKey(): boolean {
      return TextInputValidator.validateMaxLength(this.nameLogic, VariableChoice.constraints.name.maxLength);
  }  
  
  // just for having an id to set focus to
  get id(): string {return (this.variableChoice.code ?? "") + "_" + (this.variableChoice.name ?? "");}
  
  get name(): string {return this.variableChoice.name;}
  set name(value: string) { this.variableChoice.name = value;}
  get code(): number {return this.variableChoice.code;}
  set code(value: number) { this.variableChoice.code = value;}
  get order(): number {return this.variableChoice.order;}
  set order(value: number) { this.variableChoice.order = value;}
}