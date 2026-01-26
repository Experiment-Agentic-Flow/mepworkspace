import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Subscription } from 'rxjs';
import { patchState, signalState } from '@ngrx/signals';

import { Formula, FormulaResult, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { ErrorMessageUtils, TwineException } from '@hcworkspace/ecui/utils-common';

export enum FormulasCalculatorStatus {
  None = 'none',
  Loading = 'loading',
  Calculating = 'calculating',
}

type FormulasCalculatorInternalState = {
  formulaResult: FormulaResult;
  formulaUnit: string;
  status: FormulasCalculatorStatus;

  errorArgs: string[] | undefined;
  formulaNotFound: boolean;

  primaryErrorMessage: string;
  primaryWarningMessage: string;
};

@Injectable()
export class FormulasCalculatorState {
  public readonly messageSeparator = '\r\n\r\n';

  private readonly state = signalState<FormulasCalculatorInternalState>({
    formulaResult: new FormulaResult(),
    formulaUnit: '',
    status: FormulasCalculatorStatus.None,
    errorArgs: undefined,
    formulaNotFound: false,
    primaryErrorMessage: '',
    primaryWarningMessage: '',
  });

  private formulaEvaluationSubscription: Subscription | undefined;

  private readonly warningMessageSignal = computed(() => {
    let warningMessage = '';

    if (this.state.formulaNotFound()) {
      const message = this.translate('memberItemDeleted');
      warningMessage = this.appendToMessage(
        warningMessage,
        message.replace('[[0]]', this.state.errorArgs()?.join(', ') ?? '')
      );
    }

    const primaryWarningMessage = this.state.primaryWarningMessage();
    if (primaryWarningMessage) {
      warningMessage = this.appendToMessage(warningMessage, primaryWarningMessage);
    }

    return warningMessage;
  });

  constructor(
    private readonly translation: TranslocoService,
    private readonly formulaEngineManager: FormulaEngineManager,
  ) {}

  get formulaResult(): FormulaResult {
    return this.state.formulaResult();
  }
  set formulaResult(value: FormulaResult) {
    patchState(this.state, { formulaResult: value });
  }

  get formulaUnit(): string {
    return this.state.formulaUnit();
  }
  set formulaUnit(value: string) {
    patchState(this.state, { formulaUnit: value ?? '' });
  }

  get status(): FormulasCalculatorStatus {
    return this.state.status();
  }
  set status(value: FormulasCalculatorStatus) {
    patchState(this.state, { status: value });
  }

  get errorArgs(): string[] | undefined {
    return this.state.errorArgs();
  }
  set errorArgs(value: string[] | undefined) {
    patchState(this.state, { errorArgs: value });
  }

  get formulaNotFound(): boolean {
    return this.state.formulaNotFound();
  }
  set formulaNotFound(value: boolean) {
    patchState(this.state, { formulaNotFound: value });
  }

  static getErrorMessageFromHttpErrorResponse(translation: TranslocoService, error: HttpErrorResponse): string {
    const status = ErrorMessageUtils.getStatusTextFromHttpErrorResponse(translation, error);
    if (status) {
      const errorMessage = translation.translate('errorMessageForServiceFailures.errorFormulaService');
      return errorMessage + ': ' + status;
    }

    return error.message;
  }

  clear(): void {
    this.formulaEvaluationSubscription?.unsubscribe();
    this.formulaEvaluationSubscription = undefined;

    patchState(this.state, {
      formulaResult: new FormulaResult(),
      formulaUnit: '',
      status: FormulasCalculatorStatus.None,
      errorArgs: undefined,
      formulaNotFound: false,
      primaryErrorMessage: '',
      primaryWarningMessage: '',
    });
  }

  prepareForLoad(): void {
    patchState(this.state, {
      formulaUnit: '',
      status: FormulasCalculatorStatus.None,
      formulaNotFound: false,
      errorArgs: undefined,
      primaryErrorMessage: '',
      primaryWarningMessage: '',
    });
  }

  formulaLoaded(formula: Formula): void {
    try {
      patchState(this.state, {
        formulaUnit: formula.unit,
        formulaResult: new FormulaResult(formula.id, formula.name, 0, formula.unit),
        status: FormulasCalculatorStatus.None,
        primaryErrorMessage: '',
        primaryWarningMessage: '',
      });
    } catch (error) {
      TwineException.logException(error);
    }
  }

  private translate(key: string): string {
    return this.translation.translate('takeoffCalculator.' + key);
  }

  private appendToMessage(message: string, append: string): string {
    return message ? message.concat(this.messageSeparator, append) : append;
  }

  get warningMessage(): string {
    return this.warningMessageSignal();
  }

  get errorMessage(): string {
    return this.state.primaryErrorMessage() ?? '';
  }

  setErrorMessage(text: string): void {
    patchState(this.state, { primaryErrorMessage: text ?? '' });
  }

  clearErrorMessage(): void {
    patchState(this.state, { primaryErrorMessage: '' });
  }

  calculateQuantityResultSingle(
    formula: Formula,
    values: VariableValue[],
    getUnitByKey: (unit: string) => UnitWithCode
  ): void {
    try {
      if (!formula) {
        TwineException.logException({});
        patchState(this.state, { status: FormulasCalculatorStatus.None });
        return;
      }

      this.formulaEvaluationSubscription?.unsubscribe();
      this.formulaEvaluationSubscription = undefined;

      if (!formula.formulaDefinition) {
        const result = this.formulaEngineManager.emptyFormulaEvaluateResult(formula);
        patchState(this.state, {
          status: FormulasCalculatorStatus.None,
          formulaResult: new FormulaResult(
            formula.id,
            formula.name,
            result.resultVariableValue.value ?? 0,
            result.resultVariableValue.unit ?? ''
          ),
        });
        return;
      }

      patchState(this.state, {
        status: FormulasCalculatorStatus.Calculating,
        primaryErrorMessage: '',
        primaryWarningMessage: '',
      });

      this.formulaEvaluationSubscription = this.formulaEngineManager.evaluateFormula(formula, values, getUnitByKey).subscribe({
        next: (result) => {
          this.formulaEvaluationSubscription?.unsubscribe();
          this.formulaEvaluationSubscription = undefined;

          let primaryErrorMessage = '';
          let primaryWarningMessage = '';

          if (!result) return;

          if (result.errors?.length) {
            primaryErrorMessage = this.appendToMessage(
              primaryErrorMessage,
              result.errors.map((e) => e.message).join(this.messageSeparator)
            );
          }

          if (result.userErrorMessages?.length) {
            primaryErrorMessage = this.appendToMessage(
              primaryErrorMessage,
              result.userErrorMessages.join(this.messageSeparator)
            );
          }

          if (result.userWarningMessages?.length) {
            primaryWarningMessage = this.appendToMessage(
              primaryWarningMessage,
              result.userWarningMessages.join(this.messageSeparator)
            );
          }

          patchState(this.state, {
            status: FormulasCalculatorStatus.None,
            primaryErrorMessage,
            primaryWarningMessage,
            formulaResult: new FormulaResult(
              formula.id,
              formula.name,
              result.resultVariableValue?.value ?? 0,
              result.resultVariableValue?.unit ?? formula.unit
            ),
          });
        },
        error: (error) => {
          this.formulaEvaluationSubscription?.unsubscribe();
          this.formulaEvaluationSubscription = undefined;

          let primaryErrorMessage = '';
          if (error && error.name === 'HttpErrorResponse' && typeof error.status === 'number') {
            primaryErrorMessage = FormulasCalculatorState.getErrorMessageFromHttpErrorResponse(this.translation, error);
          } else {
            primaryErrorMessage = JSON.stringify(error);
          }

          patchState(this.state, {
            status: FormulasCalculatorStatus.None,
            primaryErrorMessage,
          });
        },
      });
    } catch (error) {
      TwineException.logException(error);
      patchState(this.state, { status: FormulasCalculatorStatus.None });
    }
  }
}
