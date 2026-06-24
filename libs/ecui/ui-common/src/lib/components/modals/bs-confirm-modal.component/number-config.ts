import { TextInputLogic } from "../../textinput/logic/text-input-logic";

export class NumberConfig {
  minimumValue: number;
  maximumValue: number;
  incrementalMaxValue: number;
  logic: TextInputLogic;

  onFocusOut() {
    if (this.logic.value === '') {
      this.logic.revertToOriginal();
    }
  }

  get okDisabled(): boolean {
    return this.logic ? (!this.logic.hasValue || this.logic.hasError) : true;
  }
}
