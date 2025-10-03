import { UpdateEstimateItemsFromLinkedAnnotationsCommand } from './update-estimateitems-from-linkedannotations.command';
import { Subject, throwError } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TestBed } from '@angular/core/testing';
import { Injector } from '@angular/core';
import { LinkedMeasurementsService } from './linked-measurements.service';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { SnackbarEntryMessageType } from '@hcworkspace/ecui/ui-common';
import { EstimateItemGroupRow, EstimateItemParentFooter } from '../../../../data/EstimateItem';

// Minimal interface shims for collaborators we only spy on
class ViewStateMock {
  private selection = { isRowSelection: true, isSingleRowSelection: true } as any;
  private rows: any[] = [];
  private viewKey: string = 'SomeOtherPage';
  viewRecManager: any = {};
  getSelection() { return this.selection; }
  getSelectedRows() { return this.rows; }
  setSelectedRows(r: any[]) { this.rows = r; }
  setViewKey(key: string) { this.viewKey = key; }
  getViewInfo() { return { key: this.viewKey }; }
}

class UndoRedoStackMock {
  startBlock = jasmine.createSpy('startBlock');
  endBlock = jasmine.createSpy('endBlock');
}

class SnackbarServiceMock { show = jasmine.createSpy('show'); }
class EstimateDataAccessMock { batchUpdateBegin = jasmine.createSpy('batchUpdateBegin'); batchUpdateEnd = jasmine.createSpy('batchUpdateEnd'); }

// Will be injected via runInInjectionContext inside command.executeCommand
class LinkedMeasurementsServiceMock {
  getUpdatedValuesFromOutOfSyncMeasurements = jasmine.createSpy('getUpdatedValuesFromOutOfSyncMeasurements');
}
class UnitRepositoryMock {}

// Simple EstimateItem + Pass shapes used by command
interface PassValue { name: string; }
interface Pass { passNumber: number; values: PassValue[]; remark?: string; }
interface EstimateItem { id: string; passesByNumber: Record<string, Pass>; childItems?: EstimateItem[]; }

function createEstimateItem(id: string): EstimateItem {
  return { id, passesByNumber: { 
    '1': { passNumber: 0, values: [], remark: 'r' } } } as EstimateItem;
}

