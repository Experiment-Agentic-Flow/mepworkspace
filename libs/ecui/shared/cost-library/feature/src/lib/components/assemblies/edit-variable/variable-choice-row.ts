import { VariableChoice } from '@hcworkspace/ecui/shared/formulas/model';
import { TextInputLogic, TextInputLogicMode, TextInputValidator } from '@hcworkspace/ecui/ui-common';

export class VariableChoiceRow {
  public variableChoice: VariableChoice;
  public isNewItem = false;
  public nameLogic: TextInputLogic = new TextInputLogic();
  public codeLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);

  constructor(variableChoice: VariableChoice, isNewItem = false) {
    this.isNewItem = isNewItem;

    this.variableChoice = variableChoice;
    this.nameLogic.validatorKey = () => this.validateNameKey();
  }

  validateNameKey(): boolean {
    return TextInputValidator.validateMaxLength(this.nameLogic, VariableChoice.constraints.name.maxLength);
  }

  // just for having an id to set focus to
  get id(): string {
    return (this.variableChoice.code ?? "") + "_" + (this.variableChoice.name ?? "");
  }

  get name(): string {
    return this.variableChoice.name;
  }
  set name(value: string) {
    this.variableChoice.name = value;
  }
  get code(): number {
    return this.variableChoice.code;
  }
  set code(value: number) {
    this.variableChoice.code = value;
  }
  get order(): number {
    return this.variableChoice.order;
  }
  set order(value: number) {
    this.variableChoice.order = value;
  }
}
