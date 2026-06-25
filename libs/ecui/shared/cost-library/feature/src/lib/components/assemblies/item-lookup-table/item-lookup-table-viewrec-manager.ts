import { Subject } from "rxjs";
import { AddSubtractZero, CssStyleOverride, UndoableViewRecManager, ViewState } from "@hcworkspace/ecui/ui-common";
import { ViewRec, ViewRecParent, ViewGroupRec, ViewRow } from "@hcworkspace/ecui/ui-common";
import { UndoRedoStack, FieldPath, FieldUtils, TrackableChange, TrackableChangeUpdate, FormatParse } from "@hcworkspace/ecui/utils-common";
import { 
  DataType,
  ChangeType, 
  ChangeMethod,
  UndoableChangeField,
  UndoableChangeAddRecord,
  UndoableChangeDeleteRecord,
  ValueToText
 } from '@hcworkspace/ecui/utils-common-model';
import { TranslocoService } from "@jsverse/transloco";
import { SpreadsheetComponent } from "@hcworkspace/ecui/shared/spreadsheet/feature";
import { ItemLookupTableComponent } from "./item-lookup-table.component";
import { ItemLookupTableRow } from "./item-lookup-table-row";
import { ItemLookupTable } from "./item-lookup-table";

export class ItemLookupTableViewRecManager implements UndoableViewRecManager {
  public fieldValueGetter: (dataItem: ItemLookupTableRow, fieldName: string) => any;
  public fieldValueSetter: (dataItem: ItemLookupTableRow, fieldName: string, value: any) => any;
  public fieldValueCopier: (dataItemDst: ItemLookupTableRow, dataItemSrc: ItemLookupTableRow, fieldName: string) => any;
  
  public fieldValueFormatter: (
    dataItem: object,
    value: any,
    fieldName: string,
    dataType: DataType,
    format: string,
    valueToTextMap: ValueToText[]
  ) => string;

  public fieldValueStyler: (row: ViewRow, value: any, fieldName: string, dataType: DataType) => CssStyleOverride;
  public fieldChangeCheckerRequiresRetotal: (dataItem: ItemLookupTableRow, fieldName: string) => boolean;
  public fieldChangeCheckerAllowed: (dataItem: ItemLookupTableRow, fieldName: string, changeMethod: ChangeMethod) => boolean;
  public recordTypeIdGetter: (dataItem: ItemLookupTableRow) => string;
  public recordDeleteCheckerAllowed: (dataItem: ItemLookupTableRow, changeMethod: ChangeMethod) => boolean;
  public orderOverride: (dataItem: ItemLookupTableRow, fieldNme: string, datType: DataType, value: any) => number;
  public viewGroupRecFactory: (forTotalize: boolean, params: any, optTemplateRec?: ViewRec) => ViewGroupRec;
  public batchChangeBegin: (type: ChangeType, method: ChangeMethod) => void;
  public batchChangeEnd: (type: ChangeType, method: ChangeMethod, completed?: (count: number, changeType: ChangeType) => void) => void;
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
  
  public saveChanges = () => {};

  public batchChanges = 0;

  public trackableChangeHappenedSubject = new Subject<TrackableChange>();
  // Subject is derived from Observable, so why convert it to latter?
  public trackableChangeHappened$ = this.trackableChangeHappenedSubject.asObservable();

  constructor(
    public viewState: ViewState,
    public viewRecTypeId: string,
    public translation: TranslocoService,
    public undoRedoStack: UndoRedoStack
  ) {
    this.fieldValueCopier = (dataItemDst: ItemLookupTableRow, dataItemSrc: ItemLookupTableRow, fieldName: string) => dataItemDst.copyFieldValue(dataItemSrc, fieldName);
    this.fieldValueSetter = (dataItem: ItemLookupTableRow, fieldName: string, value: any) => dataItem.setFieldValue(fieldName, value);
    this.fieldValueGetter = (dataItem: ItemLookupTableRow, fieldName: string) => dataItem.getFieldValue(fieldName);
    this.fieldChangeCheckerAllowed = (dataItem: ItemLookupTableRow, fieldName: string, changeMethod: ChangeMethod) => dataItem.fieldChangeAllowed(fieldName, changeMethod);
    this.batchChangeBegin = (arg1, arg2) => this.doBatchChangeBegin(arg1, arg2);
    this.batchChangeEnd = (arg1, arg2, arg3) => this.doBatchChangeEnd(arg1, arg2, arg3);
    this.fieldValueFormatter = (dataItem, value, fieldName, dataType, formatString, valueToTextMap) => this.formatFieldValue(dataItem, value, fieldName, dataType, formatString, valueToTextMap);
  }

  private doBatchChangeBegin(type: ChangeType, method: ChangeMethod): void {
    this.batchChanges++;
    // Undo/Redo replay re-applies an existing block; it must not record new
    // block markers onto the undo stack. startBlock/endBlock assume the cursor
    // is at the top of the stack, but during replay it sits in the middle
    // (index < length), so pushing markers here would corrupt the stack and
    // break subsequent redo. This mirrors the Undo/Redo guard around addChange.
    // Same behavior as in EstimateViewRecManager
    if (!(method === ChangeMethod.Undo || method === ChangeMethod.Redo)) {
      this.undoRedoStack.startBlock(this.uiContext, type, method);
    }
  }

