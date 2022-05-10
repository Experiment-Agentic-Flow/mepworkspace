import { Variable } from 'libs/ecui/twine-persist/src/lib/costlibraries/models/dto/formula/variable';
import { TextInputLogic, TextInputLogicMode } from 'libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic';
import { EstimateValidator } from '../../create/create-estimate.component';

export class TakeoffVariable {
  variable: Variable;
  textInputLogic: TextInputLogic;

  constructor(variable: Variable) {
    this.variable = variable;
    this.textInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, "V6:Z-");
    this.textInputLogic.completeEditAfterMillisecondDelay = 750;
    this.textInputLogic.setInitialValue(variable.initialValue);
    this.textInputLogic.validatorKey = () => this.validateTakeoffVariableKey();
  }
  validateTakeoffVariableKey(): boolean {
    return EstimateValidator.validateProjectSizeKey(this.textInputLogic);
  }

  get id(): string {
    return this.variable.id ? this.variable.id : '';
  }
  get toolTip() {
    return this.variable.note ? this.variable.note : '';
  }

  validateValue() {
    this.textInputLogic.clearError();

    if (
      Variable.hasMinimum(this.variable) &&
      this.textInputLogic.floatingPointValue < this.variable.minimum
    ) {
      this.textInputLogic.errorCode = 'valueBelowMinError';
      this.textInputLogic.errorArgs = {minimum : this.variable.minimum};
      this.textInputLogic.isWarning = true;
    } else if (
      Variable.hasMaximum(this.variable) &&
      this.textInputLogic.floatingPointValue > this.variable.maximum
    ) {
      this.textInputLogic.errorCode = 'valueAboveMaxError';
      this.textInputLogic.errorArgs = {maximum : this.variable.maximum};
      this.textInputLogic.isWarning = true;
    }
  }
}