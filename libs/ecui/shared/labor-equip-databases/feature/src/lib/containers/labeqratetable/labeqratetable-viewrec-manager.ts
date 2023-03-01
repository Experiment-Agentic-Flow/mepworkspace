import { Subject, Subscription } from "rxjs";
import { AddSubtractZero, CssStyleOverride, ViewRecManager, ViewState, ViewTableRowsChangedReason } from "@hcworkspace/ecui/ui-common";
import {
  ChangeType,
  TrackableChangeUpdate,
  UndoRedoStack,
  TrackableChangeDeleteRecord,
  UndoableChangeField,
  UndoableChangeAddRecord,
  UndoableChangeDeleteRecord,
  TrackableChange,
  FieldUtils
} from "@hcworkspace/ecui/utils-common";
import { ViewRec, ViewRecParent, ViewGroupRec, ViewRow } from "@hcworkspace/ecui/ui-common";
import { DataType, FormatValue } from "@hcworkspace/ecui/utils-common";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { ChangeMethod } from "@hcworkspace/ecui/ui-common";
import { TranslocoService } from "@ngneat/transloco";
import { BaseRateColumn, LabEqDbsFacade, LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, LabEqType, LabEqUserRateColumnType, MemberBaseRate, MemberUserRate, UserRateColumn } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";

export enum LabEqTypeId {
  RateTableTypeId = "RateTableTypeId",
  RateTableMemberRowTypeId = "RateTableMemberRowTypeId"
}

export class LabEqRateTable {
  public typeId = LabEqTypeId.RateTableMemberRowTypeId;
  public memberRows: LabEqRateTableMemberRow[];
  public labEqRateTableDto: LabEqRateTableDto;
  //public get type() { return this.labEqRateTableDto.type;};

  //public labEqType: LabEqType;


  public get id() { return this.labEqRateTableDto.id;};
  public set id(value : string) { this.labEqRateTableDto.id = value;};
  public get databaseId() { return this.labEqRateTableDto.databaseId;};
  public set databaseId(value : string) { this.labEqRateTableDto.databaseId = value;};
  
  public get name() { return this.labEqRateTableDto.name;};
  public set name(value : string) { this.labEqRateTableDto.name = value;};

  public get baseRateColumns(): BaseRateColumn[] { return this.labEqRateTableDto.baseRateColumns;}
  public set baseRateColumns(value: BaseRateColumn[]) { this.labEqRateTableDto.baseRateColumns = value;}

  public get userRateColumns(): UserRateColumn[] { return this.labEqRateTableDto.userRateColumns;};
  public set userRateColumns(value: UserRateColumn[]) { this.labEqRateTableDto.userRateColumns = value;}

  constructor(labEqRateTableDto: LabEqRateTableDto, public databaseName: string, public labEqType: LabEqType) {
    this.labEqRateTableDto = labEqRateTableDto;
    this.memberRows = [];
  }

  getAllChildren(recTypeId?: string) {
    return this.memberRows;
  }

