import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { BehaviorSubject, EMPTY, Subject } from 'rxjs';
import {
  ComparisonProductStatus,
  FileJobStatus,
  GetComparisonResultsResponse,
  ToastNotificationType,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { MatchingComparisonStepComponent } from './matching-comparison-step.component';
import { CellPreparedEvent, OptionChangedEvent, RowClickEvent, RowPreparedEvent } from 'devextreme/ui/data_grid';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { FileProcessingStepLoadingService } from '../../services/file-processing-step-loading.service';
import { FileProcessingPermissionService } from '../../services/file-processing-permission.service';

const singleUpdatedResponse: GetComparisonResultsResponse = {
  fileId: 'test-file-id',
  summary: { totalProducts: 3, newProducts: 1, updatedProducts: 1, unchangedProducts: 1 },
  columns: ['fieldA', 'fieldB'],
  primaryKeyColumns: ['GTIN'],
  products: {
    items: [
      {
        status: ComparisonProductStatus.New,
        changesCount: 0,
        attributes: [
          { name: 'fieldA', afterValue: 'a1', beforeValue: '', changed: false },
          { name: 'fieldB', afterValue: 'b1', beforeValue: '', changed: false },
        ],
      },
      {
        status: ComparisonProductStatus.Updated,
        changesCount: 1,
        attributes: [
          { name: 'fieldA', afterValue: 'newA', beforeValue: 'oldA', changed: true },
          { name: 'fieldB', afterValue: 'b2', beforeValue: 'b2', changed: false },
        ],
      },
      {
        status: ComparisonProductStatus.Unchanged,
        changesCount: 0,
        attributes: [{ name: 'fieldA', afterValue: 'a3', beforeValue: 'a3', changed: false }],
      },
    ],
    totalItems: 3,
    pageNumber: 1,
    pageSize: 20,
    itemCount: 3,
    totalPages: 1,
  },
};

const multipleUpdatedResponse: GetComparisonResultsResponse = {
  fileId: 'test-file-id',
  summary: { totalProducts: 3, newProducts: 0, updatedProducts: 3, unchangedProducts: 0 },
  columns: ['fieldA'],
  primaryKeyColumns: ['GTIN'],
  products: {
    items: [
      {
        status: ComparisonProductStatus.Updated,
        changesCount: 1,
        attributes: [{ name: 'fieldA', afterValue: 'a', beforeValue: 'b', changed: true }],
      },
      {
        status: ComparisonProductStatus.Updated,
        changesCount: 2,
        attributes: [{ name: 'fieldA', afterValue: 'c', beforeValue: 'd', changed: true }],
      },
      {
        status: ComparisonProductStatus.Updated,
        changesCount: 3,
        attributes: [{ name: 'fieldA', afterValue: 'e', beforeValue: 'f', changed: true }],
      },
    ],
    totalItems: 3,
    pageNumber: 1,
    pageSize: 20,
    itemCount: 3,
    totalPages: 1,
  },
};

describe('MatchingComparisonStepComponent', () => {
  let component: MatchingComparisonStepComponent;
  let fixture: ComponentFixture<MatchingComparisonStepComponent>;
  let getComparisonResultsSuccessSubject: Subject<{ results: GetComparisonResultsResponse }>;
  let getComparisonResultsFailureSubject: Subject<{ error: string }>;
  let confirmComparisonSuccessSubject: Subject<void>;
  let confirmComparisonFailureSubject: Subject<void>;
  let fileProcessingJobSubject: BehaviorSubject<{ status?: FileJobStatus } | null>;
  let mockFacade: jest.Mocked<FileProcessingFacade>;
  let mockRepaintRows: jest.Mock;
  let mockRepaint: jest.Mock;

  beforeEach(async () => {
    jest.resetAllMocks();

    getComparisonResultsSuccessSubject = new Subject();
    getComparisonResultsFailureSubject = new Subject();
    confirmComparisonSuccessSubject = new Subject();
    confirmComparisonFailureSubject = new Subject();
    fileProcessingJobSubject = new BehaviorSubject<{ status?: FileJobStatus } | null>(null);

    mockFacade = {
      loadComparisonResults: jest.fn(),
      getComparisonResultsSuccess$: getComparisonResultsSuccessSubject.asObservable(),
      getComparisonResultsFailure$: getComparisonResultsFailureSubject.asObservable(),
      confirmComparison: jest.fn(),
      confirmComparisonSuccess$: confirmComparisonSuccessSubject.asObservable(),
      confirmComparisonFailure$: confirmComparisonFailureSubject.asObservable(),
      dispatchComparisonApproved: jest.fn(),
      fileProcessingJob$: fileProcessingJobSubject.asObservable(),
    } as unknown as jest.Mocked<FileProcessingFacade>;

    await TestBed.configureTestingModule({
      imports: [MatchingComparisonStepComponent],
      providers: [
        { provide: FileProcessingFacade, useValue: mockFacade },
        {
          provide: ActivatedRoute,
          useValue: {
            parent: {
              paramMap: new BehaviorSubject(convertToParamMap({ fileId: 'test-file-id' })),
            },
          },
        },
        { provide: Router, useValue: { navigate: jest.fn() } },
        { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
        StepStrategyRegistryService,
        FileProcessingToastService,
        FileProcessingStepLoadingService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MatchingComparisonStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    mockRepaintRows = jest.fn();
    mockRepaint = jest.fn();
    Object.defineProperty(component, 'dataGrid', {
      value: () => ({ instance: { repaintRows: mockRepaintRows, repaint: mockRepaint } }),
      configurable: true,
      writable: true,
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('dataSource.load()', () => {
    it('should call loadComparisonResults with fileId, page, pageSize and statusFilter', async () => {
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;

      expect(mockFacade.loadComparisonResults).toHaveBeenCalledWith(
        'test-file-id',
        1,
        20,
        `${ComparisonProductStatus.Updated},${ComparisonProductStatus.New}`
      );
    });

    it('should compute page number from skip and take', async () => {
      const loadPromise = component.dataSource.load({ skip: 40, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;

      expect(mockFacade.loadComparisonResults).toHaveBeenCalledWith('test-file-id', 3, 20, expect.any(String));
    });

    it('should use default pageSize when skip and take are not provided', async () => {
      const loadPromise = component.dataSource.load({});
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;

      expect(mockFacade.loadComparisonResults).toHaveBeenCalledWith('test-file-id', 1, 20, expect.any(String));
    });

    it('should use empty string for fileId when paramMap has no fileId', async () => {
      const localSuccessSubject = new Subject<{ results: GetComparisonResultsResponse }>();
      const localFacade = {
        loadComparisonResults: jest.fn(),
        getComparisonResultsSuccess$: localSuccessSubject.asObservable(),
        getComparisonResultsFailure$: new Subject<{ error: string }>().asObservable(),
        confirmComparison: jest.fn(),
        confirmComparisonSuccess$: EMPTY,
        confirmComparisonFailure$: EMPTY,
        dispatchComparisonApproved: jest.fn(),
        fileProcessingJob$: new BehaviorSubject(null).asObservable(),
      } as unknown as FileProcessingFacade;

      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [MatchingComparisonStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: localFacade },
          {
            provide: ActivatedRoute,
            useValue: {
              parent: {
                paramMap: new BehaviorSubject(convertToParamMap({})),
              },
            },
          },
          { provide: Router, useValue: { navigate: jest.fn() } },
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          StepStrategyRegistryService,
          FileProcessingToastService,
          FileProcessingStepLoadingService,
        ],
      }).compileComponents();

      const localFixture = TestBed.createComponent(MatchingComparisonStepComponent);
      const localComponent = localFixture.componentInstance;
      localFixture.detectChanges();

      const loadPromise = localComponent.dataSource.load({ skip: 0, take: 20 });
      localSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;

      expect(localFacade.loadComparisonResults).toHaveBeenCalledWith('', 1, 20, expect.any(String));
    });

    it('should set dynamicColumns from response columns', async () => {
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;

      expect(component.dynamicColumns()).toEqual([
        { caption: 'GTIN', dataField: 'GTIN' },
        { caption: 'fieldA', dataField: 'fieldA' },
        { caption: 'fieldB', dataField: 'fieldB' },
      ]);
    });

    it('should return data and totalCount on success', async () => {
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      const result = await loadPromise;

      expect((result as any).totalCount).toBe(3);
      expect((result as any).data).toHaveLength(3);
    });

    it('should map row data including spread attribute values', async () => {
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      const result = await loadPromise;

      const updatedRow = (result as any).data[1];
      expect(updatedRow.status).toBe(ComparisonProductStatus.Updated);
      expect(updatedRow.changesCount).toBe(1);
      expect(updatedRow.changedFields).toEqual(new Set(['fieldA']));
      expect(updatedRow.beforeValues).toEqual({ fieldA: 'oldA' });
      expect(updatedRow.fieldA).toBe('newA');
    });

    it('should handle null items in response (default to empty array)', async () => {
      const responseWithNullItems: GetComparisonResultsResponse = {
        ...singleUpdatedResponse,
        products: {
          ...singleUpdatedResponse.products,
          items: null as any,
          totalItems: 0,
        },
      };
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: responseWithNullItems });
      const result = await loadPromise;

      expect((result as any).data).toEqual([]);
      expect((result as any).totalCount).toBe(0);
    });

    it('should reject with error message on failure', async () => {
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsFailureSubject.next({ error: 'Server error' });

      await expect(loadPromise).rejects.toThrow('Server error');
    });
  });

  describe('effect (selectedRowIndex → repaintRows)', () => {
    it('should not call repaintRows on initial render when selectedRowIndex is null', () => {
      expect(mockRepaintRows).not.toHaveBeenCalled();
    });

    it('should call repaintRows with current index when selectedRowIndex changes to non-null', () => {
      component.selectedRowIndex.set(1);
      fixture.detectChanges();

      expect(mockRepaintRows).toHaveBeenCalledWith([1]);
    });

    it('should call repaintRows with both current and previous index on second change', () => {
      component.selectedRowIndex.set(1);
      fixture.detectChanges();
      mockRepaintRows.mockClear();

      component.selectedRowIndex.set(2);
      fixture.detectChanges();

      expect(mockRepaintRows).toHaveBeenCalledWith([2, 1]);
    });

    it('should call repaintRows with previous index when selectedRowIndex resets to null', () => {
      component.selectedRowIndex.set(1);
      fixture.detectChanges();
      mockRepaintRows.mockClear();

      component.selectedRowIndex.set(null);
      fixture.detectChanges();

      expect(mockRepaintRows).toHaveBeenCalledWith([1]);
    });
  });

  describe('onRowClick()', () => {
    it('should return without updating signals when rowType is not data', () => {
      component.onRowClick({ rowType: 'header', data: null } as RowClickEvent);

      expect(component.selectedRowIndex()).toBeNull();
      expect(component.panelOpen()).toBe(false);
    });

    it('should return without updating signals for Unchanged row status', () => {
      component.onRowClick({
        rowType: 'data',
        rowIndex: 2,
        data: { status: ComparisonProductStatus.Unchanged },
      } as RowClickEvent);

      expect(component.selectedRowIndex()).toBeNull();
      expect(component.panelOpen()).toBe(false);
    });

    it('should set selectedRowIndex, selectedRow, and open panel for Updated data row', () => {
      // Arrange
      const rowData = { status: ComparisonProductStatus.Updated };

      // Act
      component.onRowClick({ rowType: 'data', rowIndex: 1, data: rowData } as RowClickEvent);

      // Assert
      expect(component.selectedRowIndex()).toBe(1);
      expect(component.selectedRow()).toBe(rowData);
      expect(component.panelOpen()).toBe(true);
    });

    it('should set selectedRowIndex, selectedRow, and open panel for New data row', () => {
      // Arrange
      const rowData = { status: ComparisonProductStatus.New };

      // Act
      component.onRowClick({ rowType: 'data', rowIndex: 0, data: rowData } as RowClickEvent);

      // Assert
      expect(component.selectedRowIndex()).toBe(0);
      expect(component.selectedRow()).toBe(rowData);
      expect(component.panelOpen()).toBe(true);
    });

    it('should not set selectedRow for Unchanged row', () => {
      component.onRowClick({
        rowType: 'data',
        rowIndex: 2,
        data: { status: ComparisonProductStatus.Unchanged },
      } as RowClickEvent);

      expect(component.selectedRow()).toBeNull();
    });
  });

  describe('onPanelClose()', () => {
    it('should close panel, reset selectedRowIndex, and reset selectedRow to null', () => {
      // Arrange
      component.selectedRowIndex.set(1);
      component.selectedRow.set({
        status: ComparisonProductStatus.Updated,
        changesCount: 1,
        changedFields: new Set(),
        beforeValues: {},
        attributes: [],
      } as any);
      component.panelOpen.set(true);

      // Act
      component.onPanelClose();

      // Assert
      expect(component.panelOpen()).toBe(false);
      expect(component.selectedRowIndex()).toBeNull();
      expect(component.selectedRow()).toBeNull();
    });
  });

  describe('panelWidth', () => {
    it('should initialize to 576', () => {
      expect(component.panelWidth()).toBe(576);
    });

    it('should update to the new value when set', () => {
      component.panelWidth.set(700);

      expect(component.panelWidth()).toBe(700);
    });
  });

  describe('onGridOptionChanged()', () => {
    it('should not reset state when option name is not paging', () => {
      // Arrange
      component.selectedRowIndex.set(1);
      component.selectedRow.set({
        status: ComparisonProductStatus.Updated,
        changesCount: 1,
        changedFields: new Set(),
        beforeValues: {},
        attributes: [],
      } as any);
      component.panelOpen.set(true);

      // Act
      component.onGridOptionChanged({ name: 'columns' } as OptionChangedEvent);

      // Assert
      expect(component.panelOpen()).toBe(true);
      expect(component.selectedRowIndex()).toBe(1);
      expect(component.selectedRow()).not.toBeNull();
    });

    it('should close panel, reset selectedRowIndex and selectedRow when paging option changes', () => {
      // Arrange
      component.selectedRowIndex.set(1);
      component.selectedRow.set({
        status: ComparisonProductStatus.Updated,
        changesCount: 1,
        changedFields: new Set(),
        beforeValues: {},
        attributes: [],
      } as any);
      component.panelOpen.set(true);

      // Act
      component.onGridOptionChanged({ name: 'paging' } as OptionChangedEvent);

      // Assert
      expect(component.panelOpen()).toBe(false);
      expect(component.selectedRowIndex()).toBeNull();
      expect(component.selectedRow()).toBeNull();
    });
  });

  describe('onRowPrepared()', () => {
    it('should return early for non-data rows', () => {
      const mockRowElement = { classList: { toggle: jest.fn() } };
      component.onRowPrepared({
        rowType: 'header',
        rowIndex: 0,
        rowElement: mockRowElement,
      } as unknown as RowPreparedEvent);

      expect(mockRowElement.classList.toggle).not.toHaveBeenCalled();
    });

    it('should toggle row-selected class on when row index matches selectedRowIndex', () => {
      component.selectedRowIndex.set(1);
      const mockRowElement = { classList: { toggle: jest.fn() } };
      component.onRowPrepared({
        rowType: 'data',
        rowIndex: 1,
        rowElement: mockRowElement,
      } as unknown as RowPreparedEvent);

      expect(mockRowElement.classList.toggle).toHaveBeenCalledWith('row-selected', true);
    });

    it('should toggle row-selected class off when row index does not match selectedRowIndex', () => {
      component.selectedRowIndex.set(1);
      const mockRowElement = { classList: { toggle: jest.fn() } };
      component.onRowPrepared({
        rowType: 'data',
        rowIndex: 0,
        rowElement: mockRowElement,
      } as unknown as RowPreparedEvent);

      expect(mockRowElement.classList.toggle).toHaveBeenCalledWith('row-selected', false);
    });
  });

  describe('onCellPrepared()', () => {
    it('should return early for non-data rows', () => {
      const mockCellElement = { classList: { add: jest.fn() } };
      component.onCellPrepared({
        rowType: 'header',
        column: { dataField: 'fieldA' },
        data: null,
        cellElement: mockCellElement,
      } as unknown as CellPreparedEvent);

      expect(mockCellElement.classList.add).not.toHaveBeenCalled();
    });

    it('should return early when column has no dataField', () => {
      const mockCellElement = { classList: { add: jest.fn() } };
      component.onCellPrepared({
        rowType: 'data',
        column: { dataField: undefined },
        data: { status: ComparisonProductStatus.Updated, changedFields: new Set(['fieldA']) },
        cellElement: mockCellElement,
      } as unknown as CellPreparedEvent);

      expect(mockCellElement.classList.add).not.toHaveBeenCalled();
    });

    it('should add cell-changed class for Updated row with a changed non-status field', () => {
      const mockCellElement = { classList: { add: jest.fn() } };
      component.onCellPrepared({
        rowType: 'data',
        column: { dataField: 'fieldA' },
        data: { status: ComparisonProductStatus.Updated, changedFields: new Set(['fieldA']) },
        cellElement: mockCellElement,
      } as unknown as CellPreparedEvent);

      expect(mockCellElement.classList.add).toHaveBeenCalledWith('cell-changed');
    });

    it('should not add class when dataField is "status"', () => {
      const mockCellElement = { classList: { add: jest.fn() } };
      component.onCellPrepared({
        rowType: 'data',
        column: { dataField: 'status' },
        data: { status: ComparisonProductStatus.Updated, changedFields: new Set(['fieldA', 'status']) },
        cellElement: mockCellElement,
      } as unknown as CellPreparedEvent);

      expect(mockCellElement.classList.add).not.toHaveBeenCalled();
    });

    it('should not add class when field is not in changedFields', () => {
      const mockCellElement = { classList: { add: jest.fn() } };
      component.onCellPrepared({
        rowType: 'data',
        column: { dataField: 'fieldB' },
        data: { status: ComparisonProductStatus.Updated, changedFields: new Set(['fieldA']) },
        cellElement: mockCellElement,
      } as unknown as CellPreparedEvent);

      expect(mockCellElement.classList.add).not.toHaveBeenCalled();
    });

    it('should not add class for non-Updated row status', () => {
      const mockCellElement = { classList: { add: jest.fn() } };
      component.onCellPrepared({
        rowType: 'data',
        column: { dataField: 'fieldA' },
        data: { status: ComparisonProductStatus.New, changedFields: new Set(['fieldA']) },
        cellElement: mockCellElement,
      } as unknown as CellPreparedEvent);

      expect(mockCellElement.classList.add).not.toHaveBeenCalled();
    });
  });

  describe('showChangedOnly', () => {
    it('should default to false', () => {
      expect(component.showChangedOnly()).toBe(false);
    });

    it('should toggle to true when set', () => {
      component.showChangedOnly.set(true);

      expect(component.showChangedOnly()).toBe(true);
    });

    it('should call repaint when showChangedOnly changes', () => {
      component.showChangedOnly.set(true);
      fixture.detectChanges();

      expect(mockRepaint).toHaveBeenCalled();
    });
  });

  describe('visibleColumns', () => {
    const loadSingleUpdated = async () => {
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;
    };

    it('should return all dynamic columns when showChangedOnly is false', async () => {
      await loadSingleUpdated();
      component.showChangedOnly.set(false);

      expect(component.visibleColumns()).toEqual([
        { caption: 'GTIN', dataField: 'GTIN' },
        { caption: 'fieldA', dataField: 'fieldA' },
        { caption: 'fieldB', dataField: 'fieldB' },
      ]);
    });

    it('should return only columns that have changed values when showChangedOnly is true', async () => {
      await loadSingleUpdated();
      component.showChangedOnly.set(true);

      // singleUpdatedResponse: only fieldA is changed (Updated row has fieldA changed)
      expect(component.visibleColumns()).toEqual([
        { caption: 'GTIN', dataField: 'GTIN' },
        { caption: 'fieldA', dataField: 'fieldA' },
      ]);
    });

    it('should return empty array when showChangedOnly is true and no rows are updated', async () => {
      const noUpdatesResponse = {
        ...singleUpdatedResponse,
        products: {
          ...singleUpdatedResponse.products,
          items: singleUpdatedResponse.products.items!.filter((p) => p.status !== ComparisonProductStatus.Updated),
          totalItems: 2,
        },
      };
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: noUpdatesResponse });
      await loadPromise;

      component.showChangedOnly.set(true);

      expect(component.visibleColumns()).toEqual([{ caption: 'GTIN', dataField: 'GTIN' }]);
    });
  });

  describe('with loaded rows (singleUpdatedResponse)', () => {
    beforeEach(async () => {
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;
    });

    describe('navigableRowIndexes', () => {
      it('should return indexes of Updated and New rows', () => {
        expect(component.navigableRowIndexes()).toEqual([0, 1]);
      });
    });

    describe('selectedRow', () => {
      it('should return null initially', () => {
        expect(component.selectedRow()).toBeNull();
      });

      it('should return the row set via onRowClick', () => {
        // Arrange
        const rowData = { status: ComparisonProductStatus.Updated };

        // Act
        component.onRowClick({ rowType: 'data', rowIndex: 1, data: rowData } as RowClickEvent);

        // Assert
        expect(component.selectedRow()).toBe(rowData);
      });
    });

    describe('panelChangeRows', () => {
      it('should return empty array when selectedRow is null', () => {
        expect(component.panelChangeRows()).toEqual([]);
      });

      it('should return only changed attributes for the selected row', () => {
        // Arrange
        component.selectedRow.set({
          status: ComparisonProductStatus.Updated,
          changesCount: 1,
          changedFields: new Set(['fieldA']),
          beforeValues: {},
          attributes: [
            { name: 'fieldA', afterValue: 'newA', beforeValue: 'oldA', changed: true },
            { name: 'fieldB', afterValue: 'b2', beforeValue: 'b2', changed: false },
          ],
        } as any);

        expect(component.panelChangeRows()).toEqual([{ column: 'fieldA', before: 'oldA', after: 'newA' }]);
      });

      it('should return all attributes passing beforeValue through for New rows', () => {
        // Arrange
        component.selectedRow.set({
          status: ComparisonProductStatus.New,
          changesCount: 0,
          changedFields: new Set(),
          beforeValues: {},
          attributes: [
            { name: 'fieldA', afterValue: 'a1', beforeValue: '', changed: false },
            { name: 'fieldB', afterValue: '', beforeValue: '', changed: false },
            { name: 'fieldC', afterValue: 'c1', beforeValue: 'existingValue', changed: false },
          ],
        } as any);

        expect(component.panelChangeRows()).toEqual([
          { column: 'fieldA', before: '', after: 'a1' },
          { column: 'fieldB', before: '', after: '' },
          { column: 'fieldC', before: 'existingValue', after: 'c1' },
        ]);
      });
    });

    describe('isPrevDisabled', () => {
      it('should be true when selectedRowIndex is null (position -1)', () => {
        expect(component.isPrevDisabled()).toBe(true);
      });

      it('should be true when at the first navigable row (position 0)', () => {
        component.selectedRowIndex.set(0); // New item is now the first navigable row

        expect(component.isPrevDisabled()).toBe(true);
      });
    });

    describe('isNextDisabled', () => {
      it('should be true when selectedRowIndex is null (position -1)', () => {
        expect(component.isNextDisabled()).toBe(true);
      });

      it('should be true when at the last Changed row', () => {
        component.selectedRowIndex.set(1);

        expect(component.isNextDisabled()).toBe(true);
      });
    });
  });

  describe('with loaded rows (multipleUpdatedResponse)', () => {
    beforeEach(async () => {
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: multipleUpdatedResponse });
      await loadPromise;
    });

    describe('navigableRowIndexes', () => {
      it('should return all Updated row indexes', () => {
        expect(component.navigableRowIndexes()).toEqual([0, 1, 2]);
      });
    });

    describe('isPrevDisabled', () => {
      it('should be false when not at the first Changed row', () => {
        component.selectedRowIndex.set(1);

        expect(component.isPrevDisabled()).toBe(false);
      });
    });

    describe('isNextDisabled', () => {
      it('should be false when not at the last Changed row', () => {
        component.selectedRowIndex.set(1);

        expect(component.isNextDisabled()).toBe(false);
      });
    });

    describe('onPanelNavigate()', () => {
      it('should navigate to the previous Changed row when isNext is false', () => {
        component.selectedRowIndex.set(1);

        component.onPanelNavigate(false);

        expect(component.selectedRowIndex()).toBe(0);
        expect(component.selectedRow()?.changesCount).toBe(1);
      });

      it('should navigate to the next Changed row when isNext is true', () => {
        component.selectedRowIndex.set(1);

        component.onPanelNavigate(true);

        expect(component.selectedRowIndex()).toBe(2);
        expect(component.selectedRow()?.changesCount).toBe(3);
      });

      it('should not change selectedRowIndex or selectedRow when navigating prev from the first Changed row', () => {
        component.selectedRowIndex.set(0);

        component.onPanelNavigate(false);

        expect(component.selectedRowIndex()).toBe(0);
        expect(component.selectedRow()).toBeNull();
      });

      it('should not change selectedRowIndex or selectedRow when navigating next from the last Changed row', () => {
        component.selectedRowIndex.set(2);

        component.onPanelNavigate(true);

        expect(component.selectedRowIndex()).toBe(2);
        expect(component.selectedRow()).toBeNull();
      });
    });
  });

  describe('FileProcessingStepStrategy implementation', () => {
    describe('isSaving', () => {
      it('should be false by default', () => {
        expect(component.isSaving()).toBe(false);
      });
    });

    describe('hasDraftSave', () => {
      it('should be false', () => {
        expect(component.hasDraftSave()).toBe(false);
      });
    });

    describe('isContinueDisabled', () => {
      it('should be false when isSaving is false and job status is not Completed', () => {
        expect(component.isContinueDisabled()).toBe(false);
      });

      it('should be true when isSaving is true', () => {
        component.isSaving.set(true);

        expect(component.isContinueDisabled()).toBe(true);
      });

      it('should be true when file job status is Completed', () => {
        fileProcessingJobSubject.next({ status: FileJobStatus.Completed });
        fixture.detectChanges();

        expect(component.isContinueDisabled()).toBe(true);
      });

      it('should be false when file job status is InProgress', () => {
        fileProcessingJobSubject.next({ status: FileJobStatus.InProgress });
        fixture.detectChanges();

        expect(component.isContinueDisabled()).toBe(false);
      });
    });

    describe('onContinue()', () => {
      it('should set isSaving to true and call confirmComparison with fileId', () => {
        component.onContinue();

        expect(component.isSaving()).toBe(true);
        expect(mockFacade.confirmComparison).toHaveBeenCalledWith('test-file-id');
      });

      it('should not call confirmComparison when fileId is empty', async () => {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
          imports: [MatchingComparisonStepComponent],
          providers: [
            { provide: FileProcessingFacade, useValue: mockFacade },
            {
              provide: ActivatedRoute,
              useValue: {
                parent: {
                  paramMap: new BehaviorSubject(convertToParamMap({ fileId: '' })),
                },
              },
            },
            { provide: Router, useValue: { navigate: jest.fn() } },
            { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
            StepStrategyRegistryService,
            FileProcessingToastService,
            FileProcessingStepLoadingService,
          ],
        }).compileComponents();

        const emptyFixture = TestBed.createComponent(MatchingComparisonStepComponent);
        const emptyComponent = emptyFixture.componentInstance;
        emptyFixture.detectChanges();

        emptyComponent.onContinue();

        expect(emptyComponent.isSaving()).toBe(false);
        expect(mockFacade.confirmComparison).not.toHaveBeenCalled();
      });
    });

    describe('confirmComparisonSuccess$ subscription', () => {
      it('should set isSaving to false, call dispatchComparisonApproved, and navigate to dashboard', () => {
        const router = TestBed.inject(Router);
        component.isSaving.set(true);

        confirmComparisonSuccessSubject.next();

        expect(component.isSaving()).toBe(false);
        expect(mockFacade.dispatchComparisonApproved).toHaveBeenCalled();
        expect(router.navigate).toHaveBeenCalledWith(['/file-processing/dashboard']);
      });
    });

    describe('confirmComparisonFailure$ subscription', () => {
      it('should set isSaving to false and show error toast', () => {
        const toastService = TestBed.inject(FileProcessingToastService);
        const showSpy = jest.spyOn(toastService, 'show');
        component.isSaving.set(true);

        confirmComparisonFailureSubject.next();

        expect(component.isSaving()).toBe(false);
        expect(showSpy).toHaveBeenCalledWith({
          message: 'Something went wrong.',
          type: ToastNotificationType.Error,
        });
      });
    });
  });

  describe('ngOnInit — registry', () => {
    it('should register itself with StepStrategyRegistryService', () => {
      const registry = TestBed.inject(StepStrategyRegistryService);

      expect(registry.currentStrategy()).toBeTruthy();
    });
  });

  describe('ngOnDestroy', () => {
    it('should clear the registry on destroy', () => {
      const registry = TestBed.inject(StepStrategyRegistryService);

      fixture.destroy();

      expect(registry.currentStrategy()).toBeNull();
    });
  });

  describe('stepLoadingService lifecycle', () => {
    it('should call markLoading on ngOnInit', () => {
      const stepLoadingService = TestBed.inject(FileProcessingStepLoadingService);

      expect(stepLoadingService.isLoading()).toBe(true);
    });

    it('should call markLoaded after successful dataSource load', async () => {
      const stepLoadingService = TestBed.inject(FileProcessingStepLoadingService);
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;

      expect(stepLoadingService.isLoading()).toBe(false);
    });

    it('should call markLoaded after failed dataSource load', async () => {
      const stepLoadingService = TestBed.inject(FileProcessingStepLoadingService);
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsFailureSubject.next({ error: 'fail' });
      await loadPromise.catch(() => {});

      expect(stepLoadingService.isLoading()).toBe(false);
    });

    it('should call markLoaded on ngOnDestroy', () => {
      const stepLoadingService = TestBed.inject(FileProcessingStepLoadingService);
      stepLoadingService.markLoading();

      fixture.destroy();

      expect(stepLoadingService.isLoading()).toBe(false);
    });
  });

  describe('isFirstLoadDone', () => {
    it('should be false before any load completes', () => {
      expect(component.isFirstLoadDone()).toBe(false);
    });

    it('should be true after the first successful load', async () => {
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;

      expect(component.isFirstLoadDone()).toBe(true);
    });

    it('should remain false after a failed load', async () => {
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsFailureSubject.next({ error: 'fail' });
      await loadPromise.catch(() => {});

      expect(component.isFirstLoadDone()).toBe(false);
    });
  });

  describe('statusFilter / activeComparisonFilter', () => {
    it('should send default filter (New,Updated) to backend when no explicit selection', async () => {
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;

      expect(mockFacade.loadComparisonResults).toHaveBeenCalledWith(
        'test-file-id',
        1,
        20,
        `${ComparisonProductStatus.Updated},${ComparisonProductStatus.New}`
      );
    });

    it('should send only New to backend when only New is selected', async () => {
      component.onFilterToggle(ComparisonProductStatus.New);

      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;

      expect(mockFacade.loadComparisonResults).toHaveBeenCalledWith('test-file-id', 1, 20, ComparisonProductStatus.New);
    });

    it('should send all 3 statuses when Total is selected', async () => {
      component.onSelectAllFilters();

      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;

      const call = (mockFacade.loadComparisonResults as jest.Mock).mock.calls[0][3] as string;
      const statuses = call.split(',');
      expect(statuses).toHaveLength(3);
      expect(statuses).toContain(ComparisonProductStatus.New);
      expect(statuses).toContain(ComparisonProductStatus.Updated);
      expect(statuses).toContain(ComparisonProductStatus.Unchanged);
    });

    it('should revert to default when onSelectAllFilters is called while all 3 are already active', async () => {
      component.onSelectAllFilters();

      component.onSelectAllFilters();

      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;

      expect(mockFacade.loadComparisonResults).toHaveBeenCalledWith(
        'test-file-id',
        1,
        20,
        `${ComparisonProductStatus.Updated},${ComparisonProductStatus.New}`
      );
    });

    it('should fall back to default when all explicitly-selected filters are deselected', async () => {
      component.onFilterToggle(ComparisonProductStatus.New);
      component.onFilterToggle(ComparisonProductStatus.New);

      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;

      expect(mockFacade.loadComparisonResults).toHaveBeenCalledWith(
        'test-file-id',
        1,
        20,
        `${ComparisonProductStatus.Updated},${ComparisonProductStatus.New}`
      );
    });
  });

  describe('filter-change effect', () => {
    let mockRefresh: jest.Mock;

    beforeEach(() => {
      mockRefresh = jest.fn();
      Object.defineProperty(component, 'dataGrid', {
        value: () => ({
          instance: { repaintRows: mockRepaintRows, repaint: mockRepaint, refresh: mockRefresh },
        }),
        configurable: true,
        writable: true,
      });
    });

    it('should NOT call dataGrid.refresh when filter changes before first load', () => {
      component.onFilterToggle(ComparisonProductStatus.New);
      fixture.detectChanges();

      expect(mockRefresh).not.toHaveBeenCalled();
    });

    it('should call dataGrid.refresh when filter changes after first load', async () => {
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;

      component.onFilterToggle(ComparisonProductStatus.New);
      fixture.detectChanges();

      expect(mockRefresh).toHaveBeenCalled();
    });

    it('should reset selectedRowIndex, selectedRow, and close panel when filter changes after first load', async () => {
      const loadPromise = component.dataSource.load({ skip: 0, take: 20 });
      getComparisonResultsSuccessSubject.next({ results: singleUpdatedResponse });
      await loadPromise;
      component.selectedRowIndex.set(1);
      component.selectedRow.set({
        status: ComparisonProductStatus.Updated,
        changesCount: 1,
        changedFields: new Set(),
        beforeValues: {},
        attributes: [],
      } as any);
      component.panelOpen.set(true);

      component.onFilterToggle(ComparisonProductStatus.New);
      fixture.detectChanges();

      expect(component.selectedRowIndex()).toBeNull();
      expect(component.selectedRow()).toBeNull();
      expect(component.panelOpen()).toBe(false);
    });
  });

  describe('formatChangedTooltip', () => {
    it('should format tooltip with both values present', () => {
      const result = component.formatChangedTooltip('oldValue', 'newValue');
      expect(result).toBe('Changed: oldValue → newValue');
    });

    it('should show dash for null before value', () => {
      const result = component.formatChangedTooltip(null, 'newValue');
      expect(result).toBe('Changed: - → newValue');
    });

    it('should show dash for undefined before value', () => {
      const result = component.formatChangedTooltip(undefined, 'newValue');
      expect(result).toBe('Changed: - → newValue');
    });

    it('should show dash for empty string before value', () => {
      const result = component.formatChangedTooltip('', 'newValue');
      expect(result).toBe('Changed: - → newValue');
    });

    it('should show dash for null after value', () => {
      const result = component.formatChangedTooltip('oldValue', null);
      expect(result).toBe('Changed: oldValue → -');
    });

    it('should show dash for undefined after value', () => {
      const result = component.formatChangedTooltip('oldValue', undefined);
      expect(result).toBe('Changed: oldValue → -');
    });

    it('should show dash for empty string after value', () => {
      const result = component.formatChangedTooltip('oldValue', '');
      expect(result).toBe('Changed: oldValue → -');
    });

    it('should show dashes for both null values', () => {
      const result = component.formatChangedTooltip(null, null);
      expect(result).toBe('Changed: - → -');
    });

    it('should show dashes for both undefined values', () => {
      const result = component.formatChangedTooltip(undefined, undefined);
      expect(result).toBe('Changed: - → -');
    });

    it('should show dashes for both empty string values', () => {
      const result = component.formatChangedTooltip('', '');
      expect(result).toBe('Changed: - → -');
    });
  });

  describe('isChangedOnlyToggleDisabled', () => {
    it('should be false when default filter includes Updated', () => {
      expect(component.isChangedOnlyToggleDisabled()).toBe(false);
    });

    it('should be false when Updated is explicitly selected', () => {
      component.onFilterToggle(ComparisonProductStatus.Updated);

      expect(component.isChangedOnlyToggleDisabled()).toBe(false);
    });

    it('should be false when Updated + New are selected', () => {
      component.onFilterToggle(ComparisonProductStatus.Updated);
      component.onFilterToggle(ComparisonProductStatus.New);

      expect(component.isChangedOnlyToggleDisabled()).toBe(false);
    });

    it('should be false when Updated + Unchanged are selected', () => {
      component.onFilterToggle(ComparisonProductStatus.Updated);
      component.onFilterToggle(ComparisonProductStatus.Unchanged);

      expect(component.isChangedOnlyToggleDisabled()).toBe(false);
    });

    it('should be false when all three statuses are selected', () => {
      component.onSelectAllFilters();

      expect(component.isChangedOnlyToggleDisabled()).toBe(false);
    });

    it('should be true when only New is selected', () => {
      component.onFilterToggle(ComparisonProductStatus.New);

      expect(component.isChangedOnlyToggleDisabled()).toBe(true);
    });

    it('should be true when only Unchanged is selected', () => {
      component.onFilterToggle(ComparisonProductStatus.Unchanged);

      expect(component.isChangedOnlyToggleDisabled()).toBe(true);
    });

    it('should be true when New + Unchanged are selected', () => {
      component.onFilterToggle(ComparisonProductStatus.New);
      component.onFilterToggle(ComparisonProductStatus.Unchanged);

      expect(component.isChangedOnlyToggleDisabled()).toBe(true);
    });
  });

  describe('showChangedOnly auto-disable effect', () => {
    it('should turn off showChangedOnly when filter changes to exclude Updated', () => {
      component.showChangedOnly.set(true);
      fixture.detectChanges();

      component.onFilterToggle(ComparisonProductStatus.New);
      fixture.detectChanges();

      expect(component.showChangedOnly()).toBe(false);
    });

    it('should not affect showChangedOnly when filter still includes Updated', () => {
      component.showChangedOnly.set(true);
      fixture.detectChanges();

      component.onFilterToggle(ComparisonProductStatus.Updated);
      fixture.detectChanges();

      expect(component.showChangedOnly()).toBe(true);
    });

    it('should turn off showChangedOnly when switching from Updated to New only', () => {
      component.onFilterToggle(ComparisonProductStatus.Updated);
      component.showChangedOnly.set(true);
      fixture.detectChanges();

      component.onFilterToggle(ComparisonProductStatus.Updated);
      component.onFilterToggle(ComparisonProductStatus.New);
      fixture.detectChanges();

      expect(component.showChangedOnly()).toBe(false);
    });

    it('should not change showChangedOnly when it is already false and toggle becomes disabled', () => {
      component.showChangedOnly.set(false);
      fixture.detectChanges();

      component.onFilterToggle(ComparisonProductStatus.New);
      fixture.detectChanges();

      expect(component.showChangedOnly()).toBe(false);
    });
  });
});
