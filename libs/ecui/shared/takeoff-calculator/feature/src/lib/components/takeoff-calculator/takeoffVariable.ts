import { Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { TextInputLogic, TextInputLogicMode } from 'libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic';

export class TakeoffVariable {
  static valueBelowMinWarnCode = "valueBelowMinWarn";
  static valueAboveMaxWarnCode = "valueAboveMaxWarn";
  static linkedIcon = "link";
  static linkBrokenIcon = "link_off";
  
  variable: Variable;
  textInputLogic: TextInputLogic;
  isLinkable: boolean = false;
  annotationId: string;
  drawingId: string;
  linkedIcon = TakeoffVariable.linkedIcon; // this can be assigned to the broken link icon too

  constructor(variable: Variable, isLinkable = false) {
    this.isLinkable = isLinkable;
    this.variable = variable;
    this.textInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, "V6:Z-");
    this.textInputLogic.completeEditAfterMillisecondDelay = 750;
    this.textInputLogic.setInitialValue(variable.initialValue);
    //this.textInputLogic.validatorKey = () => this.validateTakeoffVariableKey();
  }

  get id(): string {
    return this.variable.id ? this.variable.id : '';
  }
  get toolTip() {
    return this.variable.note ? this.variable.note : '';
  }

  get linked(): boolean {
    return !!this.annotationId;
  }

  validateValue() {
    this.textInputLogic.clearError();

    if (
      Variable.hasMinimum(this.variable) &&
      this.textInputLogic.floatingPointValue < this.variable.minimum
    ) {
      this.textInputLogic.errorCode = TakeoffVariable.valueBelowMinWarnCode;
      this.textInputLogic.errorArgs = {minimum : this.variable.minimum};
      this.textInputLogic.isWarning = true;
    } else if (
      Variable.hasMaximum(this.variable) &&
      this.textInputLogic.floatingPointValue > this.variable.maximum
    ) {
      this.textInputLogic.errorCode = TakeoffVariable.valueAboveMaxWarnCode;
      this.textInputLogic.errorArgs = {maximum : this.variable.maximum};
      this.textInputLogic.isWarning = true;
    }
  }
}

