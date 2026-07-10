import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadsGridComponent } from './uploads-grid.component';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular';
import { DxiColumnModule } from 'devextreme-angular/ui/nested';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { of } from 'rxjs';
import { MaterialsGptUploadsFacade } from '@hcworkspace/materials-gpt/feedme/data-access';
import { Store } from '@ngrx/store';
import { RowClickEvent } from 'devextreme/ui/data_grid';
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';
import { DocumentTypeApiFilterMap, DocumentTypeHeaderFilter } from '@hcworkspace/materials-gpt/feedme/model';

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

  it('should call getGridDataSource with searchText, totalResultCountChange callback, and document type getter, and update dataSource', () => {
    component.dataSource = undefined;
    uploadsFacade.getGridDataSource.mockReturnValue('mockDataSource');
    component.searchTextChange('testsearch');
    expect(uploadsFacade.getGridDataSource).toHaveBeenCalledWith(
      expect.any(Function),
      'testsearch',
      expect.any(Function)
    );
    expect(component.dataSource).toBe('mockDataSource');
  });

  it('should invoke extractDocumentTypeFilter via the getter passed in searchTextChange', () => {
    const extractSpy = jest.spyOn(component, 'extractDocumentTypeFilter').mockReturnValue(undefined);
    uploadsFacade.getGridDataSource.mockImplementation(
      (_cb: unknown, _search: unknown, getDocumentTypes?: () => string | undefined) => {
        getDocumentTypes?.();
        return 'mockDataSource' as any;
      }
    );
    component.searchTextChange('testsearch');
    expect(extractSpy).toHaveBeenCalled();
  });

  it('should emit totalResultCountChange via the callback passed in searchTextChange', () => {
    const emitSpy = jest.spyOn(component.totalResultCountChange, 'emit');
    uploadsFacade.getGridDataSource.mockImplementation(
      (cb?: (count: number) => void) => {
        cb?.(7);
        return 'mockDataSource' as any;
      }
    );
    component.searchTextChange('testsearch');
    expect(component.totalResultCount).toBe(7);
    expect(emitSpy).toHaveBeenCalledWith(7);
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

    it('should build query params for included document types using integer API filter values', () => {
      const excluded = [DocumentType.Invoice]; // exclude Invoice → include PO and Quote
      component.dataGrid = createGridMock(excluded);

      const expected = `documentTypes=${DocumentTypeApiFilterMap[DocumentType.PurchaseOrder]}&documentTypes=${DocumentTypeApiFilterMap[DocumentType.Quote]}`;

      expect(component.extractDocumentTypeFilter()).toBe(expected);
    });

    it('should return a single documentTypes param when only one type is included', () => {
      const excluded = [DocumentType.Invoice, DocumentType.PurchaseOrder];
      component.dataGrid = createGridMock(excluded);

      expect(component.extractDocumentTypeFilter()).toBe(`documentTypes=${DocumentTypeApiFilterMap[DocumentType.Quote]}`);
    });

    it('should not emit hasDocumentTypeFilterChange immediately, only mark the change as pending', () => {
      const emitSpy = jest.spyOn(component.hasDocumentTypeFilterChange, 'emit');
      component.hasDocumentTypeFilter = false;
      component.dataGrid = createGridMock([DocumentType.Invoice]);

      component.extractDocumentTypeFilter();

      expect(component.hasDocumentTypeFilter).toBe(false);
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should commit and emit hasDocumentTypeFilterChange(true) together with the result count via searchTextChange', () => {
      const emitSpy = jest.spyOn(component.hasDocumentTypeFilterChange, 'emit');
      const totalResultCountSpy = jest.spyOn(component.totalResultCountChange, 'emit');
      component.hasDocumentTypeFilter = false;
      component.dataGrid = createGridMock([DocumentType.Invoice]);

      uploadsFacade.getGridDataSource.mockImplementation(
        (cb: (count: number) => void, _search: unknown, getDocumentTypes?: () => string | undefined) => {
          getDocumentTypes?.();
          cb(0);
          return 'mockDataSource' as any;
        }
      );

      component.searchTextChange('nomatches');

      expect(component.hasDocumentTypeFilter).toBe(true);
      expect(emitSpy).toHaveBeenCalledWith(true);
      expect(totalResultCountSpy).toHaveBeenCalledWith(0);
    });

    it('should commit and emit hasDocumentTypeFilterChange(false) together with the result count when the filter is cleared', () => {
      const emitSpy = jest.spyOn(component.hasDocumentTypeFilterChange, 'emit');
      component.hasDocumentTypeFilter = true;

      uploadsFacade.getGridDataSource.mockImplementation(
        (cb: (count: number) => void, _search: unknown, getDocumentTypes?: () => string | undefined) => {
          component.dataGrid = createGridMock([]);
          getDocumentTypes?.();
          cb(5);
          return 'mockDataSource' as any;
        }
      );

      component.searchTextChange('');

      expect(component.hasDocumentTypeFilter).toBe(false);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });

    it('should not emit hasDocumentTypeFilterChange when the committed active state is unchanged', () => {
      const emitSpy = jest.spyOn(component.hasDocumentTypeFilterChange, 'emit');
      component.hasDocumentTypeFilter = true;

      uploadsFacade.getGridDataSource.mockImplementation(
        (cb: (count: number) => void, _search: unknown, getDocumentTypes?: () => string | undefined) => {
          component.dataGrid = createGridMock([DocumentType.Invoice]);
          getDocumentTypes?.();
          cb(0);
          return 'mockDataSource' as any;
        }
      );

      component.searchTextChange('nomatches');

      expect(component.hasDocumentTypeFilter).toBe(true);
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });
});
