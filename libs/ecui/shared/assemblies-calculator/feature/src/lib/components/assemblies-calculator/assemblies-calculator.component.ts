import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { take } from 'rxjs';

import { Formula, FormulaResult, Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { SuggestionSelection, TextInputLogic, TextInputLogicMode, TextInputComponent, AutoCompleteComponent } from '@hcworkspace/ecui/ui-common';
import { ErrorMessageUtils, RepositoryByKey, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';

import { AssembliesCalculatorState } from '@hcworkspace/ecui/shared/assemblies-calculator/data-access';
import { AssembliesCalculatorStatus } from '@hcworkspace/ecui/shared/assemblies-calculator/model';
import { AssembliesCalculatorVariable } from './assemblies-calculator-variable';

@Component({
  selector: 'twineworkspace-assemblies-calculator',
  imports: [TranslocoModule, TextInputComponent, AutoCompleteComponent],
  providers: [AssembliesCalculatorState],
  templateUrl: './assemblies-calculator.component.html',
  styleUrl: './assemblies-calculator.component.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssembliesCalculatorComponent {
  public formula = input.required<Formula>();
  public readonly unitByCodeRepository = input.required<RepositoryByKey<UnitWithCode>>();
  public readonly isEditMember = input<boolean>(false);

  public readonly assembliesCalculatorState = inject(AssembliesCalculatorState);
  private readonly formulaEngineManager = inject(FormulaEngineManager);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translation = inject(TranslocoService);

  public calculationResultLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, 'V6:Z-');
  public assembliesCalculatorVariablesList: AssembliesCalculatorVariable[] = [];

  public readonly resultUnit = computed(() => this.assembliesCalculatorState.formulaResult().unit);
  public readonly isLoading = computed(() => this.assembliesCalculatorState.status() === AssembliesCalculatorStatus.Loading);

  private statusTextLoading = '';
  private statusTextCalculating = '';
  public calculationResultLabel = signal('');

  public readonly resultPlaceholder = computed(() => {
    if (this.assembliesCalculatorState.status() === AssembliesCalculatorStatus.Calculating) {
      return this.statusTextCalculating;
    }
    if (this.assembliesCalculatorState.status() === AssembliesCalculatorStatus.Loading) {
      return this.statusTextLoading;
    }
    return '';
  });

  constructor() {
    new TranslationLanguageChanged(this.translation, () => this.languageChanged(), this.destroyRef);

    effect(() => {
      const formulaResult = this.assembliesCalculatorState.formulaResult();
      this.calculationResultLogic.setValueDirect(formulaResult.value);
    });

    effect(() => {
      const formula = this.formula();

      untracked(() => {
        if (formula) {
          if (formula.formulaDefinition !== this.assembliesCalculatorState.formulaDefinition() || formula?.unit !== this.resultUnit()) {
            this.setFormula(formula);
          }
        }
      });
    });
  }

  onEnteringVariableValue(_event: KeyboardEvent, _variable: AssembliesCalculatorVariable): void {
    this.assembliesCalculatorState.setFormulaResultValue(0);
  }

  onChangeVariableValue(variable: AssembliesCalculatorVariable): void {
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

    this.assembliesCalculatorState.updateValueChange(variable.variable.name, value, choiceName);

    if (!this.hasOtherFieldsError()) {
      this.assembliesCalculatorState.setFormulaResultValue(0);
      this.calculate();
    }
  }

  onVariableChoiceSelected(selected: SuggestionSelection, assemblyVariable: AssembliesCalculatorVariable) {
    const newChoice = assemblyVariable.choicesSearchProvider.getSelectedObject(selected);
    if (newChoice) {
      assemblyVariable.textInputLogic.setValueDirect(newChoice.code);

      this.onChangeVariableValue(assemblyVariable);
    }
  }

  onVariableChoiceEntered(assemblyVariable: AssembliesCalculatorVariable) {
    assemblyVariable.textInputLogic.errorCode = '';
    if (assemblyVariable.textInputLogic.hasValue) {
      const match = assemblyVariable.variable.choices.find(
        (vc) => vc.code === assemblyVariable.textInputLogic.floatingPointValue
      );
      if (!match) {
        assemblyVariable.textInputLogic.errorCode = 'noMatchesFound';
      } else {
        this.onChangeVariableValue(assemblyVariable);
      }
    }
  }

  private validateVariable(variable: AssembliesCalculatorVariable): boolean {
    variable.validateValue();
    const errorCode = variable.textInputLogic.errorCode;
    return (
      errorCode !== '' &&
      errorCode !== AssembliesCalculatorVariable.valueBelowMinWarnCode &&
      errorCode !== AssembliesCalculatorVariable.valueAboveMaxWarnCode
    );
  }

  private setFormula(formula: Formula) {
    this.assembliesCalculatorState.formulaLoaded(formula);
    this.assembliesCalculatorVariablesList = this.assembliesCalculatorState.variablesList().map((variable) => new AssembliesCalculatorVariable(variable));

    if (this.allVariablesHaveValues()) {
      this.calculate();
    }
  }

  private allVariablesHaveValues(): boolean {
    return this.assembliesCalculatorVariablesList.length > 0 &&
           this.assembliesCalculatorVariablesList.every(v => v.textInputLogic.hasValue);
  }

  private hasOtherFieldsError(): boolean {
      const variables = this.assembliesCalculatorVariablesList;
      for (const v of variables) {
        const code = v.textInputLogic.errorCode;
        if (
          code !== '' &&
          code !== AssembliesCalculatorVariable.valueBelowMinWarnCode &&
          code !== AssembliesCalculatorVariable.valueAboveMaxWarnCode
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

    this.assembliesCalculatorState.setStatus(AssembliesCalculatorStatus.Loading);
    this.assembliesCalculatorState.setMessages('', '');

    if (!formula.formulaDefinition) {
      const result = this.formulaEngineManager.emptyFormulaEvaluateResult(formula);
      this.assembliesCalculatorState.setStatus(AssembliesCalculatorStatus.None);
      this.assembliesCalculatorState.setMessages('', '');
      this.assembliesCalculatorState.setFormulaResult(
        new FormulaResult(
          formula.id,
          formula.name,
          result.resultVariableValue.value ?? 0,
          result.resultVariableValue.unit ?? ''
        )
      );
      return;
    }

    this.assembliesCalculatorState.setStatus(AssembliesCalculatorStatus.Calculating);

    const unitRepository = this.unitByCodeRepository();
    this.formulaEngineManager
      .evaluateFormula(formula, this.assembliesCalculatorState.valuesList(), (unit: string) => unitRepository.getByKey(unit) as UnitWithCode)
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

          this.assembliesCalculatorState.setStatus(AssembliesCalculatorStatus.None);
          this.assembliesCalculatorState.setMessages(primaryErrorMessage, primaryWarningMessage);
          if(result.resultVariableValue) {
            this.assembliesCalculatorState.setFormulaResultValue(result.resultVariableValue.value);
          }
        },
        error: (error) => {
          const primaryErrorMessage = this.getErrorMessage(error);
          this.assembliesCalculatorState.setStatus(AssembliesCalculatorStatus.None);
          this.assembliesCalculatorState.setMessages(primaryErrorMessage, '');
          this.assembliesCalculatorState.setFormulaResultValue(0);
        }
      });
  }

  private languageChanged(): void {
    this.calculationResultLabel.set(this.translation.translate('takeoffCalculator.result'));
    this.statusTextLoading = this.translation.translate('takeoffCalculator.loading');
    this.statusTextCalculating = this.translation.translate('takeoffCalculator.calculating');
    this.calculationResultLogic.localeChanged();
    this.assembliesCalculatorVariablesList.forEach((v) => v.textInputLogic.localeChanged());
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
