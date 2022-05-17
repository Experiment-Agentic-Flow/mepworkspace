import { Component, OnInit, Input, Output, EventEmitter, SimpleChanges, OnDestroy, AfterViewChecked, OnChanges } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Variable } from '@hcworkspace/ecui/twine-persist';
import { UnitRepository } from '@hcworkspace/ecui/units/data-access';
import { VariableUtilities } from '../../variables/variable-utilities';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { FieldPath, FocusHelper } from '@hcworkspace/ecui/utils-common'
import { TextInputLogic, TextInputLogicMode, UnitSearchProvider, SuggestionSelection, TextInputValidator, TextInputErrorCodes } from '@hcworkspace/ecui/ui-common';
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { EstimateValidator } from '@hcworkspace/ecui/estimates/feature';

@Component({
    // tslint:disable-next-line: component-selector
    selector: 'edit-variable',
    templateUrl: './edit-variable.component.html',
    styleUrls: ['./edit-variable.component.scss']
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
    attributeWbsTypeIds: string[] = [];
    variableUnitLogic: TextInputLogic = new TextInputLogic();
    unitSearchProvider: UnitSearchProvider = new UnitSearchProvider();
    unitEscapeKeyReverts = true;
    note: string;
    backgroundColor = "#FFFFFF";
    variableNameMax = Variable.constraints.name.maxLength;
    focusHelper = new FocusHelper();
    setActiveTabIndex = -1;
    maxLength: number = Variable.constraints.value.maxLength;

    @Output() fieldChanged = new EventEmitter<{ fieldName: string, oldValue: string | number, newValue: string | number }>();
    @Output() disableButtonOnError = new EventEmitter();
    @Output() tabSelectionReset = new EventEmitter<boolean>();

    private translationLanguageChanged: TranslationLanguageChanged;
    private variableUtilities: VariableUtilities;
    constructor(
        private unitRepository: UnitRepository,
        private translation: TranslocoService) {

        this.variables = [];
        this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
        this.variableUtilities = new VariableUtilities(translation);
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

        if (this.autoSelectNameOnLoad)
            this.focusHelper.requestFocusAndSelectOnId("variableName");
    }

    languageChanged() {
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
    this.minimumLogic.validatorKey = () => this.validateNumberOnKey(this.minimumLogic);
    this.maximumLogic.validatorKey = () => this.validateNumberOnKey(this.maximumLogic);
    this.initialValueLogic.validatorKey = () => this.validateNumberOnKey(this.initialValueLogic);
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
        const lower = name.toLowerCase();
        let newName = true;
        if (this.allVariables && this.variableToEdit.name && this.variableToEdit.name.trim().toLowerCase() === lower) {
          newName = false;
        }
        if (this.allVariables.any(v => v.name.trim().toLowerCase() === lower && newName)) {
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

  validateNumberOnKey(textInput: TextInputLogic): boolean {
    return EstimateValidator.validateProjectSizeKey(textInput, Variable.constraints.value.maxLength);
  }

  onFocus() {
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
}
