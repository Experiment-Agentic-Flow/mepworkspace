import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { Formula, FormulaResult, Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulasCalculatorStatus } from '@hcworkspace/ecui/shared/formulas-calculator/model';

type FormulasCalculatorInternalState = {
  formulaResult: FormulaResult;
  variablesList: Variable[];
  status: FormulasCalculatorStatus;
  primaryErrorMessage: string;
  primaryWarningMessage: string;
};

const initialState: FormulasCalculatorInternalState = {
  formulaResult: new FormulaResult(),
  variablesList: [],
  status: FormulasCalculatorStatus.None,
  primaryErrorMessage: '',
  primaryWarningMessage: '',
};

const messageSeparator = '\r\n\r\n';
const appendToMessage = (message: string, append: string): string =>
  message ? message.concat(messageSeparator, append) : append;

export const FormulasCalculatorState = signalStore(
  withState(initialState),
  withComputed(({ primaryWarningMessage, primaryErrorMessage }) => ({
    warningMessage: computed(() => {
      let warningMessage = '';
      const warning = primaryWarningMessage();
      if (warning) {
        warningMessage = appendToMessage(warningMessage, warning);
      }

      return warningMessage.trim();
    }),
    errorMessage: computed(() => primaryErrorMessage() ?? ''),
  })),
  withMethods((store) => ({
    reset(): void {
      patchState(store, initialState);
    },
    formulaLoaded(formula: Formula): void {
      let variables = [...formula.variables.sort((v1, v2) => v1.order - v2.order)];
      if (formula.formulaMetaData?.variablesUsed) {
        variables = variables.filter((v) => formula.formulaMetaData?.variablesUsed?.indexOf(v.name) >= 0);
      }

      patchState(store, {
        formulaResult: new FormulaResult(formula.id, formula.name, 0, formula.unit),
        variablesList: variables,
        status: FormulasCalculatorStatus.None,
        primaryErrorMessage: '',
        primaryWarningMessage: '',
      });
    },
    setStatus(status: FormulasCalculatorStatus): void {
      patchState(store, { status });
    },
    setFormulaResult(formulaResult: FormulaResult): void {
      patchState(store, { formulaResult });
    },
    setMessages(primaryErrorMessage: string, primaryWarningMessage: string): void {
      patchState(store, { primaryErrorMessage, primaryWarningMessage });
    },
    clearErrorMessage(): void {
      patchState(store, { primaryErrorMessage: '' });
    },
  }))
);
