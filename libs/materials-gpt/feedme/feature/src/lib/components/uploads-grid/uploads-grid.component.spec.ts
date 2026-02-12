import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadsGridComponent } from './uploads-grid.component';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular';
import { DxiColumnModule } from 'devextreme-angular/ui/nested';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { of } from 'rxjs';
import { MaterialsGptUploadsFacade } from '@hcworkspace/materials-gpt/feedme/data-access';
import { Store } from '@ngrx/store';
import { RowClickEvent } from 'devextreme/ui/data_grid';
import { DocumentTypeHeaderFilter } from '@hcworkspace/materials-gpt/feedme/model';

describe('UploadsGridComponent', () => {
  let component: UploadsGridComponent;
  let fixture: ComponentFixture<UploadsGridComponent>;
  let uploadsFacade: any;
  let storeStub: any;

  const mockUploads = {
    pageNumber: 1,
    pageSize: 10,
    totalItems: 1,
    items: [
      {
        id: 2,
        fileName: 'test2.csv',
        uploadedAt: new Date(),
        status: 'Processing',
        downloadUrl: 'some-url',
      },
    ],
  };

  beforeEach(async () => {
    uploadsFacade = {
      fileUploads$: of(mockUploads),
      loadFileUploads: jest.fn(),
      resetReloadFileUploads: jest.fn(),
      clearFileUploads: jest.fn(),
      deleteFile: jest.fn(),
      getGridDataSource: jest.fn(),
      resetUploadsGridSearch: jest.fn(),
      toggleUploadsGridSearch$: of(false),
      previewFile$: of(null),
      previewFile: jest.fn(),
      downloadFile: jest.fn(),
      clearPreviewFile: jest.fn(),
    };

    storeStub = {
      select: jest.fn().mockReturnValue(of(false)),
    };

    await TestBed.configureTestingModule({
      providers: [
        { provide: MaterialsGptUploadsFacade, useValue: uploadsFacade },
        { provide: Store, useValue: storeStub },
        provideZoneChangeDetection(),
      ],
      imports: [DxDataGridModule, DxiColumnModule, UploadsGridComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(UploadsGridComponent);
    component = fixture.componentInstance;

    component.dataGrid = {
      instance: {
        pageIndex: jest.fn(),
        refresh: jest.fn(),
        updateDimensions: jest.fn(),
        clearSorting: jest.fn(),
        columnOption: jest.fn(),
      },
    } as unknown as DxDataGridComponent;

    fixture.detectChanges();
  });

  it('should handle reloadUploads=true and call all reload methods', () => {
    storeStub.select = jest.fn().mockReturnValue(of(true));
    const clearFileUploadsSpy = jest.spyOn(uploadsFacade, 'clearFileUploads');
    const pageIndexSpy = jest.spyOn(component.dataGrid.instance, 'pageIndex');
    const refreshSpy = jest.spyOn(component.dataGrid.instance, 'refresh');
    const resetReloadFileUploadsSpy = jest.spyOn(uploadsFacade, 'resetReloadFileUploads');
    const clearSortingSpy = jest.spyOn(component.dataGrid.instance, 'clearSorting');
    const columnOptionSpy = jest.spyOn(component.dataGrid.instance, 'columnOption');

    fixture = TestBed.createComponent(UploadsGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = {
      instance: {
        pageIndex: pageIndexSpy,
        refresh: refreshSpy,
        updateDimensions: jest.fn(),
        clearSorting: clearSortingSpy,
        columnOption: columnOptionSpy,
      },
    } as unknown as DxDataGridComponent;
    fixture.detectChanges();

    component.ngOnInit();

    expect(clearFileUploadsSpy).toHaveBeenCalled();
    expect(clearSortingSpy).toHaveBeenCalled();
    expect(columnOptionSpy).toHaveBeenCalledWith('uploadedAt', 'sortOrder', 'desc');
    expect(pageIndexSpy).toHaveBeenCalledWith(0);
    expect(refreshSpy).toHaveBeenCalled();
    expect(resetReloadFileUploadsSpy).toHaveBeenCalled();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open confirmation popup and store id/name when delete()  is called', () => {
    const event = {
      data: { id: 1, fileName: 'test' },
    } as unknown as RowClickEvent;

    expect(component.showConfirmationPopup).toBeFalsy();
    component.delete(event);

    expect(component.showConfirmationPopup).toBe(true);
    expect(component.selectedFileId).toBe(1);
    expect(component.selectedFileName).toBe('test');
  });

  it('should hide popup when closeConfirmationPopup() is called', () => {
    component.showConfirmationPopup = true;

    component.closeConfirmationPopup();

    expect(component.showConfirmationPopup).toBe(false);
  });

  it('should call deleteFile with stored id/name and hide popup when deleteFile() is called', () => {
    component.selectedFileId = 1;
    component.selectedFileName = 'test';
    component.showConfirmationPopup = true;

    component.deleteFile();

    expect(uploadsFacade.deleteFile).toHaveBeenCalledTimes(1);
    expect(uploadsFacade.deleteFile).toHaveBeenCalledWith(1, 'test');
    expect(component.showConfirmationPopup).toBe(false);
  });

  it('should set totalResultCount and emit totalResultCountChange when grid data source callback is called', () => {
    const emitSpy = jest.spyOn(component.totalResultCountChange, 'emit');
    uploadsFacade.getGridDataSource = (cb: (count: number) => void) => {
      cb(42);
      return {};
    };
    component.ngOnInit();
    expect(component.totalResultCount).toBe(42);
    expect(emitSpy).toHaveBeenCalledWith(42);
  });

  it('should pass document type getter to facade and call extractDocumentTypeFilter', () => {
    const emitSpy = jest.spyOn(component.totalResultCountChange, 'emit');
    const extractSpy = jest.spyOn(component, 'extractDocumentTypeFilter');

    uploadsFacade.getGridDataSource = (
      cb: (count: number) => void,
      _searchText?: string,
      getDocumentTypes?: () => string | undefined
    ) => {
      cb(42);

      getDocumentTypes?.();

      return {} as any;
    };

    component.ngOnInit();

    expect(component.totalResultCount).toBe(42);
    expect(emitSpy).toHaveBeenCalledWith(42);
    expect(extractSpy).toHaveBeenCalled();
  });

  it('should call updateDimensions via setTimeout in onGridContentReady', () => {
    jest.useFakeTimers();
    component.dataGrid = {
      instance: {
        updateDimensions: jest.fn(),
      },
    } as unknown as DxDataGridComponent;
    component.onGridContentReady();
    expect(component.dataGrid.instance.updateDimensions).not.toHaveBeenCalled();
    jest.runAllTimers();
    expect(component.dataGrid.instance.updateDimensions).toHaveBeenCalled();
    jest.useRealTimers();
  });

  it('should call getGridDataSource with searchText and update dataSource', () => {
    component.dataSource = undefined;
    uploadsFacade.getGridDataSource.mockReturnValue('mockDataSource');
    component.searchTextChange('testsearch');
    expect(uploadsFacade.getGridDataSource).toHaveBeenCalledWith(undefined, 'testsearch');
    expect(component.dataSource).toBe('mockDataSource');
  });

  it('should set showPdfPreviewPopup, call uploadsFacade.previewFile, and set previewFileName on preview()', () => {
    const event = { data: { id: 123, fileName: 'test.pdf' } } as any;
    const previewFileSpy = jest.spyOn(uploadsFacade, 'previewFile');
    component.showPdfPreviewPopup = false;
    component.previewFileName = null;
    component.preview(event);
    expect(component.showPdfPreviewPopup).toBe(true);
    expect(previewFileSpy).toHaveBeenCalledWith(123);
    expect(component.previewFileName).toBe('test.pdf');
  });

  it('should call uploadsFacade.downloadFile with correct arguments on download()', () => {
    const event = { data: { id: 456, fileName: 'file.csv' } } as any;
    const downloadFileSpy = jest.spyOn(uploadsFacade, 'downloadFile');
    component.download(event);
    expect(downloadFileSpy).toHaveBeenCalledWith(456, 'file.csv');
  });

  it('should reset showPdfPreviewPopup, pdfBytes, and previewFileName on closePdfPreviewPopup()', () => {
    component.showPdfPreviewPopup = true;
    component.pdfBytes = new ArrayBuffer(8);
    component.previewFileName = 'test.pdf';
    component.closePdfPreviewPopup();
    expect(component.showPdfPreviewPopup).toBe(false);
    expect(component.pdfBytes).toBeNull();
    expect(component.previewFileName).toBeNull();
  });

  it('should set pdfBytes when previewFile$ emits a buffer', () => {
    const testBytes = new Uint8Array([1, 2, 3]).buffer;
    uploadsFacade.previewFile$ = of(testBytes);
    fixture = TestBed.createComponent(UploadsGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = {
      instance: {
        pageIndex: jest.fn(),
        refresh: jest.fn(),
        updateDimensions: jest.fn(),
        clearSorting: jest.fn(),
        columnOption: jest.fn(),
      },
    } as unknown as DxDataGridComponent;
    fixture.detectChanges();
    // Assert
    expect(component.pdfBytes).toBe(testBytes);
  });

  describe('extractDocumentTypeFilter', () => {
    const createGridMock = (excluded?: string[] | null) =>
      ({
        instance: {
          columnOption: jest.fn().mockReturnValue(excluded),
        },
      }) as any;

    it('should return undefined when dataGrid is undefined', () => {
      component.dataGrid = undefined as any;
      expect(component.extractDocumentTypeFilter()).toBeUndefined();
    });

    it('should return undefined when excluded filterValues are null', () => {
      component.dataGrid = createGridMock(null);
      expect(component.extractDocumentTypeFilter()).toBeUndefined();
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith('documentType', 'filterValues');
    });

    it('should return undefined when excluded filterValues are empty', () => {
      component.dataGrid = createGridMock([]);
      expect(component.extractDocumentTypeFilter()).toBeUndefined();
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith('documentType', 'filterValues');
    });

    it('should return undefined when all document types are excluded', () => {
      const excluded = DocumentTypeHeaderFilter.map((f) => f.value);
      component.dataGrid = createGridMock(excluded);

      expect(component.extractDocumentTypeFilter()).toBeUndefined();
    });

    it('should build query params for included document types based on excluded values', () => {
      const excluded = ['Catalogs', 'Invoices']; // adjust to real values if needed
      component.dataGrid = createGridMock(excluded);

      const expected = DocumentTypeHeaderFilter.filter((f) => !excluded.includes(f.value))
        .map((f) => `documentTypes=${encodeURIComponent(f.value)}`)
        .join('&');

      expect(component.extractDocumentTypeFilter()).toBe(expected);
    });
  });
});
