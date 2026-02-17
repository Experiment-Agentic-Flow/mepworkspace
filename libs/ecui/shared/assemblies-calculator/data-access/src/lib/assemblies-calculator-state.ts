import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { Formula, FormulaResult, Variable, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { AssembliesCalculatorStatus } from '@hcworkspace/ecui/shared/assemblies-calculator/model';
import { ErrorMessageUtils } from '@hcworkspace/ecui/utils-common';

type AssembliesCalculatorInternalState = {
  formulaResult: FormulaResult;
  variablesList: Variable[];
  valuesList: VariableValue[];
  status: AssembliesCalculatorStatus;
  primaryErrorMessage: string;
  primaryWarningMessage: string;
  formulaDefinition: string;
};

const initialState: AssembliesCalculatorInternalState = {
  formulaResult: new FormulaResult(),
  variablesList: [],
  valuesList: [],
  status: AssembliesCalculatorStatus.None,
  primaryErrorMessage: '',
  primaryWarningMessage: '',
  formulaDefinition: '',
};

export const AssembliesCalculatorState = signalStore(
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
        status: AssembliesCalculatorStatus.None,
        primaryErrorMessage: '',
        primaryWarningMessage: '',
        formulaDefinition: formula.formulaDefinition,
      });
    },
    updateValueChange(name: string, value: number, valueName: string): void {
      const values = store.valuesList();
      const index = values.findIndex((v) => v.name === name);
      const modifiedValue = values[index];
      const newValues = [...values];
      newValues[index] = new VariableValue(
        modifiedValue.name,
        value,
        modifiedValue.unit,
        valueName,
        modifiedValue.drawingId,
        modifiedValue.annotationId
      );
      patchState(store, { valuesList: newValues });
    },
    setStatus(status: AssembliesCalculatorStatus): void {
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
