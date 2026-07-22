import { TestBed } from '@angular/core/testing';
import { ModifyCellsCommand } from './modify-cells-command';
import {
  CommandState,
  ModalAdapter,
  SelectionCellRange,
  ViewColumnInfo,
  ViewGroupRow,
  ViewInfo,
  ViewInfoKeys,
  ViewRow,
  ViewSelection,
  ViewState,
} from '@hcworkspace/ecui/ui-common';
import { RepositoryByKey, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Estimate } from '../../../data/estimate';
import { EstimateItem, EstimateItemParentFooter } from '../../../data/estimate-item';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { ModalAdapterIds } from '../modal-adapter-ids';
import { ChangeMethod, DataType, FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import {
  ModifyCellsCellData,
  ModifyCellsConfirmResult,
  ModifyCellsNotAllowedError,
  ModifyCellsOperation,
  ModifyCellsState,
} from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';

describe('ModifyCellsCommand', () => {
  let subject: ModifyCellsCommand;
  let viewState = new ViewState();
  let modal = { show: () => {}, hide: () => {}, init: (data: any) => {} };
  let modal2 = { show: () => {}, hide: () => {}, init: (data: any) => {} };
  let undoRedoStack = new UndoRedoStack();
  let unitRepository: UnitRepository;
  let unitRepositoryByKey = new RepositoryByKey<UnitWithCode>('code');
  let translation: TranslocoService;
  let modifyCellsModalAdapter = new ModalAdapter(ModalAdapterIds.ModifyCells, modal);
  let errorMessageModalAdapter = new ModalAdapter(ModalAdapterIds.SimpleModal, modal2);
  let estimate = new Estimate('1', '1');
  const ei1 = new EstimateItem(estimate, '1');
  ei1.code = 'code';
  ei1.takeoffUnit = 'sqft';
  ei1.partNumber = '';
  const ei2 = new EstimateItem(estimate, '2');
  ei2.code = 'code';
  ei2.takeoffUnit = 'ft';
  ei2.partNumber = '';
  const unit1 = UnitWithCode.createBasic('ft', 'feet', 'Length', '');
  const unit2 = UnitWithCode.createBasic('sqft', 'suare feet', 'Area', '');
  const units = [unit1, unit2];
  const columnDescr = new ViewColumnInfo(EstimateItem.nameof('description'), 'Description', DataType.String);
  const columnPartNumber = new ViewColumnInfo(EstimateItem.nameof('partNumber'), 'Part Number', DataType.String);
  const columnMatUnit = new ViewColumnInfo(
    EstimateItem.nameof('costItemsByCode') + '.Material.unit',
    'Material Unit',
    DataType.String
  );
  const columnTQ = new ViewColumnInfo(EstimateItem.nameof('takeoffQuantity'), 'TakeoffQty', DataType.Number);
  const columnTU = new ViewColumnInfo(EstimateItem.nameof('takeoffUnit'), 'Takeoff Unit', DataType.String);
  const columnTQA = new ViewColumnInfo(
    EstimateItem.nameof('takeoffQuantityAdjusted'),
    'TakeoffQtyAdj',
    DataType.Number
  );
  const columnFormula = new ViewColumnInfo(EstimateItem.nameof('formulaName'), 'Formula Name', DataType.String);
  const row1 = new ViewRow(ei1);
  const row2 = new ViewGroupRow(ei2);
  const cell1 = { rowIndex: 0, colIndex: 0 };
  const cell2 = { rowIndex: 0, colIndex: 1 };
  let rows: ViewRow[] = [row1, row2];
  let columns = [columnDescr, columnTQ, columnTU, columnTQA, columnPartNumber, columnMatUnit];
  let cells = [cell1, cell2];
  let fieldInfos = columns.map((c) => new FieldInfo(c.fieldName, c.fieldDisplayName, c.dataType));

  columnDescr.maxLengthOrValue = 300;
  columnTU.maxLengthOrValue = 30;
  columnMatUnit.maxLengthOrValue = 30;
  columnPartNumber.maxLengthOrValue = 50;
  fieldInfos[0].maxLengthOrValue = 300;
  fieldInfos[2].maxLengthOrValue = 30;
  fieldInfos[4].maxLengthOrValue = 50;

  estimate.estimateItems.add(ei1);
  estimate.estimateItems.add(ei2);

  let estimateViewRecManager = new EstimateViewRecManager(
    undefined,
    EstimateItem.typeId,
    undefined,
    undefined,
    new UndoRedoStack()
  );
  estimateViewRecManager.viewRecParent = estimate;
  estimateViewRecManager.estimate = estimate;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    translation = TestBed.inject(TranslocoService);

    unitRepository = {
      getRepositoryByKey: () => {
        return unitRepositoryByKey;
      },
    } as UnitRepository;

    subject = new ModifyCellsCommand(viewState, undoRedoStack, unitRepository, translation, [
      modifyCellsModalAdapter,
      errorMessageModalAdapter,
    ]);
    subject.viewState.viewRecManager = estimateViewRecManager;

    columns = [columnDescr, columnTQ, columnTU, columnTQA, columnPartNumber, columnMatUnit];
    rows = [row1, row2];
    cells = [cell1, cell2];
  });

  describe('queryCommand', () => {
    it('should allow cells', () => {
      let state: CommandState = new CommandState();
      let selection = new ViewSelection();
      let viewInfo = new ViewInfo();
      selection.ranges = [SelectionCellRange.createCellSelection(1, 1)];
      jest.spyOn(viewState, 'getViewInfo').mockReturnValue(viewInfo);
      jest.spyOn(viewState, 'getSelection').mockReturnValue(selection);
      expect(subject.queryCommand(state)).toBe(true);
      expect(state.isDisabled).toBe(false);
    });

    it('should disallow totals page when TotalsPage view is active', () => {
      let state: CommandState = new CommandState();
      let selection = new ViewSelection();
      let viewInfo = new ViewInfo();
      viewInfo.key = ViewInfoKeys.TotalsPage;
      jest.spyOn(viewState, 'getViewInfo').mockReturnValue(viewInfo);
      jest.spyOn(viewState, 'getSelection').mockReturnValue(selection);
      const result = subject.queryCommand(state);
      expect(result).toBe(false);
      expect(state.isDisabled).toBe(true);
      expect(state.isHidden).toBe(true);
    });
  });

  describe('executeCommand', () => {
    it('should disallow rows', () => {
      let state: CommandState = new CommandState();
      let selection = new ViewSelection();
      let viewInfo = new ViewInfo();
      selection.ranges = [SelectionCellRange.createRowSelection(1, 1)];
      jest.spyOn(viewState, 'getViewInfo').mockReturnValue(viewInfo);
      jest.spyOn(viewState, 'getSelection').mockReturnValue(selection);
      expect(subject.queryCommand(state)).toBe(false);
      expect(state.isDisabled).toBe(true);
      expect(subject.executeCommand()).toBe(false);
    });
  });

  describe('loadModifyCellsState', () => {
    describe('column checks', () => {
      let modifyCellsState: ModifyCellsState;

      beforeEach(() => {
        jest.spyOn(viewState, 'getSelectedCellIndexes').mockReturnValue(cells);
        jest.spyOn(viewState, 'getRowAtIndex').mockImplementation((index) => {
          return rows[index];
        });
        jest.spyOn(viewState, 'columns', 'get').mockReturnValue(columns);
        modifyCellsState = new ModifyCellsState();
        row1.dataItem = ei1;
        row2.dataItem = ei2;
      });

      it('should detect error with string then number cell', () => {
        columns.clear();
        columns.push(columnDescr);
        columns.push(columnTQ);
        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.MixedDataTypes2);
      });

      it('should detect error with number then string cell', () => {
        columns.clear();
        columns.push(columnTQ);
        columns.push(columnDescr);
        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.MixedDataTypes1);
      });

      it('should detect error with locked column', () => {
        columns.clear();
        columns.push(columnTQ);
        columns.push(columnTQA);
        columnTQA.locked = true;
        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.LockedColumn);
        columnTQA.locked = false;
      });

      it('should detect error readOnly field', () => {
        columns.clear();
        columns.push(columnTQ);
        columns.push(columnTQA);
        fieldInfos[3].readOnly = true;
        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.ReadonlyCell);
        fieldInfos[3].readOnly = false;
      });

      it('should detect error with noneditable field', () => {
        columns.clear();
        columns.push(columnTQ);
        columns.push(columnTQA);
        fieldInfos[3].nonEditable = true;
        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.NonEditableCell);
        fieldInfos[3].nonEditable = false;
      });

      it('should detect error with disallowed field', () => {
        columns.clear();
        columns.push(columnDescr);
        columns.push(columnFormula);

        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.DisallowedCell);
      });

      it('should load string operations and maxLengthInputText when string columns selected', () => {
        columns.clear();
        columns.push(columnDescr);
        columns.push(columnPartNumber);

        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(modifyCellsState.operations.includes(ModifyCellsOperation.PrefixText)).toBe(true);
        expect(modifyCellsState.operations.includes(ModifyCellsOperation.PostfixText)).toBe(true);
        expect(modifyCellsState.operations.includes(ModifyCellsOperation.Replace)).toBe(true);
        expect(modifyCellsState.maxLengthInputText).toBe(
          Math.max(columnDescr.maxLengthOrValue, columnPartNumber.maxLengthOrValue)
        );
      });

      it('should load unit operations when unit columns selected', () => {
        columns.clear();
        columns.push(columnTU);
        columns.push(columnMatUnit);

        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(modifyCellsState.operations.length).toBe(1);
        expect(modifyCellsState.operations[0]).toBe(ModifyCellsOperation.Replace);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.None);
      });

      it('should load unit operations failed', () => {
        columns.clear();
        columns.push(columnDescr);
        columns.push(columnTU);

        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.MixedDataTypesUnit);
      });

      it('should load number operations', () => {
        columns.clear();
        columns.push(columnTQ);
        columns.push(columnTQA);

        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(modifyCellsState.operations.includes(ModifyCellsOperation.MultiplyBy)).toBe(true);
      });

      it('should populate selectedCells with modifiable cells when number columns selected', () => {
        columns.clear();
        columns.push(columnTQ);
        columns.push(columnTQA);

        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(modifyCellsState.selectedCells.length).toBe(2);
      });

      it('should skip out of range cells', () => {
        cell1.colIndex = 100;
        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(modifyCellsState.selectedCells.length).toBe(1);
        cell1.colIndex = 0;
      });
    });

    describe('row checks', () => {
      let modifyCellsState: ModifyCellsState;

      beforeEach(() => {
        row1.dataItem = ei1;
        row2.dataItem = ei2;
        rows = [row1, row2];

        jest.spyOn(viewState, 'getSelectedCellIndexes').mockReturnValue(cells);
        jest.spyOn(viewState, 'getRowAtIndex').mockImplementation((index) => {
          return rows[index];
        });
        jest.spyOn(viewState, 'columns', 'get').mockReturnValue(columns);
        modifyCellsState = new ModifyCellsState();
      });

      it('should skip parent footers', () => {
        row1.dataItem = new EstimateItemParentFooter(estimate, '444');
        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(modifyCellsState.selectedCells.length).toBe(0);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.NoModifiableCells);
      });

      it('should skip non-data rows when row has no data item', () => {
        rows = [ViewRow.createEmptyBottomRow(), row2];
        subject.loadModifyCellsState(modifyCellsState, fieldInfos, units);
        expect(modifyCellsState.selectedCells.length).toBe(0);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.NoModifiableCells);
      });
    });
  });

  describe('processModifyOperation', () => {
    describe('number', () => {
      let selectedCells: ModifyCellsCellData[];

      beforeEach(() => {
        row1.dataItem = ei1;
        row2.dataItem = ei2;
        rows = [row1, row2];

        jest.spyOn(viewState, 'getRowAtIndex').mockImplementation((index) => {
          return rows[index];
        });
        selectedCells = [];
      });

      it('should applyUserChange the change when AddPercentage is applied to a number cell', () => {
        const spy = jest.spyOn(viewState, 'applyUserChange');
        const cellData = new ModifyCellsCellData(0, 0, fieldInfos[1]);
        cellData.value = 100;
        selectedCells = [cellData];
        subject.processModifyOperation(selectedCells, DataType.Number, ModifyCellsOperation.AddPercentage, 10, false);
        expect(spy).toHaveBeenCalledWith(row1.dataItem, cellData.fieldName, expect.anything(), ChangeMethod.CellModify);
      });

      it('should applyUserChange the change and fix bad operation value', () => {
        const spy = jest.spyOn(viewState, 'applyUserChange');
        const cellData = new ModifyCellsCellData(0, 0, fieldInfos[1]);
        cellData.value = 5;
        selectedCells = [cellData];
        subject.processModifyOperation(selectedCells, DataType.Number, ModifyCellsOperation.Replace, 'bad', false);
        expect(spy).toHaveBeenCalledWith(row1.dataItem, cellData.fieldName, 0, ChangeMethod.CellModify);
      });

      it('should skip same old and new value and not applyUserChange the change', () => {
        const spy = jest.spyOn(viewState, 'applyUserChange');
        const cellData = new ModifyCellsCellData(0, 0, fieldInfos[1]);
        cellData.value = 10;
        selectedCells = [cellData];
        subject.processModifyOperation(selectedCells, DataType.Number, ModifyCellsOperation.Replace, 10, true);
        expect(spy).not.toHaveBeenCalled();
      });

      it('should skip empty cell and not applyUserChange the change', () => {
        const spy = jest.spyOn(viewState, 'applyUserChange');
        const cellData = new ModifyCellsCellData(0, 0, fieldInfos[1]);
        cellData.value = 0;
        selectedCells = [cellData];
        subject.processModifyOperation(selectedCells, DataType.Number, ModifyCellsOperation.AddPercentage, 10, true);
        expect(spy).not.toHaveBeenCalled();
      });
    });

    describe('String', () => {
      let selectedCells: ModifyCellsCellData[];

      beforeEach(() => {
        row1.dataItem = ei1;
        row2.dataItem = ei2;
        rows = [row1, row2];

        jest.spyOn(viewState, 'getRowAtIndex').mockImplementation((index) => {
          return rows[index];
        });
        selectedCells = [];
      });

      it('should applyUserChange the change', () => {
        const spy = jest.spyOn(viewState, 'applyUserChange');
        const cellData = new ModifyCellsCellData(0, 0, fieldInfos[0]);
        cellData.value = 'test';
        selectedCells = [cellData];
        subject.processModifyOperation(
          selectedCells,
          DataType.String,
          ModifyCellsOperation.PostfixText,
          '_post',
          false
        );
        expect(spy).toHaveBeenCalledWith(row1.dataItem, cellData.fieldName, 'test_post', ChangeMethod.CellModify);
      });

      it('should applyUserChange the change and fix bad operation value', () => {
        const spy = jest.spyOn(viewState, 'applyUserChange');
        const cellData = new ModifyCellsCellData(0, 0, fieldInfos[0]);
        cellData.value = 'test';
        selectedCells = [cellData];
        subject.processModifyOperation(selectedCells, DataType.String, ModifyCellsOperation.Replace, 5, false);
        expect(spy).toHaveBeenCalledWith(row1.dataItem, cellData.fieldName, '', ChangeMethod.CellModify);
      });

      it('should skip same old and new value and not applyUserChange when skipEmptyCells is true and value matches replacement', () => {
        const spy = jest.spyOn(viewState, 'applyUserChange');
        const cellData = new ModifyCellsCellData(0, 0, fieldInfos[0]);
        cellData.value = '';
        selectedCells = [cellData];
        subject.processModifyOperation(selectedCells, DataType.String, ModifyCellsOperation.Replace, 'new', true);
        expect(spy).not.toHaveBeenCalled();
      });

      it('should skip empty cell and not applyUserChange when skipEmptyCells is true and value is empty string', () => {
        const spy = jest.spyOn(viewState, 'applyUserChange');
        const cellData = new ModifyCellsCellData(0, 0, fieldInfos[0]);
        cellData.value = '';
        selectedCells = [cellData];
        subject.processModifyOperation(selectedCells, DataType.String, ModifyCellsOperation.PostfixText, '_post', true);
        expect(spy).not.toHaveBeenCalled();
      });
    });
  });

  describe('showModifyModal', () => {
    let spyShow;
    let spyHide;

    beforeEach(() => {
      spyShow = jest.spyOn(modifyCellsModalAdapter, 'show');
      spyHide = jest.spyOn(modifyCellsModalAdapter, 'hide');
      subject.modifyCellsState = new ModifyCellsState();
    });

    it('should showModifyModal', () => {
      subject.showModifyModal();
      expect(spyShow).toHaveBeenCalled();
    });

    it('should set up initial operation for strings', () => {
      subject.modifyCellsState.dataType = DataType.String;
      subject.defaultOperationForStrings = ModifyCellsOperation.PostfixText;
      subject.showModifyModal();
      expect(subject.modifyCellsState.operation).toBe(ModifyCellsOperation.PostfixText);
    });

    it('should set up initial operation for numbers', () => {
      subject.modifyCellsState.dataType = DataType.Number;
      subject.defaultOperationForNumbers = ModifyCellsOperation.MultiplyBy;
      subject.showModifyModal();
      expect(subject.modifyCellsState.operation).toBe(ModifyCellsOperation.MultiplyBy);
    });

    it('should confirmClicked for numbers', () => {
      subject.modifyCellsState.dataType = DataType.Number;
      subject.showModifyModal();
      let result = new ModifyCellsConfirmResult(ModifyCellsOperation.AddPercentage, 0, false);
      subject.modifyCellsModalAdapter.confirmClicked(result);
      expect(subject.defaultOperationForNumbers).toBe(ModifyCellsOperation.AddPercentage);
      expect(spyHide).toHaveBeenCalled();
    });

    it('should confirmClicked for strings', () => {
      subject.modifyCellsState.dataType = DataType.String;
      subject.showModifyModal();
      let result = new ModifyCellsConfirmResult(ModifyCellsOperation.PrefixText, '', false);
      subject.modifyCellsModalAdapter.confirmClicked(result);
      expect(subject.defaultOperationForStrings).toBe(ModifyCellsOperation.PrefixText);
      expect(spyHide).toHaveBeenCalled();
    });

    it('should cancelClicked for strings', () => {
      subject.modifyCellsState.dataType = DataType.String;
      subject.showModifyModal();
      subject.modifyCellsModalAdapter.cancelClicked();
      expect(spyHide).toHaveBeenCalled();
    });
  });

  describe('showCantModifyModal', () => {
    let spyShow;

    beforeEach(() => {
      spyShow = jest.spyOn(errorMessageModalAdapter, 'show');
    });

    it('should showCantModifyModal', () => {
      subject.showCantModifyModal();
      expect(spyShow).toHaveBeenCalled();
    });
  });
});