  get memberCount(): number {
    return this.memberRows.filter(member => ! (member.hidden || member.isDeleted)).length;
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


  get id(): string { return this.memberDto.id;}
  set id(value: string) { /* readonly, but certain UTs work better when there is a setter */ }
  get databaseId() { return this.memberDto.databaseId;};
  set databaseId(value : string) { this.memberDto.databaseId = value;};

  get code(): string { return this.tradeDto.code;}
  set code(value: string) { /* readonly, but certain UTs work better when there is a setter */ }
  get name(): string { return this.tradeDto.name;}
  set name(value: string) { /* readonly, but certain UTs work better when there is a setter */ }

  get hidden(): boolean { return this.memberDto.hidden; }
  set hidden(value: boolean) { this.memberDto.hidden = value; }

  get isDeleted(): boolean { return this.memberDto.isDeleted; }
  set isDeleted(value: boolean) { this.memberDto.isDeleted = value; }

  get tradeId(): string { return this.memberDto.tradeId; }
  set tradeId(value: string) { this.memberDto.tradeId = value; }

  get rateTableId(): string { return this.memberDto.rateTableId; }
  set rateTableId(value: string) { this.memberDto.rateTableId = value; }

  get memberBaseRates(): MemberBaseRate[] { return this.memberDto.memberBaseRates; }
  get memberUserRates(): MemberUserRate[] { return this.memberDto.memberUserRates; }

  constructor(memberDto: LabEqRateTableMemberDto, tradeDto: LabEqTradeDto, isNewItem = false, labEqRateTable?: LabEqRateTable) {
    this.isNewItem = isNewItem;
    if (this.isNewItem && ! memberDto.id)
      memberDto.id = FieldUtils.createGuidString(); // we allow multiple new items, so we don't rely on blank id to find the newly created item

    if (memberDto.hidden == undefined)
        memberDto.hidden = false;
    if (memberDto.isDeleted == undefined)
        memberDto.isDeleted = false;

    this.memberDto = memberDto;
    if ( ! memberDto.memberUserRates) {
      memberDto.memberUserRates = [];
    }
    if ( ! memberDto.memberBaseRates) {
      memberDto.memberBaseRates = [];
    }

    this.tradeDto = tradeDto;
    this.labEqRateTable = labEqRateTable;
  }

  static isUserRateColumnFieldName(fieldName: string): boolean {
    return fieldName.startsWith(FieldPath.nameof<LabEqRateTableMemberRow>("memberUserRates") + "[");
  }

  static isBaseRateColumnFieldName(fieldName: string): boolean {
    return fieldName.startsWith(FieldPath.nameof<LabEqRateTableMemberRow>("memberBaseRates") + "[") && fieldName.endsWith("]." + FieldPath.nameof<MemberBaseRate>("baseRate"));
  }

  static isTotalsRateColumnFieldName(fieldName: string): boolean {
    return fieldName.startsWith(FieldPath.nameof<LabEqRateTableMemberRow>("memberBaseRates") + "[") && fieldName.endsWith("]." + FieldPath.nameof<MemberBaseRate>("totalRate"));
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
      if (typeof value === "undefined")
          return value;

      return memberTo.setFieldValue(fieldName, value);
  }  

  public fieldChangeAllowed(fieldName: string, changeMethod: ChangeMethod): boolean {
    let allowed = false;

    if (LabEqRateTableMemberRow.isBaseRateColumnFieldName(fieldName))
      allowed = true;

      // TODO - this is just for Percent
    if (LabEqRateTableMemberRow.isUserRateColumnFieldName(fieldName))
      allowed = true;

    return allowed;
  }

  public getBaseRate(fieldNameChanged: string): MemberBaseRate {
    let parts = fieldNameChanged.split("[");
    if (parts.length > 1 && parts[0] == FieldPath.nameof<LabEqRateTableMemberRow>("memberBaseRates")) {
      parts = parts[1].split("]");
      let index = parseInt(parts[0]);
      if (typeof index === "number") {
        return this.memberBaseRates[index];
      }
    }

    return undefined;
  } 

  public doCalculationForRateTableMembers(memberRows: LabEqRateTableMemberRow[]) {
    memberRows.forEach((memberRow) => {
      if (!memberRow.isNewItem) {
        memberRow.labEqRateTable.userRateColumns.forEach((mur) => {
          const userRate = memberRow.memberUserRates.find((mbr) => mbr.userRateColumnId == mur.id);

          if (mur && mur.valueType == LabEqUserRateColumnType.Percent) {
            let isApplyToIsBaseRateOrUserRate: UserRateColumn | BaseRateColumn;
            let applyToColumnValue: number = 0;
            if (mur.applyTo) {
              const baseAndUser = [...memberRow.labEqRateTable.baseRateColumns, ...memberRow.labEqRateTable.userRateColumns];
              isApplyToIsBaseRateOrUserRate = baseAndUser.find((i) => i.id == mur.applyTo);
              const appliedUserRate = memberRow.memberUserRates.find((mbr) => mbr.userRateColumnId == isApplyToIsBaseRateOrUserRate.id);
              const appliedBaseRate = memberRow.memberBaseRates.find((mbr) => mbr.baseRateColumnId == isApplyToIsBaseRateOrUserRate.id);
              if (appliedUserRate && userRate) {
                applyToColumnValue = appliedUserRate.amount * (userRate.value / 100);
                userRate.amount = applyToColumnValue;
              } else if (appliedBaseRate && userRate) {
                applyToColumnValue = appliedBaseRate.baseRate * (userRate.value / 100);
                userRate.amount = applyToColumnValue;
              }
            }
          }
          if (mur.sumTo.length) {
            const usedMemberBaseRates = memberRow.memberBaseRates.filter((mbr) =>
              mur.sumTo.find((sumTo) => sumTo == mbr.baseRateColumnId)
            );
            if (usedMemberBaseRates) {
              usedMemberBaseRates.forEach((memberBaseRate) => {
                if (memberBaseRate) {
                  memberBaseRate.totalRate = userRate.amount + memberBaseRate.baseRate;
                }
              });
            }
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
        let memberBaseRateInSumTo = memberRow.labEqRateTable.userRateColumns.filter((i) => i.sumTo.find((sumto) => sumto == memberBaseRate.baseRateColumnId));
        memberBaseRateInSumTo.forEach((userRateColumn) => {
          if (userRateColumn) {
            let value: number = 0;
            let memberUserRates = memberRow.memberUserRates.filter((i) =>memberBaseRateInSumTo.find((userRateColumn) => userRateColumn.id == i.userRateColumnId));
            for (let i = 0; i < memberUserRates.length; i++) {
              value = value + memberUserRates[i].amount;
            }
            memberBaseRate.totalRate = value + memberBaseRate.baseRate;
          }
        });
      }
    });
  }
  
  public doCalculationForRateTableMembers1(memberRows: LabEqRateTableMemberRow[]) {
    memberRows.forEach(memberRow => {
      if (!memberRow.isNewItem) {
        memberRow.labEqRateTable.userRateColumns.forEach(mur => {
          if (mur && mur.valueType == LabEqUserRateColumnType.Percent) {
            let isApplyToIsBaseRateOrUserRate: UserRateColumn | BaseRateColumn;
            let applyToColumnValue: number;
            if (mur.applyTo) {
              const baseAndUser = [...memberRow.labEqRateTable.baseRateColumns, ...memberRow.labEqRateTable.userRateColumns];
              isApplyToIsBaseRateOrUserRate = baseAndUser.find(i => i.id == mur.applyTo);
              const appliedUserRate = memberRow.memberUserRates.find(mbr => mbr.userRateColumnId == isApplyToIsBaseRateOrUserRate.id);
              const appliedBaseRate = memberRow.memberBaseRates.find(mbr => mbr.baseRateColumnId == isApplyToIsBaseRateOrUserRate.id);
              const userRate = memberRow.memberUserRates.find(mbr => mbr.userRateColumnId == mur.id);
              if (appliedUserRate && userRate) {
                applyToColumnValue = appliedUserRate.amount * (userRate.value / 100);
                userRate.amount = applyToColumnValue;
              } else if (appliedBaseRate && userRate) {
                applyToColumnValue = appliedBaseRate.baseRate * (userRate.value / 100);
                userRate.amount = applyToColumnValue;
              }
            }
            if (mur.sumTo.length) {
              const usedMemberBaseRates = memberRow.memberBaseRates.filter(mbr => mur.sumTo.find(sumTo => sumTo == mbr.baseRateColumnId));
              if (usedMemberBaseRates) {
                usedMemberBaseRates.forEach(memberBaseRate => {
                  if (memberBaseRate) {
                    const userRate = memberRow.memberUserRates.find(mbr => mbr.userRateColumnId == mur.id)

                    memberBaseRate.totalRate = userRate.amount + memberBaseRate.baseRate;
                  }
                })
              }
            }
          } else {
            if (mur && mur.valueType == LabEqUserRateColumnType.Amount) {
              if (mur.sumTo) {
                const mbr = memberRow.memberBaseRates.filter(mbr => mur.sumTo.find(sumTo => sumTo == mbr.baseRateColumnId));
                mbr.forEach(memberBaseRate => {
                  if (memberBaseRate) {
                    const userRate = memberRow.memberUserRates.find(mbr => mbr.userRateColumnId == mur.id)

                    memberBaseRate.totalRate = userRate.amount + memberBaseRate.baseRate;
                  }
                })
              }
            }
          }
        })
        //If multiple baseRate columns used in URC
        memberRow.memberBaseRates.forEach(memberBaseRate => {
          if (memberBaseRate) {
            let valueTypeAsSumTo = memberRow.labEqRateTable.userRateColumns.filter(i => i.valueType == LabEqUserRateColumnType.Amount);
            let memberBaseRateInSumTo = memberRow.labEqRateTable.userRateColumns.filter(i => i.sumTo.find(sumto => sumto == memberBaseRate.baseRateColumnId));
            memberBaseRateInSumTo.forEach(userRateColumn => {
              if (userRateColumn) {
                let value: number = 0;
                let memberUserRates = memberRow.memberUserRates.filter(i => memberBaseRateInSumTo.find(userRateColumn => userRateColumn.id == i.userRateColumnId));
                for (let i = 0; i < memberUserRates.length; i++) {
                  value = value + memberUserRates[i].amount;
                }
                memberBaseRate.totalRate = value + memberBaseRate.baseRate;
              }
            })
          }
        })
      }
    })
  }
  public getUserRate(fieldNameChanged: string): MemberUserRate  {
    let parts = fieldNameChanged.split("[");
    if (parts.length > 1 && parts[0] == FieldPath.nameof<LabEqRateTableMemberRow>("memberUserRates")) {
      parts = parts[1].split("]");
      let index = parseInt(parts[0]);
      if (typeof index === "number") {
        return this.memberUserRates[index];
      }
    }

    return undefined;
  } 

  public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any, isSettingsChanged?: boolean): TrackableChangeUpdate {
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
    const trackableChangeUpdate = new TrackableChangeUpdate(memberRow.id, memberRow.id, memberRow.typeId, fieldNameChanged);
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
            memberRow.doCalculationForRateTableMembers([memberRow]);
          }
        }
        let index = memberRow.memberBaseRates.indexOf(baseRate);
        if (memberRow.memberBaseRates[index].rates == undefined)
        memberRow.memberBaseRates[index].rates = [];
      }
    } catch (error) {
    }

