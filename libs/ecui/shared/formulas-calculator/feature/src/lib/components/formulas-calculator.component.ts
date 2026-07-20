import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { take } from 'rxjs';

import { Formula, FormulaResult, Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import {
  SuggestionSelection,
  TextInputLogic,
  TextInputLogicMode,
  TextInputComponent,
  AutoCompleteComponent,
} from '@hcworkspace/ecui/ui-common';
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
  public readonly unitByCodeRepository = input.required<RepositoryByKey<UnitWithCode>>();

  public readonly formulaCalculatorState = inject(FormulasCalculatorState);
  private readonly formulaEngineManager = inject(FormulaEngineManager);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translation = inject(TranslocoService);

  public calculationResultLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, 'V6:Z-');
  public formulasCalculatorVariablesList: FormulasCalculatorVariable[] = [];

  public readonly resultUnit = computed(() => this.formulaCalculatorState.formulaResult().unit);
  public readonly isLoading = computed(() => this.formulaCalculatorState.status() === FormulasCalculatorStatus.Loading);

  private statusTextLoading = '';
  private statusTextCalculating = '';
  public calculationResultLabel = signal('');

  public readonly resultPlaceholder = computed(() => {
    if (this.formulaCalculatorState.status() === FormulasCalculatorStatus.Calculating) {
      return this.statusTextCalculating;
    }
    if (this.formulaCalculatorState.status() === FormulasCalculatorStatus.Loading) {
      return this.statusTextLoading;
    }
    return '';
  });

  constructor() {
    // MEPTW-6293 - This is getting destroyed by itself when the component is destroyed, so we don't need to takeUntilDestroyed for it
    new TranslationLanguageChanged(this.translation, () => this.languageChanged(), this.destroyRef);

    effect(() => {
      const formulaResult = this.formulaCalculatorState.formulaResult();
      this.calculationResultLogic.setValueDirect(formulaResult.value);
    });

    effect(() => {
      const formula = this.formula();

      untracked(() => {
        if (formula) {
          //The effect is triggered everytime the formula changes
          //This checks to avoid the reload of the formula when the definition remains the same
          if (
            formula.formulaDefinition !== this.formulaCalculatorState.formulaDefinition() ||
            formula?.unit !== this.resultUnit()
          ) {
            this.setFormula(formula);
          }
        }
      });
    });
  }

  onEnteringVariableValue(_event: KeyboardEvent, _variable: FormulasCalculatorVariable): void {
    this.formulaCalculatorState.setFormulaResultValue(0);
  }

  onChangeVariableValue(variable: FormulasCalculatorVariable): void {
    if (variable.textInputLogic.hasError) {
      return;
    }

    const isBlockingError = this.validateVariable(variable);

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

    this.formulaCalculatorState.updateValueChange(variable.variable.name, value, choiceName);

    if (!this.hasOtherFieldsError()) {
      this.formulaCalculatorState.setFormulaResultValue(0);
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
  private validateVariable(variable: FormulasCalculatorVariable): boolean {
    variable.validateValue();
    const errorCode = variable.textInputLogic.errorCode;
    return (
      errorCode !== '' &&
      errorCode !== FormulasCalculatorVariable.valueBelowMinWarnCode &&
      errorCode !== FormulasCalculatorVariable.valueAboveMaxWarnCode
    );
  }

  private setFormula(formula: Formula) {
    this.formulaCalculatorState.formulaLoaded(formula);
    this.formulasCalculatorVariablesList = this.formulaCalculatorState
      .variablesList()
      .map((variable) => new FormulasCalculatorVariable(variable));

    if (this.allVariablesHaveValues()) {
      this.calculate();
    }
  }

  private allVariablesHaveValues(): boolean {
    return (
      this.formulasCalculatorVariablesList.length > 0 &&
      this.formulasCalculatorVariablesList.every((v) => v.textInputLogic.hasValue)
    );
  }

  private hasOtherFieldsError(): boolean {
    const variables = this.formulasCalculatorVariablesList;
    for (const v of variables) {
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

    const unitRepository = this.unitByCodeRepository();
    this.formulaEngineManager
      .evaluateFormula(
        formula,
        this.formulaCalculatorState.valuesList(),
        (unit: string) => unitRepository.getByKey(unit) as UnitWithCode
      )
      .pipe(take(1))
      .subscribe({
        next: (result) => {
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
          this.formulaCalculatorState.setFormulaResultValue(result.resultVariableValue.value);
        },
        error: (error) => {
          const primaryErrorMessage = this.getErrorMessage(error);
          this.formulaCalculatorState.setStatus(FormulasCalculatorStatus.None);
          this.formulaCalculatorState.setMessages(primaryErrorMessage, '');
          this.formulaCalculatorState.setFormulaResultValue(0);
        },
      });
  }

  private languageChanged(): void {
    this.calculationResultLabel.set(this.translation.translate('takeoffCalculator.result'));
    this.statusTextLoading = this.translation.translate('takeoffCalculator.loading');
    this.statusTextCalculating = this.translation.translate('takeoffCalculator.calculating');
    this.calculationResultLogic.localeChanged();
    this.formulasCalculatorVariablesList.forEach((v) => v.textInputLogic.localeChanged());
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
