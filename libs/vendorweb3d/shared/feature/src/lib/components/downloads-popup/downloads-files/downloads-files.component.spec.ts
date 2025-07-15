import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadsFilesComponent } from './downloads-files.component';
import { DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { MAX_SELECTION_LIMIT, ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
import { ImageFallbackDirective } from '../../../directives/image-fallback.directive';
import {
  CellPreparedEvent,
  Column,
  OptionChangedEvent,
  RowClickEvent,
  SelectionChangedEvent,
} from 'devextreme/ui/data_grid';
import dxCheckBox from 'devextreme/ui/check_box';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

const MOCK_FILES: ProductDetailsFile[] = [
  { id: '1', fileName: 'File1.pdf', fileType: 'PDF', image: '', applicationVersion: null },
  { id: '2', fileName: 'File2.pdf', fileType: 'PDF', image: '', applicationVersion: null },
  { id: '3', fileName: 'File3.pdf', fileType: 'PDF', image: '', applicationVersion: null },
];

describe('DownloadsFilesComponent', () => {
  let component: DownloadsFilesComponent;
  let fixture: ComponentFixture<DownloadsFilesComponent>;
  let downloadFilesFacade: Vendorweb3dDownloadFilesFacade;

  beforeEach(async () => {
    const downloadFilesFacadeStub = {
      fetchLatestProductImage: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [DownloadsFilesComponent, ImageFallbackDirective],
      imports: [DxDataGridModule, DxoSelectionModule, DxiColumnModule, DxTooltipModule],
      providers: [{ provide: Vendorweb3dDownloadFilesFacade, useFactory: () => downloadFilesFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadsFilesComponent);
    downloadFilesFacade = TestBed.inject(Vendorweb3dDownloadFilesFacade);
    component = fixture.componentInstance;
    component.files = MOCK_FILES;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize dataSource with input files', () => {
    expect(component.dataSource).toEqual([...MOCK_FILES]);
  });

  it('should emit the deleted file ID', () => {
    const rowClickEvent: RowClickEvent = {
      component: {} as RowClickEvent['component'],
      element: document.createElement('div'),
      model: {},
      data: { id: 1 },
      key: '1',
      values: [],
      rowIndex: 0,
      columns: [] as Column[],
      rowType: 'data',
      rowElement: document.createElement('tr'),
      handled: false,
    };

    const emitSpy = jest.spyOn(component.deleteFile, 'emit');
    component.onDelete(rowClickEvent);
    expect(emitSpy).toHaveBeenCalledWith(1);
  });

  it('should emit the loaded file ID', () => {
    const rowClickEvent: RowClickEvent = {
      component: {} as RowClickEvent['component'],
      element: document.createElement('div'),
      model: {},
      data: { id: 2 },
      key: '1',
      values: [],
      rowIndex: 0,
      columns: [] as Column[],
      rowType: 'data',
      rowElement: document.createElement('tr'),
      handled: false,
    };

    const emitSpy = jest.spyOn(component.loadFile, 'emit');
    component.onLoad(rowClickEvent);
    expect(emitSpy).toHaveBeenCalledWith(2);
  });

  it('should set product file image loaded state', () => {
    component.productFilesImageLoadStateMap = {};

    component.setFileImageLoadedState('testId');

    expect(component.productFilesImageLoadStateMap['testId']).toBeTruthy();
  });

  it('should clear file image loaded state', () => {
    component.productFilesImageLoadStateMap = {
      key1: 'testId',
      key2: 'testId2',
    };

    const mockEvent = {
      fullName: 'paging.pageIndex',
    } as OptionChangedEvent;

    component.clearProductFilesImageLoadStateMap(mockEvent);

    expect(Object.keys(component.productFilesImageLoadStateMap).length).toEqual(0);
  });

  it('should not clear file image loaded state for other events', () => {
    component.productFilesImageLoadStateMap = {
      key1: 'testId',
      key2: 'testId2',
    };

    const mockEvent = {
      fullName: 'some.other.option',
    } as OptionChangedEvent;

    component.clearProductFilesImageLoadStateMap(mockEvent);

    expect(Object.keys(component.productFilesImageLoadStateMap).length).toEqual(2);
  });

  it('should attempt to refetch image on image error', () => {
    const product: ProductDetailsFile = { id: 'testId', productId: 123 } as ProductDetailsFile;
    component.refetchProductImage(product);

    expect(downloadFilesFacade.fetchLatestProductImage).toHaveBeenCalledWith(product.productId);
    expect(component.refetchProducts).toContain(product.id);
  });

  it('should not refetch image if already attempted', () => {
    const product: ProductDetailsFile = { id: 'testId', productId: 123 } as ProductDetailsFile;
    component.refetchProducts = ['testId'];
    component.refetchProductImage(product);

    expect(downloadFilesFacade.fetchLatestProductImage).not.toHaveBeenCalled();
    expect(component.refetchProducts).toContain(product.id);
  });

  it('should emit the selected files and toggle checkbox state when selection changes', () => {
    const selectionChangedEvent: SelectionChangedEvent = {
      selectedRowsData: MOCK_FILES,
      selectedRowKeys: MOCK_FILES.map((file) => file.id),
      component: {} as SelectionChangedEvent['component'],
      element: document.createElement('div'),
      currentSelectedRowKeys: MOCK_FILES.map((file) => file.id),
      currentDeselectedRowKeys: [],
    };

    const emitSpy = jest.spyOn(component.selectFile, 'emit');
    component.onSelectionChanged(selectionChangedEvent);

    expect(emitSpy).toHaveBeenCalledWith(MOCK_FILES.slice(0, MAX_SELECTION_LIMIT));
    expect(component.isMaxSelectionReached).toBe(MOCK_FILES.length >= MAX_SELECTION_LIMIT);
  });

  it('should clear selection and reset isMaxSelectionReached when 10000 more rows are selected', () => {
    const mockEvent: SelectionChangedEvent = {
      selectedRowsData: new Array(MAX_SELECTION_LIMIT * 2).fill({}),
      selectedRowKeys: Array.from({ length: MAX_SELECTION_LIMIT * 2 }, (_, i) => i + 1),
      component: {} as SelectionChangedEvent['component'],
      element: document.createElement('div'),
      currentSelectedRowKeys: Array.from({ length: MAX_SELECTION_LIMIT }, (_, i) => i + 1),
      currentDeselectedRowKeys: [],
    };

    component.onSelectionChanged(mockEvent);

    expect(component.selectedRowKeys).toEqual([]);
    expect(component.isMaxSelectionReached).toBe(false);

    const selectionDifference = mockEvent.selectedRowKeys.length - mockEvent.currentSelectedRowKeys.length;
    expect(selectionDifference).toBe(10000);
  });

  it('should set isMaxSelectionReached to true and limit selection when more than 10000 rows are selected', () => {
    const mockEvent: SelectionChangedEvent = {
      selectedRowsData: new Array(MAX_SELECTION_LIMIT + 1).fill({}),
      selectedRowKeys: Array.from({ length: MAX_SELECTION_LIMIT + 1 }, (_, i) => i + 1),
      component: { deselectRows: jest.fn() } as unknown as SelectionChangedEvent['component'],
      element: document.createElement('div'),
      currentSelectedRowKeys: Array.from({ length: MAX_SELECTION_LIMIT + 1 }, (_, i) => i + 1),
      currentDeselectedRowKeys: [],
    };

    const deselectRowsSpy = jest.spyOn(mockEvent.component, 'deselectRows');
    const emitSpy = jest.spyOn(component.selectFile, 'emit');

    component.onSelectionChanged(mockEvent);

    expect(component.isMaxSelectionReached).toBe(true);
    expect(component.selectedRowKeys).toEqual(Array.from({ length: MAX_SELECTION_LIMIT }, (_, i) => i + 1));
    expect(emitSpy).toHaveBeenCalledWith(mockEvent.selectedRowsData.slice(0, MAX_SELECTION_LIMIT));
    expect(deselectRowsSpy).not.toHaveBeenCalled();
  });

  it('showToastNotificationChange should update showToastNotification to false', () => {
    component.showToastNotification = true;

    component.showToastNotificationChange(false);

    expect(component.showToastNotification).toBe(false);
  });

  it('should disable checkbox and set pointerEvents when max selection is reached', () => {
    const cellElement = document.createElement('div');
    const checkboxElement = document.createElement('div');
    checkboxElement.classList.add('dx-select-checkbox');
    cellElement.appendChild(checkboxElement);
    component.selectedRowKeys = [1];
    component.isMaxSelectionReached = true;

    Object.defineProperty(cellElement.style, 'pointerEvents', {
      value: 'none',
      writable: true,
    });

    const mockDxCheckBoxInstance = {
      option: jest.fn(),
    };

    jest.spyOn(dxCheckBox, 'getInstance').mockReturnValue(mockDxCheckBoxInstance as any);

    const mockEvent: CellPreparedEvent = {
      rowType: 'data',
      column: { type: 'selection' },
      data: { id: 1 },
      cellElement: cellElement,
    } as any;

    component.onCellPrepared(mockEvent);

    expect(cellElement.style.pointerEvents).toBe('none');
  });

  it('should disable checkbox and set pointerEvents when all conditions are met', () => {
    const optionMock = jest.fn();
    const instanceMock = { option: optionMock };
    const getInstanceSpy = jest.spyOn(dxCheckBox, 'getInstance').mockReturnValue(instanceMock as any);

    const checkboxElem = document.createElement('div');
    checkboxElem.className = 'dx-select-checkbox';
    const cellElem = document.createElement('td');
    cellElem.appendChild(checkboxElem);

    const event = {
      rowType: 'data',
      column: { type: 'selection' },
      data: { id: 3 },
      cellElement: cellElem,
    } as any;

    component.selectedRowKeys = [1, 2];
    component.isMaxSelectionReached = true;

    component.onCellPrepared(event);

    expect(cellElem.style.pointerEvents).toBe('none');
    expect(getInstanceSpy).toHaveBeenCalledWith(checkboxElem);
    expect(optionMock).toHaveBeenCalledWith('disabled', true);

    getInstanceSpy.mockRestore();
  });

  it('should do nothing if rowType is not data', () => {
    const event = {
      rowType: 'header',
      column: { type: 'selection' },
      data: { id: 3 },
      cellElement: document.createElement('td'),
    } as any;

    expect(() => component.onCellPrepared(event)).not.toThrow();
  });

  it('should do nothing if column.type is not selection', () => {
    const event = {
      rowType: 'data',
      column: { type: 'data' },
      data: { id: 3 },
      cellElement: document.createElement('td'),
    } as any;

    expect(() => component.onCellPrepared(event)).not.toThrow();
  });

  it('should do nothing if id este deja selectat', () => {
    component.selectedRowKeys = [3];
    const event = {
      rowType: 'data',
      column: { type: 'selection' },
      data: { id: 3 },
      cellElement: document.createElement('td'),
    } as any;

    expect(() => component.onCellPrepared(event)).not.toThrow();
  });

  it('should do nothing if isMaxSelectionReached este false', () => {
    component.selectedRowKeys = [];
    component.isMaxSelectionReached = false;
    const event = {
      rowType: 'data',
      column: { type: 'selection' },
      data: { id: 3 },
      cellElement: document.createElement('td'),
    } as any;

    expect(() => component.onCellPrepared(event)).not.toThrow();
  });

  it('should not throw if checkbox element does not exist', () => {
    const cellElem = document.createElement('td');
    const event = {
      rowType: 'data',
      column: { type: 'selection' },
      data: { id: 3 },
      cellElement: cellElem,
    } as any;

    expect(() => component.onCellPrepared(event)).not.toThrow();
  });

  it('should disable checkboxes and set pointer events when max selection is reached', () => {
    const cellElement = document.createElement('div');
    cellElement.classList.add('dx-editor-cell');
    component.isMaxSelectionReached = true;

    const checkboxElement = document.createElement('div');
    checkboxElement.classList.add('dx-select-checkbox');

    Object.defineProperty(cellElement.style, 'pointerEvents', {
      value: '',
      writable: true,
    });

    const mockDxCheckBoxInstance = {
      option: jest.fn((key) => (key === 'value' ? false : undefined)),
    };

    jest.spyOn(dxCheckBox, 'getInstance').mockReturnValue(mockDxCheckBoxInstance as any);

    document.getElementsByClassName = jest.fn((className) => {
      if (className === 'dx-select-checkbox') return [checkboxElement];
      if (className === 'dx-editor-cell') return [cellElement];
      return [];
    }) as any;

    component.toggleCheckboxesDisabledState();

    expect(mockDxCheckBoxInstance.option).toHaveBeenCalledWith('disabled', true);
    expect(cellElement.style.pointerEvents).toBe('none');
  });

  it('should not disable checkboxes and set pointer events when max selection is reached', () => {
    const cellElement = document.createElement('div');
    cellElement.classList.add('dx-editor-cell');
    component.isMaxSelectionReached = false;

    const checkboxElement = document.createElement('div');
    checkboxElement.classList.add('dx-select-checkbox');

    Object.defineProperty(cellElement.style, 'pointerEvents', {
      value: '',
      writable: true,
    });

    const mockDxCheckBoxInstance = {
      option: jest.fn((key) => (key === 'value' ? false : undefined)),
    };

    jest.spyOn(dxCheckBox, 'getInstance').mockReturnValue(mockDxCheckBoxInstance as any);

    document.getElementsByClassName = jest.fn((className) => {
      if (className === 'dx-select-checkbox') return [checkboxElement];
      if (className === 'dx-editor-cell') return [cellElement];
      return [];
    }) as any;

    component.toggleCheckboxesDisabledState();

    expect(mockDxCheckBoxInstance.option).toHaveBeenCalledWith('disabled', false);
    expect(cellElement.style.pointerEvents).toBe('auto');
  });

  describe('ngOnChanges', () => {
    it('should set selectedFileId to null when isAltchaStatusVisible is false', () => {
      component.selectedFileId = 1;

      component.ngOnChanges({
        isAltchaStatusVisible: {
          currentValue: false,
          previousValue: true,
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      expect(component.selectedFileId).toBeNull();
    });

    it('should not change selectedFileId when isAltchaStatusVisible is true', () => {
      component.selectedFileId = 1;

      component.ngOnChanges({
        isAltchaStatusVisible: {
          currentValue: true,
          previousValue: false,
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      expect(component.selectedFileId).toBe(1);
    });

    it('should not change selectedFileId when isAltchaStatusVisible is missing', () => {
      component.selectedFileId = 1;

      component.ngOnChanges({});

      expect(component.selectedFileId).toBe(null);
    });
  });
});