    return trackableChangeUpdate;
  }
}

export class LabEqRateTableViewRecManager implements ViewRecManager {
  public fieldValueGetter: (dataItem: object, fieldName: string) => any;
  public fieldValueSetter: (dataItem: object, fieldName: string, value: any) => any;
  public fieldValueCopier: (dataItemDst: object, dataItemSrc: object, fieldName: string) => any;
  
  public fieldValueFormatter: (
    dataItem: object,
    value: any,
    fieldName: string,
    dataType: DataType,
    format: string
  ) => string;

  public fieldValueStyler: (row: ViewRow, value: any, fieldName: string, dataType: DataType) => CssStyleOverride;
  public fieldChangeCheckerRequiresRetotal: (dataItem: object, fieldName: string) => boolean;
  public fieldChangeCheckerAllowed: (dataItem: object, fieldName: string, changeMethod: ChangeMethod) => boolean;
  public recordTypeIdGetter: (dataItem: object) => string;
  public recordDeleteCheckerAllowed: (dataItem: object, changeMethod: ChangeMethod) => boolean;
  public orderOverride: (dataItem: object, fieldNme: string, datType: DataType, value: any) => number;
  public viewGroupRecFactory: (forTotalize: boolean, params: any, optTemplateRec?: ViewRec) => ViewGroupRec;
  public batchChangeBegin: (type: ChangeType, method: ChangeMethod) => void;
  public batchChangeEnd: (type: ChangeType, completed?: (count: number, changeType: ChangeType) => void) => void;
  public viewGroupRecTotalsComplete: (dataItem: object) => void;
  public viewGroupRecAddSubtractZero: (toRecord: object, fromRecord: object, mode: AddSubtractZero) => void;  
  public viewRowCreate: (record: object, index: number, allRecords: object[]) => ViewRow;

