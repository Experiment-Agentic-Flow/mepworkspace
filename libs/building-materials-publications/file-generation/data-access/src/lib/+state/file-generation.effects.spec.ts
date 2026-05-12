import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of, throwError } from 'rxjs';
import { saveAs } from 'file-saver';

import * as FileGenerationActions from './file-generation.actions';
import { FileGenerationEffects } from './file-generation.effects';
import { FileGenerationService } from '../services/file-generation/file-generation.service';
import {
  CreateExportResponse,
  Export,
  ExportParameters,
  FieldSet,
  Format,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';

jest.mock('file-saver', () => ({
  saveAs: jest.fn(),
}));

describe('FileGenerationEffects', () => {
  let actions$: Observable<Action>;
  let effects: FileGenerationEffects;
  let fileGenerationService: {
    getExports: jest.Mock;
    createExport: jest.Mock;
    deleteExport: jest.Mock;
    getFileStream: jest.Mock;
    getPublicationTypes: jest.Mock;
    getManufacturers: jest.Mock;
    getFormats: jest.Mock;
    getFieldSets: jest.Mock;
  };

  const exports: Export[] = [{ id: '1', publicationType: 'ED', fileName: 'ED_Export_File.pdf' } as Export];

  const publicationTypes: PublicationType[] = [
    {
      publicationKey: 1,
      shortName: 'ED',
      name: 'Electrical Distributor Price Directory',
    },
    {
      publicationKey: 2,
      shortName: 'ES',
      name: 'Electrical Supplies Price Directory',
    },
  ];

  const manufacturers: Manufacturer[] = [
    {
      docSelectKey: 1,
      publicationKey: 1,
      publicationType: 'ED',
      formatName: 'ED General',
      formatId: 1,
      fieldSetName: 'ED General',
      fieldSetId: 1,
      section: '360',
      page: '20',
      manufacturerName: 'Sea Gulloln',
      subtitle: '',
      manufacturerUCC: '785652',
      tscZone: '0',
      manufacturerZone: '802',
      issueDate: '03/07/2026',
    },
  ];

  beforeEach(() => {
    fileGenerationService = {
      getExports: jest.fn(),
      createExport: jest.fn(),
      deleteExport: jest.fn(),
      getFileStream: jest.fn(),
      getPublicationTypes: jest.fn(),
      getManufacturers: jest.fn(),
      getFormats: jest.fn(),
      getFieldSets: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        FileGenerationEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        {
          provide: FileGenerationService,
          useValue: fileGenerationService,
        },
      ],
    });

    effects = TestBed.inject(FileGenerationEffects);
  });

  describe('init$', () => {
    it('should dispatch loadFileGenerationSuccess on successful init', (done) => {
      actions$ = new Observable((observer) => {
        observer.next(FileGenerationActions.fileGenerationInit());
        observer.complete();
      });

      effects.init$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.loadFileGenerationSuccess({ fileGeneration: [] }));
        done();
      });
    });

    it('should dispatch loadFileGenerationFailure and log error when actions$ stream errors', (done) => {
      const mockError = 'Test error';
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      actions$ = new Observable((observer) => {
        observer.error(mockError);
      });

      effects.init$.subscribe({
        next: (action) => {
          expect(consoleErrorSpy).toHaveBeenCalledWith('Error', mockError);
          expect(action).toEqual(FileGenerationActions.loadFileGenerationFailure({ error: mockError }));
          consoleErrorSpy.mockRestore();
          done();
        },
        error: (error) => {
          consoleErrorSpy.mockRestore();
          done.fail('Should not error, should catch and dispatch failure action');
        },
      });
    });
  });

  describe('loadPublicationTypes$', () => {
    it('should dispatch loadPublicationTypesSuccess when service call succeeds', (done) => {
      fileGenerationService.getPublicationTypes.mockReturnValue(of(publicationTypes));

      actions$ = of(FileGenerationActions.loadPublicationTypes());

      effects.loadPublicationTypes$.subscribe((action) => {
        expect(fileGenerationService.getPublicationTypes).toHaveBeenCalledTimes(1);
        expect(action).toEqual(FileGenerationActions.loadPublicationTypesSuccess({ publicationTypes }));
        done();
      });
    });

    it('should dispatch loadPublicationTypesFailure with service error message', (done) => {
      fileGenerationService.getPublicationTypes.mockReturnValue(
        throwError(() => ({ message: 'Service failed to load publication types' }))
      );

      actions$ = of(FileGenerationActions.loadPublicationTypes());

      effects.loadPublicationTypes$.subscribe((action) => {
        expect(action).toEqual(
          FileGenerationActions.loadPublicationTypesFailure({ error: 'Service failed to load publication types' })
        );
        done();
      });
    });

    it('should dispatch loadPublicationTypesFailure with fallback message when error message is missing', (done) => {
      fileGenerationService.getPublicationTypes.mockReturnValue(throwError(() => ({ status: 500 })));

      actions$ = of(FileGenerationActions.loadPublicationTypes());

      effects.loadPublicationTypes$.subscribe((action) => {
        expect(action).toEqual(
          FileGenerationActions.loadPublicationTypesFailure({ error: 'Failed to load publication types' })
        );
        done();
      });
    });
  });

  describe('loadExports$', () => {
    it('should dispatch loadExportsSuccess when service call succeeds', (done) => {
      fileGenerationService.getExports.mockReturnValue(of(exports));

      actions$ = of(FileGenerationActions.loadExports());

      effects.loadExports$.subscribe((action) => {
        expect(fileGenerationService.getExports).toHaveBeenCalledTimes(1);
        expect(action).toEqual(FileGenerationActions.loadExportsSuccess({ exports: exports }));
        done();
      });
    });

    it('should dispatch loadExportsFailure with service error message', (done) => {
      fileGenerationService.getExports.mockReturnValue(
        throwError(() => ({ message: 'Service failed to load exports' }))
      );

      actions$ = of(FileGenerationActions.loadExports());

      effects.loadExports$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.loadExportsFailure({ error: 'Service failed to load exports' }));
        done();
      });
    });

    it('should dispatch loadExportsFailure with fallback message when error message is missing', (done) => {
      fileGenerationService.getExports.mockReturnValue(throwError(() => ({ status: 500 })));

      actions$ = of(FileGenerationActions.loadExports());

      effects.loadExports$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.loadExportsFailure({ error: 'Failed to load exports' }));
        done();
      });
    });
  });

  describe('loadManufacturers$', () => {
    const publicationKey = 1;

    it('should dispatch loadManufacturersSuccess when service call succeeds', (done) => {
      fileGenerationService.getManufacturers.mockReturnValue(of(manufacturers));

      actions$ = of(FileGenerationActions.loadManufacturers({ publicationKey }));

      effects.loadManufacturers$.subscribe((action) => {
        expect(fileGenerationService.getManufacturers).toHaveBeenCalledWith(publicationKey);
        expect(fileGenerationService.getManufacturers).toHaveBeenCalledTimes(1);
        expect(action).toEqual(FileGenerationActions.loadManufacturersSuccess({ manufacturers }));
        done();
      });
    });

    it('should dispatch loadManufacturersFailure with service error message', (done) => {
      fileGenerationService.getManufacturers.mockReturnValue(
        throwError(() => ({ message: 'Service failed to load manufacturers' }))
      );

      actions$ = of(FileGenerationActions.loadManufacturers({ publicationKey }));

      effects.loadManufacturers$.subscribe((action) => {
        expect(action).toEqual(
          FileGenerationActions.loadManufacturersFailure({ error: 'Service failed to load manufacturers' })
        );
        done();
      });
    });

    it('should dispatch loadManufacturersFailure with fallback message when error message is missing', (done) => {
      fileGenerationService.getManufacturers.mockReturnValue(throwError(() => ({ status: 500 })));

      actions$ = of(FileGenerationActions.loadManufacturers({ publicationKey }));

      effects.loadManufacturers$.subscribe((action) => {
        expect(action).toEqual(
          FileGenerationActions.loadManufacturersFailure({ error: 'Failed to load manufacturers' })
        );
        done();
      });
    });
  });

  describe('createExport$', () => {
    const exportData = {
      selectionId: 1,
      manufacturerName: 'Test Manufacturer',
      publicationType: 'ED',
      formatId: 1,
      fieldSetId: 1,
      manufacturerUCC: '12345',
      cancelDate: '03/30/2026',
    } as ExportParameters;

    it('should dispatch createExportSuccess when service call succeeds', (done) => {
      const response = { exportId: 'export-123' } as CreateExportResponse;
      fileGenerationService.createExport.mockReturnValue(of(response));

      actions$ = of(FileGenerationActions.createExport({ exportData }));

      effects.createExport$.subscribe((action) => {
        expect(fileGenerationService.createExport).toHaveBeenCalledWith(exportData);
        expect(action).toEqual(FileGenerationActions.createExportSuccess({ response }));
        done();
      });
    });

    it('should dispatch createExportFailure with service error message', (done) => {
      fileGenerationService.createExport.mockReturnValue(
        throwError(() => ({ message: 'Service failed to create export' }))
      );

      actions$ = of(FileGenerationActions.createExport({ exportData }));

      effects.createExport$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.createExportFailure({ error: 'Service failed to create export' }));
        done();
      });
    });

    it('should dispatch createExportFailure with fallback message when error message is missing', (done) => {
      fileGenerationService.createExport.mockReturnValue(throwError(() => ({ status: 500 })));

      actions$ = of(FileGenerationActions.createExport({ exportData }));

      effects.createExport$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.createExportFailure({ error: 'Create export failed' }));
        done();
      });
    });
  });

  describe('downloadFile$', () => {
    const exportId = 'export-123';
    const fileName = 'test-export.pdf';

    beforeEach(() => {
      (saveAs as jest.Mock).mockClear();
    });

    it('should dispatch downloadFileSuccess and call saveAs when service call succeeds', (done) => {
      const fileBlob = new Blob(['test content'], { type: 'application/pdf' });
      fileGenerationService.getFileStream.mockReturnValue(of(fileBlob));

      actions$ = of(FileGenerationActions.downloadFile({ exportId, fileName }));

      effects.downloadFile$.subscribe((action) => {
        expect(fileGenerationService.getFileStream).toHaveBeenCalledWith(exportId);
        expect(saveAs).toHaveBeenCalledWith(fileBlob, fileName);
        expect(action).toEqual(FileGenerationActions.downloadFileSuccess());
        done();
      });
    });

    it('should dispatch downloadFileFailure with service error message', (done) => {
      fileGenerationService.getFileStream.mockReturnValue(
        throwError(() => ({ message: 'Service failed to download file' }))
      );

      actions$ = of(FileGenerationActions.downloadFile({ exportId, fileName }));

      effects.downloadFile$.subscribe((action) => {
        expect(saveAs).not.toHaveBeenCalled();
        expect(action).toEqual(FileGenerationActions.downloadFileFailure({ error: 'Service failed to download file' }));
        done();
      });
    });

    it('should dispatch downloadFileFailure with fallback message when error message is missing', (done) => {
      fileGenerationService.getFileStream.mockReturnValue(throwError(() => ({ status: 500 })));

      actions$ = of(FileGenerationActions.downloadFile({ exportId, fileName }));

      effects.downloadFile$.subscribe((action) => {
        expect(saveAs).not.toHaveBeenCalled();
        expect(action).toEqual(FileGenerationActions.downloadFileFailure({ error: 'Download file failed' }));
        done();
      });
    });

    it('should dispatch downloadFileFailure when file type is not pdf', (done) => {
      const fileBlob = new Blob(['test content'], { type: 'text/plain' });
      fileGenerationService.getFileStream.mockReturnValue(of(fileBlob));

      actions$ = of(FileGenerationActions.downloadFile({ exportId, fileName }));

      effects.downloadFile$.subscribe((action) => {
        expect(fileGenerationService.getFileStream).toHaveBeenCalledWith(exportId);
        expect(saveAs).not.toHaveBeenCalled();
        expect(action).toEqual(
          FileGenerationActions.downloadFileFailure({ error: 'Unexpected file type: text/plain' })
        );
        done();
      });
    });
  });

  describe('loadFormats$', () => {
    const formats: Format[] = [
      { key: 1, name: 'ED General' },
      { key: 2, name: 'ES General' },
    ];

    it('should dispatch loadFormatsSuccess when service call succeeds', (done) => {
      fileGenerationService.getFormats.mockReturnValue(of(formats));

      actions$ = of(FileGenerationActions.loadFormats());

      effects.loadFormats$.subscribe((action) => {
        expect(fileGenerationService.getFormats).toHaveBeenCalledTimes(1);
        expect(action).toEqual(FileGenerationActions.loadFormatsSuccess({ formats }));
        done();
      });
    });

    it('should dispatch loadFormatsFailure with service error message', (done) => {
      fileGenerationService.getFormats.mockReturnValue(
        throwError(() => ({ message: 'Service failed to load formats' }))
      );

      actions$ = of(FileGenerationActions.loadFormats());

      effects.loadFormats$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.loadFormatsFailure({ error: 'Service failed to load formats' }));
        done();
      });
    });

    it('should dispatch loadFormatsFailure with fallback message when error message is missing', (done) => {
      fileGenerationService.getFormats.mockReturnValue(throwError(() => ({ status: 500 })));

      actions$ = of(FileGenerationActions.loadFormats());

      effects.loadFormats$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.loadFormatsFailure({ error: 'Failed to load formats' }));
        done();
      });
    });
  });

  describe('loadFieldSets$', () => {
    const fieldSets: FieldSet[] = [
      { key: 1, name: 'ED General' },
      { key: 2, name: 'ES General' },
    ];

    it('should dispatch loadFieldSetsSuccess when service call succeeds', (done) => {
      fileGenerationService.getFieldSets.mockReturnValue(of(fieldSets));

      actions$ = of(FileGenerationActions.loadFieldSets());

      effects.loadFieldSets$.subscribe((action) => {
        expect(fileGenerationService.getFieldSets).toHaveBeenCalledTimes(1);
        expect(action).toEqual(FileGenerationActions.loadFieldSetsSuccess({ fieldSets }));
        done();
      });
    });

    it('should dispatch loadFieldSetsFailure with service error message', (done) => {
      fileGenerationService.getFieldSets.mockReturnValue(
        throwError(() => ({ message: 'Service failed to load field sets' }))
      );

      actions$ = of(FileGenerationActions.loadFieldSets());

      effects.loadFieldSets$.subscribe((action) => {
        expect(action).toEqual(
          FileGenerationActions.loadFieldSetsFailure({ error: 'Service failed to load field sets' })
        );
        done();
      });
    });

    it('should dispatch loadFieldSetsFailure with fallback message when error message is missing', (done) => {
      fileGenerationService.getFieldSets.mockReturnValue(throwError(() => ({ status: 500 })));

      actions$ = of(FileGenerationActions.loadFieldSets());

      effects.loadFieldSets$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.loadFieldSetsFailure({ error: 'Failed to load field sets' }));
        done();
      });
    });
  });

  describe('deleteExport$', () => {
    const exportId = 'export-123';

    it('should dispatch deleteExportSuccess when service call succeeds', (done) => {
      fileGenerationService.deleteExport.mockReturnValue(of(undefined));

      actions$ = of(FileGenerationActions.deleteExport({ exportId }));

      effects.deleteExport$.subscribe((action) => {
        expect(fileGenerationService.deleteExport).toHaveBeenCalledWith(exportId);
        expect(action).toEqual(FileGenerationActions.deleteExportSuccess({ exportId }));
        done();
      });
    });

    it('should dispatch deleteExportFailure with service error message', (done) => {
      fileGenerationService.deleteExport.mockReturnValue(
        throwError(() => ({ message: 'Service failed to delete export' }))
      );

      actions$ = of(FileGenerationActions.deleteExport({ exportId }));

      effects.deleteExport$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.deleteExportFailure({ error: 'Service failed to delete export' }));
        done();
      });
    });

    it('should dispatch deleteExportFailure with fallback message when error message is missing', (done) => {
      fileGenerationService.deleteExport.mockReturnValue(throwError(() => ({ status: 500 })));

      actions$ = of(FileGenerationActions.deleteExport({ exportId }));

      effects.deleteExport$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.deleteExportFailure({ error: 'Delete failed' }));
        done();
      });
    });
  });
});
