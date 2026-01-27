import { HttpErrorResponse } from '@angular/common/http';
import { DestroyRef, computed, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Subscription } from 'rxjs';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';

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

const initialState: FormulasCalculatorInternalState = {
  formulaResult: new FormulaResult(),
  formulaUnit: '',
  status: FormulasCalculatorStatus.None,
  errorArgs: undefined,
  formulaNotFound: false,
  primaryErrorMessage: '',
  primaryWarningMessage: '',
};

function getErrorMessageFromHttpErrorResponse(translation: TranslocoService, error: HttpErrorResponse): string {
  const status = ErrorMessageUtils.getStatusTextFromHttpErrorResponse(translation, error);
  if (status) {
    const errorMessage = translation.translate('errorMessageForServiceFailures.errorFormulaService');
    return errorMessage + ': ' + status;
  }

  return error.message;
}

export const FormulasCalculatorState = signalStore(
  withState(initialState),
  withComputed(({ formulaNotFound, errorArgs, primaryWarningMessage, primaryErrorMessage }) => {
    const translation = inject(TranslocoService);
    const messageSeparator = '\r\n\r\n';

    const translate = (key: string): string => translation.translate('takeoffCalculator.' + key);
    const appendToMessage = (message: string, append: string): string =>
      message ? message.concat(messageSeparator, append) : append;

    return {
      warningMessage: computed(() => {
        let warningMessage = '';

        if (formulaNotFound()) {
          const message = translate('memberItemDeleted');
          warningMessage = appendToMessage(warningMessage, message.replace('[[0]]', errorArgs()?.join(', ') ?? ''));
        }

        const warning = primaryWarningMessage();
        if (warning) {
          warningMessage = appendToMessage(warningMessage, warning);
        }

        return warningMessage;
      }),
      errorMessage: computed(() => primaryErrorMessage() ?? ''),
    };
  }),
  withMethods(
    (
      store,
      translation = inject(TranslocoService),
      formulaEngineManager = inject(FormulaEngineManager),
      destroyRef = inject(DestroyRef)
    ) => {
    const messageSeparator = '\r\n\r\n';
    const translate = (key: string): string => translation.translate('takeoffCalculator.' + key);
    const appendToMessage = (message: string, append: string): string =>
      message ? message.concat(messageSeparator, append) : append;

    let formulaEvaluationSubscription: Subscription | undefined;

    const stopEvaluation = (): void => {
      formulaEvaluationSubscription?.unsubscribe();
      formulaEvaluationSubscription = undefined;
    };

    destroyRef.onDestroy(() => stopEvaluation());

    return {
      clear(): void {
        stopEvaluation();
        patchState(store, initialState);
      },
      prepareForLoad(): void {
        patchState(store, {
          formulaUnit: '',
          status: FormulasCalculatorStatus.None,
          formulaNotFound: false,
          errorArgs: undefined,
          primaryErrorMessage: '',
          primaryWarningMessage: '',
        });
      },
      formulaLoaded(formula: Formula): void {
        try {
          patchState(store, {
            formulaUnit: formula.unit,
            formulaResult: new FormulaResult(formula.id, formula.name, 0, formula.unit),
            status: FormulasCalculatorStatus.None,
            primaryErrorMessage: '',
            primaryWarningMessage: '',
          });
        } catch (error) {
          TwineException.logException(error);
        }
      },
      setStatus(status: FormulasCalculatorStatus): void {
        patchState(store, { status });
      },
      setFormulaResult(formulaResult: FormulaResult): void {
        patchState(store, { formulaResult });
      },
      setErrorArgs(errorArgs: string[] | undefined): void {
        patchState(store, { errorArgs });
      },
      setFormulaNotFound(formulaNotFound: boolean): void {
        patchState(store, { formulaNotFound });
      },
      setErrorMessage(text: string): void {
        patchState(store, { primaryErrorMessage: text ?? '' });
      },
      clearErrorMessage(): void {
        patchState(store, { primaryErrorMessage: '' });
      },
      calculateQuantityResultSingle(
        formula: Formula,
        values: VariableValue[],
        getUnitByKey: (unit: string) => UnitWithCode
      ): void {
        try {
          if (!formula) {
            TwineException.logException({});
            patchState(store, { status: FormulasCalculatorStatus.None });
            return;
          }

          stopEvaluation();

          if (!formula.formulaDefinition) {
            const result = formulaEngineManager.emptyFormulaEvaluateResult(formula);
            patchState(store, {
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

          patchState(store, {
            status: FormulasCalculatorStatus.Calculating,
            primaryErrorMessage: '',
            primaryWarningMessage: '',
          });

          formulaEvaluationSubscription = formulaEngineManager.evaluateFormula(formula, values, getUnitByKey).subscribe({
            next: (result) => {
              stopEvaluation();

              let primaryErrorMessage = '';
              let primaryWarningMessage = '';

              if (!result) return;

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

              patchState(store, {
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
              stopEvaluation();

              let primaryErrorMessage = '';
              if (error && error.name === 'HttpErrorResponse' && typeof error.status === 'number') {
                primaryErrorMessage = getErrorMessageFromHttpErrorResponse(translation, error);
              } else {
                primaryErrorMessage = JSON.stringify(error);
              }

              patchState(store, {
                status: FormulasCalculatorStatus.None,
                primaryErrorMessage,
              });
            },
          });
        } catch (error) {
          TwineException.logException(error);
          patchState(store, { status: FormulasCalculatorStatus.None });
        }
      },
    };
  }
  )
);
