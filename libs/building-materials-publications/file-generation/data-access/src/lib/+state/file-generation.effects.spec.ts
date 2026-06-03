import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, Subject, of, throwError } from 'rxjs';
import { saveAs } from 'file-saver';

import * as FileGenerationActions from './file-generation.actions';
import { FileGenerationEffects } from './file-generation.effects';
import { FileGenerationService } from '../services/file-generation/file-generation.service';
import {
  CreateExportResponse,
  Export,
  ExportFileStatus,
  ExportParameters,
  FieldSet,
  Format,
  Manufacturer,
  MergeExportResponse,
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
    getExport: jest.Mock;
    createExport: jest.Mock;
    deleteExport: jest.Mock;
    getFileStream: jest.Mock;
    getPublicationTypes: jest.Mock;
    getManufacturers: jest.Mock;
    getFormats: jest.Mock;
    getFieldSets: jest.Mock;
    mergeExport: jest.Mock;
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
    jest.resetAllMocks();

    fileGenerationService = {
      getExports: jest.fn(),
      getExport: jest.fn(),
      createExport: jest.fn(),
      deleteExport: jest.fn(),
      getFileStream: jest.fn(),
      getPublicationTypes: jest.fn(),
      getManufacturers: jest.fn(),
      getFormats: jest.fn(),
      getFieldSets: jest.fn(),
      mergeExport: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        FileGenerationEffects,
        provideMockActions(() => actions$),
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

  describe('loadExport$', () => {
    const exportId = 'export-123';

    it('should dispatch loadExportSuccess when service call succeeds', (done) => {
      const exportData: Export = {
        id: exportId,
        publicationType: 'ED',
        fileName: 'ED_Export_File.pdf',
      } as Export;
      fileGenerationService.getExport.mockReturnValue(of(exportData));

      actions$ = of(FileGenerationActions.loadExport({ exportId }));

      effects.loadExport$.subscribe((action) => {
        expect(fileGenerationService.getExport).toHaveBeenCalledWith(exportId);
        expect(action).toEqual(FileGenerationActions.loadExportSuccess({ export: exportData }));
        done();
      });
    });

    it('should dispatch loadExportFailure with service error message', (done) => {
      fileGenerationService.getExport.mockReturnValue(throwError(() => ({ message: 'Service failed to load export' })));

      actions$ = of(FileGenerationActions.loadExport({ exportId }));

      effects.loadExport$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.loadExportFailure({ error: 'Service failed to load export' }));
        done();
      });
    });

    it('should dispatch loadExportFailure with fallback message when error message is missing', (done) => {
      fileGenerationService.getExport.mockReturnValue(throwError(() => ({ status: 500 })));

      actions$ = of(FileGenerationActions.loadExport({ exportId }));

      effects.loadExport$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.loadExportFailure({ error: 'Failed to load export' }));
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

    it('should dispatch createExportFailure with server validation error payload', (done) => {
      fileGenerationService.createExport.mockReturnValue(
        throwError(() => ({
          error: {
            title: 'Service failed to create export',
            errors: { publicationType: ['Required field'] },
          },
        }))
      );

      actions$ = of(FileGenerationActions.createExport({ exportData }));

      effects.createExport$.subscribe((action) => {
        expect(action).toEqual(
          FileGenerationActions.createExportFailure({
            error: {
              errorMessage: 'Service failed to create export',
              formFieldsErrors: { publicationType: ['Required field'] },
            },
          })
        );
        done();
      });
    });

    it('should dispatch createExportFailure with fallback message when error payload is missing', (done) => {
      fileGenerationService.createExport.mockReturnValue(throwError(() => ({ status: 500 })));

      actions$ = of(FileGenerationActions.createExport({ exportData }));

      effects.createExport$.subscribe((action) => {
        expect(action).toEqual(
          FileGenerationActions.createExportFailure({
            error: {
              errorMessage: 'Failed to create export',
              formFieldsErrors: undefined,
            },
          })
        );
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

    it('should dispatch downloadFileSuccess and call saveAs', (done) => {
      const fileBlob = new Blob(['test content'], { type: 'application/octet-stream' });
      fileGenerationService.getFileStream.mockReturnValue(of(fileBlob));

      actions$ = of(FileGenerationActions.downloadFile({ exportId, fileName }));

      effects.downloadFile$.subscribe((action) => {
        expect(fileGenerationService.getFileStream).toHaveBeenCalledWith(exportId);
        expect(saveAs).toHaveBeenCalledWith(fileBlob, fileName);
        expect(action).toEqual(FileGenerationActions.downloadFileSuccess());
        done();
      });
    });

    it('should dispatch downloadFileFailure when service returns empty blob', (done) => {
      fileGenerationService.getFileStream.mockReturnValue(of(null));

      actions$ = of(FileGenerationActions.downloadFile({ exportId, fileName }));

      effects.downloadFile$.subscribe((action) => {
        expect(fileGenerationService.getFileStream).toHaveBeenCalledWith(exportId);
        expect(saveAs).not.toHaveBeenCalled();
        expect(action).toEqual(
          FileGenerationActions.downloadFileFailure({ error: `File blob is empty for export ID: ${exportId}` })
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

  describe('mergeExport$', () => {
    const exportId = 'export-123';

    it('should dispatch mergeExportSuccess and loadExportSuccess when service calls succeed', (done) => {
      const mergeResponse: MergeExportResponse = { id: 'merged-456' };
      const exportData: Export = {
        id: 'merged-456',
        publicationType: 'ED',
        fileName: 'ED_Export_File.pdf',
      } as Export;
      fileGenerationService.mergeExport.mockReturnValue(of(mergeResponse));
      fileGenerationService.getExport.mockReturnValue(of(exportData));

      actions$ = of(FileGenerationActions.mergeExport({ exportId }));

      const emittedActions: Action[] = [];
      effects.mergeExport$.subscribe({
        next: (action) => emittedActions.push(action),
        complete: () => {
          expect(fileGenerationService.mergeExport).toHaveBeenCalledWith(exportId);
          expect(fileGenerationService.getExport).toHaveBeenCalledWith(mergeResponse.id);
          expect(emittedActions).toEqual([
            FileGenerationActions.mergeExportSuccess({ response: mergeResponse }),
            FileGenerationActions.loadExportSuccess({ export: exportData }),
          ]);
          done();
        },
      });
    });

    it('should dispatch mergeExportFailure with service error message', (done) => {
      fileGenerationService.mergeExport.mockReturnValue(
        throwError(() => ({ message: 'Service failed to merge export' }))
      );

      actions$ = of(FileGenerationActions.mergeExport({ exportId }));

      effects.mergeExport$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.mergeExportFailure({ error: 'Service failed to merge export' }));
        done();
      });
    });

    it('should dispatch mergeExportFailure with fallback message when error message is missing', (done) => {
      fileGenerationService.mergeExport.mockReturnValue(throwError(() => ({ status: 500 })));

      actions$ = of(FileGenerationActions.mergeExport({ exportId }));

      effects.mergeExport$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.mergeExportFailure({ error: 'Merge export failed' }));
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

  describe('pollExportStatus$', () => {
    afterEach(() => {
      jest.useRealTimers();
    });

    it('should not emit polling actions when there are no in progress exports', () => {
      const completedExports: Export[] = [
        {
          id: '1',
          publicationType: 'ED',
          fileName: 'ED_Export_File.pdf',
          status: ExportFileStatus.Ready,
        } as Export,
      ];
      const emittedActions: Action[] = [];

      actions$ = of(FileGenerationActions.loadExportsSuccess({ exports: completedExports }));

      effects.pollExportStatus$.subscribe((action) => emittedActions.push(action));

      expect(emittedActions).toEqual([]);
    });

    it('should emit loadExport actions after polling interval for in progress exports', () => {
      jest.useFakeTimers();

      const inProgressExports: Export[] = [
        {
          id: '1',
          publicationType: 'ED',
          fileName: 'ED_Export_File.pdf',
          status: ExportFileStatus.InProgress,
        } as Export,
        {
          id: '2',
          publicationType: 'ES',
          fileName: 'ES_Export_File.pdf',
          status: ExportFileStatus.InProgress,
        } as Export,
      ];
      const emittedActions: Action[] = [];

      actions$ = of(FileGenerationActions.loadExportsSuccess({ exports: inProgressExports }));

      const subscription = effects.pollExportStatus$.subscribe((action) => emittedActions.push(action));

      jest.advanceTimersByTime(20000);

      expect(emittedActions).toEqual([
        FileGenerationActions.loadExport({ exportId: '1' }),
        FileGenerationActions.loadExport({ exportId: '2' }),
      ]);

      subscription.unsubscribe();
    });

    it('should stop polling when stopExportPolling action is dispatched', () => {
      jest.useFakeTimers();

      const inProgressExports: Export[] = [
        {
          id: '1',
          publicationType: 'ED',
          fileName: 'ED_Export_File.pdf',
          status: ExportFileStatus.InProgress,
        } as Export,
      ];
      const emittedActions: Action[] = [];
      const actionsSubject = new Subject<Action>();

      actions$ = actionsSubject.asObservable();

      const subscription = effects.pollExportStatus$.subscribe((action) => emittedActions.push(action));

      actionsSubject.next(FileGenerationActions.loadExportsSuccess({ exports: inProgressExports }));
      actionsSubject.next(FileGenerationActions.stopExportPolling());
      jest.advanceTimersByTime(20000);

      expect(emittedActions).toEqual([]);

      subscription.unsubscribe();
      actionsSubject.complete();
    });

    it('should emit loadExport actions after polling interval for exports with MergeInProgress status', () => {
      jest.useFakeTimers();

      const mergeInProgressExports: Export[] = [
        {
          id: '5',
          publicationType: 'ED',
          fileName: 'ED_Export_File.pdf',
          status: ExportFileStatus.MergeInProgress,
        } as Export,
      ];
      const emittedActions: Action[] = [];

      actions$ = of(FileGenerationActions.loadExportsSuccess({ exports: mergeInProgressExports }));

      const subscription = effects.pollExportStatus$.subscribe((action) => emittedActions.push(action));

      jest.advanceTimersByTime(20000);

      expect(emittedActions).toEqual([FileGenerationActions.loadExport({ exportId: '5' })]);

      subscription.unsubscribe();
    });

    it('should emit loadExport action after polling interval when triggered by loadExportSuccess with an in-progress export', () => {
      jest.useFakeTimers();

      const inProgressExport: Export = {
        id: '3',
        publicationType: 'ED',
        fileName: 'ED_Export_File.pdf',
        status: ExportFileStatus.InProgress,
      } as Export;
      const emittedActions: Action[] = [];

      actions$ = of(FileGenerationActions.loadExportSuccess({ export: inProgressExport }));

      const subscription = effects.pollExportStatus$.subscribe((action) => emittedActions.push(action));

      jest.advanceTimersByTime(20000);

      expect(emittedActions).toEqual([FileGenerationActions.loadExport({ exportId: '3' })]);

      subscription.unsubscribe();
    });
  });
});
