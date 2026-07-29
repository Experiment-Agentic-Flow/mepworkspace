import { FieldPath, TrackableChangeUpdate, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import {
  ChangeMethod,
  ChangeType,
  UndoableChangeAddRecord,
  UndoableChangeDeleteRecord,
  UndoableChangeField,
} from '@hcworkspace/ecui/utils-common-model';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { ViewState } from '@hcworkspace/ecui/ui-common';
import { ItemLookupTableViewRecManager } from './item-lookup-table-viewrec-manager';
import { ItemLookupTable } from './item-lookup-table';
import { ItemLookupTableRow } from './item-lookup-table-row';
import { ItemLookupTableVariableCell } from './item-lookup-table-variable-cell';
import { ItemLookupTableItemCell } from './item-lookup-table-item-cell';
import { ItemLookupTableComponent } from './item-lookup-table.component';
import { SpreadsheetComponent } from '@hcworkspace/ecui/shared/spreadsheet/feature';

describe(ItemLookupTableViewRecManager.name, () => {
  let itemLookupTableViewRecManager: ItemLookupTableViewRecManager;
  let itemLookupTable: ItemLookupTable;
  let viewState = new ViewState();
  let undoRedoStack = new UndoRedoStack();
  let translation;
  let row0 = new ItemLookupTableRow();
  let row1 = new ItemLookupTableRow();

  beforeEach(() => {
    jest.restoreAllMocks();
    row0.id = '0';
    row1.id = '1';
    row0.itemCell = new ItemLookupTableItemCell('item1', 'code 1', 'Item 1');
    row0.variableCells = [];
    const vc0 = new ItemLookupTableVariableCell();
    vc0.setChoiceCode(123.456);
    vc0.choiceName = 'choice name';
    vc0.variableName = 'variable 1';
    row0.variableCells[0] = vc0;
    itemLookupTable = new ItemLookupTable();
    itemLookupTable.tableRows.push(row0);
    itemLookupTable.tableRows.push(row1);
    itemLookupTableViewRecManager = new ItemLookupTableViewRecManager(
      viewState,
      ItemLookupTableRow.typeId,
      translation,
      undoRedoStack
    );
    itemLookupTableViewRecManager.viewRecParent = itemLookupTable;
  });

  describe('created', () => {
    it('should be created', () => {
      expect(itemLookupTableViewRecManager).toBeTruthy();
    });
  });

  describe('createBlankItem', () => {
    it('should returned undefined for createBlankItem', () => {
      let blank = itemLookupTableViewRecManager.createBlankItem(ItemLookupTableRow.typeId);
      expect(blank).toBeFalsy();
    });
  });

  describe('resolveToRecsAndField', () => {
    it('should resolveToRecsAndField', () => {
      const recs = itemLookupTableViewRecManager.getViewRecs() as ItemLookupTableRow[];
      const item = recs[0];

      let resolved = itemLookupTableViewRecManager.resolveToRecsAndField(item, 'anything', ItemLookupTableRow.typeId);
      expect(resolved.viewRecs.length).toBeGreaterThan(0);

      resolved = itemLookupTableViewRecManager.resolveToRecsAndField(item, 'anything', 'some-other-typeId');
      expect(resolved.viewRecs.length).toBe(0);
    });

    it('should resolveToRecsAndField', () => {
      const recs = itemLookupTableViewRecManager.getViewRecs() as ItemLookupTableRow[];
      const item = recs[0];

      let resolved = itemLookupTableViewRecManager.resolveToRecsAndField(item, 'anything', ItemLookupTableRow.typeId);
      expect(resolved.viewRecs.length).toBeGreaterThan(0);

      resolved = itemLookupTableViewRecManager.resolveToRecsAndField(item, 'anything', 'some-other-typeId');
      expect(resolved.viewRecs.length).toBe(0);
    });
  });

  describe('formatFieldValue', () => {
    it('should formatFieldValue', () => {
      const recs = itemLookupTableViewRecManager.getViewRecs() as ItemLookupTableRow[];
      const item = recs[0];

      let resolved = itemLookupTableViewRecManager.fieldValueSetter(item, 'name', 'hello');
      expect(resolved).toBeTruthy();
    });

    it('should formatFieldValue a simple value', () => {
      const recs = itemLookupTableViewRecManager.getViewRecs() as ItemLookupTableRow[];
      const item = recs[0];

      let path = FieldPath.nameof<ItemLookupTableRow>('variableCells') + '[0]';
      let text = itemLookupTableViewRecManager.fieldValueFormatter(
        item,
        item.variableCells[0],
        path,
        DataType.Object,
        '',
        []
      );
      expect(text).toBe('123.456 - choice name');
    });
  });

  describe('setFieldvalue', () => {
    it('should setFieldvalue', () => {
      const recs = itemLookupTableViewRecManager.getViewRecs() as ItemLookupTableRow[];
      const item = recs[0];

      let resolved = itemLookupTableViewRecManager.fieldValueSetter(item, 'name', 'hello');
      expect(resolved).toBeTruthy();
    });
  });

  describe('copyFieldValue', () => {
    it('should copyFieldValue', () => {
      const recs = itemLookupTableViewRecManager.getViewRecs() as ItemLookupTableRow[];
      const itemFrom = recs[0];
      const itemTo = recs[1];

      let something = itemLookupTableViewRecManager.fieldValueCopier(itemFrom, itemTo, 'id');
      expect(something).toBeTruthy();
      expect(something.id).toBe(itemFrom.id);
    });
  });

  describe('fieldWasChanged', () => {
    it('should fieldWasChanged', () => {
      const recs = itemLookupTableViewRecManager.getViewRecs() as ItemLookupTableRow[];
      let item = recs[0];
      let resolved = itemLookupTableViewRecManager.fieldWasChanged(
        item,
        FieldPath.nameof<ItemLookupTableRow>('id'),
        'hello',
        ChangeMethod.CellEdit
      );
      expect(resolved).toBeTruthy();
    });

    it('should not save changes while a batch is open', () => {
      const saveSpy = jest.fn();
      itemLookupTableViewRecManager.saveChanges = saveSpy;
      itemLookupTableViewRecManager.batchChanges = 1;
      const item = itemLookupTable.tableRows[0];

      itemLookupTableViewRecManager.fieldWasChanged(item, 'id', 'hello', ChangeMethod.CellEdit);

      expect(saveSpy).not.toHaveBeenCalled();
    });

    it('should skip the undo stack for Undo/Redo change methods', () => {
      const item = itemLookupTable.tableRows[0];
      const addChangeSpy = jest.spyOn(undoRedoStack, 'addChange');

      itemLookupTableViewRecManager.fieldWasChanged(item, 'id', 'hello', ChangeMethod.Undo);

      expect(addChangeSpy).not.toHaveBeenCalled();
    });
  });

  describe('fieldWasChangedTrackableChange', () => {
    it('should fieldWasChangedTrackableChange', () => {
      const recs = itemLookupTableViewRecManager.getViewRecs() as ItemLookupTableRow[];
      let item = recs[0];
      const trackableChangeUpdate = new TrackableChangeUpdate(
        item.id,
        item.id,
        ItemLookupTableRow.typeId,
        'code',
        'CARP',
        'CARP2'
      );
      trackableChangeUpdate.changeMethod = ChangeMethod.CellEdit;

      let change = itemLookupTableViewRecManager.fieldWasChangedTrackableChange(item, trackableChangeUpdate, undefined);
      expect(change).toBeTruthy();
    });

    it('should not save while a batch is open and should skip the undo stack on Undo', () => {
      itemLookupTableViewRecManager.batchChanges = 1;
      const saveSpy = jest.fn();
      itemLookupTableViewRecManager.saveChanges = saveSpy;
      const addChangeSpy = jest.spyOn(undoRedoStack, 'addChange');
      const item = itemLookupTable.tableRows[0];
      const tcu = new TrackableChangeUpdate(item.id, item.id, ItemLookupTableRow.typeId, 'code', 'A', 'B');
      tcu.changeMethod = ChangeMethod.Undo;

      const result = itemLookupTableViewRecManager.fieldWasChangedTrackableChange(item, tcu, {});

      expect(result).toBe(true);
      expect(saveSpy).not.toHaveBeenCalled();
      expect(addChangeSpy).not.toHaveBeenCalled();
    });
  });

  describe('Coverage', () => {
    it('Coverage', () => {
      const rec = itemLookupTable.tableRows[0];

      itemLookupTableViewRecManager.rowWasDeleted(rec, ChangeMethod.RowDelete);
      itemLookupTableViewRecManager.batchChangeBegin(ChangeType.Update, ChangeMethod.Edit);
      itemLookupTableViewRecManager.batchChangeEnd(ChangeType.Update, ChangeMethod.Edit);

      //itemLookupTableViewRecManager.fieldValueStyler(undefined, "", "", DataType.String);
      itemLookupTableViewRecManager.doUndoRedoFieldChange(
        { idOfRecord: rec.id, toValues: {}, fromValues: {}, baseChangeFieldName: 'id:' } as UndoableChangeField,
        false,
        undefined
      );
      itemLookupTableViewRecManager.doUndoRedoAddChange({} as UndoableChangeAddRecord, false, undefined);
      itemLookupTableViewRecManager.doUndoRedoDeleteChange(
        { idOfRecord: rec.id } as UndoableChangeDeleteRecord,
        false,
        undefined
      );
    });
  });

  describe('orderFieldName', () => {
    it('should return an empty string', () => {
      expect(itemLookupTableViewRecManager.orderFieldName).toBe('');
    });
  });

  describe('doUndoRedoFieldChange selection', () => {
    it('should set the spreadsheet selection when the active component is a SpreadsheetComponent', () => {
      const rec = itemLookupTable.tableRows[0];
      itemLookupTableViewRecManager.uiContextActiveComponent = {
        component: Object.create(SpreadsheetComponent.prototype),
        data: null,
      };
      const setSelectionSpy = jest.spyOn(viewState, 'setSelectionByRowIdAndFieldName').mockImplementation(() => true);

      const result = itemLookupTableViewRecManager.doUndoRedoFieldChange(
        {
          idOfRow: rec.id,
          idOfRecord: rec.id,
          typeIdOfRecord: ItemLookupTableRow.typeId,
          baseChangeFieldName: 'id',
          toValues: { id: 'x' },
          fromValues: { id: rec.id },
        } as unknown as UndoableChangeField,
        true,
        {}
      );

      expect(setSelectionSpy).toHaveBeenCalledWith(rec.id, 'id');
      expect(result).toBe(true);
    });

    it('should not throw when the change targets a row id that no longer exists', () => {
      const uc = {
        idOfRow: 'x',
        idOfRecord: 'row-id-that-was-regenerated-away',
        typeIdOfRecord: ItemLookupTableRow.typeId,
        baseChangeFieldName: 'itemCell',
        toValues: {},
        fromValues: {},
      } as UndoableChangeField;

      expect(() => itemLookupTableViewRecManager.doUndoRedoFieldChange(uc, false, undefined)).not.toThrow();
    });

    it('should return true (no-op) when the target row id no longer exists', () => {
      const uc = {
        idOfRow: 'x',
        idOfRecord: 'missing',
        typeIdOfRecord: ItemLookupTableRow.typeId,
        baseChangeFieldName: 'itemCell',
        toValues: {},
        fromValues: {},
      } as unknown as UndoableChangeField;

      expect(itemLookupTableViewRecManager.doUndoRedoFieldChange(uc, false, {})).toBe(true);
    });
  });

  describe('fieldValueGetter', () => {
    it('should delegate to row.getFieldValue', () => {
      const item = itemLookupTable.tableRows[0];
      const spy = jest.spyOn(item, 'getFieldValue');

      const value = itemLookupTableViewRecManager.fieldValueGetter(item, 'id');

      expect(spy).toHaveBeenCalledWith('id');
      expect(value).toBe(item.id);
    });
  });

  describe('fieldChangeCheckerAllowed', () => {
    it('should delegate to row.fieldChangeAllowed', () => {
      const item = itemLookupTable.tableRows[0];
      const spy = jest.spyOn(item, 'fieldChangeAllowed').mockReturnValue(true);

      const allowed = itemLookupTableViewRecManager.fieldChangeCheckerAllowed(item, 'id', ChangeMethod.CellEdit);

      expect(spy).toHaveBeenCalledWith('id', ChangeMethod.CellEdit);
      expect(allowed).toBe(true);
    });
  });

  describe('doBatchChangeEnd', () => {
    it('should not save when there is no open batch', () => {
      const saveSpy = jest.fn();
      itemLookupTableViewRecManager.saveChanges = saveSpy;
      // batchChanges starts at 0 -> the `if (this.batchChanges)` guard is false
      itemLookupTableViewRecManager.batchChangeEnd(ChangeType.Update, ChangeMethod.Edit);

      expect(saveSpy).not.toHaveBeenCalled();
    });
  });

  describe('batch block markers during undo/redo replay', () => {
    it('should push block markers for a normal (non-replay) batch change', () => {
      const startSpy = jest.spyOn(undoRedoStack, 'startBlock');
      const endSpy = jest.spyOn(undoRedoStack, 'endBlock');

      itemLookupTableViewRecManager.batchChangeBegin(ChangeType.Update, ChangeMethod.CellFillDown);
      itemLookupTableViewRecManager.batchChangeEnd(ChangeType.Update, ChangeMethod.CellFillDown);

      expect(startSpy).toHaveBeenCalledTimes(1);
      expect(endSpy).toHaveBeenCalledTimes(1);
    });

    it('should not push block markers while replaying an Undo (avoids corrupting the stack)', () => {
      const startSpy = jest.spyOn(undoRedoStack, 'startBlock');
      const endSpy = jest.spyOn(undoRedoStack, 'endBlock');

      itemLookupTableViewRecManager.batchChangeBegin(ChangeType.Update, ChangeMethod.Undo);
      itemLookupTableViewRecManager.batchChangeEnd(ChangeType.Update, ChangeMethod.Undo);

      expect(startSpy).not.toHaveBeenCalled();
      expect(endSpy).not.toHaveBeenCalled();
    });

    it('should not push block markers while replaying a Redo (avoids corrupting the stack)', () => {
      const startSpy = jest.spyOn(undoRedoStack, 'startBlock');
      const endSpy = jest.spyOn(undoRedoStack, 'endBlock');

      itemLookupTableViewRecManager.batchChangeBegin(ChangeType.Update, ChangeMethod.Redo);
      itemLookupTableViewRecManager.batchChangeEnd(ChangeType.Update, ChangeMethod.Redo);

      expect(startSpy).not.toHaveBeenCalled();
      expect(endSpy).not.toHaveBeenCalled();
    });
  });

  describe('getViewRecs', () => {
    it('should return an empty list when there is no view-rec parent', () => {
      itemLookupTableViewRecManager.viewRecParent = undefined;
      expect(itemLookupTableViewRecManager.getViewRecs()).toEqual([]);
    });
  });

  describe('applyUiContext', () => {
    it('should do nothing when uiContext is undefined', () => {
      itemLookupTableViewRecManager.applyUiContext(undefined as any);
      expect(itemLookupTableViewRecManager.uiContextActiveComponent).toBeUndefined();
    });

    it('should do nothing when components list is empty', () => {
      itemLookupTableViewRecManager.applyUiContext({ components: [] });
      expect(itemLookupTableViewRecManager.uiContextActiveComponent).toBeUndefined();
    });

    it('should not set an active component when the first component is not an ItemLookupTableComponent', () => {
      itemLookupTableViewRecManager.applyUiContext({ components: [{ component: {}, data: null }] });
      expect(itemLookupTableViewRecManager.uiContextActiveComponent).toBeUndefined();
    });

    it('should not set an active component when only the ItemLookupTableComponent is present', () => {
      const ilt = Object.create(ItemLookupTableComponent.prototype);
      itemLookupTableViewRecManager.applyUiContext({ components: [{ component: ilt, data: null }] });
      expect(itemLookupTableViewRecManager.uiContextActiveComponent).toBeUndefined();
    });

    it('should set the spreadsheet as the active component when both ItemLookupTableComponent and SpreadsheetComponent are present', () => {
      const ilt = Object.create(ItemLookupTableComponent.prototype);
      const spreadsheetCtx = { component: Object.create(SpreadsheetComponent.prototype), data: null };
      itemLookupTableViewRecManager.applyUiContext({
        components: [{ component: ilt, data: null }, spreadsheetCtx],
      });
      expect(itemLookupTableViewRecManager.uiContextActiveComponent).toBe(spreadsheetCtx);
    });

    it('should not set an active component when the second component is not a SpreadsheetComponent', () => {
      const ilt = Object.create(ItemLookupTableComponent.prototype);
      itemLookupTableViewRecManager.applyUiContext({
        components: [
          { component: ilt, data: null },
          { component: {}, data: null },
        ],
      });
      expect(itemLookupTableViewRecManager.uiContextActiveComponent).toBeUndefined();
    });
  });
});
