import { UpdateEstimateItemsFromLinkedAnnotationsCommand } from './update-estimateitems-from-linkedannotations.command';
import { Subject } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TestBed } from '@angular/core/testing';
import { Injector } from '@angular/core';
import { LinkedMeasurementsService } from './linked-measurements.service';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { TranslocoService } from '@jsverse/transloco';

// Minimal interface shims for collaborators we only spy on
class ViewStateMock {
  private selection = { isRowSelection: true, isSingleRowSelection: true } as any;
  private rows: any[] = [];
  viewRecManager: any = {};
  getSelection() { return this.selection; }
  getSelectedRows() { return this.rows; }
  setSelectedRows(r: any[]) { this.rows = r; }
  getViewInfo() { return { key: 'SomeOtherPage' }; }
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
  return { id, passesByNumber: { '1': { passNumber: 0, values: [], remark: 'r' } } } as EstimateItem;
}

fdescribe('UpdateEstimateItemsFromLinkedAnnotationsCommand', () => {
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

    // By default selection has a single row with an estimate item so queryCommand returns true
    viewState.setSelectedRows([{ dataItem: createEstimateItem('item-1') }]);
  });

  it('executeCommand should call linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements for selected items', () => {
    const uiContext = { components: [] } as any;
    const modalAdapters: any[] = []; // not needed for this test

    // Arrange service observable
    const subject = new Subject<any>();
    linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.and.returnValue(subject.asObservable());

    const estimateItemPassModifierMock = {} as any;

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

    // Force the command to consider itself executable without relying on internal selection logic specifics
    spyOn(command as any, 'queryCommand').and.returnValue(true);

    // Act
    const executed = command.executeCommand();

    // Assert
    expect(executed).toBeTrue();
    expect(linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements).toHaveBeenCalledTimes(1);
  const arg = linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements.calls.mostRecent().args[0];
    // Expect a Map with the selected item id
    expect(arg instanceof Map).toBeTrue();
    expect(arg.has('item-1')).toBeTrue();

    // Complete observable to drive subscription finalization path
    subject.next({ itemsWithOutOfSyncMeasurements: [] });
    subject.complete();
  });
});
