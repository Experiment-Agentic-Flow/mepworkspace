import { UpdateEstimateItemsFromLinkedMeasurementsCommand } from './update-estimateitems-from-linked-measurements.command';
import { Subject, throwError } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Injector } from '@angular/core';
import { LinkedMeasurementsService } from './linked-measurements.service';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { ModalAdapter, SnackbarEntryMessageType, ViewTableRowsChangedReason } from '@hcworkspace/ecui/ui-common';
import { EstimateItem, EstimateItemGroupRow, EstimateItemParentFooter } from '../../../../data/EstimateItem';
import { ModalAdapterIds } from '../../modal-adapter-ids';
import { Estimate } from '../../../../data/Estimate';

class ViewStateMock {
  private selection = { isRowSelection: true, isSingleRowSelection: true };
  private rows: any[] = [];
  private viewKey: string = 'SomeOtherPage';
  viewRecManager: any = {};
  refreshGrid = jasmine.createSpy('refreshGrid');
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

class SnackbarServiceMock { 
  show = jasmine.createSpy('show'); 
}

class EstimateDataAccessMock { 
  batchUpdateBegin = jasmine.createSpy('batchUpdateBegin'); 
  batchUpdateEnd = jasmine.createSpy('batchUpdateEnd'); 
}

// Will be injected via runInInjectionContext inside command.executeCommand
class LinkedMeasurementsServiceMock {
  getUpdatedValuesFromOutOfSyncMeasurements = jasmine.createSpy('getUpdatedValuesFromOutOfSyncMeasurements');
}
class UnitRepositoryMock {}

const estimate = new Estimate('e1', 'est1');

function createEstimateItem(id: string): EstimateItem {
  const estimateItem = new EstimateItem(estimate, id);

  Object.assign(estimateItem, { id, passesByNumber: { 
    '1': { 
      passNumber: 0, 
      remark: 'r',       
      values: [
        { name: 'L', value: 10, unit: 'ft', annotationId: 'a1' },
      ] 
    } 
  }});

  return estimateItem;
}

const defaultUiContext = { components: [] };

const confirmModal = { show: () => {}, hide: () => {}, init: (data: any) => {} };
const confirmModalAdapter = new ModalAdapter(ModalAdapterIds.UpdateFromLinkedMeasurementsConfirmModal, confirmModal);

describe('UpdateEstimateItemsFromLinkedMeasurementsCommand', () => {
  let viewState: ViewStateMock;
  let undoRedo: UndoRedoStackMock;
  let snackbar: SnackbarServiceMock;
  let estimateDataAccess: EstimateDataAccessMock;
  let linkedMeasurementsService: LinkedMeasurementsServiceMock;
  let unitRepo: UnitRepositoryMock;
  let injector: Injector;
  let translation: TranslocoService;
  let spyShow;
  let spyHide;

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

    spyShow = spyOn(confirmModalAdapter, "show");
    spyHide = spyOn(confirmModalAdapter, "hide");
  });