  private doBatchChangeEnd(type: ChangeType, method: ChangeMethod, completed?: (count: number, changeType: ChangeType) => void): void {
    // Same behavior as in EstimateViewRecManager
    if (!(method === ChangeMethod.Undo || method === ChangeMethod.Redo)) {
      this.undoRedoStack.endBlock();
    }
    if (this.batchChanges) {
      this.batchChanges--;
      this.saveChanges();
    }
  }

  trackableChangeHappened(trackableChange: TrackableChange) {
    this.trackableChangeHappenedSubject.next(trackableChange);
  }

  public formatFieldValue(
    dataItem: object,
    value: { title: string },
    fieldName: string,
    dataType: DataType,
    formatString: string,
    valueToTextMap: ValueToText[]
  ): string {
    // all the spreadsheet cells have title properties for displaying their data
    return value.title;
  }

  public get orderFieldName(): string {
    return "";
  }

  public resolveToRecsAndField(
    entity: ItemLookupTableRow,
    fieldName: string,
    recTypeIdTo: string
  ): { viewRecs: ViewRec[]; fieldName: string } {
    const entities: ItemLookupTableRow[] = [];
    const typeId = entity.typeId;

    if (recTypeIdTo === typeId) {
      entities.push(entity);
    }

    return { viewRecs: entities, fieldName: fieldName };
  }

  public fieldWasChanged(
    entity: ItemLookupTableRow,
    fieldName: string,
    newValue: any,
    changeMethod: ChangeMethod,
  ): boolean {
    let trackableChangeUpdate: TrackableChangeUpdate;
    let saveChanges = !this.batchChanges;

    const oldValue = entity.getFieldValue(fieldName);
    entity.setFieldValue(fieldName, newValue);

    trackableChangeUpdate = entity.createTrackableChange(fieldName, oldValue, newValue);
    trackableChangeUpdate.changeMethod = changeMethod;

    if (saveChanges) {
      this.saveChanges();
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
    entity: ItemLookupTableRow,
    trackableChangeUpdate: TrackableChangeUpdate,
    uiContext: object
  ): boolean {
    const fieldName = trackableChangeUpdate.baseChangeFieldName;
    const changeMethod = trackableChangeUpdate.changeMethod;
    const changedFieldNames: string[] = [];
    const fieldNamesFromChanges = FieldPath.getPropertyPathsFromObject(trackableChangeUpdate.toValues);
    let saveChanges = !this.batchChanges;

    fieldNamesFromChanges.forEach(elem => changedFieldNames.push(elem));

    changedFieldNames.push(fieldName);

    if (saveChanges) {
      this.saveChanges();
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

  public doUndoRedoFieldChange(uc: UndoableChangeField, isRedo: boolean, uiContext: object): boolean {
    const itemLookupTable = this.viewRecParent as ItemLookupTable;
    const valuesObject = isRedo ? uc.toValues : uc.fromValues;
    const otherValuesObject = isRedo ? uc.fromValues : uc.toValues;
    let entity: {id: string};

    const itemLookupTableRow = itemLookupTable.tableRows.find(row => row.id === uc.idOfRecord);

    if (!itemLookupTableRow) {
      // The target row was regenerated away (e.g. a "Variables to use for Lookup" change
      // rebuilds the rows with fresh GUIDs). Treat a stale undo/redo target as a safe no-op
      // instead of dereferencing undefined.
      return true;
    }

    itemLookupTableRow.setFieldValue(uc.baseChangeFieldName, valuesObject[uc.baseChangeFieldName]);

    if (this.uiContextActiveComponent?.component instanceof SpreadsheetComponent) {
       this.viewState.setSelectionByRowIdAndFieldName(itemLookupTableRow.id, uc.baseChangeFieldName);
    }
    
    entity = itemLookupTableRow;

    if (entity) {
      const method = isRedo ? ChangeMethod.Redo : ChangeMethod.Undo;
      this.viewState.notifyFieldChanged(entity, ItemLookupTableRow.typeId, uc.baseChangeFieldName, method);
      
      const tcu = new TrackableChangeUpdate(
        uc.idOfRow,
        uc.idOfRecord,
        uc.typeIdOfRecord,
        uc.baseChangeFieldName
      );
      tcu.fromValues = otherValuesObject;
      tcu.toValues = valuesObject;
      tcu.changeMethod = method;

      this.trackableChangeHappened(tcu);
      this.saveChanges();
      this.undoRedoStack.entryUndone.emit({id: entity.id, fieldName: uc.baseChangeFieldName, method: method});
    }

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
    if (uiContext && uiContext.components.length > 0) {
      const component0 = uiContext.components[0];
      if (component0.component instanceof ItemLookupTableComponent) {
        const itemLookupTableComponent = uiContext.components[0].component as ItemLookupTableComponent;
        if (uiContext.components.length > 1) {
          const component1 = uiContext.components[1];
          if (component1.component instanceof SpreadsheetComponent) {
            this.uiContextActiveComponent = component1;
          }
        }
      }
    }
  }

  // not sure if we will need this, actually
  createBlankItem(typeId: string, pseudo?: boolean): ViewRec | undefined {
      return undefined;
  }

  rowWasDeleted(viewRec: ItemLookupTableRow, changeMethod: ChangeMethod): boolean {
    return false;
  }
}