import { FieldPath, FieldUtils, TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import {
  BaseRateColumn,
  LabEqRateTableDto,
  LabEqRateTableMemberDto,
  LabEqTradeDto,
  LabEqType,
  LabEqUserRateColumnType,
  MemberBaseRate,
  MemberUserRate,
  UserRateColumn,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';

export enum LabEqTypeId {
  RateTableTypeId = 'RateTableTypeId',
  RateTableMemberRowTypeId = 'RateTableMemberRowTypeId',
}

export class LabEqRateTable {
  public typeId = LabEqTypeId.RateTableMemberRowTypeId;
  public memberRows: LabEqRateTableMemberRow[];
  public labEqRateTableDto: LabEqRateTableDto;
  //public get type() { return this.labEqRateTableDto.type;};

  //public labEqType: LabEqType;

  public get id() {
    return this.labEqRateTableDto.id;
  }
  public set id(value: string) {
    this.labEqRateTableDto.id = value;
  }
  public get databaseId() {
    return this.labEqRateTableDto.databaseId;
  }
  public set databaseId(value: string) {
    this.labEqRateTableDto.databaseId = value;
  }

  public get name() {
    return this.labEqRateTableDto.name;
  }
  public set name(value: string) {
    this.labEqRateTableDto.name = value;
  }

  public get currency() {
    return this.labEqRateTableDto.currency;
  }
  public set currency(value: string) {
    this.labEqRateTableDto.currency = value;
  }

  public get multiplier() {
    return this.labEqRateTableDto.multiplier;
  }
  public set multiplier(value: number) {
    this.labEqRateTableDto.multiplier = value;
  }

  public get notes() {
    return this.labEqRateTableDto.notes;
  }
  public set notes(value: string) {
    this.labEqRateTableDto.notes = value;
  }

  public get baseRateColumns(): BaseRateColumn[] {
    return this.labEqRateTableDto.baseRateColumns;
  }
  public set baseRateColumns(value: BaseRateColumn[]) {
    this.labEqRateTableDto.baseRateColumns = value;
  }

  public get userRateColumns(): UserRateColumn[] {
    return this.labEqRateTableDto.userRateColumns;
  }
  public set userRateColumns(value: UserRateColumn[]) {
    this.labEqRateTableDto.userRateColumns = value;
  }

  constructor(
    labEqRateTableDto: LabEqRateTableDto,
    public databaseName: string,
    public labEqType: LabEqType
  ) {
    this.labEqRateTableDto = labEqRateTableDto;
    this.memberRows = [];
  }

  getAllChildren(recTypeId?: string) {
    return this.memberRows;
  }

  get memberCount(): number {
    return this.memberRows.filter((member) => !(member.hidden || member.isDeleted)).length;
  }

  public getFieldValue(fieldName: string): any {
    const value = FieldPath.getValueFromPropertyPath(this, fieldName);
    return value;
  }
}

export class LabEqRateTableMemberRow {
  public typeId = LabEqTypeId.RateTableMemberRowTypeId;
  public memberDto: LabEqRateTableMemberDto;
  public tradeDto: LabEqTradeDto;
  public isNewItem = false;
  public labEqRateTable: LabEqRateTable;

  get id(): string {
    return this.memberDto.id;
  }
  set id(value: string) {
    /* readonly, but certain UTs work better when there is a setter */
  }
  get databaseId() {
    return this.memberDto.databaseId;
  }
  set databaseId(value: string) {
    this.memberDto.databaseId = value;
  }

  get code(): string {
    return this.tradeDto.code;
  }
  set code(value: string) {
    /* readonly, but certain UTs work better when there is a setter */
  }
  get name(): string {
    return this.tradeDto.name;
  }
  set name(value: string) {
    /* readonly, but certain UTs work better when there is a setter */
  }

  get hidden(): boolean {
    return this.memberDto.hidden;
  }
  set hidden(value: boolean) {
    this.memberDto.hidden = value;
  }

  get isDeleted(): boolean {
    return this.memberDto.isDeleted;
  }
  set isDeleted(value: boolean) {
    this.memberDto.isDeleted = value;
  }

  get tradeId(): string {
    return this.memberDto.tradeId;
  }
  set tradeId(value: string) {
    this.memberDto.tradeId = value;
  }

  get rateTableId(): string {
    return this.memberDto.rateTableId;
  }
  set rateTableId(value: string) {
    this.memberDto.rateTableId = value;
  }

  get memberBaseRates(): MemberBaseRate[] {
    return this.memberDto.memberBaseRates;
  }
  get memberUserRates(): MemberUserRate[] {
    return this.memberDto.memberUserRates;
  }

  constructor(
    memberDto: LabEqRateTableMemberDto,
    tradeDto: LabEqTradeDto,
    isNewItem = false,
    labEqRateTable?: LabEqRateTable
  ) {
    this.isNewItem = isNewItem;
    if (this.isNewItem && !memberDto.id) {
      memberDto.id = FieldUtils.createGuidString();
    } // we allow multiple new items, so we don't rely on blank id to find the newly created item

    if (memberDto.hidden == undefined) {
      memberDto.hidden = false;
    }
    if (memberDto.isDeleted == undefined) {
      memberDto.isDeleted = false;
    }

    this.memberDto = memberDto;
    if (!memberDto.memberUserRates) {
      memberDto.memberUserRates = [];
    }
    if (!memberDto.memberBaseRates) {
      memberDto.memberBaseRates = [];
    }

    this.tradeDto = tradeDto;
    this.labEqRateTable = labEqRateTable;
  }

  static isUserRateColumnFieldName(fieldName: string): boolean {
    return fieldName.startsWith(FieldPath.nameof<LabEqRateTableMemberRow>('memberUserRates') + '[');
  }

  static isBaseRateColumnFieldName(fieldName: string): boolean {
    return (
      fieldName.startsWith(FieldPath.nameof<LabEqRateTableMemberRow>('memberBaseRates') + '[') &&
      fieldName.endsWith('].' + FieldPath.nameof<MemberBaseRate>('baseRate'))
    );
  }

  static isTotalsRateColumnFieldName(fieldName: string): boolean {
    return (
      fieldName.startsWith(FieldPath.nameof<LabEqRateTableMemberRow>('memberBaseRates') + '[') &&
      fieldName.endsWith('].' + FieldPath.nameof<MemberBaseRate>('totalRate'))
    );
  }

  public setFieldValue(fieldName: string, value: any): any {
    return LabEqRateTableMemberRow.setFieldValueTo(this, fieldName, value);
  }

  // we need a static method that we can bind to the viewrec manager
  public static setFieldValueTo(member: LabEqRateTableMemberRow, fieldName: string, value: any): any {
    return FieldPath.setValueFromPropertyPath(member, fieldName, value);
  }

  public getFieldValue(fieldName: string): any {
    const value = FieldPath.getValueFromPropertyPath(this, fieldName);
    return value;
  }

  public copyFieldValue(member: LabEqRateTableMemberRow, fieldName: string): any {
    return LabEqRateTableMemberRow.copyFieldValueFromTo(this, member, fieldName);
  }

  // might need a static version of this for view generation handling of copying values.  Handy for Paste cell too
  public static copyFieldValueFromTo(
    memberTo: LabEqRateTableMemberRow,
    memberFrom: LabEqRateTableMemberRow,
    fieldName: string
  ): any {
    const value = FieldPath.getValueFromPropertyPath(memberFrom, fieldName);
    if (typeof value === 'undefined') {
      return value;
    }

    return memberTo.setFieldValue(fieldName, value);
  }

  public fieldChangeAllowed(fieldName: string, changeMethod: ChangeMethod): boolean {
    let allowed = false;

    if (LabEqRateTableMemberRow.isBaseRateColumnFieldName(fieldName)) {
      allowed = true;
    }

    // TODO - this is just for Percent
    if (LabEqRateTableMemberRow.isUserRateColumnFieldName(fieldName)) {
      allowed = true;
    }

    return allowed;
  }

  public getBaseRate(fieldNameChanged: string): MemberBaseRate {
    let parts = fieldNameChanged.split('[');
    if (parts.length > 1 && parts[0] == FieldPath.nameof<LabEqRateTableMemberRow>('memberBaseRates')) {
      parts = parts[1].split(']');
      let index = parseInt(parts[0]);
      if (typeof index === 'number') {
        return this.memberBaseRates[index];
      }
    }

    return undefined;
  }

  public doCalculationForRateTableMembers(memberRows: LabEqRateTableMemberRow[], isCreateMemberWithUerRate?: boolean) {
    memberRows.forEach((memberRow) => {
      if (!memberRow.isNewItem || isCreateMemberWithUerRate) {
        memberRow.labEqRateTable.userRateColumns.forEach((mur) => {
          const userRate = memberRow.memberUserRates.find((mbr) => mbr.userRateColumnId == mur.id);

          if (mur && mur.valueType == LabEqUserRateColumnType.Percent) {
            const effectivePercent = (mur.value != null && mur.value !== 0)
              ? mur.value
              : (userRate?.value ?? 0);
            let isApplyToIsBaseRateOrUserRate: UserRateColumn | BaseRateColumn;
            let applyToColumnValue: number = 0;
            const baseAndUser = [
              ...memberRow.labEqRateTable.baseRateColumns,
              ...memberRow.labEqRateTable.userRateColumns,
            ];
            isApplyToIsBaseRateOrUserRate = baseAndUser.find((i) => i.id == mur.applyTo);
            if (mur.applyTo && isApplyToIsBaseRateOrUserRate) {
              const appliedUserRate = memberRow.memberUserRates.find(
                (mbr) => mbr.userRateColumnId == isApplyToIsBaseRateOrUserRate.id
              );
              const appliedBaseRate = memberRow.memberBaseRates.find(
                (mbr) => mbr.baseRateColumnId == isApplyToIsBaseRateOrUserRate.id
              );
              if (appliedUserRate && userRate) {
                applyToColumnValue = appliedUserRate.amount * (effectivePercent / 100);
                userRate.amount = applyToColumnValue;
                userRate.value = effectivePercent;
              } else if (appliedBaseRate && userRate) {
                applyToColumnValue = appliedBaseRate.baseRate * (effectivePercent / 100);
                userRate.amount = applyToColumnValue;
                userRate.value = effectivePercent;
              } else {
                userRate.amount = 0;
              }
            } else {
              userRate.amount = 0;
            }
          } else {
            if (mur && mur.valueType == LabEqUserRateColumnType.Amount) {
              if (userRate && userRate.value != 0) {
                userRate.value = 0;
                userRate.amount = 0;
                if (mur.applyTo) {
                  mur.applyTo = '';
                }
              }
            }
          }
          const usedMemberBaseRates = memberRow.memberBaseRates.filter((mbr) =>
            mur.sumTo.find((sumTo) => sumTo == mbr.baseRateColumnId)
          );
          if (usedMemberBaseRates.length) {
            usedMemberBaseRates.forEach((memberBaseRate) => {
              if (memberBaseRate) {
                memberBaseRate.totalRate = userRate.amount + memberBaseRate.baseRate;
              }
            });
          } else {
            memberRow.memberBaseRates.forEach((baseRate) => {
              if (baseRate) {
                baseRate.totalRate = baseRate.baseRate;
              }
            });
          }
        });
        //If multiple baseRate columns used in URC
        this.doCalcForAllMemberRows(memberRow);
      }
    });
  }

  doCalcForAllMemberRows(memberRow: LabEqRateTableMemberRow) {
    memberRow.memberBaseRates.forEach((memberBaseRate) => {
      if (memberBaseRate) {
        let memberBaseRateInSumTo = memberRow.labEqRateTable.userRateColumns.filter((i) =>
          i.sumTo.find((sumto) => sumto == memberBaseRate.baseRateColumnId)
        );
        memberBaseRateInSumTo.forEach((userRateColumn) => {
          if (userRateColumn) {
            let value: number = 0;
            let memberUserRates = memberRow.memberUserRates.filter((i) =>
              memberBaseRateInSumTo.find((userRateColumn) => userRateColumn.id == i.userRateColumnId)
            );
            for (let i = 0; i < memberUserRates.length; i++) {
              value = value + memberUserRates[i].amount;
            }
            memberBaseRate.totalRate = value + memberBaseRate.baseRate;
          }
        });
      }
    });
  }

  public getUserRate(fieldNameChanged: string): MemberUserRate {
    let parts = fieldNameChanged.split('[');
    if (parts.length > 1 && parts[0] == FieldPath.nameof<LabEqRateTableMemberRow>('memberUserRates')) {
      parts = parts[1].split(']');
      let index = parseInt(parts[0]);
      if (typeof index === 'number') {
        return this.memberUserRates[index];
      }
    }

    return undefined;
  }

  public recalcOnFieldChange(
    fieldNameChanged: string,
    oldValue: any,
    newValue: any,
    isSettingsChanged?: boolean
  ): TrackableChangeUpdate {
    return LabEqRateTableMemberRow.recalcOnFieldChange(this, fieldNameChanged, oldValue, newValue, isSettingsChanged);
  }

  // The change to the value of the field named by fieldNameChanged has already been applied to the record.
  // TODO: implement details
  public static recalcOnFieldChange(
    memberRow: LabEqRateTableMemberRow,
    fieldNameChanged: string,
    oldValue: any,
    newValue: any,
    isSettingsChanged?: boolean
  ): TrackableChangeUpdate {
    const trackableChangeUpdate = new TrackableChangeUpdate(
      memberRow.id,
      memberRow.id,
      memberRow.typeId,
      fieldNameChanged
    );
    trackableChangeUpdate.addFieldChange(fieldNameChanged, oldValue, newValue);
    try {
      if (isSettingsChanged) {
        memberRow.doCalculationForRateTableMembers(memberRow.labEqRateTable.memberRows);
      } else {
        // TODO: implement details properly, this is incomplete
        const baseRate = memberRow.getBaseRate(fieldNameChanged);
        if (baseRate) {
          baseRate.totalRate = baseRate.baseRate;
          memberRow.doCalculationForRateTableMembers([memberRow]);
        } else {
          const userRate = memberRow.getUserRate(fieldNameChanged);
          if (userRate) {
            memberRow.doCalculationForRateTableMembers([memberRow], true);
          }
        }
        let index = memberRow.memberBaseRates.indexOf(baseRate);
        if (memberRow.memberBaseRates[index].rates == undefined) {
          memberRow.memberBaseRates[index].rates = [];
        }
      }
    } catch (error) {}

    return trackableChangeUpdate;
  }
}