  describe('queryCommand', () => {
    let command: UpdateEstimateItemsFromLinkedMeasurementsCommand;
    beforeEach(() => {
      command = new UpdateEstimateItemsFromLinkedMeasurementsCommand(
        viewState as any,
        undoRedo as any,
        translation,
        snackbar as any,
        estimateDataAccess as any,
        { components: [] } as any,
        { replaceItemTakeoffQty: () => {} } as any,
        confirmModalAdapter,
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

    it('should enable command when a group row is selected', () => {
      viewState.setSelectedRows([{ dataItem: new EstimateItemGroupRow('est1', 'grp1') }]);
      const state: any = { isDisabled: false, isHidden: false };

      const canExecute = command.queryCommand(state);

      expect(canExecute).toBeTrue();
      expect(state.isDisabled).toBeFalse();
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
      viewState.setSelectedRows([]);
      const estimateItemPassModifierMock = { replaceItemTakeoffQty: jasmine.createSpy('replaceItemTakeoffQty') } as any;

      const command = new UpdateEstimateItemsFromLinkedMeasurementsCommand(
        viewState as any,
        undoRedo as any,
        translation,
        snackbar as any,
        estimateDataAccess as any,
        defaultUiContext,
        estimateItemPassModifierMock,
        confirmModalAdapter,
        injector
      );

      const executed = command.executeCommand();
      expect(executed).toBeFalse();
      expect(linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements).not.toHaveBeenCalled();
      expect(estimateItemPassModifierMock.replaceItemTakeoffQty).not.toHaveBeenCalled();
    });

    it('should show confirm modal when selected items exceed max limit', () => {
      // create many items (> UPDATE_LINKED_MEASUREMENTS_MAX_ITEMS)
      const items: any[] = [];
      const many = 600; // greater than the default 500
      for (let i = 0; i < many; i++) {
        items.push({ dataItem: createEstimateItem(`i${i}`) });
      }
      viewState.setSelectedRows(items);

      const estimateItemPassModifierMock = { replaceItemTakeoffQty: jasmine.createSpy('replaceItemTakeoffQty') } as any;

      const command = new UpdateEstimateItemsFromLinkedMeasurementsCommand(
        viewState as any,
        undoRedo as any,
        translation,
        snackbar as any,
        estimateDataAccess as any,
        defaultUiContext,
        estimateItemPassModifierMock,
        confirmModalAdapter,
        injector
      );

      const executed = command.executeCommand();
      expect(executed).toBeTrue();
      // confirm modal should be shown
      expect(spyShow).toHaveBeenCalled();
    });

    it('should not proceed when selected items have no linked annotations', () => {
      // create items without annotationId in pass values
      const itemNoAnnot = createEstimateItem('noAnnot');
      // remove annotation ids
      for (const p of (Object.values(itemNoAnnot.passesByNumber))) {
        for (const v of p.values) {
          delete v.annotationId;
        }
      }
      viewState.setSelectedRows([{ dataItem: itemNoAnnot }]);

      const estimateItemPassModifierMock = { replaceItemTakeoffQty: jasmine.createSpy('replaceItemTakeoffQty') } as any;

      const command = new UpdateEstimateItemsFromLinkedMeasurementsCommand(
        viewState as any,
        undoRedo as any,
        translation,
        snackbar as any,
        estimateDataAccess as any,
        defaultUiContext,
        estimateItemPassModifierMock,
        confirmModalAdapter,
        injector
      );

      const executed = command.executeCommand();
      expect(executed).toBeFalse();
      // snackbar should be shown with primary message for no items with linked measurements (first arg is id, third arg is text)
      expect(snackbar.show).toHaveBeenCalled();
      const snackbarArgs = snackbar.show.calls.mostRecent().args;
      expect(snackbarArgs[1]).toBeDefined();
    });

  it('should process child estimate items when an EstimateItemGroupRow is selected', () => {
      const childA = createEstimateItem('childA');
      const childB = createEstimateItem('childB');
      const groupRow = new EstimateItemGroupRow('est1', 'grp1');
      groupRow.childItems = [childA, childB];

      viewState.setSelectedRows([{ dataItem: groupRow }]);

      const itemsWithOutOfSyncMeasurementsSubject = new Subject<any>();
      linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.and.returnValue(itemsWithOutOfSyncMeasurementsSubject.asObservable());
      estimateDataAccess.batchUpdateEnd = jasmine.createSpy('batchUpdateEnd').and.callFake((cb: Function) => cb(1));
      const passModifierSpy = jasmine.createSpy('replaceItemTakeoffQty').and.returnValue({ failureReason: undefined });
      const estimateItemPassModifierMock = { replaceItemTakeoffQty: passModifierSpy } as any;

      const command = new UpdateEstimateItemsFromLinkedMeasurementsCommand(
        viewState as any,
        undoRedo as any,
        translation,
        snackbar as any,
        estimateDataAccess as any,
        defaultUiContext,
        estimateItemPassModifierMock,
        confirmModalAdapter,
        injector
      );

      const executed = command.executeCommand();
      expect(executed).toBeTrue();
      expect(linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements).toHaveBeenCalledTimes(1);
      const mapArg = linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.calls.mostRecent().args[0] as Map<string, any>;
      expect(mapArg.has('childA')).toBeTrue();
      expect(mapArg.has('childB')).toBeTrue();

      const resultPayload = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: childA,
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

      expect(undoRedo.startBlock).toHaveBeenCalled();
      expect(undoRedo.endBlock).toHaveBeenCalled();
      expect(snackbar.show).toHaveBeenCalled();
      expect(viewState.refreshGrid).toHaveBeenCalledWith(
        ViewTableRowsChangedReason.combinedLikeItems,
        null
      );
    });

    it('should not proceed when long-running confirm modal is cancelled', () => {
      // create items just over the limit
      const items: any[] = [];
      const many = 501;
      for (let i = 0; i < many; i++) {
        items.push({ dataItem: createEstimateItem(`c${i}`) });
      }
      viewState.setSelectedRows(items);

      const estimateItemPassModifierMock = { replaceItemTakeoffQty: jasmine.createSpy('replaceItemTakeoffQty') } as any;

      // spy on linkedMeasurementsService to ensure it is not called when cancelled
      linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.calls.reset();

      // override confirm modal handlers to simulate cancel
      spyShow.and.callFake(() => {
        // simulate user clicking cancel
        confirmModalAdapter.cancelClicked && confirmModalAdapter.cancelClicked();
      });

      const command = new UpdateEstimateItemsFromLinkedMeasurementsCommand(
        viewState as any,
        undoRedo as any,
        translation,
        snackbar as any,
        estimateDataAccess as any,
        defaultUiContext,
        estimateItemPassModifierMock,
        confirmModalAdapter,
        injector
      );

      const executed = command.executeCommand();
      expect(executed).toBeTrue();

      // linkedMeasurementsService should not be called because user cancelled
      expect(linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements).not.toHaveBeenCalled();
      // confirm modal hide should have been called via cancel
      expect(spyHide).toHaveBeenCalled();
    });

  it('should proceed when long-running confirm modal is confirmed', fakeAsync(() => {
      // create items just over the limit
      const items: any[] = [];
      const many = 501;
      for (let i = 0; i < many; i++) {
        items.push({ dataItem: createEstimateItem(`p${i}`) });
      }
      viewState.setSelectedRows(items);

      const itemsWithOutOfSyncMeasurementsSubject = new Subject<any>();
      linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.and.returnValue(itemsWithOutOfSyncMeasurementsSubject.asObservable());

      estimateDataAccess.batchUpdateEnd = jasmine.createSpy('batchUpdateEnd').and.callFake((cb: Function) => cb(1));
      const passModifierSpy = jasmine.createSpy('replaceItemTakeoffQty').and.returnValue({ failureReason: undefined });
      const estimateItemPassModifierMock = { replaceItemTakeoffQty: passModifierSpy } as any;

      // simulate user clicking confirm
      spyShow.and.callFake(() => {
        confirmModalAdapter.confirmClicked && confirmModalAdapter.confirmClicked(true);
      });

      const command = new UpdateEstimateItemsFromLinkedMeasurementsCommand(
        viewState as any,
        undoRedo as any,
        translation,
        snackbar as any,
        estimateDataAccess as any,
        defaultUiContext,
        estimateItemPassModifierMock,
        confirmModalAdapter,
        injector
      );

      const executed = command.executeCommand();
      expect(executed).toBeTrue();

      // now emit a minimal payload to let the processing finish and flush microtasks
      const resultPayload = {
        itemsWithOutOfSyncMeasurements: [ { estimateItem: items[0].dataItem, passes: new Map<string, any>() } ]
      };
      itemsWithOutOfSyncMeasurementsSubject.next(resultPayload);
      itemsWithOutOfSyncMeasurementsSubject.complete();
      tick();

      // verify processing called
      expect(linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements).toHaveBeenCalled();
      expect(undoRedo.startBlock).toHaveBeenCalled();
      expect(undoRedo.endBlock).toHaveBeenCalled();
      expect(snackbar.show).toHaveBeenCalled();
    }));

    it('should wrap updates in undo/redo block and show snackbar after batch end', () => {
      const selectedItem = createEstimateItem('i1');
      const secondItem = createEstimateItem('i2');
      viewState.setSelectedRows([{ dataItem: selectedItem }, { dataItem: secondItem }]);

      const itemsWithOutOfSyncMeasurementsSubject = new Subject<any>();
      linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.and.returnValue(itemsWithOutOfSyncMeasurementsSubject.asObservable());
      estimateDataAccess.batchUpdateEnd = jasmine.createSpy('batchUpdateEnd').and.callFake((cb: Function) => cb(1));
      const passModifierSpy = jasmine.createSpy('replaceItemTakeoffQty').and.returnValue({ failureReason: undefined });
      const estimateItemPassModifierMock = { replaceItemTakeoffQty: passModifierSpy } as any;

      const command = new UpdateEstimateItemsFromLinkedMeasurementsCommand(
        viewState as any,
        undoRedo as any,
        translation,
        snackbar as any,
        estimateDataAccess as any,
        defaultUiContext,
        estimateItemPassModifierMock,
        confirmModalAdapter,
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
      const selectedItem = createEstimateItem('i1');
      viewState.setSelectedRows([{ dataItem: selectedItem }]);

      const itemsWithOutOfSyncMeasurementsSubject = new Subject<any>();
      linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.and.returnValue(itemsWithOutOfSyncMeasurementsSubject.asObservable());
      estimateDataAccess.batchUpdateEnd = jasmine.createSpy('batchUpdateEnd').and.callFake((cb: Function) => cb(1));

      const erroringSpy = jasmine.createSpy('replaceItemTakeoffQty').and.callFake(() => { throw new Error('Replace item takeoff quantity failed'); });
      const estimateItemPassModifierMock = { replaceItemTakeoffQty: erroringSpy } as any;

      const command = new UpdateEstimateItemsFromLinkedMeasurementsCommand(
        viewState as any,
        undoRedo as any,
        translation,
        snackbar as any,
        estimateDataAccess as any,
        defaultUiContext,
        estimateItemPassModifierMock,
        confirmModalAdapter,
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
      const selectedItem = createEstimateItem('i1');
      viewState.setSelectedRows([{ dataItem: selectedItem }]);

      const error$ = throwError(() => new Error('measurements retrieval failure'));
      linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.and.returnValue(error$);

      const passModifierSpy = jasmine.createSpy('replaceItemTakeoffQty');
      const estimateItemPassModifierMock = { replaceItemTakeoffQty: passModifierSpy } as any;

      const command = new UpdateEstimateItemsFromLinkedMeasurementsCommand(
        viewState as any,
        undoRedo as any,
        translation,
        snackbar as any,
        estimateDataAccess as any,
        defaultUiContext,
        estimateItemPassModifierMock,
        confirmModalAdapter,
        injector
      );

      const executed = command.executeCommand();
      expect(executed).toBeTrue();
      expect(linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements).toHaveBeenCalled();

      // Since error is synchronous in throwError, snackbar should be called immediately with warning type argument
      expect(snackbar.show).toHaveBeenCalled();
      const snackbarArgs = snackbar.show.calls.mostRecent().args;
      expect(snackbarArgs[1]).toBe(SnackbarEntryMessageType.Error);
    });

   it('should recursively collect child estimate items when executing', () => {
      // Parent with two children (one child has its own child) forming a small tree
      const parent = createEstimateItem('parent');
      const child1 = createEstimateItem('child1');
      const child2 = createEstimateItem('child2');
      const grandChild = createEstimateItem('grandChild');
      child2.childItems = [grandChild];
      parent.childItems = [child1, child2];

      viewState.setSelectedRows([{ dataItem: parent }]);

      const itemsWithOutOfSyncMeasurementsSubject = new Subject<any>();
      linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.and.returnValue(itemsWithOutOfSyncMeasurementsSubject.asObservable());
      estimateDataAccess.batchUpdateEnd = jasmine.createSpy('batchUpdateEnd').and.callFake((cb: Function) => cb(1));
      const passModifierSpy = jasmine.createSpy('replaceItemTakeoffQty').and.returnValue({ failureReason: undefined });
      const estimateItemPassModifierMock = { replaceItemTakeoffQty: passModifierSpy } as any;

      const command = new UpdateEstimateItemsFromLinkedMeasurementsCommand(
        viewState as any,
        undoRedo as any,
        translation,
        snackbar as any,
        estimateDataAccess as any,
        defaultUiContext,
        estimateItemPassModifierMock,
        confirmModalAdapter,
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
