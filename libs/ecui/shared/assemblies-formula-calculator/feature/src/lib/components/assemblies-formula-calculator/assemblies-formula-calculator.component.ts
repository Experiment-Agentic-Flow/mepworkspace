import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { take } from 'rxjs';

import { Formula, FormulaResult, Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { SuggestionSelection, TextInputLogic, TextInputLogicMode, TextInputComponent, AutoCompleteComponent } from '@hcworkspace/ecui/ui-common';
import { ErrorMessageUtils, RepositoryByKey, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';

import { AssembliesFormulaCalculatorState } from '@hcworkspace/ecui/shared/assemblies-formula-calculator/data-access';
import { AssembliesFormulaCalculatorStatus } from '@hcworkspace/ecui/shared/assemblies-formula-calculator/model';
import { AssembliesFormulaCalculatorVariable } from './assemblies-formula-calculator-variable';

@Component({
  selector: 'twineworkspace-assemblies-formula-calculator',
  imports: [TranslocoModule, TextInputComponent, AutoCompleteComponent],
  providers: [AssembliesFormulaCalculatorState],
  templateUrl: './assemblies-formula-calculator.component.html',
  styleUrl: './assemblies-formula-calculator.component.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssembliesFormulaCalculatorComponent {
  public formula = input.required<Formula>();
  public readonly unitByCodeRepository = input.required<RepositoryByKey<UnitWithCode>>();
  public readonly isEditMember = input<boolean>(false);

  public readonly assembliesFormulaCalculatorState = inject(AssembliesFormulaCalculatorState);
  private readonly formulaEngineManager = inject(FormulaEngineManager);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translation = inject(TranslocoService);

  public calculationResultLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, 'V6:Z-');
  public assembliesFormulaCalculatorVariablesList: AssembliesFormulaCalculatorVariable[] = [];

  public readonly resultUnit = computed(() => this.assembliesFormulaCalculatorState.formulaResult().unit);

  private statusTextLoading = '';
  private statusTextCalculating = '';
  public calculationResultLabel = signal('');

  public readonly resultPlaceholder = computed(() => {
    if (this.assembliesFormulaCalculatorState.status() === AssembliesFormulaCalculatorStatus.Calculating) {
      return this.statusTextCalculating;
    }
    if (this.assembliesFormulaCalculatorState.status() === AssembliesFormulaCalculatorStatus.Loading) {
      return this.statusTextLoading;
    }
    return '';
  });

  constructor() {
    new TranslationLanguageChanged(this.translation, () => this.languageChanged(), this.destroyRef);

    effect(() => {
      const formulaResult = this.assembliesFormulaCalculatorState.formulaResult();
      this.calculationResultLogic.setValueDirect(formulaResult.value);
    });

    effect(() => {
      const formula = this.formula();

      untracked(() => {
        if (formula) {
          if (formula.formulaDefinition !== this.assembliesFormulaCalculatorState.formulaDefinition() || formula?.unit !== this.resultUnit()) {
            this.setFormula(formula);
          }
        }
      });
    });
  }

  onEnteringVariableValue(_event: KeyboardEvent, _variable: AssembliesFormulaCalculatorVariable): void {
    this.assembliesFormulaCalculatorState.setFormulaResultValue(0);
  }

  onChangeVariableValue(variable: AssembliesFormulaCalculatorVariable): void {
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

    this.assembliesFormulaCalculatorState.updateValueChange(variable.variable.name, value, choiceName);

    if (!this.hasOtherFieldsError()) {
      this.assembliesFormulaCalculatorState.setFormulaResultValue(0);
      this.calculate();
    }
  }

  onVariableChoiceSelected(selected: SuggestionSelection, assemblyVariable: AssembliesFormulaCalculatorVariable) {
    const newChoice = assemblyVariable.choicesSearchProvider.getSelectedObject(selected);
    if (newChoice) {
      assemblyVariable.textInputLogic.setValueDirect(newChoice.code);

      this.onChangeVariableValue(assemblyVariable);
    }
  }

  onVariableChoiceEntered(assemblyVariable: AssembliesFormulaCalculatorVariable) {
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

  private validateVariable(variable: AssembliesFormulaCalculatorVariable): boolean {
    variable.validateValue();
    const errorCode = variable.textInputLogic.errorCode;
    return (
      errorCode !== '' &&
      errorCode !== AssembliesFormulaCalculatorVariable.valueBelowMinWarnCode &&
      errorCode !== AssembliesFormulaCalculatorVariable.valueAboveMaxWarnCode
    );
  }

  private setFormula(formula: Formula) {
    this.assembliesFormulaCalculatorState.formulaLoaded(formula);
    this.assembliesFormulaCalculatorVariablesList = this.assembliesFormulaCalculatorState.variablesList().map((variable) => new AssembliesFormulaCalculatorVariable(variable));

    if (this.allVariablesHaveValues()) {
      this.calculate();
    }
  }

  private allVariablesHaveValues(): boolean {
    return this.assembliesFormulaCalculatorVariablesList.length > 0 &&
           this.assembliesFormulaCalculatorVariablesList.every(v => v.textInputLogic.hasValue);
  }

  private hasOtherFieldsError(): boolean {
      const variables = this.assembliesFormulaCalculatorVariablesList;
      for (const v of variables) {
        const code = v.textInputLogic.errorCode;
        if (
          code !== '' &&
          code !== AssembliesFormulaCalculatorVariable.valueBelowMinWarnCode &&
          code !== AssembliesFormulaCalculatorVariable.valueAboveMaxWarnCode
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

    this.assembliesFormulaCalculatorState.setStatus(AssembliesFormulaCalculatorStatus.Loading);
    this.assembliesFormulaCalculatorState.setMessages('', '');

    if (!formula.formulaDefinition) {
      const result = this.formulaEngineManager.emptyFormulaEvaluateResult(formula);
      this.assembliesFormulaCalculatorState.setStatus(AssembliesFormulaCalculatorStatus.None);
      this.assembliesFormulaCalculatorState.setMessages('', '');
      this.assembliesFormulaCalculatorState.setFormulaResult(
        new FormulaResult(
          formula.id,
          formula.name,
          result.resultVariableValue.value ?? 0,
          result.resultVariableValue.unit ?? ''
        )
      );
      return;
    }

    this.assembliesFormulaCalculatorState.setStatus(AssembliesFormulaCalculatorStatus.Calculating);

    const unitRepository = this.unitByCodeRepository();
    this.formulaEngineManager
      .evaluateFormula(formula, this.assembliesFormulaCalculatorState.valuesList(), (unit: string) => unitRepository.getByKey(unit) as UnitWithCode)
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

          this.assembliesFormulaCalculatorState.setStatus(AssembliesFormulaCalculatorStatus.None);
          this.assembliesFormulaCalculatorState.setMessages(primaryErrorMessage, primaryWarningMessage);
          if(result.resultVariableValue) {
            this.assembliesFormulaCalculatorState.setFormulaResultValue(result.resultVariableValue.value);
          }
        },
        error: (error) => {
          const primaryErrorMessage = this.getErrorMessage(error);
          this.assembliesFormulaCalculatorState.setStatus(AssembliesFormulaCalculatorStatus.None);
          this.assembliesFormulaCalculatorState.setMessages(primaryErrorMessage, '');
          this.assembliesFormulaCalculatorState.setFormulaResultValue(0);
        }
      });
  }

  private languageChanged(): void {
    this.calculationResultLabel.set(this.translation.translate('takeoffCalculator.result'));
    this.statusTextLoading = this.translation.translate('takeoffCalculator.loading');
    this.statusTextCalculating = this.translation.translate('takeoffCalculator.calculating');
    this.calculationResultLogic.localeChanged();
    this.assembliesFormulaCalculatorVariablesList.forEach((v) => v.textInputLogic.localeChanged());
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
