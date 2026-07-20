import {
  MemberUserRate,
  UserRateColumn,
  LabEqUserRateColumnType,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TextInputLogic, TextInputLogicMode, TextInputValidator } from '@hcworkspace/ecui/ui-common';

export class UserRateColumnRow {
  public userRateColumn: UserRateColumn;
  public memberUserRate: MemberUserRate;
  public minLengthName = UserRateColumn.constraints.name.minLength;
  public maxLengthName = UserRateColumn.constraints.name.maxLength;
  public isExpanded = false;
  public isDeleted = false;
  public id: string; // this is just used for unique element ids, the record has no id of its own

  public nameLogic: TextInputLogic;
  public columnPercentLogic: TextInputLogic;

  constructor(userRateColumn: UserRateColumn, memberUserRate?: MemberUserRate) {
    this.id = userRateColumn.id; // this is just used for unique element ids, the record has no id of its own
    this.userRateColumn = userRateColumn;
    this.memberUserRate = memberUserRate;
    this.nameLogic = new TextInputLogic();
    this.nameLogic.setInitialValue(userRateColumn.name);
    this.columnPercentLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
    // Floating point has a default of right aligned, but we want left aligned for this column in order to align with other fields
    this.columnPercentLogic.textAlign = 'left';
    this.columnPercentLogic.setInitialValue(
      userRateColumn.value != null && userRateColumn.value !== 0 ? String(userRateColumn.value) : ''
    );
    this.nameLogic.validatorKey = () => this.validateNameKey();
    this.nameLogic.validatorBlur = () => this.validateNameBlur();
  }

  validateNameKey(): boolean {
    return TextInputValidator.validateMaxLength(this.nameLogic, this.maxLengthName);
  }

  validateNameBlur(): boolean {
    return TextInputValidator.validateMinLength(this.nameLogic, this.minLengthName);
  }
  get value(): number {
    if (this.memberUserRate) {
      return this.memberUserRate.value;
    }

    return this.userRateColumn.value;
  }
  set value(value: number) {
    if (this.memberUserRate) {
      this.memberUserRate.value = value;
    } else {
      this.userRateColumn.value = value;
    }
  }

  get amount(): number {
    if (this.memberUserRate) {
      return this.memberUserRate.amount;
    }
  }
  set amount(value: number) {
    if (this.memberUserRate) {
      this.memberUserRate.amount = value;
    }
  }

  get label(): string {
    return this.userRateColumn.name;
  }

  get isPercent(): boolean {
    return this.userRateColumn.valueType === LabEqUserRateColumnType.Percent;
  }
  set isPercent(value: boolean) {
    this.userRateColumn.valueType = value ? LabEqUserRateColumnType.Percent : LabEqUserRateColumnType.Amount;
  }

  get name(): string {
    return this.userRateColumn.name;
  }
  set name(value: string) {
    this.userRateColumn.name = value;
  }
}