describe('UpdateEstimateItemsFromLinkedAnnotationsCommand', () => {
  let viewState: ViewStateMock;
  let undoRedo: UndoRedoStackMock;
  let snackbar: SnackbarServiceMock;
  let estimateDataAccess: EstimateDataAccessMock;
  let linkedMeasurementsService: LinkedMeasurementsServiceMock;
  let unitRepo: UnitRepositoryMock;
  let injector: Injector;
  let translation: TranslocoService;

  beforeEach(() => {
    linkedMeasurementsService = new LinkedMeasurementsServiceMock();
    unitRepo = new UnitRepositoryMock();

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' } })],
      providers: [
        { provide: LinkedMeasurementsService, useValue: linkedMeasurementsService },
        { provide: UnitRepository, useValue: unitRepo }
      ]
    });
    injector = TestBed.inject(Injector);
    translation = TestBed.inject(TranslocoService);

    viewState = new ViewStateMock();
    undoRedo = new UndoRedoStackMock();
    snackbar = new SnackbarServiceMock();
    estimateDataAccess = new EstimateDataAccessMock();
  });

  describe('queryCommand', () => {
    let command: UpdateEstimateItemsFromLinkedAnnotationsCommand;
    beforeEach(() => {
      command = new UpdateEstimateItemsFromLinkedAnnotationsCommand(
        viewState as any,
        undoRedo as any,
        translation as any,
        snackbar as any,
        estimateDataAccess as any,
        { components: [] } as any,
        [] as any,
        { replaceItemTakeoffQty: () => {} } as any,
        injector
      );
    });

    it('should enable command (return true) when a single valid data row is selected', () => {
      const selectedItem = createEstimateItem('i1');
      viewState.setSelectedRows([{ dataItem: selectedItem }]);
      const state: any = { isDisabled: true, isHidden: false };

      const canExecute = command.queryCommand(state);

      expect(canExecute).toBeTrue();
      expect(state.isDisabled).toBeFalse();
      expect(state.isHidden).toBeFalse();
    });

    it('should disable command when no rows are selected', () => {
      viewState.setSelectedRows([]);
      const state: any = { isDisabled: false, isHidden: false };

      const canExecute = command.queryCommand(state);

      expect(canExecute).toBeFalse();
      expect(state.isDisabled).toBeTrue();
    });

    it('should disable command when a group row is selected', () => {
      viewState.setSelectedRows([{ dataItem: new EstimateItemGroupRow('est1', 'grp1') }]);
      const state: any = { isDisabled: false, isHidden: false };

      const canExecute = command.queryCommand(state);

      expect(canExecute).toBeFalse();
      expect(state.isDisabled).toBeTrue();
    });

    it('should disable command when a footer row is selected', () => {
      viewState.setSelectedRows([{ dataItem: new EstimateItemParentFooter('est1', 'ftr1') }]);
      const state: any = { isDisabled: false, isHidden: false };

      const canExecute = command.queryCommand(state);

      expect(canExecute).toBeFalse();
      expect(state.isDisabled).toBeTrue();
    });

    it('should hide and disable command on WbsItems even if the selection is valid', () => {
      const selectedItem = createEstimateItem('i1');
      viewState.setSelectedRows([{ dataItem: selectedItem }]);
      viewState.setViewKey('WbsItems');
      const state: any = { isDisabled: true, isHidden: false };

      const canExecute = command.queryCommand(state);

      expect(canExecute).toBeFalse();
      expect(state.isDisabled).toBeFalse();
      expect(state.isHidden).toBeTrue();
    });
  });

  describe('executeCommand', () => {
    it('should not execute when no rows selected', () => {
      const uiContext = { components: [] } as any;
      const modalAdapters: any[] = [];
      viewState.setSelectedRows([]);
      const estimateItemPassModifierMock = { replaceItemTakeoffQty: jasmine.createSpy('replaceItemTakeoffQty') } as any;

      const command = new UpdateEstimateItemsFromLinkedAnnotationsCommand(
        viewState as any,
        undoRedo as any,
        translation as any,
        snackbar as any,
        estimateDataAccess as any,
        uiContext,
        modalAdapters as any,
        estimateItemPassModifierMock,
        injector
      );

      const executed = command.executeCommand();
      expect(executed).toBeFalse();
      expect(linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements).not.toHaveBeenCalled();
      expect(estimateItemPassModifierMock.replaceItemTakeoffQty).not.toHaveBeenCalled();
    });

    it('should wrap updates in undo/redo block and show snackbar after batch end', () => {
      const uiContext = { components: [] } as any;
      const modalAdapters: any[] = [];
      const selectedItem = createEstimateItem('i1');
      const secondItem = createEstimateItem('i2');
      viewState.setSelectedRows([{ dataItem: selectedItem }, { dataItem: secondItem }]);

      const itemsWithOutOfSyncMeasurementsSubject = new Subject<any>();
      linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.and.returnValue(itemsWithOutOfSyncMeasurementsSubject.asObservable());
      (estimateDataAccess.batchUpdateEnd as any) = jasmine.createSpy('batchUpdateEnd').and.callFake((cb: Function) => cb(1));
      const passModifierSpy = jasmine.createSpy('replaceItemTakeoffQty').and.returnValue({ failureReason: undefined });
      const estimateItemPassModifierMock = { replaceItemTakeoffQty: passModifierSpy } as any;

      const command = new UpdateEstimateItemsFromLinkedAnnotationsCommand(
        viewState as any,
        undoRedo as any,
        translation as any,
        snackbar as any,
        estimateDataAccess as any,
        uiContext,
        modalAdapters as any,
        estimateItemPassModifierMock,
        injector
      );

      const executed = command.executeCommand();
      expect(executed).toBeTrue();
      expect(linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements).toHaveBeenCalledTimes(1);
      const arg = linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.calls.mostRecent().args[0];
      expect(arg instanceof Map).toBeTrue();
      expect(arg.has('i1')).toBeTrue();
      expect(arg.has('i2')).toBeTrue();

      const resultPayload = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: selectedItem,
            passes: new Map<string, any>([
              ['1', {
                failureReason: null,
                updatedPassResult: { value: 42, unit: 'ft' },
                updatedPassValues: [{ name: 'L1', value: 42 }],
                originalPass: { remark: 'r1', passNumber: 1 }
              }],
              ['2', {
                failureReason: 'Could not retrieve fomrula',
                updatedPassResult: null,
                updatedPassValues: null,
                originalPass: { remark: 'r2', passNumber: 2 }
              }],
              ['3', {
                failureReason: null,
                updatedPassResult: { value: 82, unit: 'ft' },
                updatedPassValues: [{ name: 'L1', value: 82 }],
                originalPass: { remark: 'r3', passNumber: 3 }
              }]
            ])
          },
          {
            estimateItem: secondItem,
            passes: new Map<string, any>([
              ['1', {
                failureReason: null,
                updatedPassResult: { value: 7, unit: 'ft' },
                updatedPassValues: [{ name: 'L', value: 7 }],
                originalPass: { remark: 'r', passNumber: 1 }
              }]
            ])
          }
        ]
      };
      itemsWithOutOfSyncMeasurementsSubject.next(resultPayload);
      itemsWithOutOfSyncMeasurementsSubject.complete();

      expect(undoRedo.startBlock).toHaveBeenCalled();
      expect(undoRedo.endBlock).toHaveBeenCalled();
      expect(estimateDataAccess.batchUpdateBegin).toHaveBeenCalled();
      expect(estimateDataAccess.batchUpdateEnd).toHaveBeenCalled();
      expect(passModifierSpy).toHaveBeenCalledTimes(3);
      expect(snackbar.show).toHaveBeenCalled();
    });

    it('should log error and continue when replaceItemTakeoffQty throws for a pass', () => {
      const uiContext = { components: [] } as any;
      const modalAdapters: any[] = [];
      const selectedItem = createEstimateItem('i1');
      viewState.setSelectedRows([{ dataItem: selectedItem }]);

      const itemsWithOutOfSyncMeasurementsSubject = new Subject<any>();
      linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.and.returnValue(itemsWithOutOfSyncMeasurementsSubject.asObservable());
      (estimateDataAccess.batchUpdateEnd as any) = jasmine.createSpy('batchUpdateEnd').and.callFake((cb: Function) => cb(1));

      const erroringSpy = jasmine.createSpy('replaceItemTakeoffQty').and.callFake(() => { throw new Error('Replace item takeoff quantity failed'); });
      const estimateItemPassModifierMock = { replaceItemTakeoffQty: erroringSpy } as any;

      const command = new UpdateEstimateItemsFromLinkedAnnotationsCommand(
        viewState as any,
        undoRedo as any,
        translation as any,
        snackbar as any,
        estimateDataAccess as any,
        uiContext,
        modalAdapters as any,
        estimateItemPassModifierMock,
        injector
      );

      spyOn(console, 'error');

      const executed = command.executeCommand();
      expect(executed).toBeTrue();

      const resultPayload = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: selectedItem,
            passes: new Map<string, any>([
              ['1', {
                failureReason: null,
                updatedPassResult: { value: 10, unit: 'ft' },
                updatedPassValues: [{ name: 'L1', value: 10 }],
                originalPass: { remark: 'r1', passNumber: 1 }
              }]
            ])
          }
        ]
      };
      itemsWithOutOfSyncMeasurementsSubject.next(resultPayload);
      itemsWithOutOfSyncMeasurementsSubject.complete();

      expect(erroringSpy).toHaveBeenCalledTimes(1);
      expect(console.error).toHaveBeenCalled();
      const loggedArgs = (console.error as jasmine.Spy).calls.mostRecent().args[0] as string;
      expect(loggedArgs).toContain('Failed to replace pass 1');
      expect(snackbar.show).toHaveBeenCalled(); // success snackbar still shown after batch end
    });

    it('should show warning snackbar when observable errors', () => {
      const uiContext = { components: [] } as any;
      const modalAdapters: any[] = [];
      const selectedItem = createEstimateItem('i1');
      viewState.setSelectedRows([{ dataItem: selectedItem }]);

      const error$ = throwError(() => new Error('measurements retrieval failure'));
      linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.and.returnValue(error$);

      const passModifierSpy = jasmine.createSpy('replaceItemTakeoffQty');
      const estimateItemPassModifierMock = { replaceItemTakeoffQty: passModifierSpy } as any;

      const command = new UpdateEstimateItemsFromLinkedAnnotationsCommand(
        viewState as any,
        undoRedo as any,
        translation as any,
        snackbar as any,
        estimateDataAccess as any,
        uiContext,
        modalAdapters as any,
        estimateItemPassModifierMock,
        injector
      );

      const executed = command.executeCommand();
      expect(executed).toBeTrue();
      expect(linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements).toHaveBeenCalled();

      // Since error is synchronous in throwError, snackbar should be called immediately with warning type argument
      expect(snackbar.show).toHaveBeenCalled();
      const snackbarArgs = snackbar.show.calls.mostRecent().args;
      expect(snackbarArgs[1]).toBe(SnackbarEntryMessageType.Warning); // message type Warning
    });

    it('should recursively collect child estimate items when executing', () => {
      const uiContext = { components: [] } as any;
      const modalAdapters: any[] = [];

      // Parent with two children (one child has its own child) forming a small tree
      const parent = createEstimateItem('parent');
      const child1 = createEstimateItem('child1');
      const child2 = createEstimateItem('child2');
      const grandChild = createEstimateItem('grandChild');
      (child2 as any).childItems = [grandChild];
      (parent as any).childItems = [child1, child2];

      viewState.setSelectedRows([{ dataItem: parent }]);

      const itemsWithOutOfSyncMeasurementsSubject = new Subject<any>();
      linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.and.returnValue(itemsWithOutOfSyncMeasurementsSubject.asObservable());
      (estimateDataAccess.batchUpdateEnd as any) = jasmine.createSpy('batchUpdateEnd').and.callFake((cb: Function) => cb(1));
      const passModifierSpy = jasmine.createSpy('replaceItemTakeoffQty').and.returnValue({ failureReason: undefined });
      const estimateItemPassModifierMock = { replaceItemTakeoffQty: passModifierSpy } as any;

      const command = new UpdateEstimateItemsFromLinkedAnnotationsCommand(
        viewState as any,
        undoRedo as any,
        translation as any,
        snackbar as any,
        estimateDataAccess as any,
        uiContext,
        modalAdapters as any,
        estimateItemPassModifierMock,
        injector
      );

      const executed = command.executeCommand();
      expect(executed).toBeTrue();
      expect(linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements).toHaveBeenCalledTimes(1);
      const allItemsArg = linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.calls.mostRecent().args[0] as Map<string, any>;
      expect(allItemsArg.has('parent')).withContext('parent included').toBeTrue();
      expect(allItemsArg.has('child1')).withContext('child1 included').toBeTrue();
      expect(allItemsArg.has('child2')).withContext('child2 included').toBeTrue();
      expect(allItemsArg.has('grandChild')).withContext('grandChild included via recursion').toBeTrue();

      // Emit minimal payload referencing only one pass for each to finish execution flow
      const resultPayload = {
        itemsWithOutOfSyncMeasurements: [
          { estimateItem: parent, passes: new Map<string, any>() }
        ]
      };
      itemsWithOutOfSyncMeasurementsSubject.next(resultPayload);
      itemsWithOutOfSyncMeasurementsSubject.complete();

      expect(undoRedo.startBlock).toHaveBeenCalled();
      expect(undoRedo.endBlock).toHaveBeenCalled();
      expect(snackbar.show).toHaveBeenCalled();
    });
  });
});