  public uiContext: { components: { component: object; data: any }[] };
  public uiContextActiveComponent: { component: object; data: any };
  public viewGroupRecFactoryParams: any;
  public descriptionOrNameFieldName: string;
  public viewRecParent: ViewRecParent | undefined;
  public totalingFieldNames: string[] = [];
  public totalsBarAdditionalFieldNames: string[] = [];
  
  public updateRateTableMember : (row: LabEqRateTableMemberRow) => void;

  public trackableChangeHappenedSubject = new Subject<TrackableChange>();
  // Subject is derived from Observable, so why convert it to latter?
  public trackableChangeHappened$ = this.trackableChangeHappenedSubject.asObservable();

  private inActiveEstimateItemStyle: CssStyleOverride;
  constructor(
    public viewState: ViewState,
    public viewRecTypeId: string,
    public translation: TranslocoService,
    public undoRedoStack: UndoRedoStack
  ) {
    this.inActiveEstimateItemStyle = new CssStyleOverride();
    this.inActiveEstimateItemStyle.fontStyle = "italic";

    this.fieldValueCopier = (dataItemDst: LabEqRateTableMemberRow, dataItemSrc: LabEqRateTableMemberRow, fieldName: string) => dataItemDst.copyFieldValue(dataItemSrc, fieldName);
    this.fieldValueSetter = (dataItem: LabEqRateTableMemberRow, fieldName: string, value: any) => dataItem.setFieldValue(fieldName, value);
    this.fieldValueGetter = (dataItem: LabEqRateTableMemberRow, fieldName: string) => dataItem.getFieldValue(fieldName);
    this.fieldChangeCheckerAllowed = (dataItem: LabEqRateTableMemberRow, fieldName: string, changeMethod: ChangeMethod) => dataItem.fieldChangeAllowed(fieldName, changeMethod);
    this.recordDeleteCheckerAllowed = (dataItem: LabEqRateTableMemberRow, changeMethod: ChangeMethod) => false;
    this.fieldChangeCheckerRequiresRetotal = (dataItem: LabEqRateTableMemberRow, fieldName: string) => false;
    this.batchChangeBegin = (arg1, arg2) => this.doBatchChangeBegin(arg1, arg2);
    this.batchChangeEnd = (arg1, arg2) => this.doBatchChangeEnd(arg1, arg2);
    this.fieldValueFormatter = (dataItem, value, fieldName, dataType, formatString) => this.formatFieldValue(dataItem, value, fieldName, dataType, formatString);
    this.fieldValueStyler = (row, value, fieldName, dataType) => this.styleFieldValue(row, value, fieldName, dataType);
  }

