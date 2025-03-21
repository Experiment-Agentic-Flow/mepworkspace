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

const MOCK_FILES: ProductDetailsFile[] = [
  { id: '1', fileName: 'File1.pdf', fileType: 'PDF', image: '' },
  { id: '2', fileName: 'File2.pdf', fileType: 'PDF', image: '' },
  { id: '3', fileName: 'File3.pdf', fileType: 'PDF', image: '' },
];

describe('DownloadsFilesComponent', () => {
  let component: DownloadsFilesComponent;
  let fixture: ComponentFixture<DownloadsFilesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DownloadsFilesComponent, ImageFallbackDirective],
      imports: [DxDataGridModule, DxoSelectionModule, DxiColumnModule, DxTooltipModule],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadsFilesComponent);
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

  it('should toggle checkboxes disabled state on selection change', () => {
    const toggleCheckboxesDisabledStateSpy = jest.spyOn(component, 'toggleCheckboxesDisabledState');
    const event: SelectionChangedEvent = {
      component: {} as SelectionChangedEvent['component'],
      element: document.createElement('div'),
      model: {},
      selectedRowsData: MOCK_FILES,
      selectedRowKeys: MOCK_FILES.map((file) => file.id),
      currentSelectedRowKeys: [],
      currentDeselectedRowKeys: [],
    };
    component.onSelectionChanged(event);

    expect(toggleCheckboxesDisabledStateSpy).toHaveBeenCalled();
  });

  it('should emit the selected files and toggle checkbox state when selection changes', () => {
    const selectionChangedEvent: SelectionChangedEvent = {
      selectedRowsData: MOCK_FILES,
      selectedRowKeys: MOCK_FILES.map((file) => file.id),
      component: {} as SelectionChangedEvent['component'],
      element: document.createElement('div'),
      currentSelectedRowKeys: [],
      currentDeselectedRowKeys: [],
    };

    const emitSpy = jest.spyOn(component.selectFile, 'emit');
    component.onSelectionChanged(selectionChangedEvent);

    expect(emitSpy).toHaveBeenCalledWith(MOCK_FILES);
    expect(component.isMaxSelectionReached).toBeFalsy();
  });

  it('should set isMaxSelectionReached to true and deselect extra rows when selection limit is reached', () => {
    const mockEvent = {
      selectedRowsData: new Array(MAX_SELECTION_LIMIT + 1).fill({}),
      selectedRowKeys: [1, 2, 3, 4, 5, 6],
      component: { deselectRows: jest.fn() } as unknown as SelectionChangedEvent['component'],
    } as SelectionChangedEvent;

    const deselectRowsSpy = jest.spyOn(mockEvent.component, 'deselectRows');
    const emitSpy = jest.spyOn(component.selectFile, 'emit');

    component.onSelectionChanged(mockEvent);

    expect(component.isMaxSelectionReached).toBe(true);
    expect(deselectRowsSpy).toHaveBeenCalledWith(mockEvent.selectedRowKeys.slice(MAX_SELECTION_LIMIT));
    expect(emitSpy).toHaveBeenCalledWith(mockEvent.selectedRowsData.slice(0, MAX_SELECTION_LIMIT));
  });

  it('should disable unchecked checkboxes when max selection is reached', () => {
    component.isMaxSelectionReached = true;

    const checkboxMock = {
      option: jest.fn((key) => (key === 'value' ? false : undefined)),
    };

    jest.spyOn(dxCheckBox, 'getInstance').mockReturnValue(checkboxMock as unknown as dxCheckBox);

    document.getElementsByClassName = jest
      .fn()
      .mockReturnValue([{ getElementsByClassName: jest.fn().mockReturnValue([{}]) }]);

    component.toggleCheckboxesDisabledState();

    expect(checkboxMock.option).toHaveBeenCalledWith('disabled', true);
  });

  it('should enable all checkboxes when max selection is not reached', () => {
    component.isMaxSelectionReached = false;

    const checkboxMock = {
      option: jest.fn(),
    };

    jest.spyOn(dxCheckBox, 'getInstance').mockReturnValue(checkboxMock as unknown as dxCheckBox);

    document.getElementsByClassName = jest
      .fn()
      .mockReturnValue([
        { getElementsByClassName: jest.fn().mockReturnValue([{ option: jest.fn().mockReturnValue(true) }]) },
      ]);

    component.toggleCheckboxesDisabledState();

    expect(checkboxMock.option).toHaveBeenCalledWith('disabled', false);
  });

  it('should disable the checkbox if max selection is reached and row is not selected', () => {
    component.isMaxSelectionReached = true;
    component.selectedRowKeys = [1, 2, 3];

    const checkboxMock = {
      option: jest.fn(),
    };

    const mockCellElement = document.createElement('div');
    const mockCheckbox = document.createElement('div');
    mockCheckbox.classList.add('dx-select-checkbox');
    mockCellElement.appendChild(mockCheckbox);

    jest.spyOn(dxCheckBox, 'getInstance').mockReturnValue(checkboxMock as unknown as dxCheckBox);

    const mockEvent = {
      rowType: 'data',
      column: { type: 'selection' },
      data: { id: 4 },
      cellElement: mockCellElement,
    } as unknown as CellPreparedEvent;

    component.onCellPrepared(mockEvent);

    expect(dxCheckBox.getInstance).toHaveBeenCalledWith(mockCheckbox);
    expect(checkboxMock.option).toHaveBeenCalledWith('disabled', true);
  });

  it('showToastNotificationChange should update showToastNotification to false', () => {
    component.showToastNotification = true;

    component.showToastNotificationChange(false);

    expect(component.showToastNotification).toBe(false);
  });
});
