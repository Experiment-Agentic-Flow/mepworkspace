import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadsFilesComponent } from './downloads-files.component';
import { DxDataGridModule } from 'devextreme-angular';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { of } from 'rxjs';

const MOCK_FILES: ProductFile[] = [
  { id: 1, fileName: 'File1.pdf', fileType: 'PDF', size: '600 KB' },
  { id: 2, fileName: 'File2.pdf', fileType: 'PDF', size: '600 KB' },
  { id: 3, fileName: 'File3.pdf', fileType: 'PDF', size: '600 KB' },
];

describe('DownloadsFilesComponent', () => {
  let component: DownloadsFilesComponent;
  let fixture: ComponentFixture<DownloadsFilesComponent>;
  let searchFacadeMock: Partial<Vendorweb3dSearchFacade>;
  let unsubscribeSpy: jest.SpyInstance;

  const mockDataGrid = {
    instance: {
      clearSelection: jest.fn(),
      selectRows: jest.fn(),
      getSelectedRowKeys: jest.fn().mockReturnValue([1, 2]),
    },
  };

  beforeEach(async () => {
    searchFacadeMock = {
      downloadsList$: of([]),
    };

    await TestBed.configureTestingModule({
      declarations: [DownloadsFilesComponent],
      imports: [DxDataGridModule, DxoSelectionModule, DxiColumnModule],
      providers: [{ provide: Vendorweb3dSearchFacade, useValue: searchFacadeMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadsFilesComponent);
    component = fixture.componentInstance;
    component.files = MOCK_FILES;
    fixture.detectChanges();

    unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize dataSource with input files', () => {
    expect(component.dataSource).toEqual([...MOCK_FILES]);
  });

  it('should emit selected files on selection change', () => {
    const emitSpy = jest.spyOn(component.select, 'emit');
    const event = { selectedRowsData: [MOCK_FILES[0]] };
    component.onSelectionChanged(event);
    expect(emitSpy).toHaveBeenCalledWith(event.selectedRowsData);
  });

  it('should emit the deleted file ID', () => {
    const emitSpy = jest.spyOn(component.delete, 'emit');
    const event = { data: { id: 1 } };
    component.onDelete(event);
    expect(emitSpy).toHaveBeenCalledWith(1);
  });

  it('should emit the added file ID', () => {
    const emitSpy = jest.spyOn(component.add, 'emit');
    const event = { data: { id: 1 } };
    component.onAdd(event);
    expect(emitSpy).toHaveBeenCalledWith(1);
  });

  it('should handle selection correctly when adding a file', () => {
    const event = { data: { id: 1 } };
    jest.spyOn(component, 'handleSelection');
    component.onAdd(event);
    expect(component.handleSelection).toHaveBeenCalledWith(1);
  });

  it('should clear selection when clearFilesSelection is true', () => {
    component.dataGrid = mockDataGrid as any;
    component.clearFilesSelection = true;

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

  it('should unsubscribe on destroy', () => {
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
