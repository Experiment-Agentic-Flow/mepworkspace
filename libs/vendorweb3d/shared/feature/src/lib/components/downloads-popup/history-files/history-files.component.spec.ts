import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HistoryFilesComponent } from './history-files.component';
import { DxDataGridModule } from 'devextreme-angular';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { of, Subject } from 'rxjs';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { DOWNLOAD_HISTORY_EMPTY_STATE, DOWNLOAD_HISTORY_PAGINATED_OBJECT } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService } from '@hcworkspace/vendorweb3d/shared/feature';
import { ImageFallbackDirective } from '@hcworkspace/vendorweb3d/shared/feature';

describe('HistoryFilesComponent', () => {
  let component: HistoryFilesComponent;
  let fixture: ComponentFixture<HistoryFilesComponent>;
  let searchFacadeMock: Partial<Vendorweb3dSearchFacade>;
  let downloadFilesService: DownloadFilesService;
  const mockDataGrid = {
    instance: {
      clearSelection: jest.fn(),
      selectRows: jest.fn(),
      getSelectedRowKeys: jest.fn().mockReturnValue([1, 2]),
    },
  };

  const mockFileDownloadService = {
    clearFilesSelection: new Subject<boolean>(),
  };

  searchFacadeMock = {
    downloadHistoryList$: of(DOWNLOAD_HISTORY_EMPTY_STATE),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HistoryFilesComponent, ImageFallbackDirective],
      imports: [DxDataGridModule, DxoSelectionModule, DxiColumnModule],
      providers: [
        { provide: downloadFilesService, useValue: mockFileDownloadService },
        { provide: Vendorweb3dSearchFacade, useFactory: () => searchFacadeMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HistoryFilesComponent);
    component = fixture.componentInstance;
    component.files = DOWNLOAD_HISTORY_PAGINATED_OBJECT.items;
    downloadFilesService = TestBed.inject(DownloadFilesService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit selected files on selection change', () => {
    const emitSpy = jest.spyOn(component.select, 'emit');
    const event = { selectedRowsData: [DOWNLOAD_HISTORY_PAGINATED_OBJECT.items[0]] };
    component.onSelectionChanged(event);
    expect(emitSpy).toHaveBeenCalledWith(event.selectedRowsData);
  });

  it('should emit the added file ID', () => {
    const emitSpy = jest.spyOn(component.add, 'emit');
    const event = { data: { id: '1' } };
    component.onAdd(event);
    expect(emitSpy).toHaveBeenCalledWith('1');
  });

  it('should handle selection correctly when adding a file', () => {
    const event = { data: { id: '1' } };
    jest.spyOn(component, 'handleSelection');
    component.onAdd(event);
    expect(component.handleSelection).toHaveBeenCalledWith('1');
  });

  it('should clear selection when clearFilesSelection is true', () => {
    component.dataGrid = mockDataGrid as any;
    downloadFilesService.clearFilesSelection.next(true);

    fixture.detectChanges();

    expect(mockDataGrid.instance.clearSelection).toHaveBeenCalled();
  });

  it('should handle undefined dataGrid gracefully', () => {
    component.dataGrid = undefined;
    expect(() => component.handleSelection(1)).not.toThrow();
  });

  it('should handle selection and update correctly based on selected keys', () => {
    component.dataGrid = mockDataGrid as any;
    mockDataGrid.instance.getSelectedRowKeys.mockReturnValue([1, 2, 3]);

    component.handleSelection(4);
    expect(mockDataGrid.instance.clearSelection).toHaveBeenCalled();
    expect(mockDataGrid.instance.selectRows).toHaveBeenCalledWith([1, 2, 3], true);
    expect(component.singleAddedFilesIds).toEqual([]);
  });
});
