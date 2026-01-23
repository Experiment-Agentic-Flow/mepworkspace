import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { MaterialsGptUploadsFacade } from './uploads.facade';
import { UploadsPartialState } from './uploads.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as UploadsActions from './uploads.actions';
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';
import { DocumentTypeHeaderFilter } from '@hcworkspace/materials-gpt/feedme/model';

describe('MaterialsGptUploadsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<UploadsPartialState>;
  let facade: MaterialsGptUploadsFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [MaterialsGptUploadsFacade, provideMockStore(), provideMockActions(() => actions$)],
    });
    facade = TestBed.inject(MaterialsGptUploadsFacade);
    store = TestBed.inject(Store) as MockStore<UploadsPartialState>;
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should dispatch uploadFiles action', () => {
    const files = [new File(['content'], 'test.txt', { type: 'text/plain' })];
    const documentType = DocumentType.Catalog;
    facade.uploadFiles(files, documentType);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.uploadFiles({ files, documentType }));
  });

  it('should dispatch loadFileUploads action', () => {
    facade.loadFileUploads(10, 2, 'dateUploaded', 'asc');
    expect(store.dispatch).toHaveBeenCalledWith(
      UploadsActions.loadFileUploads({ pageSize: 10, pageNumber: 2, sortBy: 'dateUploaded', sortDirection: 'asc' })
    );
  });

  it('should dispatch clearFileUploaded action', () => {
    facade.clearFileUploaded();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.clearFileUploaded());
  });

  it('should dispatch reloadFileUploadsGrid action', () => {
    facade.reloadFileUploadsGrid();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.reloadFileUploadsGrid());
  });

  it('should dispatch resetReloadFileUploads action', () => {
    facade.resetReloadFileUploads();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.resetReloadFileUploads());
  });

  it('should dispatch clearFileUploads action', () => {
    facade.clearFileUploads();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.clearFileUploads());
  });

  it('should dispatch deleteFile action', () => {
    const fileId = 1;
    const fileName = 'test.txt';
    facade.deleteFile(fileId, fileName);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.deleteFile({ fileId, fileName }));
  });

  it('should dispatch loadCatalogSuppliers action', () => {
    facade.loadCatalogSuppliers(15, 1);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.loadCatalogSuppliers({ pageSize: 15, pageNumber: 1 }));
  });

  it('should dispatch clearCatalogSuppliers action', () => {
    facade.clearCatalogSuppliers();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.clearCatalogSuppliers());
  });

  it('should call totalResultCountChange callback and dispatch loadFileUploads in getGridDataSource', async () => {
    const mockState = {
      pageSize: 10,
      pageNumber: 1,
      totalItems: 99,
      items: [{ id: 1 }],
    };

    facade.fileUploads$ = new ReplaySubject(1);
    (facade.fileUploads$ as ReplaySubject<any>).next(mockState);
    const callback = jest.fn();
    const dataSource = facade.getGridDataSource(callback);

    const result = await dataSource.load({ skip: 0, take: 10, sort: [{ selector: 'fileName', desc: false }] });
    expect(callback).toHaveBeenCalledWith(99);
    expect(result).toEqual({ data: [{ id: 1 }], totalCount: 99 });
    expect(store.dispatch).toHaveBeenCalledWith(
      UploadsActions.loadFileUploads({ pageSize: 10, pageNumber: 1, sortBy: 'fileName', sortDirection: 'asc' })
    );
  });

  it('should handle null sortBy and sortDirection when no sortDescriptor', async () => {
    const mockState = {
      pageSize: 10,
      pageNumber: 1,
      totalItems: 5,
      items: [{ id: 2 }],
    };
    facade.fileUploads$ = new ReplaySubject(1);
    (facade.fileUploads$ as ReplaySubject<any>).next(mockState);
    const callback = jest.fn();
    const dataSource = facade.getGridDataSource(callback);
    const result = await dataSource.load({ skip: 0, take: 10 });
    expect(callback).toHaveBeenCalledWith(5);
    expect(result).toEqual({ data: [{ id: 2 }], totalCount: 5 });
    expect(store.dispatch).toHaveBeenCalledWith(
      UploadsActions.loadFileUploads({ pageSize: 10, pageNumber: 1, sortBy: null, sortDirection: null })
    );
  });
  it('should dispatch toggleUploadsGridSearch action', () => {
    facade.toggleUploadsGridSearch();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.toggleUploadsGridSearch());
  });

  it('should dispatch resetUploadsGridSearch action', () => {
    facade.resetUploadsGridSearch();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.resetUploadsGridSearch());
  });

  it('should dispatch downloadFile action', () => {
    const fileId = 1;
    const fileName = 'test.txt';
    facade.downloadFile(fileId, fileName);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.downloadFile({ fileId, fileName }));
  });

  it('should dispatch previewFile action', () => {
    const fileId = 1;
    facade.previewFile(fileId);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.previewFile({ fileId }));
  });

  it('should dispatch clearPreviewFile action', () => {
    facade.clearPreviewFile();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.clearPreviewFile());
  });

  describe('extractDocumentTypeFilter', () => {
    const gridMock = (excluded?: string[] | null) =>
      ({
        instance: {
          columnOption: jest.fn().mockReturnValue(excluded),
        },
      }) as any;

    it('should return undefined when grid is undefined', () => {
      expect(facade.extractDocumentTypeFilter(undefined as any)).toBeUndefined();
    });

    it('should return undefined when excluded filterValues are empty', () => {
      expect(facade.extractDocumentTypeFilter(gridMock([]))).toBeUndefined();
    });

    it('should return undefined when excluded filterValues are null', () => {
      expect(facade.extractDocumentTypeFilter(gridMock(null))).toBeUndefined();
    });

    it('should build query params for included document types based on excluded values', () => {
      const excluded = ['Catalogs', 'Invoices'];
      const grid = gridMock(excluded);

      const expected = DocumentTypeHeaderFilter.filter((f) => !excluded.includes(f.value))
        .map((f) => `documentTypes=${encodeURIComponent(f.value)}`)
        .join('&');

      expect(facade.extractDocumentTypeFilter(grid)).toBe(expected);
      expect(grid.instance.columnOption).toHaveBeenCalledWith('documentType', 'filterValues');
    });

    it('should return undefined when all types are excluded', () => {
      const excluded = DocumentTypeHeaderFilter.map((f) => f.value);
      expect(facade.extractDocumentTypeFilter(gridMock(excluded))).toBeUndefined();
    });

    it('should not throw if a wrong argument is passed (legacy tests safety)', () => {
      expect(() => facade.extractDocumentTypeFilter([['documentType', '=', 'Invoices']] as any)).not.toThrow();
      expect(facade.extractDocumentTypeFilter([['documentType', '=', 'Invoices']] as any)).toBeUndefined();
    });
  });
});