  private doBatchChangeBegin(type: ChangeType, method: ChangeMethod): void {
    this.undoRedoStack.startBlock(this.uiContext, type, method);
    // if (this.estimateDataAccess) {
    //   switch (type) {
    //     case ChangeType.Update: {
    //       this.estimateDataAccess.batchUpdateBegin();
    //       break;
    //     }
    //     case ChangeType.Delete: {
    //       this.estimateDataAccess.batchDeleteBegin();
    //       break;
    //     }
    //     case ChangeType.Add: {
    //       this.estimateDataAccess.batchAddBegin();
    //       break;
    //     }
    //   }
    // }
  }

  private doBatchChangeEnd(type: ChangeType, completed?: (count: number, changeType: ChangeType) => void): void {
    this.undoRedoStack.endBlock();
    // if (this.estimateDataAccess) {
    //   switch (type) {
    //     case ChangeType.Update: {
    //       this.estimateDataAccess.batchUpdateEnd((count) => {
    //         if (completed) completed(count, type);
    //       });
    //       break;
    //     }
    //     case ChangeType.Delete: {
    //       this.estimateDataAccess.batchDeleteEnd((count) => {
    //         if (completed) completed(count, type);
    //       });
    //       break;
    //     }
    //     case ChangeType.Add: {
    //       this.estimateDataAccess.batchAddEnd((count) => {
    //         if (completed) completed(count, type);
    //       });
    //       break;
    //     }
    //   }
    // }
  }  

