import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { Formula, FormulaResult, Variable, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulasCalculatorStatus } from '@hcworkspace/ecui/shared/formulas-calculator/model';
import { ErrorMessageUtils } from '@hcworkspace/ecui/utils-common';
import { FormulasCalculatorVariable } from '@hcworkspace/ecui/shared/formulas-calculator/feature';

type FormulasCalculatorInternalState = {
  formulaResult: FormulaResult;
  variablesList: Variable[];
  valuesList: VariableValue[];
  status: FormulasCalculatorStatus;
  primaryErrorMessage: string;
  primaryWarningMessage: string;
  formulaDefinition: string;
};

const initialState: FormulasCalculatorInternalState = {
  formulaResult: new FormulaResult(),
  variablesList: [],
  valuesList: [],
  status: FormulasCalculatorStatus.None,
  primaryErrorMessage: '',
  primaryWarningMessage: '',
  formulaDefinition: '',
};

export const FormulasCalculatorState = signalStore(
  withState(initialState),
  withComputed(({ primaryWarningMessage, primaryErrorMessage }) => ({
    warningMessage: computed(() => {
      let warningMessage = '';
      const warning = primaryWarningMessage();
      if (warning) {
        warningMessage = ErrorMessageUtils.appendToMessage(warningMessage, warning);
      }

      return warningMessage.trim();
    }),
    errorMessage: computed(() => primaryErrorMessage() ?? ''),
  })),
  withMethods((store) => ({
    formulaLoaded(formula: Formula): void {
      let variables = [...formula.variables];
      variables.sort((v1, v2) => v1.order - v2.order);
      if (formula.formulaMetaData?.variablesUsed) {
        variables = variables.filter((v) => formula.formulaMetaData?.variablesUsed?.indexOf(v.name) >= 0);
      }

      const valuesList = variables.map((variable) => Variable.toVariableValue(variable));
      
      patchState(store, {
        formulaResult: new FormulaResult(formula.id, formula.name, 0, formula.unit),
        variablesList: variables,
        valuesList,
        status: FormulasCalculatorStatus.None,
        primaryErrorMessage: '',
        primaryWarningMessage: '',
        formulaDefinition: formula.formulaDefinition,
      });
    },
    //To be moved in feature
    validateVariable(variable: FormulasCalculatorVariable): boolean {
      variable.validateValue();
      const errorCode = variable.textInputLogic.errorCode;
      return (
        errorCode !== '' &&
        errorCode !== FormulasCalculatorVariable.valueBelowMinWarnCode &&
        errorCode !== FormulasCalculatorVariable.valueAboveMaxWarnCode
      );
    },
    //the variable always exists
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
    setFormulaResultValue(formulaResultValue: number): void {
      const formulaResult = store.formulaResult();
      patchState(store, { formulaResult: new FormulaResult(formulaResult.id, formulaResult.name, formulaResultValue, formulaResult.unit) });
    },
    setMessages(primaryErrorMessage: string, primaryWarningMessage: string): void {
      patchState(store, { primaryErrorMessage, primaryWarningMessage });
    },
  }))
);
