import { Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { TextInputLogic, TextInputLogicMode } from '@hcworkspace/ecui/ui-common';

export class FormulasCalculatorVariable {
  static valueBelowMinWarnCode = 'valueBelowMinWarn';
  static valueAboveMaxWarnCode = 'valueAboveMaxWarn';

  readonly variable: Variable;
  readonly textInputLogic: TextInputLogic;

  constructor(variable: Variable) {
    this.variable = variable;
    this.textInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, 'V6:Z-');
    this.textInputLogic.completeEditAfterMillisecondDelay = 750;
    this.textInputLogic.setInitialValue(variable.initialValue);
  }

  get id(): string {
    return this.variable.id ? this.variable.id : '';
  }

  get toolTip(): string {
    return this.variable.note ? this.variable.note : '';
  }

  validateValue(): void {
    this.textInputLogic.clearError();

    if (Variable.hasMinimum(this.variable) && this.textInputLogic.floatingPointValue < this.variable.minimum) {
      this.textInputLogic.errorCode = FormulasCalculatorVariable.valueBelowMinWarnCode;
      this.textInputLogic.errorArgs = { minimum: this.variable.minimum };
      this.textInputLogic.isWarning = true;
      return;
    }

    if (Variable.hasMaximum(this.variable) && this.textInputLogic.floatingPointValue > this.variable.maximum) {
      this.textInputLogic.errorCode = FormulasCalculatorVariable.valueAboveMaxWarnCode;
      this.textInputLogic.errorArgs = { maximum: this.variable.maximum };
      this.textInputLogic.isWarning = true;
    }
  }
}