  trackableChangeHappened(trackableChange: TrackableChange) {
    this.trackableChangeHappenedSubject.next(trackableChange);
  }

  static isTotalRateColumnFieldName(fieldName: string): boolean {
    return fieldName.startsWith(FieldPath.nameof<LabEqRateTableMemberRow>("memberBaseRates") + "[") && 
      fieldName.endsWith("]." + FieldPath.nameof<MemberBaseRate>("totalRate"));
  }

  private styleFieldValue(row: ViewRow, value: any, fieldName: string, dataType: DataType): CssStyleOverride {
      let style: CssStyleOverride = undefined;
      if (LabEqRateTableViewRecManager.isTotalRateColumnFieldName(fieldName)) {
        style = new CssStyleOverride();
        style.borderLeftWidth = "thick";
        // can't get border left width working, lets try bold for a temprary solution 
        style.fontWeight = "700";
      }

      return style;
  }

  private formatFieldValue(
    dataItem: object,
    value: any,
    fieldName: string,
    dataType: DataType,
    formatString: string
  ): string {
    let text: string;
    const row = dataItem as LabEqRateTableMemberRow;
    const labEqRateTable = this.viewRecParent as LabEqRateTable;

    if (fieldName.startsWith(FieldPath.nameof<LabEqRateTableMemberRow>("memberUserRates"))) {
      let indexOfOpenBracket = fieldName.indexOf("[");
      let indexOfCloseBracket = fieldName.indexOf("]");
      if (indexOfOpenBracket > 0 && indexOfCloseBracket > indexOfOpenBracket) {
        let indexTextValue = fieldName.substring(indexOfOpenBracket+1, indexOfCloseBracket);
        let indexValue = parseInt(indexTextValue);
        let userRateColumn = labEqRateTable.userRateColumns[indexValue]; 
        // if (userRateColumn && userRateColumn.valueType == LabEqUserRateColumnType.Percent) {
        //     formatString = "P";
        // }
      }
    }

    // basic formatting
    text = FormatValue.format(dataItem, value, fieldName, dataType, formatString);

    return text;
  }

  public get orderFieldName(): string {
    return "";
  }

  public resolveToRecsAndField(
    entity: LabEqRateTableMemberRow,
    fieldName: string,
    recTypeIdTo: string
  ): { viewRecs: ViewRec[]; fieldName: string } {
    const entities: LabEqRateTableMemberRow[] = [];
    // let estimate: Estimate;
    const typeId = entity.typeId;

    if (recTypeIdTo === typeId) {
      entities.push(entity);
    }

    return { viewRecs: entities, fieldName: fieldName };
  }

