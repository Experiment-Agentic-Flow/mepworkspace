import { BaseRateColumn } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TextInputLogic, TextInputValidator } from '@hcworkspace/ecui/ui-common';

// this is a view model for rows in the labeq tables
export class BaseRateColumnRow {
  public baseRateColumn: BaseRateColumn;
  public minLengthName = BaseRateColumn.constraints.name.minLength;
  public maxLengthName = BaseRateColumn.constraints.name.maxLength;
  public isExpanded = true;
  public isDeleted = false;
  public id: string; // this is just used for unique element ids, the record has no id of its own

  nameLogic: TextInputLogic;

  constructor(baseRateColumn: BaseRateColumn) {
    this.id = baseRateColumn.id; // this is just used for unique element ids, the record has no id of its own
    this.baseRateColumn = baseRateColumn;
    this.nameLogic = new TextInputLogic();
    this.nameLogic.setInitialValue(baseRateColumn.name);
    this.nameLogic.validatorKey = () => this.validateNameKey();
    this.nameLogic.validatorBlur = () => this.validateNameBlur();
  }

  validateNameKey(): boolean {
    return TextInputValidator.validateMaxLength(this.nameLogic, this.maxLengthName);
  }

  validateNameBlur(): boolean {
    return TextInputValidator.validateRequired(this.nameLogic);
  }

  get label(): string {
    return this.baseRateColumn.name;
  }

  get name(): string {
    return this.baseRateColumn.name;
  }
  set name(value: string) {
    this.baseRateColumn.name = value;
  }
}
