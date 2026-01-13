import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { MaterialsGptUploadsEffects } from './uploads.effects';
import { MaterialsGptUploadsFacade } from './uploads.facade';
import { Action, Store } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';
import { initialState, UPLOADS_FEATURE_KEY } from './uploads.reducer';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { UploadsService } from '../services/uploads/uploads.service';
import { HttpResponse } from '@angular/common/http';
import { PaginatedFileUploads } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { CatalogSupplier, Paginated } from '@hcworkspace/materials-gpt/feedme/model';

describe('UploadsEffects', () => {
  describe('uploadFiles$', () => {
    it('should dispatch uploadFilesComplete with all successes for multiple files', (done) => {
      // Arrange
      const files = [new File(['a'], 'a.txt'), new File(['b'], 'b.txt')];
      jest.spyOn(uploadsService, 'uploadFiles').mockImplementation(() => of(new FormData()));

      // Act
      actions$.next(UploadsActions.uploadFiles({ files, documentType: 'Catalog' }));

      // Assert
      effects.uploadFiles$.subscribe((action) => {
        expect(uploadsService.uploadFiles).toHaveBeenCalledTimes(2);
        expect(action).toEqual(
          UploadsActions.uploadFilesComplete({
            results: [
              { fileName: 'a.txt', success: true },
              { fileName: 'b.txt', success: true },
            ],
          })
        );
        done();
      });
    });

    it('should dispatch uploadFilesComplete with partial success/failure', (done) => {
      // Arrange
      const files = [new File(['a'], 'a.txt'), new File(['b'], 'b.txt')];
      jest.spyOn(uploadsService, 'uploadFiles').mockImplementation((formData: FormData) => {
        const fileName = formData.get('FileName');
        return fileName === 'a.txt' ? of(new FormData()) : throwError(() => new Error('upload failed'));
      });

      // Act
      actions$.next(UploadsActions.uploadFiles({ files, documentType: 'Catalog' }));

      // Assert
      effects.uploadFiles$.subscribe((action) => {
        expect(uploadsService.uploadFiles).toHaveBeenCalledTimes(2);
        expect(action).toEqual(
          UploadsActions.uploadFilesComplete({
            results: [
              { fileName: 'a.txt', success: true },
              { fileName: 'b.txt', success: false },
            ],
          })
        );
        done();
      });
    });

    it('should dispatch uploadFilesComplete with all failures', (done) => {
      const files = [new File(['a'], 'a.txt'), new File(['b'], 'b.txt')];
      jest.spyOn(uploadsService, 'uploadFiles').mockImplementation(() => throwError(() => new Error('upload failed')));

      actions$.next(UploadsActions.uploadFiles({ files, documentType: 'Catalog' }));

      effects.uploadFiles$.subscribe((action) => {
        expect(uploadsService.uploadFiles).toHaveBeenCalledTimes(2);
        expect(action).toEqual(
          UploadsActions.uploadFilesComplete({
            results: [
              { fileName: 'a.txt', success: false },
              { fileName: 'b.txt', success: false },
            ],
          })
        );
        done();
      });
    });
  });
  let actions$: ReplaySubject<any>;
  let effects: MaterialsGptUploadsEffects;
  let store: MockStore;
  let uploadsService: UploadsService;
  const mockedUploadsData = {
    items: [
      {
        id: 1,
        fileName: 'test.csv',
        uploadedAt: null,
        status: 'Failed',
        statusDetail: 'test',
        downloadUrl: 'test',
      },
    ],
    itemCount: 15,
    totalPages: 1,
    totalItems: 15,
    pageNumber: 1,
    pageSize: 15,
    loading: false,
  };

  const mockedCatalogSuppliersData = {
    items: [
      {
        id: '1',
        name: 'supplier1',
      },
    ],
    itemCount: 15,
    totalPages: 1,
    totalItems: 15,
    pageNumber: 1,
    pageSize: 15,
    loading: false,
  };

  beforeEach(() => {
    const uploadsFacadeStub = {
      clearCatalogSuppliers: jest.fn(),
    };
    const storeStub = {
      select() {},
    };

    actions$ = new ReplaySubject(1);

    const uploadsServiceStub: Partial<UploadsService> = {
      getFileUploads: jest.fn().mockReturnValue(of({})),
      uploadFiles: jest.fn().mockReturnValue(of({})),
      deleteFile: jest.fn().mockReturnValue(of({})),
      getCatalogSuppliers: jest.fn().mockReturnValue(of({})),
      getFileStream: jest.fn().mockReturnValue(of({})),
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        MaterialsGptUploadsEffects,
        { provide: MaterialsGptUploadsFacade, useFactory: () => uploadsFacadeStub },
        { provide: UploadsService, useFactory: () => uploadsServiceStub },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
        provideMockStore({
          selectors: [
            {
              selector: UPLOADS_FEATURE_KEY,
              value: {},
            },
          ],
        }),
      ],
    });

    effects = TestBed.inject(MaterialsGptUploadsEffects);
    uploadsService = TestBed.inject(UploadsService);
    store = TestBed.inject(MockStore);
  });

  it('should be created', () => {
    const effects = TestBed.inject(MaterialsGptUploadsEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch updateUploadsState action on initialization', () => {
      const result = effects.ngrxOnInitEffects();
      expect(result).toEqual({ type: UploadsActions.uploadsEffectsInit.type });
    });
  });

  describe('initEffect$', () => {
    it('should dispatch updateProjectsState with the restored state', () => {
      const currentState = {
        ...initialState,
        presetListsIndustries: ['testIndustry'],
      };

      const restoredState = {
        ...initialState,
        presetListsIndustries: ['testIndustry'],
      };

      jest.spyOn(effects['stateRestoreService'], 'restoreState').mockReturnValue(restoredState);

      jest.spyOn(store, 'select').mockReturnValue(of(currentState));

      let result: any;
      effects.initEffect$.subscribe((action) => (result = action));

      actions$.next(UploadsActions.uploadsEffectsInit());

      expect(result).toEqual(UploadsActions.updateUploadsState({ restoredState }));
    });
  });

  describe('loadFileUploads$', () => {
    it('should call getFileUploads and dispatch loadFileUploadsSuccess', () => {
      const response = { body: mockedUploadsData } as HttpResponse<PaginatedFileUploads>;
      jest.spyOn(uploadsService, 'getFileUploads').mockReturnValue(of(response));
      let result: Action | null = null;
      effects.loadFileUploads$.subscribe((action) => (result = action));
      actions$.next(
        UploadsActions.loadFileUploads({
          pageSize: 15,
          pageNumber: 1,
          sortBy: 'dateUploaded',
          sortDirection: 'asc',
          searchText: 'test',
        })
      );
      expect(uploadsService.getFileUploads).toHaveBeenCalledWith(15, 1, 'dateUploaded', 'asc', 'test');
      expect(result).toEqual(UploadsActions.loadFileUploadsSuccess({ uploads: mockedUploadsData }));
    });
    it('should dispatch loadFileUploadsSuccess with mockUploadsResponse if response.status === 204', () => {
      const mockUploadsResponse = {
        items: [],
        itemCount: 0,
        totalPages: 1,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 15,
      };
      const response = { status: 204 } as HttpResponse<PaginatedFileUploads>;
      jest.spyOn(uploadsService, 'getFileUploads').mockReturnValue(of(response));
      // Patch the effect to use mockUploadsResponse for this test
      (effects as any).mockUploadsResponse = mockUploadsResponse;
      let result: Action | null = null;
      effects.loadFileUploads$.subscribe((action) => (result = action));
      actions$.next(
        UploadsActions.loadFileUploads({
          pageSize: 15,
          pageNumber: 1,
          sortBy: 'dateUploaded',
          sortDirection: 'asc',
          searchText: undefined,
        })
      );
      expect(result).toEqual(UploadsActions.loadFileUploadsSuccess({ uploads: mockUploadsResponse }));
    });
    it('should dispatch loadFileUploadsFailure on error', () => {
      const error = new Error('fail');
      jest.spyOn(uploadsService, 'getFileUploads').mockReturnValue(throwError(() => error));
      let result: Action | null = null;
      effects.loadFileUploads$.subscribe((action) => (result = action));
      actions$.next(
        UploadsActions.loadFileUploads({
          pageSize: 15,
          pageNumber: 1,
          sortBy: 'dateUploaded',
          sortDirection: 'asc',
          searchText: undefined,
        })
      );
      expect(result).toEqual(UploadsActions.loadFileUploadsFailure({ errorMessage: error }));
    });
  });

  describe('deleteFile$', () => {
    it('should call deleteFile and dispatch deleteFileSuccess', () => {
      jest.spyOn(uploadsService, 'deleteFile').mockReturnValue(of(void 0));
      let result: Action | null = null;
      effects.deleteFile$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.deleteFile({ fileName: 'file.txt', fileId: 1 }));
      expect(uploadsService.deleteFile).toHaveBeenCalledWith(1);
      expect(result).toEqual(UploadsActions.deleteFileSuccess());
    });
    it('should dispatch deleteFileFailure on error', () => {
      const error = new Error('error');
      jest.spyOn(uploadsService, 'deleteFile').mockReturnValue(throwError(() => error));
      let result: Action | null = null;
      effects.deleteFile$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.deleteFile({ fileId: 1, fileName: 'file.txt' }));
      expect(result).toEqual(UploadsActions.deleteFileFailure({ errorMessage: error }));
    });
  });

  describe('loadCatalogSuppliers$', () => {
    it('should clear cache, load multiple pages recursively and dispatch success', (done) => {
      const spyClear = jest.spyOn(TestBed.inject(MaterialsGptUploadsFacade) as any, 'clearCatalogSuppliers');

      const page1: Paginated<CatalogSupplier> = {
        items: [{ id: '1', name: 'Supplier1' }],
        itemCount: 1,
        totalItems: 2,
        totalPages: 2,
        pageNumber: 1,
        pageSize: 10,
      };

      const page2: Paginated<CatalogSupplier> = {
        items: [{ id: '2', name: 'Supplier2' }],
        itemCount: 1,
        totalItems: 2,
        totalPages: 2,
        pageNumber: 2,
        pageSize: 10,
      };

      jest.spyOn(uploadsService, 'getCatalogSuppliers').mockReturnValueOnce(of(page1)).mockReturnValueOnce(of(page2));

      effects.loadCatalogSuppliers$.subscribe((action) => {
        expect(spyClear).toHaveBeenCalled();
        expect(uploadsService.getCatalogSuppliers).toHaveBeenCalledTimes(2);
        expect(action).toEqual(
          UploadsActions.loadCatalogSuppliersSuccess({
            catalogSuppliers: {
              ...page2,
              items: [...page1.items, ...page2.items],
            },
          })
        );
        done();
      });

      actions$.next(UploadsActions.loadCatalogSuppliers({ pageSize: 10, pageNumber: 1 }));
    });
  });

  it('should dispatch loadCatalogSuppliersFailure on error', (done) => {
    const error = { message: 'error' };

    jest.spyOn(uploadsService, 'getCatalogSuppliers').mockReturnValue(throwError(() => error));

    effects.loadCatalogSuppliers$.subscribe((action) => {
      expect(action).toEqual(
        UploadsActions.loadCatalogSuppliersFailure({
          errorMessage: error.message,
        })
      );
      done();
    });

    actions$.next(UploadsActions.loadCatalogSuppliers({ pageSize: 10, pageNumber: 1 }));
  });

  it('should append CatalogSupplierId for Catalog type with supplierId', (done) => {
    const files = [new File(['a'], 'a.txt')];
    const documentType = 'Catalog';
    const catalogSupplierId = 'SUP123';
    const uploadSpy = jest.spyOn(uploadsService as any, 'uploadFiles').mockImplementation((formData: FormData) => {
      expect(formData.get('CatalogSupplierId')).toBe(catalogSupplierId);
      return of(new FormData());
    });
    actions$.next(UploadsActions.uploadFiles({ files, documentType, catalogSupplierId }));
    effects.uploadFiles$.subscribe((action) => {
      expect(uploadSpy).toHaveBeenCalled();
      expect(action).toEqual(UploadsActions.uploadFilesComplete({ results: [{ fileName: 'a.txt', success: true }] }));
      done();
    });
  });

  it('should NOT append CatalogSupplierId for non-Catalog type', (done) => {
    const files = [new File(['a'], 'a.txt')];
    const documentType = 'Invoice';
    const catalogSupplierId = 'SUP123';
    const uploadSpy = jest.spyOn(uploadsService as any, 'uploadFiles').mockImplementation((formData: FormData) => {
      expect(formData.get('CatalogSupplierId')).toBeNull();
      return of(new FormData());
    });
    actions$.next(UploadsActions.uploadFiles({ files, documentType, catalogSupplierId }));
    effects.uploadFiles$.subscribe((action) => {
      expect(uploadSpy).toHaveBeenCalled();
      expect(action).toEqual(UploadsActions.uploadFilesComplete({ results: [{ fileName: 'a.txt', success: true }] }));
      done();
    });
  });

  describe('downloadFile$', () => {
    it('should call service, create CSV blob, trigger anchor click, revoke url, and dispatch success', (done) => {
      const fileId = 1;
      const fileName = 'export.csv';
      const csvText = 'a,b\n1,2\n';

      (uploadsService.getFileStream as jest.Mock).mockReturnValue(of(csvText));

      // JSDOM doesn't implement these by default
      if (!('createObjectURL' in URL)) {
        Object.defineProperty(URL, 'createObjectURL', { value: jest.fn(), writable: true });
      }
      if (!('revokeObjectURL' in URL)) {
        Object.defineProperty(URL, 'revokeObjectURL', { value: jest.fn(), writable: true });
      }

      const createObjectURLSpy = jest.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-url');
      const revokeObjectURLSpy = jest.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

      const appendChildSpy = jest.spyOn(document.body, 'appendChild');
      const removeChildSpy = jest.spyOn(document.body, 'removeChild');

      const realCreateElement = document.createElement.bind(document);
      const clickMock = jest.fn();

      const createElementSpy = jest.spyOn(document, 'createElement').mockImplementation(((tagName: string) => {
        const el = realCreateElement(tagName);
        if (tagName.toLowerCase() === 'a') {
          (el as HTMLAnchorElement).click = clickMock as any;
        }
        return el;
      }) as any);

      effects.downloadFile$.subscribe((action) => {
        expect(action).toEqual(UploadsActions.downloadFileSuccess({ file: undefined }));
        expect(uploadsService.getFileStream).toHaveBeenCalledWith(fileId);

        expect(createObjectURLSpy).toHaveBeenCalledTimes(1);
        const blobArg = createObjectURLSpy.mock.calls[0][0] as Blob;
        expect(blobArg).toBeInstanceOf(Blob);
        expect(blobArg.type).toBe('text/csv');

        expect(createElementSpy).toHaveBeenCalledWith('a');
        expect(clickMock).toHaveBeenCalledTimes(1);

        expect(appendChildSpy).toHaveBeenCalledTimes(1);
        expect(removeChildSpy).toHaveBeenCalledTimes(1);

        const appendedNode = appendChildSpy.mock.calls[0][0] as HTMLAnchorElement;
        expect(appendedNode.tagName.toLowerCase()).toBe('a');
        expect(appendedNode.href).toBe('blob:mock-url');
        expect(appendedNode.download).toBe(fileName);

        expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:mock-url');

        done();
      });

      actions$.next(UploadsActions.downloadFile({ fileId, fileName }));
      actions$.complete();
    });

    it('should dispatch failure when service errors', (done) => {
      const fileId = 1;
      const fileName = 'export.csv';
      const error = { message: 'error' };

      jest.spyOn(uploadsService, 'getFileStream').mockReturnValue(throwError(() => error));

      actions$.next(UploadsActions.downloadFile({ fileId, fileName }));

      effects.downloadFile$.subscribe((action) => {
        expect(action).toEqual(UploadsActions.downloadFileFailure({ errorMessage: error.message }));
        expect(uploadsService.getFileStream).toHaveBeenCalledWith(fileId);
        done();
      });
    });
  });

  describe('previewFile$', () => {
    it('should dispatch success with ArrayBuffer when service returns bytes', (done) => {
      const fileId = 1;
      const buffer = new ArrayBuffer(8);

      jest.spyOn(uploadsService, 'getFileStream').mockReturnValue(of(buffer));

      actions$.next(UploadsActions.previewFile({ fileId }));

      effects.previewFile$.subscribe((action) => {
        expect(action).toEqual(UploadsActions.previewFileSuccess({ fileBytes: buffer }));
        expect(uploadsService.getFileStream).toHaveBeenCalledWith(fileId);
        done();
      });
    });

    it('should dispatch failure when service errors', (done) => {
      const error = { message: 'error' };

      jest.spyOn(uploadsService, 'getFileStream').mockReturnValue(throwError(() => error));

      effects.previewFile$.subscribe((action) => {
        expect(action).toEqual(
          UploadsActions.previewFileFailure({
            errorMessage: error.message,
          })
        );
        done();
      });

      actions$.next(UploadsActions.previewFile({ fileId: 1 }));
    });
  });
});