  // One source is the grid
  public fieldWasChanged(
    entity: LabEqRateTableMemberRow,
    fieldName: string,
    newValue: any,
    changeMethod: ChangeMethod,
    isSettingsChanged?: boolean
  ): boolean {
    let trackableChangeUpdate: TrackableChangeUpdate;
    let saveChanges = true;

    const changedFieldNames: string[] = [];

    const oldValue = entity.getFieldValue(fieldName);
    entity.setFieldValue(fieldName, newValue);

    trackableChangeUpdate = entity.recalcOnFieldChange(fieldName, oldValue, newValue, isSettingsChanged);

    if (saveChanges && this.updateRateTableMember) {
      this.updateRateTableMember(entity);
    }

    if (trackableChangeUpdate) {
      this.trackableChangeHappened(trackableChangeUpdate);
      if (!(changeMethod == ChangeMethod.Undo || changeMethod == ChangeMethod.Redo)) {
        this.undoRedoStack.addChange(trackableChangeUpdate, this.uiContext);
      }
    }

    return true;
  }

  public fieldWasChangedTrackableChange(
    entity: LabEqRateTableMemberRow,
    trackableChangeUpdate: TrackableChangeUpdate,
    uiContext: object
  ): boolean {
    let calculateTotalsPage = true;
    const fieldName = trackableChangeUpdate.baseChangeFieldName;
    const changeMethod = trackableChangeUpdate.changeMethod;
    const newValue = FieldPath.getValueFromPropertyPath(trackableChangeUpdate.toValues, fieldName);

    const changedFieldNames: string[] = [];
    const fieldNamesFromChanges = FieldPath.getPropertyPathsFromObject(trackableChangeUpdate.toValues);
    fieldNamesFromChanges.forEach(elem => changedFieldNames.push(elem));

    changedFieldNames.push(fieldName);

    if (this.updateRateTableMember) {
      this.updateRateTableMember(entity);
    }

    if (trackableChangeUpdate) {
      this.trackableChangeHappened(trackableChangeUpdate);
      if (!(changeMethod == ChangeMethod.Undo || changeMethod == ChangeMethod.Redo)) {
        this.undoRedoStack.addChange(trackableChangeUpdate, uiContext ?? this.uiContext);
      }
    }

    return true;
  }  

  public getViewRecs(): ViewRec[] {
    let viewRecs: ViewRec[] = [];

    if (this.viewRecParent !== undefined) {
      viewRecs = this.viewRecParent.getAllChildren(this.viewRecTypeId);
    }

    return viewRecs;
  }

