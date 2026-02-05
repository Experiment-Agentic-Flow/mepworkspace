import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { EMPTY, catchError, tap } from 'rxjs';

import { Formula, FormulaResult, Variable, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { SuggestionSelection, TextInputLogic, TextInputLogicMode, TextInputComponent, AutoCompleteComponent } from '@hcworkspace/ecui/ui-common';
import { ErrorMessageUtils, RepositoryByKey, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';

import { FormulasCalculatorState } from '@hcworkspace/ecui/shared/formulas-calculator/data-access';
import { FormulasCalculatorStatus } from '@hcworkspace/ecui/shared/formulas-calculator/model';
import { FormulasCalculatorVariable } from './formulas-calculator-variable';

const messageSeparator = '\r\n\r\n';
const appendToMessage = (message: string, append: string): string =>
  message ? message.concat(messageSeparator, append) : append;

@Component({
  selector: 'twineworkspace-formulas-calculator',
  imports: [TranslocoModule, TextInputComponent, AutoCompleteComponent],
  providers: [FormulasCalculatorState],
  templateUrl: './formulas-calculator.component.html',
  styleUrl: './formulas-calculator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormulasCalculatorComponent {
  public formula = input<Formula>();
  public readonly unitByCodeRepository = input<RepositoryByKey<UnitWithCode>>();

  public readonly formulaCalculatorState = inject(FormulasCalculatorState);
  private readonly formulaEngineManager = inject(FormulaEngineManager);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translationLanguageChanged: TranslationLanguageChanged;

  public variablesList: FormulasCalculatorVariable[] = [];
  public calculationResultLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, 'V6:Z-');

  public resultUnit = '';
  public statusTextLoading = '';
  public statusTextCalculating = '';
  public calculationResultLabel = '';

  private values: VariableValue[] = [];
  private unitRepository: RepositoryByKey<UnitWithCode> = new RepositoryByKey<UnitWithCode>('code');
  private currentFormulaDefinition: string | undefined;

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
      if (formula?.formulaDefinition !== this.currentFormulaDefinition) {
        this.currentFormulaDefinition = formula?.formulaDefinition;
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
      this.formulaCalculatorState.reset();
      return;
    }

    this.formulaCalculatorState.formulaLoaded(formula);

    const filteredVariables = this.formulaCalculatorState.variablesList();
    this.values = filteredVariables.map((v) => Variable.toVariableValue(v));
    this.setVariablesList(filteredVariables);

    this.calculate();
  }

  onEnteringVariableValue(_event: KeyboardEvent, _variable: FormulasCalculatorVariable): void {
    // While the user is changing text, blank out the result.
    this.calculationResultLogic.setValueDirect(0);
  }

  onChangeVariableValue(variable: FormulasCalculatorVariable): void {
    if (variable.textInputLogic.hasError) { 
      return;
    }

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
    this.formulaCalculatorState.setMessages('', '');

    if (!formula.formulaDefinition) {
      const result = this.formulaEngineManager.emptyFormulaEvaluateResult(formula);
      this.formulaCalculatorState.setStatus(FormulasCalculatorStatus.None);
      this.formulaCalculatorState.setMessages('', '');
      this.formulaCalculatorState.setFormulaResult(
        new FormulaResult(
          formula.id,
          formula.name,
          result.resultVariableValue.value ?? 0,
          result.resultVariableValue.unit ?? ''
        )
      );
      return;
    }

    this.formulaCalculatorState.setStatus(FormulasCalculatorStatus.Calculating);

    this.formulaEngineManager
      .evaluateFormula(formula, this.values, (unit: string) => this.unitRepository.getByKey(unit) as UnitWithCode)
      .pipe(
        tap((result) => {
          if (!result) {
            return;
          }

          let primaryErrorMessage = '';
          let primaryWarningMessage = '';

          if (result.errors?.length) {
            primaryErrorMessage = appendToMessage(
              primaryErrorMessage,
              result.errors.map((e) => e.message).join(messageSeparator)
            );
          }

          if (result.userErrorMessages?.length) {
            primaryErrorMessage = appendToMessage(primaryErrorMessage, result.userErrorMessages.join(messageSeparator));
          }

          if (result.userWarningMessages?.length) {
            primaryWarningMessage = appendToMessage(
              primaryWarningMessage,
              result.userWarningMessages.join(messageSeparator)
            );
          }

          this.formulaCalculatorState.setStatus(FormulasCalculatorStatus.None);
          this.formulaCalculatorState.setMessages(primaryErrorMessage, primaryWarningMessage);
          this.formulaCalculatorState.setFormulaResult(
            new FormulaResult(
              formula.id,
              formula.name,
              result.resultVariableValue?.value ?? 0,
              result.resultVariableValue?.unit ?? formula.unit
            )
          );
        }),
        catchError((error) => {
          const primaryErrorMessage = this.getErrorMessage(error);
          this.formulaCalculatorState.setStatus(FormulasCalculatorStatus.None);
          this.formulaCalculatorState.setMessages(primaryErrorMessage, '');
          return EMPTY;
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const status = ErrorMessageUtils.getStatusTextFromHttpErrorResponse(this.translation, error);
      if (status) {
        const errorMessage = this.translation.translate('errorMessageForServiceFailures.errorFormulaService');
        return errorMessage + ': ' + status;
      }

      return error.message;
    }

    return JSON.stringify(error);
  }
}
