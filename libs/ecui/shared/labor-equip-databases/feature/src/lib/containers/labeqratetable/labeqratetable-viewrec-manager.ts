import { Subject } from 'rxjs';
import {
  AddSubtractZero,
  CssStyleOverride,
  GroupRowFactory,
  UndoableViewRecManager,
  ViewRecManager,
  ViewState,
} from '@hcworkspace/ecui/ui-common';
import { ViewRec, ViewRecParent, ViewRow } from '@hcworkspace/ecui/ui-common';
import {
  UndoRedoStack,
  FormatValue,
  FieldPath,
  TrackableChange,
  TrackableChangeDeleteRecord,
  TrackableChangeUpdate,
} from '@hcworkspace/ecui/utils-common';
import {
  DataType,
  ChangeType,
  ChangeMethod,
  UndoableChangeField,
  UndoableChangeAddRecord,
  UndoableChangeDeleteRecord,
  ValueToText,
} from '@hcworkspace/ecui/utils-common-model';
import { TranslocoService } from '@jsverse/transloco';
import {
  LabEqRateTableMemberDto,
  LabEqTradeDto,
  MemberBaseRate,
  MemberUserRate,
  LabEqUserRateColumnType,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { LabEqRateTable, LabEqRateTableMemberRow, LabEqTypeId } from './lab-eq-rate-table';
import { ShowCustomColumnType } from './show-custom-column-type';

export class LabEqRateTableViewRecManager implements UndoableViewRecManager {
  public fieldValueGetter: (dataItem: object, fieldName: string) => any;
  public fieldValueSetter: (dataItem: object, fieldName: string, value: any) => any;
  public fieldValueCopier: (dataItemDst: object, dataItemSrc: object, fieldName: string) => any;

  public fieldValueFormatter: (
    dataItem: object,
    value: any,
    fieldName: string,
    dataType: DataType,
    format: string,
    valueToTextMap: ValueToText[]
  ) => string;

  public fieldValueStyler: (row: ViewRow, value: any, fieldName: string, dataType: DataType) => CssStyleOverride;
  public fieldChangeCheckerRequiresRetotal: (dataItem: object, fieldName: string) => boolean;
  public fieldChangeCheckerAllowed: (dataItem: object, fieldName: string, changeMethod: ChangeMethod) => boolean;
  public recordTypeIdGetter: (dataItem: object) => string;
  public recordDeleteCheckerAllowed: (dataItem: object, changeMethod: ChangeMethod) => boolean;
  public orderOverride: (dataItem: object, fieldName: string, dataType: DataType, value: any) => number;
  public viewGroupRecFactory: GroupRowFactory;
  public batchChangeBegin: (type: ChangeType, method: ChangeMethod) => void;
  public batchChangeEnd: (
    type: ChangeType,
    method: ChangeMethod,
    completed?: (count: number, changeType: ChangeType) => void
  ) => void;
  public viewGroupRecTotalsComplete: (dataItem: object, row: ViewRow) => void;
  public viewGroupRecAddSubtractZero: (toRecord: object, fromRecord: object, mode: AddSubtractZero) => void;
  public viewRowCreate: (record: object, index: number, allRecords: object[]) => ViewRow;

  public uiContext: { components: { component: object; data: any }[] };
  public uiContextActiveComponent: { component: object; data: any };
  public viewGroupRecFactoryParams: any;
  public descriptionOrNameFieldName: string;
  public viewRecParent: ViewRecParent | undefined;
  public totalingFieldNames: string[] = [];
  public totalsBarAdditionalFieldNames: string[] = [];

  public updateRateTableMember: (row: LabEqRateTableMemberRow | LabEqRateTableMemberRow[]) => void;

  // Synced from LabEqRateTableComponent whenever the radio-button changes
  public showCustomColumnType: ShowCustomColumnType = ShowCustomColumnType.Percent;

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
    this.inActiveEstimateItemStyle.fontStyle = 'italic';

    this.fieldValueCopier = (
      dataItemDst: LabEqRateTableMemberRow,
      dataItemSrc: LabEqRateTableMemberRow,
      fieldName: string
    ) => dataItemDst.copyFieldValue(dataItemSrc, fieldName);
    this.fieldValueSetter = (dataItem: LabEqRateTableMemberRow, fieldName: string, value: any) =>
      dataItem.setFieldValue(fieldName, value);
    this.fieldValueGetter = (dataItem: LabEqRateTableMemberRow, fieldName: string) => dataItem.getFieldValue(fieldName);
    this.fieldChangeCheckerAllowed = (
      dataItem: LabEqRateTableMemberRow,
      fieldName: string,
      changeMethod: ChangeMethod
    ) => dataItem.fieldChangeAllowed(fieldName, changeMethod);
    this.recordDeleteCheckerAllowed = (dataItem: LabEqRateTableMemberRow, changeMethod: ChangeMethod) => false;
    this.fieldChangeCheckerRequiresRetotal = (dataItem: LabEqRateTableMemberRow, fieldName: string) => false;
    this.batchChangeBegin = (type, method) => this.doBatchChangeBegin(type, method);
    this.batchChangeEnd = (type, method, completed) => this.doBatchChangeEnd(type, method, completed);
    this.fieldValueFormatter = (dataItem, value, fieldName, dataType, formatString, valueToTextMap) =>
      this.formatFieldValue(dataItem, value, fieldName, dataType, formatString, valueToTextMap);
    this.fieldValueStyler = (row, value, fieldName, dataType) => this.styleFieldValue(row, value, fieldName, dataType);
  }

  private doBatchChangeBegin(type: ChangeType, method: ChangeMethod): void {
    if (method != ChangeMethod.Undo && method != ChangeMethod.Redo) {
      this.undoRedoStack.startBlock(this.uiContext, type, method);
    }
  }

  private doBatchChangeEnd(
    type: ChangeType,
    method: ChangeMethod,
    completed?: (count: number, changeType: ChangeType) => void
  ): void {
    if (method != ChangeMethod.Undo && method != ChangeMethod.Redo) {
      this.undoRedoStack.endBlock();
    }
  }

  trackableChangeHappened(trackableChange: TrackableChange) {
    this.trackableChangeHappenedSubject.next(trackableChange);
  }

  static isTotalRateColumnFieldName(fieldName: string): boolean {
    return (
      fieldName.startsWith(FieldPath.nameof<LabEqRateTableMemberRow>('memberBaseRates') + '[') &&
      fieldName.endsWith('].' + FieldPath.nameof<MemberBaseRate>('totalRate'))
    );
  }

  private styleFieldValue(row: ViewRow, value: any, fieldName: string, dataType: DataType): CssStyleOverride {
    let style: CssStyleOverride = undefined;
    if (LabEqRateTableViewRecManager.isTotalRateColumnFieldName(fieldName)) {
      style = new CssStyleOverride();
      style.borderLeftWidth = 'thick';
      // can't get border left width working, lets try bold for a temprary solution
      style.fontWeight = '700';
    }

    return style;
  }

  private formatFieldValue(
    dataItem: object,
    value: any,
    fieldName: string,
    dataType: DataType,
    formatString: string,
    valueToTextMap: ValueToText[]
  ): string {
    let text: string;

    const row = dataItem as LabEqRateTableMemberRow;
    const labEqRateTable = this.viewRecParent as LabEqRateTable;

    if (fieldName.startsWith(FieldPath.nameof<LabEqRateTableMemberRow>('memberUserRates'))) {
      const indexOfOpenBracket = fieldName.indexOf('[');
      const indexOfCloseBracket = fieldName.indexOf(']');
      if (indexOfOpenBracket > 0 && indexOfCloseBracket > indexOfOpenBracket) {
        const indexValue = parseInt(fieldName.substring(indexOfOpenBracket + 1, indexOfCloseBracket));
        const userRateColumn = labEqRateTable?.userRateColumns?.[indexValue];

        if (userRateColumn?.valueType === LabEqUserRateColumnType.Percent) {
          const effectivePercent = (userRateColumn.value != null && userRateColumn.value !== 0)
            ? userRateColumn.value
            : value;

          if (this.showCustomColumnType === ShowCustomColumnType.Amount) {
            // Display the calculated dollar amount even though the bound field is `value`.
            // FormatValue.format uses the `value` argument directly for numeric types; fieldName is not re-read.
            const memberUserRate: MemberUserRate = row?.memberUserRates?.[indexValue];
            const amount = memberUserRate?.amount ?? 0;
            return FormatValue.format(dataItem, amount, fieldName, dataType, 'C2');
          } else {
            // Use the column's format string directly (e.g., 'P2:Z-' includes % and blanks zeros natively)
            return FormatValue.format(dataItem, effectivePercent, fieldName, dataType, formatString);
          }
        }
      }
    }

    // Default formatting for non-percent user rate columns and all other columns
    text = FormatValue.format(dataItem, value, fieldName, dataType, formatString);

    return text;
  }

  public get orderFieldName(): string {
    return '';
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

    const oldValue = entity.getFieldValue(fieldName);
    entity.setFieldValue(fieldName, newValue);

    trackableChangeUpdate = entity.recalcOnFieldChange(fieldName, oldValue, newValue, isSettingsChanged);

    if (saveChanges && this.updateRateTableMember && !isSettingsChanged) {
      this.updateRateTableMember(entity);
    } else {
      if (isSettingsChanged) {
        let memberRow = entity.labEqRateTable.memberRows.find((member) => !member.isNewItem);
        if (memberRow) {
          this.updateRateTableMember(memberRow);
        }
      }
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
    const fieldName = trackableChangeUpdate.baseChangeFieldName;
    const changeMethod = trackableChangeUpdate.changeMethod;

    const changedFieldNames: string[] = [];
    const fieldNamesFromChanges = FieldPath.getPropertyPathsFromObject(trackableChangeUpdate.toValues);
    fieldNamesFromChanges.forEach((elem) => changedFieldNames.push(elem));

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
    if (typeId != LabEqTypeId.RateTableMemberRowTypeId) {
      return undefined;
    }

    return new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), new LabEqTradeDto(), true);
  }

  rowWasDeleted(viewRec: LabEqRateTableMemberRow, changeMethod: ChangeMethod): boolean {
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

    // const member = labEqRateTable.members.find(member => member.id === uc.idOfRecord);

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
    return true;
  }

  // there is no undoable Delete concept as yet
  public doUndoRedoDeleteChange(uc: UndoableChangeDeleteRecord, isRedo: boolean, uiContext: object): boolean {
    return true;
  }

  public applyUiContext(uiContext: { components: { component: any; data: any }[] }) {
    /* add when needed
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
  */
  }
}
