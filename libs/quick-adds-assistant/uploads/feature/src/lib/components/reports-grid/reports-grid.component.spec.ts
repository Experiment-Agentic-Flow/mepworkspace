import { ComponentFixture, fakeAsync, flushMicrotasks, TestBed, tick } from '@angular/core/testing';
import { ReportsGridComponent } from './reports-grid.component';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular';
import { of } from 'rxjs';
import { QuickAddsAssistantUploadsFacade, UploadsService } from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { ReportTypes } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { Store } from '@ngrx/store';

describe('ReportsGridComponent', () => {
  let component: ReportsGridComponent;
  let fixture: ComponentFixture<ReportsGridComponent>;
  let uploadsFacade: any;
  let uploadsService: any;
  let storeStub: any;

  const mockResultUploads = {
    pageNumber: 1,
    pageSize: 10,
    totalItems: 1,
    items: [
      {
        id: 2,
        fileName: 'test2.csv',
        uploadedAt: new Date(),
        status: 'Completed',
        reports: [
          { type: ReportTypes.Accuracy, downloadUrl: 'accuracy-url' },
          { type: ReportTypes.Comparison, downloadUrl: 'comparison-url' },
        ],
      },
    ],
  };

  beforeEach(async () => {
    uploadsFacade = {
      resultUploads$: of(mockResultUploads),
      loadResultUploads: jest.fn(),
      resetReloadResultUploads: jest.fn(),
      clearResultUploads: jest.fn(),
      cancelResultUpload: jest.fn(),
      selectResultUploads: jest.fn(),
    };
    uploadsService = {
      downloadFile: jest.fn(),
    };

    storeStub = {
      select: jest.fn().mockReturnValue(of(false)),
    };

    await TestBed.configureTestingModule({
      declarations: [ReportsGridComponent],
      providers: [
        { provide: QuickAddsAssistantUploadsFacade, useValue: uploadsFacade },
        { provide: UploadsService, useValue: uploadsService },
        { provide: Store, useValue: storeStub },
      ],
      imports: [DxDataGridModule],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportsGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = {
      instance: {
        pageIndex: jest.fn(),
        refresh: jest.fn(),
        deselectAll: jest.fn(),
        updateDimensions: jest.fn(),
      },
    } as unknown as DxDataGridComponent;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize dataSource and emit totalResultCount', async () => {
    const emitSpy = jest.spyOn(component.totalResultCountChange, 'emit');
    component.ngOnInit();
    const result = await component.dataSource.load({ skip: 0, take: 10 });
    expect(uploadsFacade.loadResultUploads).toHaveBeenCalledWith(10, 1);
    expect(result).toEqual({
      data: mockResultUploads.items,
      totalCount: mockResultUploads.totalItems,
    });
    expect(component.totalResultCount).toBe(mockResultUploads.totalItems);
    expect(emitSpy).toHaveBeenCalledWith(mockResultUploads.totalItems);
  });

  it('should call downloadFile with accuracy report url on download()', () => {
    const event = {
      data: {
        reports: [
          { type: ReportTypes.Accuracy, downloadUrl: 'accuracy-url' },
          { type: ReportTypes.Comparison, downloadUrl: 'comparison-url' },
        ],
      },
    };
    component.download(event as any);
    expect(uploadsService.downloadFile).toHaveBeenCalledWith('accuracy-url');
  });

  it('should open confirmation popup and store id/name when cancel() is called', () => {
    const event = {
      data: { id: 1, fileName: 'test' },
    };
    expect(component.showConfirmationPopup).toBeFalsy();
    component.cancel(event as any);
    expect(component.showConfirmationPopup).toBe(true);
    expect(component.cancelResultId).toBe(1);
    expect(component.cancelResultName).toBe('test');
  });

  it('should call cancelResultUpload with stored id/name and hide popup when cancelFileProcessing() is called', () => {
    component.cancelResultId = 1;
    component.cancelResultName = 'test';
    component.showConfirmationPopup = true;
    component.cancelFileProcessing();
    expect(uploadsFacade.cancelResultUpload).toHaveBeenCalledWith(1, 'test');
    expect(component.showConfirmationPopup).toBe(false);
  });

  it('should handle reloadUploads=true and call all reload methods', () => {
    const clearResultUploadsSpy = jest.spyOn(uploadsFacade, 'clearResultUploads');
    const pageIndexSpy = jest.fn();
    const refreshSpy = jest.fn();
    const deselectAllSpy = jest.fn();
    const resetReloadResultUploadsSpy = jest.spyOn(uploadsFacade, 'resetReloadResultUploads');

    storeStub.select = jest.fn().mockReturnValue(of(true));

    fixture = TestBed.createComponent(ReportsGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = {
      instance: {
        pageIndex: pageIndexSpy,
        refresh: refreshSpy,
        deselectAll: deselectAllSpy,
        updateDimensions: jest.fn(),
      },
    } as unknown as DxDataGridComponent;
    fixture.detectChanges();

    component.ngOnInit();

    expect(clearResultUploadsSpy).toHaveBeenCalled();
    expect(pageIndexSpy).toHaveBeenCalledWith(0);
    expect(refreshSpy).toHaveBeenCalled();
    expect(deselectAllSpy).toHaveBeenCalled();
    expect(resetReloadResultUploadsSpy).toHaveBeenCalled();
  });

  it('should call updateDimensions after data is loaded and timeout completes', fakeAsync(() => {
    const updateDimensionsSpy = jest.spyOn(component.dataGrid.instance!, 'updateDimensions');

    component.ngOnInit();

    component.dataSource.load({ skip: 0, take: 10 });

    flushMicrotasks();

    tick();
    expect(updateDimensionsSpy).toHaveBeenCalled();
  }));

  it('should only select completed rows and call selectResultUploads with them', () => {
    component.dataGrid = {
      instance: {
        getVisibleRows: () => [
          { data: { id: '1', status: 'Completed' } },
          { data: { id: '2', status: 'Pending' } },
          { data: { id: '3', status: 'Completed' } },
        ],
        getRowIndexByKey: () => 0,
        getRowElement: () => [{ querySelector: () => ({ classList: { add: jest.fn(), remove: jest.fn() } }) }],
      },
    } as any;
    // Patch style property for all row elements
    const rowElements = component.dataGrid.instance.getRowElement(0);
    rowElements.forEach((el: any) => Object.defineProperty(el, 'style', { value: {}, configurable: true }));

    component.onSelectionChanged({
      selectedRowKeys: ['1', '2', '3'],
      element: document.createElement('div'),
      currentSelectedRowKeys: '',
    });

    expect(uploadsFacade.selectResultUploads).toHaveBeenCalledWith(['1', '3']);
  });

  it('should disable checkboxes for non-completed rows in onContentReady', () => {
    const element = document.createElement('div');
    const rowElement = document.createElement('div');
    const checkbox = document.createElement('div');
    checkbox.classList.add = jest.fn();
    rowElement.querySelector = jest.fn().mockReturnValue(checkbox);
    Object.defineProperty(rowElement, 'style', { value: {}, configurable: true });
    const getRowElement = jest.fn().mockReturnValue(rowElement);

    const visibleRows = [{ data: { id: '1', status: 'Completed' } }, { data: { id: '2', status: 'Pending' } }];

    component.onContentReady({
      component: {
        getVisibleRows: () => visibleRows,
        getRowIndexByKey: () => 1,
        getRowElement,
      },
      element,
    });

    expect(rowElement.style.pointerEvents).toBe('none');
    expect(checkbox.classList.add).toHaveBeenCalledWith('dx-state-disabled');
  });

  it('should include ids not found in visibleRows when selecting', () => {
    // Only one visible row, but selectedRowKeys includes a missing id
    component.dataGrid = {
      instance: {
        getVisibleRows: () => [{ data: { id: '1', status: 'Completed' } }],
        getRowIndexByKey: () => 0,
        getRowElement: () => [{ querySelector: () => ({ classList: { add: jest.fn(), remove: jest.fn() } }) }],
      },
    } as any;
    // Patch style property for all row elements
    const rowElements = component.dataGrid.instance.getRowElement(0);
    rowElements.forEach((el: any) => Object.defineProperty(el, 'style', { value: {}, configurable: true }));

    component.onSelectionChanged({
      selectedRowKeys: ['1', 'missing-id'],
      element: document.createElement('div'),
      currentSelectedRowKeys: '',
    });

    // Should include both '1' and 'missing-id'
    expect(uploadsFacade.selectResultUploads).toHaveBeenCalledWith(['1', 'missing-id']);
  });

  it('should use rowElements[0] when getRowElement returns an array with multiple elements', () => {
    const element = document.createElement('div');
    const firstRowElement = document.createElement('div');
    const secondRowElement = document.createElement('div');
    const checkbox = document.createElement('div');
    checkbox.classList.add = jest.fn();
    firstRowElement.querySelector = jest.fn().mockReturnValue(checkbox);
    Object.defineProperty(firstRowElement, 'style', { value: {}, configurable: true });
    Object.defineProperty(secondRowElement, 'style', { value: {}, configurable: true });
    const getRowElement = jest.fn().mockReturnValue([firstRowElement, secondRowElement]);

    const visibleRows = [{ data: { id: '1', status: 'Pending' } }];

    component.onContentReady({
      component: {
        getVisibleRows: () => visibleRows,
        getRowIndexByKey: () => 0,
        getRowElement,
      },
      element,
    });

    // Only firstRowElement should be affected
    expect(firstRowElement.style.pointerEvents).toBe('none');
    expect(checkbox.classList.add).toHaveBeenCalledWith('dx-state-disabled');
    expect(secondRowElement.style.pointerEvents).toBeUndefined();
  });

  it('should disable checkboxes for completed rows not in completedIds when max selection reached via onSelectionChanged', () => {
    jest.useFakeTimers();
    const completedIds = ['1', '2', '3', '4', '5'];
    const visibleRows = [
      { data: { id: '1', status: 'Completed' } },
      { data: { id: '2', status: 'Completed' } },
      { data: { id: '3', status: 'Completed' } },
      { data: { id: '4', status: 'Completed' } },
      { data: { id: '5', status: 'Completed' } },
      { data: { id: '6', status: 'Completed' } }, // not selected
    ];
    const rowElements = visibleRows.map(() => {
      const rowElement = document.createElement('div');
      const checkbox = document.createElement('div');
      checkbox.classList.add = jest.fn();
      checkbox.classList.remove = jest.fn();
      rowElement.querySelector = jest.fn().mockReturnValue(checkbox);
      Object.defineProperty(rowElement, 'style', { value: {}, configurable: true });
      return rowElement;
    });
    const getRowElement = jest.fn((rowIndex) => rowElements[rowIndex]);
    const getRowIndexByKey = jest.fn((id) => visibleRows.findIndex((r) => r.data.id === id));
    component.dataGrid = {
      instance: {
        getVisibleRows: () => visibleRows,
        getRowIndexByKey,
        getRowElement,
      },
    } as any;
    (component as any).uploadStatus = { Completed: 'Completed' };

    // Call the real method
    component.onSelectionChanged({
      selectedRowKeys: completedIds,
      element: document.createElement('div'),
      currentSelectedRowKeys: '',
    });

    // Advance timers to trigger setTimeout logic
    jest.runAllTimers();

    // Only the 6th row should be disabled
    expect(rowElements[5].style.pointerEvents).toBe('none');
    const checkbox6 = rowElements[5].querySelector('.dx-select-checkbox');
    expect(checkbox6.classList.add).toHaveBeenCalledWith('dx-state-disabled');
    // The first 5 should be enabled
    for (let i = 0; i < 5; i++) {
      expect(rowElements[i].style.pointerEvents).toBe('');
      const checkbox = rowElements[i].querySelector('.dx-select-checkbox');
      expect(checkbox.classList.remove).toHaveBeenCalledWith('dx-state-disabled');
    }
    jest.useRealTimers();
  });

  it('should use rowElements[0] when getRowElement returns an array in onSelectionChanged', () => {
    jest.useFakeTimers();
    const completedIds = ['1'];
    const visibleRows = [{ data: { id: '1', status: 'Completed' } }];
    // Simulate getRowElement returning an array
    const firstRowElement = document.createElement('div');
    const secondRowElement = document.createElement('div');
    const checkbox = document.createElement('div');
    checkbox.classList.add = jest.fn();
    checkbox.classList.remove = jest.fn();
    firstRowElement.querySelector = jest.fn().mockReturnValue(checkbox);
    Object.defineProperty(firstRowElement, 'style', { value: {}, configurable: true });
    Object.defineProperty(secondRowElement, 'style', { value: {}, configurable: true });
    const getRowElement = jest.fn().mockReturnValue([firstRowElement, secondRowElement]);
    const getRowIndexByKey = jest.fn().mockReturnValue(0);

    component.dataGrid = {
      instance: {
        getVisibleRows: () => visibleRows,
        getRowIndexByKey,
        getRowElement,
      },
    } as any;
    (component as any).uploadStatus = { Completed: 'Completed' };

    component.onSelectionChanged({
      selectedRowKeys: completedIds,
      element: document.createElement('div'),
      currentSelectedRowKeys: '',
    });

    jest.runAllTimers();

    // Only firstRowElement should be affected
    expect(firstRowElement.style.pointerEvents).toBe('');
    expect(checkbox.classList.remove).toHaveBeenCalledWith('dx-state-disabled');
    expect(secondRowElement.style.pointerEvents).toBeUndefined();
    jest.useRealTimers();
  });
});
