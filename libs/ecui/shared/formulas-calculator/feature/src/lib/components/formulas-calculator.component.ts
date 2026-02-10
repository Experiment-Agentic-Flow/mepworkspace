import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { EMPTY, catchError, tap } from 'rxjs';

import { Formula, FormulaResult, Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { SuggestionSelection, TextInputLogic, TextInputLogicMode, TextInputComponent, AutoCompleteComponent } from '@hcworkspace/ecui/ui-common';
import { ErrorMessageUtils, RepositoryByKey, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';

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
export class FormulasCalculatorComponent {
  public formula = input.required<Formula>();
  public readonly unitByCodeRepository = input<RepositoryByKey<UnitWithCode>>();
  public readonly formulaCalculatorState = inject(FormulasCalculatorState);
  private readonly formulaEngineManager = inject(FormulaEngineManager);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translation = inject(TranslocoService);

  // Not directly used in the code
  private readonly translationLanguageChanged: TranslationLanguageChanged;

  public variablesList: FormulasCalculatorVariable[] = [];
  public calculationResultLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, 'V6:Z-');
  private unitRepository: RepositoryByKey<UnitWithCode> = new RepositoryByKey<UnitWithCode>('code');

  public resultUnit = signal('');
  public statusTextLoading = signal('');
  public statusTextCalculating = signal('');
  public calculationResultLabel = signal('');

  private currentFormulaDefinition: string | undefined;

  constructor() {
    this.translationLanguageChanged = new TranslationLanguageChanged(this.translation, () => this.languageChanged(), this.destroyRef);
    this.languageChanged();

    effect(() => {
      const formula = this.formula();
      if (formula) {
        //The effect is triggered everytime the formula changes
        //This checks to avoid the reload of the formula when the definition remains the same
        if (formula.formulaDefinition !== this.currentFormulaDefinition) {
          this.currentFormulaDefinition = formula?.formulaDefinition;
          this.setFormula(formula);
        }
        //The unit can change without the formula definition changing
        if (formula?.unit !== this.resultUnit()) {
          this.resultUnit.set(formula?.unit ?? '');
        }
      }
    });
  }

  private languageChanged(): void {
    this.calculationResultLabel.set(this.translation.translate('takeoffCalculator.result'));
    this.statusTextLoading.set(this.translation.translate('takeoffCalculator.loading'));
    this.statusTextCalculating.set(this.translation.translate('takeoffCalculator.calculating'));
    this.calculationResultLogic.localeChanged();
    this.variablesList.forEach((v) => v.textInputLogic.localeChanged());
  }

  public readonly isLoading = computed(() => {
    return this.formulaCalculatorState.status() === FormulasCalculatorStatus.Loading;
  });

  public readonly resultPlaceholder = computed(() => {
    if (this.formulaCalculatorState.status() === FormulasCalculatorStatus.Calculating) {
      return this.statusTextCalculating();
    }
    if (this.formulaCalculatorState.status() === FormulasCalculatorStatus.Loading) {
      return this.statusTextLoading();
    }
    return '';
  });

  private setFormula(formula: Formula) {
    this.formulaCalculatorState.formulaLoaded(formula);

    const filteredVariables = this.formulaCalculatorState.variablesList();
    this.setVariableControls(filteredVariables);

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

    const changed = this.formulaCalculatorState.updateValueChange(variable.variable.name, value, choiceName);
    if (!changed) {
      return;
    }

    const otherFieldsHaveError = this.validateOtherFieldsErrorState();
    if (!otherFieldsHaveError) {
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

  private setVariableControls(variables: Variable[]): void {
    this.calculationResultLogic.value = '';
    this.variablesList = [];

    variables.forEach((variable) => {
      this.variablesList.push(new FormulasCalculatorVariable(variable));
    });
  }

  private setResultValue(): void {
    const result = this.formulaCalculatorState.formulaResult();

    const value = result?.value ?? 0;
    this.resultUnit.set(result?.unit ?? '');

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

    const unitRepository = this.unitByCodeRepository() ?? new RepositoryByKey<UnitWithCode>('code');
    console.log('Evaluating formula with variables', this.formulaCalculatorState.valuesList());
    this.formulaEngineManager
      .evaluateFormula(formula, this.formulaCalculatorState.valuesList(), (unit: string) => unitRepository.getByKey(unit) as UnitWithCode)
      .pipe(
        tap((result) => {
          if (!result) {
            return;
          }

          let primaryErrorMessage = '';
          let primaryWarningMessage = '';

          if (result.errors?.length) {
            primaryErrorMessage = ErrorMessageUtils.appendToMessage(
              primaryErrorMessage,
              result.errors.map((e) => e.message).join(ErrorMessageUtils.messageSeparator)
            );
          }

          if (result.userErrorMessages?.length) {
            primaryErrorMessage = ErrorMessageUtils.appendToMessage(
              primaryErrorMessage,
              result.userErrorMessages.join(ErrorMessageUtils.messageSeparator)
            );
          }

          if (result.userWarningMessages?.length) {
            primaryWarningMessage = ErrorMessageUtils.appendToMessage(
              primaryWarningMessage,
              result.userWarningMessages.join(ErrorMessageUtils.messageSeparator)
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