  // not sure if we will need this, actually
  createBlankItem(typeId: string, pseudo?: boolean): ViewRec | undefined {
    if (typeId != LabEqTypeId.RateTableMemberRowTypeId)
      return undefined;

    return new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), new LabEqTradeDto(), true);
  }

  rowWasDeleted(viewRec: LabEqRateTableMemberRow, changeMethod: ChangeMethod): boolean {
    const labEqRateTable = this.viewRecParent as LabEqRateTable;
    let viewRecTypeId = LabEqTypeId.RateTableMemberRowTypeId;

    const trackableChangeDelete = new TrackableChangeDeleteRecord(viewRec, changeMethod);
    this.trackableChangeHappened(trackableChangeDelete);

    this.undoRedoStack.addChange(trackableChangeDelete, this.uiContext);

    return true;
  }


  public doUndoRedoFieldChange(uc: UndoableChangeField, isRedo: boolean, uiContext: object): boolean {
    // const labEqRateTable = this.viewRecParent as LabEqRateTable;
    // const valuesObject = isRedo ? uc.toValues : uc.fromValues;
    // const otherValuesObject = isRedo ? uc.fromValues : uc.toValues;

    // let fieldNamesFromChanges: string[];
    // let entity: {id: string};

    // const member = labEqRateTable.members.firstOrDefault(member => member.id === uc.idOfRecord);

    // const fieldNames = FieldPath.getPropertyPathsFromObject(valuesObject);
    // const fieldNamesOther = FieldPath.getPropertyPathsFromObject(otherValuesObject);
    // fieldNamesFromChanges = FieldUtils.combinePathArrays(fieldNames, fieldNamesOther);
    // fieldNamesFromChanges.forEach(fieldName => {
    //   let value = FieldPath.getValueFromPropertyPath(valuesObject, fieldName);
    //   member.setFieldValue(fieldName, value);
    // });

    // if (this.uiContextActiveComponent.component instanceof SpreadsheetComponent) {
    //   this.viewState.setSelectionByRowIdAndFieldName(member.id, uc.baseChangeFieldName);
    // }
    
    // entity = member;

    // if (entity) {
    //   const method = isRedo ? ChangeMethod.Redo : ChangeMethod.Undo;
    //   this.viewState.notifyFieldChanged(entity, LabEqTypeId.RateTableMemberRowTypeId, uc.baseChangeFieldName, method);
      
    //   const tcu = new TrackableChangeUpdate(
    //     uc.idOfRow,
    //     uc.idOfRecord,
    //     uc.typeIdOfRecord,
    //     uc.baseChangeFieldName
    //   );
    //   tcu.fromValues = otherValuesObject;
    //   tcu.toValues = valuesObject;
    //   tcu.changeMethod = method;

    //   this.trackableChangeHappened(tcu);
    //   //this.estimateDataAccess.updateItem(entity.typeId, entity, uc.baseChangeFieldName, tcu, method);
    //   this.undoRedoStack.entryUndone.emit({id: entity.id, fieldName: uc.baseChangeFieldName, method: method});
    // }

    return true;
  }

  // there is no undoable Add concept as yet
  public doUndoRedoAddChange(uc: UndoableChangeAddRecord, isRedo, uiContext: object): boolean {
    // const vrm = this.viewState.viewRecManager as LabEqRateTableViewRecManager;
    // const labEqRateTable = this.viewRecParent as LabEqRateTable;
    // const method = isRedo ? ChangeMethod.Redo : ChangeMethod.Undo;

    return true;
  }

  // there is no undoable Delete concept as yet
  public doUndoRedoDeleteChange(uc: UndoableChangeDeleteRecord, isRedo: boolean, uiContext: object): boolean {
    // const vrm = this.viewState.viewRecManager as LabEqRateTableViewRecManager;
    // const labEqRateTable = this.viewRecParent as LabEqRateTable;
    // const method = isRedo ? ChangeMethod.Redo : ChangeMethod.Undo;

    return true;
  }
/* add when needed
  public applyUiContext(uiContext: { components: { component: any; data: any }[] }) {
    if (uiContext && uiContext.components.length > 0) {
      const component0 = uiContext.components[0];
      if (component0.component instanceof LabEqRateTableComponent) {
        const estimateComponent = uiContext.components[0].component as LabEqRateTableComponent;
        if (uiContext.components.length > 1) {
          const component1 = uiContext.components[1];
          if (component1.component instanceof SpreadsheetComponent) {
            const currentViewId = this.viewState.getViewInfo()?.id;
            const newViewId = typeof (uiContext.components[0].data) == "string" ? uiContext.components[0].data : "";
            
            // if (currentViewId !== newViewId) 
            //     estimateComponent.changeView(newViewId, true);

            this.uiContextActiveComponent = component1;
          // } else if (component1.component instanceof ManageTotalsPageItemComponent) {
          //   const tpiId = component1.data;
          //   component0.component.selectedTotalsPageItemId = tpiId;
          //   component0.component.showManageTotalsPage = true;
          //   this.uiContextActiveComponent = component0;
          // } else if (component1.component instanceof EstimateInfoComponent) {
          //   estimateComponent.onPanelTooblarItem("estimateInfo");
          //   this.uiContextActiveComponent = component1;
          }
        }
      }
    }
  }
  */
}