import { TestBed } from '@angular/core/testing';
import { ModifyCellsCommand } from './modify-cells-command';
import { CommandState, ModalAdapter, SelectionCellRange, SnackbarService, ViewColumnInfo, ViewGroupRow, ViewInfo, ViewInfoKeys, ViewRow, ViewSelection, ViewState } from '@hcworkspace/ecui/ui-common';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Estimate } from '../../../data/Estimate';
import { EstimateItem, EstimateItemParentFooter } from '../../../data/EstimateItem';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { ModalAdapterIds } from '../modal-adapter-ids';
import { DataType, FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { ModifyCellsConfirmResult, ModifyCellsNotAllowedError, ModifyCellsOperation, ModifyCellsState } from '@hcworkspace/ecui/shared/spreadsheet/feature';

describe('ModifyCellsCommand', () => {
    let subject: ModifyCellsCommand;
    let viewState = new ViewState();
    let modal = { show: () => {}, hide: () => {}, init: (data: any) => {} };
    let modal2 = { show: () => {}, hide: () => {}, init: (data: any) => {} };
    let undoRedoStack = new UndoRedoStack();
    let snackbarService: SnackbarService;
    let translation: TranslocoService;
    let modifyCellsModalAdapter = new ModalAdapter(ModalAdapterIds.ModifyCells, modal);
    let errorMessageModalAdapter = new ModalAdapter(ModalAdapterIds.SimpleModal, modal2);
    let estimate = new Estimate("1", "1");
    const ei1 = new EstimateItem(estimate, '1');
    ei1.code = 'code';
    ei1.takeoffUnit = 'sqft';
    const ei2 = new EstimateItem(estimate, '2');
    ei2.code = 'code';
    ei2.takeoffUnit = 'sqft';

    const columnDescr = new ViewColumnInfo(EstimateItem.nameof("description"), "Description", DataType.String);
    const columnTQ = new ViewColumnInfo(EstimateItem.nameof("takeoffQuantity"), "TakeoffQty", DataType.Number);
    const columnTU = new ViewColumnInfo(EstimateItem.nameof("takeoffUnit"), "Takeoff Unit", DataType.String);
    const columnTQA = new ViewColumnInfo(EstimateItem.nameof("takeoffQuantityAdjusted"), "TakeoffQtyAdj", DataType.Number);
    const columnFormula = new ViewColumnInfo(EstimateItem.nameof("formulaName"), "Formula Name", DataType.String);
    const row1 = new ViewRow(ei1);
    const row2 = new ViewGroupRow(ei2);
    const cell1 = { rowIndex: 0, colIndex: 0 };
    const cell2 = { rowIndex: 0, colIndex: 1 };
    let rows: ViewRow[] = [row1, row2];
    let columns = [ columnDescr, columnTQ, columnTU, columnTQA];
    let cells = [cell1, cell2];    
    let fieldInfos = columns.map(c => new FieldInfo(c.fieldName, c.fieldDisplayName, c.dataType));

    columnDescr.maxLengthOrValue = 300;
    columnTU.maxLengthOrValue = 30;
    fieldInfos[0].maxLengthOrValue = 300;
    fieldInfos[2].maxLengthOrValue = 30;

    estimate.estimateItems.add(ei1);
    estimate.estimateItems.add(ei2);

    let estimateViewRecManager = new EstimateViewRecManager(undefined, EstimateItem.typeId, undefined, undefined, new UndoRedoStack());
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
                }
              }),
              TranslocoLocaleModule
            ],
        }).compileComponents();
      });

    beforeEach(() => {
      snackbarService = TestBed.inject(SnackbarService);
      translation = TestBed.inject(TranslocoService);
      subject = new ModifyCellsCommand(viewState, undoRedoStack, snackbarService, translation, [modifyCellsModalAdapter, errorMessageModalAdapter]);
      subject.viewState.viewRecManager = estimateViewRecManager;

      columns = [columnDescr, columnTQ, columnTU, columnTQA];
      rows = [row1, row2];
      cells = [cell1, cell2];
    });    

    describe("query and execute", () => {
      let state = new CommandState();
      let selection = new ViewSelection();
      let viewInfo = new ViewInfo();

      beforeEach(() => {      
        spyOn(viewState, "getViewInfo").and.returnValue(viewInfo);
        spyOn(viewState, "getSelection").and.returnValue(selection);
      });

      it ("should allow disallow rows", () => {
        selection.ranges = [SelectionCellRange.createRowSelection(1, 1)];
        expect(subject.queryCommand(state)).toBeFalse();
        expect(state.isDisabled).toBeTrue();
        expect(subject.executeCommand()).toBeFalse();
      });

      it ("should allow allow cells", () => {
        selection.ranges = [SelectionCellRange.createCellSelection(1, 1)];
        expect(subject.queryCommand(state)).toBeTrue();
        expect(state.isDisabled).toBeFalse();
        expect(subject.executeCommand()).toBeTrue();
      });

      it ("should disallow totals page", () => {
        state = new CommandState();
        state.isDisabled = false;
        viewInfo.key = ViewInfoKeys.TotalsPage;
        subject.queryCommand(state);
        expect(state.isDisabled).toBeTrue();
        expect(state.isHidden).toBeTrue();
      });   
    });   
    
    describe("loadModifyCellsState column checks", () => {
      let modifyCellsState: ModifyCellsState;

      beforeEach(() => {
        spyOn(viewState, "getSelectedCellIndexes").and.returnValue(cells);
        spyOn(viewState, "getRowAtIndex").and.callFake((index) => { return rows[index]})
        spyOnProperty(viewState, "columns").and.returnValue(columns);
        modifyCellsState = new ModifyCellsState();
        row1.dataItem = ei1;
        row2.dataItem = ei2;
      });

      it ("should detect error with string then number cell", () => {
        columns.clear();
        columns.push(columnDescr);
        columns.push(columnTQ);
        subject.loadModifyCellsState(modifyCellsState, fieldInfos);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.MixedDataTypes2);
      });

      it ("should detect error with number then string cell", () => {
        columns.clear();
        columns.push(columnTQ);
        columns.push(columnDescr);
        subject.loadModifyCellsState(modifyCellsState, fieldInfos);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.MixedDataTypes1);
      });


      it ("should detect error with locked column", () => {
        columns.clear();
        columns.push(columnTQ);
        columns.push(columnTQA);
        columnTQA.locked = true;
        subject.loadModifyCellsState(modifyCellsState, fieldInfos);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.LockedColumn);
        columnTQA.locked = false;        
      });

      it ("should detect error readOnly field", () => {
        columns.clear();
        columns.push(columnTQ);
        columns.push(columnTQA);
        fieldInfos[3].readOnly = true;
        subject.loadModifyCellsState(modifyCellsState, fieldInfos);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.ReadonlyCell);
        fieldInfos[3].readOnly = false;
      });

      it ("should detect error with noneditable field", () => {
        columns.clear();
        columns.push(columnTQ);
        columns.push(columnTQA);
        fieldInfos[3].nonEditable = true;
        subject.loadModifyCellsState(modifyCellsState, fieldInfos);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.NonEditableCell);
        fieldInfos[3].nonEditable = false;
      });

      it ("should detect error with disallowed field", () => {
        columns.clear();
        columns.push(columnDescr);
        columns.push(columnFormula);
  
        subject.loadModifyCellsState(modifyCellsState, fieldInfos);
        expect(subject.notAllowedError).toBe(ModifyCellsNotAllowedError.DisallowedCell);
      });

      it ("should load string operations and maxLengthInputText", () => {
        columns.clear();
        columns.push(columnDescr);
        columns.push(columnTU);
  
        subject.loadModifyCellsState(modifyCellsState, fieldInfos);
        expect(modifyCellsState.operations.includes(ModifyCellsOperation.PrefixText)).toBeTrue();
        expect(modifyCellsState.maxLengthInputText).toBe(Math.min(columnDescr.maxLengthOrValue, columnDescr.maxLengthOrValue));
      });      

      it ("should load number operations", () => {
        columns.clear();
        columns.push(columnTQ);
        columns.push(columnTQA);
  
        subject.loadModifyCellsState(modifyCellsState, fieldInfos);
        expect(modifyCellsState.operations.includes(ModifyCellsOperation.MultiplyBy)).toBeTrue();
      });      

      it ("should load number operations", () => {
        columns.clear();
        columns.push(columnTQ);
        columns.push(columnTQA);

        subject.loadModifyCellsState(modifyCellsState, fieldInfos);
        expect(modifyCellsState.selectedCells.length).toBe(2);
      });   

      it ("should skip out of range cells", () => {
        cell1.colIndex = 100;
        subject.loadModifyCellsState(modifyCellsState, fieldInfos);
        expect(modifyCellsState.selectedCells.length).toBe(1);
        cell1.colIndex = 0;
      });        
    });

    describe("loadModifyCellsState row checks", () => {
      let modifyCellsState: ModifyCellsState;

      beforeEach(() => {
        row1.dataItem = ei1;
        row2.dataItem = ei2;
        rows = [row1, row2];        

        spyOn(viewState, "getSelectedCellIndexes").and.returnValue(cells);
        spyOn(viewState, "getRowAtIndex").and.callFake((index) => { return rows[index]})
        spyOnProperty(viewState, "columns").and.returnValue(columns);
        modifyCellsState = new ModifyCellsState();
      });

      it ("should skip parent footers", () => {
        row1.dataItem = new EstimateItemParentFooter(estimate, "444");
        subject.loadModifyCellsState(modifyCellsState, fieldInfos);
        expect(modifyCellsState.selectedCells.length).toBe(0);
      });   

      it ("should skip non-data rows", () => {
        rows = [ViewRow.createEmptyBottomRow(), row2];        
        subject.loadModifyCellsState(modifyCellsState, fieldInfos);
        expect(modifyCellsState.selectedCells.length).toBe(0);
      });  
    });

    it ("should showCantModifyModal", () => {
      const spy = spyOn(errorMessageModalAdapter, "show");
      subject.showCantModifyModal();
      expect(spy).toHaveBeenCalled();
    });  

    describe("showModifyModal", () => {    
      let spyShow;
      let spyHide;

      beforeEach(() => {
        spyShow = spyOn(modifyCellsModalAdapter, "show");
        spyHide = spyOn(modifyCellsModalAdapter, "hide");
        subject.modifyCellsState = new ModifyCellsState();
      })

      it ("should showModifyModal", () => {
        subject.showModifyModal();
        expect(spyShow).toHaveBeenCalled();
      });  

      it ("should set up initial operation for strings", () => {
        subject.modifyCellsState.dataType = DataType.String;
        subject.defaultOperationForStrings = ModifyCellsOperation.PostfixText;
        subject.showModifyModal();
        expect(subject.modifyCellsState.operation).toBe(ModifyCellsOperation.PostfixText);
      });  

      it ("should set up initial operation for numbers", () => {
        subject.modifyCellsState.dataType = DataType.Number;
        subject.defaultOperationForNumbers = ModifyCellsOperation.MultiplyBy;
        subject.showModifyModal();
        expect(subject.modifyCellsState.operation).toBe(ModifyCellsOperation.MultiplyBy);
      });  

      it ("should confirmClicked for numbers", () => {
        subject.modifyCellsState.dataType = DataType.Number;
        subject.showModifyModal();
        let result = new ModifyCellsConfirmResult(ModifyCellsOperation.AddPercentage, 0, false);
        subject.modifyCellsModalAdapter.confirmClicked(result);
        expect(subject.defaultOperationForNumbers).toBe(ModifyCellsOperation.AddPercentage);
        expect(spyHide).toHaveBeenCalled();
      });  

      it ("should confirmClicked for strings", () => {
        subject.modifyCellsState.dataType = DataType.String;
        subject.showModifyModal();
        let result = new ModifyCellsConfirmResult(ModifyCellsOperation.PrefixText, "", false);
        subject.modifyCellsModalAdapter.confirmClicked(result);
        expect(subject.defaultOperationForStrings).toBe(ModifyCellsOperation.PrefixText);
        expect(spyHide).toHaveBeenCalled();
      });  

    });  
  });
