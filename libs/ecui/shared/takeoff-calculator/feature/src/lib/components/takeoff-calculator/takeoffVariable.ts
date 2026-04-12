import { Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { TextInputLogic, TextInputLogicMode } from '@hcworkspace/ecui/ui-common';

export class TakeoffVariable {
  static valueBelowMinWarnCode = "valueBelowMinWarn";
  static valueAboveMaxWarnCode = "valueAboveMaxWarn";
  static valueNotANumberCode = "valueNotANumber";
  static autoLinkIcon = "link_add";
  static linkedIcon = "link";
  static linkBrokenIcon = "link_off";
  
  variable: Variable;
  textInputLogic: TextInputLogic;
  isLinkable: boolean = false;
  isCurrentAutoLink: boolean = false;
  annotationId: string;
  drawingId: string;
  linkedIcon = TakeoffVariable.linkedIcon; // this can be assigned to the broken link icon too
  autoLinkInProgressAnnotationId: string;
  autoLinkPlaceholderKey = "";
  autoLinkCanvasToolMismatch = false;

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

  resetAutoLinkProgress() {
    this.autoLinkInProgressAnnotationId = undefined;
    this.textInputLogic.isPendingNumber = false;
  }

  validateValue() {
    this.textInputLogic.clearError();

    if (isNaN(this.textInputLogic.floatingPointValue)) {
      this.textInputLogic.errorCode = TakeoffVariable.valueNotANumberCode;
    } else if (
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

