import { ChangeDetectionStrategy, Component, OnDestroy, computed, effect, inject, input } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';

import { Formula, Variable, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { SuggestionSelection, TextInputLogic, TextInputLogicMode, TextInputComponent, AutoCompleteComponent } from '@hcworkspace/ecui/ui-common';
import { RepositoryByKey, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';

import { FormulasCalculatorState } from '@hcworkspace/ecui/shared/formulas-calculator/data-access';
import { FormulasCalculatorStatus } from '@hcworkspace/ecui/shared/formulas-calculator/model';
import { FormulasCalculatorVariable } from './formulas-calculator-variable';

@Component({
  selector: 'twineworkspace-formulas-calculator',
  imports: [TranslocoModule, TextInputComponent, AutoCompleteComponent],
  providers: [FormulasCalculatorState],
  templateUrl: './formulas-calculator.component.html',
  styleUrl: './formulas-calculator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormulasCalculatorComponent implements OnDestroy {
  public formula = input<Formula>();
  public readonly unitByCodeRepository = input<RepositoryByKey<UnitWithCode>>();

  public readonly formulaCalculatorState = inject(FormulasCalculatorState);
  private readonly translationLanguageChanged: TranslationLanguageChanged;

  public variablesList: FormulasCalculatorVariable[] = [];
  public calculationResultLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, 'V6:Z-');

  public formulaName = '';
  public resultUnit = '';
  public statusTextLoading = '';
  public statusTextCalculating = '';
  public calculationResultLabel = '';

  private values: VariableValue[] = [];
  private unitRepository: RepositoryByKey<UnitWithCode> = new RepositoryByKey<UnitWithCode>('code');
  private currentFormulaId: string | undefined;

  constructor(private readonly translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.languageChanged();

    effect(() => {
      const repo = this.unitByCodeRepository();
      if (repo) {
        this.unitRepository = repo;
      }
    });

    effect(() => {
      const formula = this.formula();
      if (formula?.id !== this.currentFormulaId) {
        this.currentFormulaId = formula?.id;
        this.setFormula(formula);
      }
    });

    effect(() => {
      const status = this.formulaCalculatorState.status();
      // Track formulaResult as a reactive dependency.
      this.formulaCalculatorState.formulaResult();

      if (status === FormulasCalculatorStatus.None) {
        this.setResultValue();
      }
    });
  }

  ngOnDestroy(): void {
    this.translationLanguageChanged.destroy();
  }

  private languageChanged(): void {
    this.calculationResultLabel = this.translation.translate('takeoffCalculator.result');
    this.statusTextLoading = this.translation.translate('takeoffCalculator.loading');
    this.statusTextCalculating = this.translation.translate('takeoffCalculator.calculating');
    this.calculationResultLogic.localeChanged();
    this.variablesList?.forEach((v) => v.textInputLogic.localeChanged());
  }

  public readonly isLoading = computed(() => {
    return this.formulaCalculatorState.status() === FormulasCalculatorStatus.Loading;
  });

  public readonly noCalculatorFormulaLoaded = computed(() => {
    return !this.formula();
  });

  public readonly resultPlaceholder = computed(() => {
    if (this.formulaCalculatorState.status() === FormulasCalculatorStatus.Calculating) {
      return this.statusTextCalculating;
    }
    if (this.formulaCalculatorState.status() === FormulasCalculatorStatus.Loading) {
      return this.statusTextLoading;
    }
    return '';
  });

  private setFormula(formula: Formula | undefined) {
    if (!formula) {
      this.variablesList = [];
      this.values = [];
      this.calculationResultLogic.value = '';
      this.resultUnit = '';
      this.formulaCalculatorState.clear();
      return;
    }

    this.formulaName = formula?.name ?? '';

    this.formulaCalculatorState.formulaLoaded(formula);

    this.values = (formula.variables ?? []).map((v) => Variable.toVariableValue(v));
    this.setVariablesList(formula.variables ?? []);

    this.calculate();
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

    if (isBlockingError) {
      return;
    }

    const value = variable.textInputLogic.floatingPointValue;
    let choiceName = '';
    if (variable.variable.choices) {
      const choice = variable.variable.choices.find((c) => c.code == value);
      if (choice) {
        choiceName = choice.name;
      }
    }

    const changed = this.updateCalculatorValueChange(variable.variable.name, value, choiceName);
    if (!changed) {
      return;
    }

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
    takeoffVariable.textInputLogic.errorCode = '';
    if (takeoffVariable.textInputLogic.hasValue) {
      const match = takeoffVariable.variable.choices.find(
        (vc) => vc.code === takeoffVariable.textInputLogic.floatingPointValue
      );
      if (!match) {
        takeoffVariable.textInputLogic.errorCode = 'noMatchesFound';
      } else {
        this.onChangeVariableValue(takeoffVariable);
      }
    }
  }

  // Private Methods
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
      const formula = this.formula();
      const variable = formula?.variables?.find((v) => v.name === name);
      if (variable) {
        this.values.push(new VariableValue(variable.name, value, variable.unit, valueName, '', ''));
        changed = true;
      }
    }

    return changed;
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

  private calculate(): void {
    const formula = this.formula();
    if (!formula) {
      return;
    }

    this.formulaCalculatorState.setStatus(FormulasCalculatorStatus.Loading);
    this.formulaCalculatorState.clearErrorMessage();

    this.formulaCalculatorState.calculateQuantityResultSingle(
      formula,
      this.values,
      (unit: string) => this.unitRepository.getByKey(unit) as UnitWithCode
    );

    if (this.formulaCalculatorState.status() === FormulasCalculatorStatus.None) {
      this.setResultValue();
    }
  }
}
