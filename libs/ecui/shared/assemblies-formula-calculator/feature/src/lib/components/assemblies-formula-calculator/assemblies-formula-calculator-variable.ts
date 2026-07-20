import { computed } from '@angular/core';
import { Variable, VariableChoice } from '@hcworkspace/ecui/shared/formulas/model';
import { CodeNumberAndNameSearchProvider, TextInputLogic, TextInputLogicMode } from '@hcworkspace/ecui/ui-common';

export class AssembliesFormulaCalculatorVariable {
  static valueBelowMinWarnCode = 'valueBelowMinWarn';
  static valueAboveMaxWarnCode = 'valueAboveMaxWarn';

  readonly variable: Variable;
  readonly textInputLogic: TextInputLogic;
  readonly choicesSearchProvider: CodeNumberAndNameSearchProvider<VariableChoice> =
    new CodeNumberAndNameSearchProvider<VariableChoice>();

  constructor(variable: Variable) {
    this.variable = variable;
    this.textInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, 'V6:Z-');
    this.textInputLogic.completeEditAfterMillisecondDelay = 750;
    this.textInputLogic.setInitialValue(variable.initialValue);

    if (variable.choices && variable.choices.length) {
      this.choicesSearchProvider.setItems(variable.choices);
    }
  }

  readonly id = computed(() => this.variable.id ?? '');
  readonly toolTip = computed(() => this.variable.note ?? '');
  readonly hasChoices = computed(() => (this.variable.choices?.length ?? 0) > 0);

  validateValue(): void {
    this.textInputLogic.clearError();

    if (Variable.hasMinimum(this.variable) && this.textInputLogic.floatingPointValue < this.variable.minimum) {
      this.textInputLogic.errorCode = AssembliesFormulaCalculatorVariable.valueBelowMinWarnCode;
      this.textInputLogic.errorArgs = { minimum: this.variable.minimum };
      this.textInputLogic.isWarning = true;
      return;
    }

    if (Variable.hasMaximum(this.variable) && this.textInputLogic.floatingPointValue > this.variable.maximum) {
      this.textInputLogic.errorCode = AssembliesFormulaCalculatorVariable.valueAboveMaxWarnCode;
      this.textInputLogic.errorArgs = { maximum: this.variable.maximum };
      this.textInputLogic.isWarning = true;
    }
  }
}
