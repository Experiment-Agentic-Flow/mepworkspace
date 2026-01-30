import { AfterViewChecked,  ChangeDetectionStrategy,  Component,  Input,  OnDestroy,  effect,  inject,} from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';

import { Formula, Variable, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { SuggestionSelection, TextInputLogic, TextInputLogicMode, TextInputComponent, AutoCompleteComponent } from '@hcworkspace/ecui/ui-common';
import { FocusHelper, RepositoryByKey, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';

import { FormulasCalculatorState, FormulasCalculatorStatus } from './formulas-calculator-state';
import { FormulasCalculatorVariable } from './formulas-calculator-variable';

@Component({
  selector: 'twineworkspace-formulas-calculator',
  imports: [TranslocoModule, TextInputComponent, AutoCompleteComponent],
  providers: [FormulasCalculatorState],
  templateUrl: './formulas-calculator.component.html',
  styleUrl: './formulas-calculator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FormulasCalculatorComponent implements AfterViewChecked, OnDestroy {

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

  public readonly formulaCalculatorState = inject(FormulasCalculatorState);

  public missingUnitPlaceholderText = ' ';

  constructor(private readonly translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.languageChanged();

    effect(() => {
      const status = this.formulaCalculatorState.status();
      // Track formulaResult as a reactive dependency.
      this.formulaCalculatorState.formulaResult();

      if (status === FormulasCalculatorStatus.None) {
        this.setResultValue();
      }
    });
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

  get isLoading(): boolean {
    return this.formulaCalculatorState.status() === FormulasCalculatorStatus.Loading;
  }

  get isCalculating(): boolean {
    return this.formulaCalculatorState.status() === FormulasCalculatorStatus.Calculating;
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

    if (!formula) {
      this.variablesList = [];
      this.values = [];
      this.calculationResultLogic.value = '';
      this.resultUnit = '';
      this.formulaCalculatorState.clear();
      return;
    }

    this.formulaCalculatorState.prepareForLoad();
    this.formulaCalculatorState.formulaLoaded(formula);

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
    const result = this.formulaCalculatorState.formulaResult();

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

    this.formulaCalculatorState.setStatus(FormulasCalculatorStatus.Loading);
    this.formulaCalculatorState.clearErrorMessage();

    this.formulaCalculatorState.calculateQuantityResultSingle(
      this.formula,
      this.values,
      (unit: string) => this.unitByCodeRepository.getByKey(unit) as UnitWithCode
    );

    if (this.formulaCalculatorState.status() === FormulasCalculatorStatus.None) {
      this.setResultValue();
    }
  }
}
