import {  AfterViewChecked,  Component,  Input,  OnDestroy,  effect,  inject,  signal,} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';

import { Formula, Variable, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { SuggestionSelection, TextInputLogic, TextInputLogicMode, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { FocusHelper, RepositoryByKey, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';

import { FormulasCalculatorState, FormulasCalculatorStatus } from './formulas-calculator-state';
import { FormulasCalculatorVariable } from './formulas-calculator-variable';

@Component({
  selector: 'twineworkspace-formulas-calculator',
  imports: [CommonModule, TranslocoModule, UiCommonModule],
  providers: [FormulasCalculatorState],
  templateUrl: './formulas-calculator.component.html',
  styleUrl: './formulas-calculator.component.scss',
})
export class FormulasCalculatorComponent implements AfterViewChecked, OnDestroy {
  // Kept for drop-in template compatibility with the old takeoff calculator usage.
  @Input() showAddSubButtons = false;
  @Input() showPassControls = false;

  private _containerHeight = 0;
  private _heightWithoutVariables = 0;
  private _titleHeight = 0;

  @Input() set containerHeight(value: number) {
    this._containerHeight = value ?? 0;
    this.heightOfVariablesList.set(this.calcHeightOfVariablesList());
  }
  get containerHeight(): number {
    return this._containerHeight;
  }

  @Input() set heightWithoutVariables(value: number) {
    this._heightWithoutVariables = value ?? 0;
    this.heightOfVariablesList.set(this.calcHeightOfVariablesList());
  }
  get heightWithoutVariables(): number {
    return this._heightWithoutVariables;
  }

  @Input() set titleHeight(value: number) {
    this._titleHeight = value ?? 0;
    this.heightOfVariablesList.set(this.calcHeightOfVariablesList());
  }
  get titleHeight(): number {
    return this._titleHeight;
  }

  private readonly translationLanguageChanged: TranslationLanguageChanged;
  private readonly focusHelper = new FocusHelper();

  public variablesList: FormulasCalculatorVariable[] = [];
  public calculationResultLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, 'V6:Z-');

  public formula: Formula | undefined;
  public formulaName = '';
  public resultUnit = '';

  public statusTextLoading = '';
  public statusTextCalculating = '';
  public calculationResultLabel = '';

  private values: VariableValue[] = [];
  private unitByCodeRepository: RepositoryByKey<UnitWithCode> = new RepositoryByKey<UnitWithCode>('code');

  public readonly heightOfVariablesList = signal('300px');
  public readonly takeoffCalculatorState = inject(FormulasCalculatorState);

  public isActiveState = false;
  public focusFirstVariable = true;
  public missingUnitPlaceholderText = ' ';

  constructor(private readonly translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.languageChanged();

    effect(() => {
      const status = this.takeoffCalculatorState.status();
      // Track formulaResult as a reactive dependency.
      this.takeoffCalculatorState.formulaResult();

      if (status === FormulasCalculatorStatus.None) {
        this.setResultValue();
      }
    });
  }

  @Input('isActive') set isActive(newActiveState: boolean) {
    if (!newActiveState && this.variablesList?.length) {
      this.focusFirstVariable = true;
    }

    this.isActiveState = newActiveState;
  }

  @Input('unitByCodeRepository') set setUnitByCodeRepository(repo: RepositoryByKey<UnitWithCode>) {
    if (repo) {
      this.unitByCodeRepository = repo;
    }
  }

  @Input('formula') set set_formula(formula: Formula | undefined) {
    this.setFormula(formula);
  }

  ngAfterViewChecked(): void {
    this.focusHelper.setFocus();
  }

  ngOnDestroy(): void {
    this.translationLanguageChanged.destroy();
  }

  private languageChanged(): void {
    this.calculationResultLabel = this.translation.translate('takeoffCalculator.result');
    this.loadStatusLabels();
    this.calculationResultLogic.localeChanged();
    this.variablesList?.forEach((v) => v.textInputLogic.localeChanged());
  }

  private loadStatusLabels(): void {
    this.statusTextLoading = this.translation.translate('takeoffCalculator.loading');
    this.statusTextCalculating = this.translation.translate('takeoffCalculator.calculating');
  }

  get componentHeight(): string {
    if (!this.heightWithoutVariables) {
      return 'auto';
    }

    let height = '800px';
    if (this.containerHeight) {
      height = this.containerHeight - this.titleHeight + 'px';
    }
    return height;
  }

  private calcHeightOfVariablesList(): string {
    if (!this.heightWithoutVariables) {
      return 'auto';
    }

    let height = '300px';
    if (this.containerHeight) {
      height = Math.max(100, this.containerHeight - this.titleHeight - this.heightWithoutVariables) + 'px';
    }
    return height;
  }

  get isLoading(): boolean {
    return this.takeoffCalculatorState.status() === FormulasCalculatorStatus.Loading;
  }

  get isCalculating(): boolean {
    return this.takeoffCalculatorState.status() === FormulasCalculatorStatus.Calculating;
  }

  get noCalculatorFormulaLoaded(): boolean {
    return !this.formula;
  }

  get resultPlaceholder(): string {
    if (this.isCalculating) return this.statusTextCalculating;
    if (this.isLoading) return this.statusTextLoading;
    return '';
  }

  setFormula(formula: Formula | undefined): void {
    this.formula = formula;
    this.formulaName = formula?.name ?? '';

    this.heightOfVariablesList.set(this.calcHeightOfVariablesList());

    if (!formula) {
      this.variablesList = [];
      this.values = [];
      this.calculationResultLogic.value = '';
      this.resultUnit = '';
      this.takeoffCalculatorState.clear();
      return;
    }

    this.takeoffCalculatorState.prepareForLoad();
    this.takeoffCalculatorState.formulaLoaded(formula);

    this.values = (formula.variables ?? []).map((v) => Variable.toVariableValue(v));
    this.setVariablesList(formula.variables ?? []);

    this.calculate();
  }

  private setVariablesList(variables: Variable[]): void {
    this.calculationResultLogic.value = '';
    this.variablesList = [];

    variables?.forEach((variable) => {
      this.variablesList.push(new FormulasCalculatorVariable(variable));
    });
  }

  private setResultValue(): void {
    const result = this.takeoffCalculatorState.formulaResult();

    const value = result?.value ?? 0;
    this.resultUnit = result?.unit ?? '';

    if (!isNaN(value)) {
      this.calculationResultLogic.setValueDirect(value);
    } else {
      this.calculationResultLogic.setValueDirect(0);
    }
  }

  onEnteringVariableValue(_event: KeyboardEvent, _variable: FormulasCalculatorVariable): void {
    // While the user is changing text, blank out the result.
    this.calculationResultLogic.setValueDirect(0);
  }

  onChangeVariableValue(variable: FormulasCalculatorVariable): void {
    if (variable.textInputLogic.hasError) return;

    variable.validateValue();
    const errorCode = variable.textInputLogic.errorCode;
    const isBlockingError =
      errorCode !== '' &&
      errorCode !== FormulasCalculatorVariable.valueBelowMinWarnCode &&
      errorCode !== FormulasCalculatorVariable.valueAboveMaxWarnCode;

    if (isBlockingError) return;

    const value = variable.textInputLogic.floatingPointValue;
    let choiceName = '';
    if (variable.variable.choices) {
      const choice = variable.variable.choices.find((c) => c.code == value);
      if (choice) {
        choiceName = choice.name;
      }
    }

    const changed = this.updateCalculatorValueChange(variable.variable.name, value, choiceName);
    if (!changed) return;

    const otherFieldsHasError = this.validateOtherFieldsErrorState();
    if (!otherFieldsHasError) {
      this.calculationResultLogic.setValueDirect(0);
      this.calculate();
    }
  }

  onVariableChoiceSelected(selected: SuggestionSelection, takeoffVariable: FormulasCalculatorVariable) {
    const newChoice = takeoffVariable.choicesSearchProvider.getSelectedObject(selected);
    if (newChoice) {
      takeoffVariable.textInputLogic.setValueDirect(newChoice.code);

      this.onChangeVariableValue(takeoffVariable);
    }
  }

  onVariableChoiceEntered(takeoffVariable: FormulasCalculatorVariable) {
    takeoffVariable.textInputLogic.errorCode = "";
    if (takeoffVariable.textInputLogic.hasValue) {
      const match = takeoffVariable.variable.choices.find(vc => vc.code === takeoffVariable.textInputLogic.floatingPointValue);
      if (!match) {
        takeoffVariable.textInputLogic.errorCode = "noMatchesFound";
      } else {
        this.onChangeVariableValue(takeoffVariable);
      }
    }
  }

  private validateOtherFieldsErrorState(): boolean {
    for (const v of this.variablesList) {
      const code = v.textInputLogic.errorCode;
      if (
        code !== '' &&
        code !== FormulasCalculatorVariable.valueBelowMinWarnCode &&
        code !== FormulasCalculatorVariable.valueAboveMaxWarnCode
      ) {
        return true;
      }
    }
    return false;
  }

  private updateCalculatorValueChange(name: string, value: number, valueName: string): boolean {
    let changed = false;
    const existingValue = this.values.find((v) => v.name === name);

    if (existingValue) {
      if (existingValue.value !== value) {
        existingValue.value = value;
        existingValue.valueName = valueName;
        changed = true;
      }
    } else {
      const variable = this.formula?.variables?.find((v) => v.name === name);
      if (variable) {
        this.values.push(new VariableValue(variable.name, value, variable.unit, valueName, '', ''));
        changed = true;
      }
    }

    return changed;
  }

  private calculate(): void {
    if (!this.formula) return;

    this.takeoffCalculatorState.setStatus(FormulasCalculatorStatus.Loading);
    this.takeoffCalculatorState.clearErrorMessage();

    this.takeoffCalculatorState.calculateQuantityResultSingle(
      this.formula,
      this.values,
      (unit: string) => this.unitByCodeRepository.getByKey(unit) as UnitWithCode
    );

    if (this.takeoffCalculatorState.status() === FormulasCalculatorStatus.None) {
      this.setResultValue();
    }
  }
}
