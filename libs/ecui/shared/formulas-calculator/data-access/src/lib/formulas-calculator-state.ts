import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { Formula, FormulaResult, Variable, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulasCalculatorStatus } from '@hcworkspace/ecui/shared/formulas-calculator/model';
import { ErrorMessageUtils } from '@hcworkspace/ecui/utils-common';
import { FormulasCalculatorVariable } from '@hcworkspace/ecui/shared/formulas-calculator/feature';

type FormulasCalculatorInternalState = {
  formulaResult: FormulaResult;
  variablesList: Variable[];
  formulasCalculatorVariablesList: FormulasCalculatorVariable[];
  valuesList: VariableValue[];
  status: FormulasCalculatorStatus;
  primaryErrorMessage: string;
  primaryWarningMessage: string;
  currentFormulaDefinition: string;
};

const initialState: FormulasCalculatorInternalState = {
  formulaResult: new FormulaResult(),
  variablesList: [],
  formulasCalculatorVariablesList: [],
  valuesList: [],
  status: FormulasCalculatorStatus.None,
  primaryErrorMessage: '',
  primaryWarningMessage: '',
  currentFormulaDefinition: '',
};

export const FormulasCalculatorState = signalStore(
  withState(initialState),
  withComputed(({ primaryWarningMessage, primaryErrorMessage, formulasCalculatorVariablesList }) => ({
    warningMessage: computed(() => {
      let warningMessage = '';
      const warning = primaryWarningMessage();
      if (warning) {
        warningMessage = ErrorMessageUtils.appendToMessage(warningMessage, warning);
      }

      return warningMessage.trim();
    }),
    errorMessage: computed(() => primaryErrorMessage() ?? ''),
    hasOtherFieldsError: computed(() => {
      const variables = formulasCalculatorVariablesList();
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
    }),
  })),
  withMethods((store) => ({
    formulaLoaded(formula: Formula): void {
      let variables = [...formula.variables.sort((v1, v2) => v1.order - v2.order)];
      if (formula.formulaMetaData?.variablesUsed) {
        variables = variables.filter((v) => formula.formulaMetaData?.variablesUsed?.indexOf(v.name) >= 0);
      }

      const valuesList = variables.map((variable) => Variable.toVariableValue(variable));
      const formulasCalculatorVariablesList = variables.map((variable) => new FormulasCalculatorVariable(variable));

      patchState(store, {
        formulaResult: new FormulaResult(formula.id, formula.name, 0, formula.unit),
        variablesList: variables,
        formulasCalculatorVariablesList,
        valuesList,
        status: FormulasCalculatorStatus.None,
        primaryErrorMessage: '',
        primaryWarningMessage: '',
        currentFormulaDefinition: formula.formulaDefinition,
      });
    },
    validateVariable(variable: FormulasCalculatorVariable): boolean {
      variable.validateValue();
      const errorCode = variable.textInputLogic.errorCode;
      return (
        errorCode !== '' &&
        errorCode !== FormulasCalculatorVariable.valueBelowMinWarnCode &&
        errorCode !== FormulasCalculatorVariable.valueAboveMaxWarnCode
      );
    },
    updateValueChange(name: string, value: number, valueName: string): boolean {
      const values = store.valuesList();
      const index = values.findIndex((v) => v.name === name);
      const existing = values[values.findIndex((v) => v.name === name)];
      const newValues = [...values];
      newValues[index] = new VariableValue(
        existing.name,
        value,
        existing.unit,
        valueName,
        existing.drawingId,
        existing.annotationId
      );
      patchState(store, { valuesList: newValues });
      return true;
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
