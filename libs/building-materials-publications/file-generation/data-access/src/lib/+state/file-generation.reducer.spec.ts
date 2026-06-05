import { Action } from '@ngrx/store';

import * as FileGenerationActions from './file-generation.actions';
import {
  Export,
  ExportFileStatus,
  FieldSet,
  FileGenerationEntity,
  Format,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { FileGenerationState, initialFileGenerationState, fileGenerationReducer } from './file-generation.reducer';

describe('FileGeneration Reducer', () => {
  const createFileGenerationEntity = (id: string, name = ''): FileGenerationEntity => ({
    id,
    name: name || `name-${id}`,
  });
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
      formatName: 'Format A',
      formatId: 1,
      fieldSetName: 'Field Set A',
      fieldSetId: 1,
      section: 'Section A',
      page: '1',
      manufacturerName: 'Manufacturer A',
      subtitle: 'Subtitle A',
      manufacturerUCC: 'UCC-A',
      tscZone: 'TSC-A',
      manufacturerZone: 'MFG-A',
      issueDate: '2026-03-24',
    },
  ];

  const formats: Format[] = [
    { key: 1, name: 'ED General' },
    { key: 2, name: 'ES General' },
  ];

  const exports: Export[] = [
    { id: '1', publicationType: 'ED', fileName: 'ED_Export_File.pdf' },
    { id: '2', publicationType: 'ES', fileName: 'ES_Export_File.pdf' },
  ] as Export[];

  const fieldSets: FieldSet[] = [
    { key: 1, name: 'ED General' },
    { key: 2, name: 'ES General' },
  ];

  describe('valid FileGeneration actions', () => {
    it('loadFileGenerationSuccess should return the list of known FileGeneration', () => {
      const fileGeneration = [createFileGenerationEntity('PRODUCT-AAA'), createFileGenerationEntity('PRODUCT-zzz')];
      const action = FileGenerationActions.loadFileGenerationSuccess({ fileGeneration });

      const result: FileGenerationState = fileGenerationReducer(initialFileGenerationState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });

    it('fileGenerationInit should set loaded to false and clear error', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        loaded: true,
        error: 'Previous error',
      };
      const action = FileGenerationActions.fileGenerationInit();

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.loaded).toBe(false);
      expect(result.error).toBeNull();
    });

    it('loadFileGenerationFailure should set error and loaded to false', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        loaded: true,
      };
      const action = FileGenerationActions.loadFileGenerationFailure({ error: 'Test error message' });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.loaded).toBe(false);
      expect(result.error).toBe('Test error message');
    });

    it('updateFileGenerationState should merge restored state', () => {
      const fileGeneration = [createFileGenerationEntity('PRODUCT-AAA'), createFileGenerationEntity('PRODUCT-BBB')];
      const restoredState: FileGenerationState = {
        ids: ['PRODUCT-AAA', 'PRODUCT-BBB'],
        entities: {
          'PRODUCT-AAA': fileGeneration[0],
          'PRODUCT-BBB': fileGeneration[1],
        },
        loaded: true,
        selectedId: 'PRODUCT-AAA',
        exports,
        publicationTypes,
        manufacturers,
        formats,
        fieldSets,
        createdExportId: 'export-123',
        isDownloading: false,
        isFailedToDownloadFile: false,
        downloadingFileName: null,
        deletedExportFileName: null,
        lastProcessedExport: null,
        mergedExportId: null,
      };
      const action = FileGenerationActions.updateFileGenerationState({ restoredState });

      const result: FileGenerationState = fileGenerationReducer(initialFileGenerationState, action);

      expect(result.loaded).toBe(true);
      expect(result.selectedId).toBe('PRODUCT-AAA');
      expect(result.ids.length).toBe(2);
    });

    it('resetState should return initial state', () => {
      const previousState: FileGenerationState = {
        ids: ['PRODUCT-AAA'],
        entities: {
          'PRODUCT-AAA': createFileGenerationEntity('PRODUCT-AAA'),
        },
        loaded: true,
        selectedId: 'PRODUCT-AAA',
        error: 'Some error',
        exports,
        publicationTypes,
        manufacturers,
        formats,
        fieldSets,
        createdExportId: 'export-123',
        isDownloading: true,
        isFailedToDownloadFile: true,
        downloadingFileName: 'old-file.pdf',
        deletedExportFileName: 'ED_Export_File.pdf',
        lastProcessedExport: null,
        mergedExportId: 'export-456',
      };
      const action = FileGenerationActions.resetState();

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result).toEqual(initialFileGenerationState);
      expect(result.loaded).toBe(false);
      expect(result.ids.length).toBe(0);
      expect(result.selectedId).toBeUndefined();
      expect(result.error).toBeUndefined();
      expect(result.isDownloading).toBe(false);
      expect(result.isFailedToDownloadFile).toBe(false);
      expect(result.downloadingFileName).toBeNull();
    });

    it('loadPublicationTypesSuccess should set publication types', () => {
      const action = FileGenerationActions.loadPublicationTypesSuccess({ publicationTypes });

      const result: FileGenerationState = fileGenerationReducer(initialFileGenerationState, action);

      expect(result.publicationTypes).toEqual(publicationTypes);
      expect(result.error).toBeUndefined();
    });

    it('loadExportsSuccess should set exports', () => {
      const action = FileGenerationActions.loadExportsSuccess({ exports: exports });

      const result: FileGenerationState = fileGenerationReducer(initialFileGenerationState, action);

      expect(result.exports).toEqual(exports);
      expect(result.error).toBeUndefined();
    });

    it('loadExportsSuccess should set lastProcessedExport when createdExportId matches an in-progress export', () => {
      const inProgressExport: Export = { ...exports[0], status: ExportFileStatus.InProgress };
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        createdExportId: inProgressExport.id,
      };
      const action = FileGenerationActions.loadExportsSuccess({ exports: [inProgressExport, exports[1]] });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.lastProcessedExport).toEqual(inProgressExport);
    });

    it('loadExportsSuccess should set lastProcessedExport to null when createdExportId matches a completed export', () => {
      const completedExport: Export = { ...exports[0], status: ExportFileStatus.Ready };
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        createdExportId: completedExport.id,
      };
      const action = FileGenerationActions.loadExportsSuccess({ exports: [completedExport, exports[1]] });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.lastProcessedExport).toBeNull();
    });

    it('loadExportsSuccess should set lastProcessedExport to null when createdExportId does not match any export', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        createdExportId: 'non-existent-id',
        lastProcessedExport: exports[0],
      };
      const action = FileGenerationActions.loadExportsSuccess({ exports });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.lastProcessedExport).toBeNull();
    });

    it('loadExportsSuccess should set lastProcessedExport when createdExportId matches a MergeInProgress export', () => {
      const mergeInProgressExport: Export = { ...exports[0], status: ExportFileStatus.MergeInProgress };
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        createdExportId: mergeInProgressExport.id,
      };
      const action = FileGenerationActions.loadExportsSuccess({ exports: [mergeInProgressExport, exports[1]] });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.lastProcessedExport).toEqual(mergeInProgressExport);
    });

    it('loadExports should clear exports while loading', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        exports,
      };
      const action = FileGenerationActions.loadExports();

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.exports).toBeNull();
    });

    it('loadExportsFailure should clear exports and set error', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        exports,
      };
      const action = FileGenerationActions.loadExportsFailure({ error: 'Unable to load exports' });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.exports).toEqual([]);
      expect(result.error).toBe('Unable to load exports');
    });

    it('loadExportSuccess should update matching export and set lastProcessedExport when status changes from in progress', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        exports: [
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
            status: ExportFileStatus.Ready,
          } as Export,
        ],
      };
      const updatedExport: Export = {
        id: '1',
        publicationType: 'ED',
        fileName: 'ED_Export_File.pdf',
        status: ExportFileStatus.Ready,
      } as Export;
      const action = FileGenerationActions.loadExportSuccess({ export: updatedExport });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.lastProcessedExport).toEqual(updatedExport);
      expect(result.exports?.find((item) => item.id === '1')).toEqual(updatedExport);
    });

    it('loadExportSuccess should keep lastProcessedExport when export was not previously in progress', () => {
      const existingLastProcessedExport: Export = {
        id: 'existing',
        publicationType: 'ES',
        fileName: 'existing.pdf',
        status: ExportFileStatus.Ready,
      } as Export;
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        exports: [
          {
            id: '1',
            publicationType: 'ED',
            fileName: 'ED_Export_File.pdf',
            status: ExportFileStatus.Ready,
          } as Export,
        ],
        lastProcessedExport: existingLastProcessedExport,
      };
      const updatedExport: Export = {
        id: '1',
        publicationType: 'ED',
        fileName: 'ED_Export_File_v2.pdf',
        status: ExportFileStatus.Ready,
      } as Export;
      const action = FileGenerationActions.loadExportSuccess({ export: updatedExport });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.lastProcessedExport).toEqual(existingLastProcessedExport);
      expect(result.exports?.find((item) => item.id === '1')).toEqual(updatedExport);
    });

    it('loadExportSuccess should keep state when updated export id is not in current exports', () => {
      const existingLastProcessedExport: Export = {
        id: 'existing',
        publicationType: 'ES',
        fileName: 'existing.pdf',
        status: ExportFileStatus.Ready,
      } as Export;
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        exports: [
          {
            id: '1',
            publicationType: 'ED',
            fileName: 'ED_Export_File.pdf',
            status: ExportFileStatus.Ready,
          } as Export,
        ],
        lastProcessedExport: existingLastProcessedExport,
      };
      const updatedExport: Export = {
        id: '2',
        publicationType: 'ES',
        fileName: 'ES_Export_File.pdf',
        status: ExportFileStatus.Ready,
      } as Export;
      const action = FileGenerationActions.loadExportSuccess({ export: updatedExport });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.lastProcessedExport).toEqual(existingLastProcessedExport);
      expect(result.exports).toEqual(previousState.exports);
    });

    it('loadExportSuccess should handle missing exports list', () => {
      const previousState = {
        ...initialFileGenerationState,
        exports: null,
      } as unknown as FileGenerationState;
      const updatedExport: Export = {
        id: '1',
        publicationType: 'ED',
        fileName: 'ED_Export_File.pdf',
        status: ExportFileStatus.Ready,
      } as Export;
      const action = FileGenerationActions.loadExportSuccess({ export: updatedExport });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.lastProcessedExport).toBeNull();
      expect(result.exports).toBeUndefined();
    });

    it('loadExportFailure should keep current exports and set error', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        exports,
      };
      const action = FileGenerationActions.loadExportFailure({ error: 'Unable to load export' });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.exports).toEqual(exports);
      expect(result.error).toBe('Unable to load export');
    });

    it('createExport should clear previously created export id', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        createdExportId: 'export-previous',
      };
      const action = FileGenerationActions.createExport({ exportData: {} as any });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.createdExportId).toBeNull();
    });

    it('createExportSuccess should set created export id from response', () => {
      const action = FileGenerationActions.createExportSuccess({
        response: { exportId: 'export-123' } as any,
      });

      const result: FileGenerationState = fileGenerationReducer(initialFileGenerationState, action);

      expect(result.createdExportId).toBe('export-123');
      expect(result.error).toBeUndefined();
    });

    it('createExportFailure should clear created export id and set createExportError', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        createdExportId: 'export-previous',
      };
      const action = FileGenerationActions.createExportFailure({
        error: {
          errorMessage: 'Unable to create export',
          formFieldsErrors: { publicationType: ['Required field'] },
        },
      });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.createdExportId).toBeNull();
      expect(result.createExportError).toEqual({
        errorMessage: 'Unable to create export',
        formFieldsErrors: { publicationType: ['Required field'] },
      });
    });

    it('deleteExport should clear deletedExportFileName and error', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        deletedExportFileName: 'old-file.pdf',
        error: 'previous error',
      };
      const action = FileGenerationActions.deleteExport({ exportId: 'export-1' });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.deletedExportFileName).toBeNull();
      expect(result.error).toBeNull();
    });

    it('deleteExportSuccess should set deletedExportFileName and remove export from list', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        exports,
      };
      const action = FileGenerationActions.deleteExportSuccess({ exportId: '1' });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.deletedExportFileName).toBe('ED_Export_File.pdf');
      expect(result.exports).toEqual([{ id: '2', publicationType: 'ES', fileName: 'ES_Export_File.pdf' }]);
    });

    it('deleteExportSuccess should set deletedExportFileName to null when export is not found', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        exports,
      };
      const action = FileGenerationActions.deleteExportSuccess({ exportId: 'nonexistent' });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.deletedExportFileName).toBeNull();
      expect(result.exports).toEqual(exports);
    });

    it('deleteExportFailure should set error', () => {
      const action = FileGenerationActions.deleteExportFailure({ error: 'Unable to delete export' });

      const result: FileGenerationState = fileGenerationReducer(initialFileGenerationState, action);

      expect(result.error).toBe('Unable to delete export');
    });

    it('downloadFile should set downloading state and selected file name', () => {
      const action = FileGenerationActions.downloadFile({ exportId: '1', fileName: 'ED_Export_File.pdf' });

      const result: FileGenerationState = fileGenerationReducer(initialFileGenerationState, action);

      expect(result.isDownloading).toBe(true);
      expect(result.downloadingFileName).toBe('ED_Export_File.pdf');
      expect(result.isFailedToDownloadFile).toBe(false);
    });

    it('downloadFileSuccess should reset downloading flags and clear downloading file name', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        isDownloading: true,
        isFailedToDownloadFile: true,
        downloadingFileName: 'ED_Export_File.pdf',
      };
      const action = FileGenerationActions.downloadFileSuccess();

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.isDownloading).toBe(false);
      expect(result.isFailedToDownloadFile).toBe(false);
      expect(result.downloadingFileName).toBeNull();
    });

    it('downloadFileFailure should stop downloading, set failure flag and error', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        isDownloading: true,
      };
      const action = FileGenerationActions.downloadFileFailure({ error: 'Unable to download file' });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.isDownloading).toBe(false);
      expect(result.isFailedToDownloadFile).toBe(true);
      expect(result.error).toBe('Unable to download file');
    });

    it('mergeExport should clear mergedExportId and error', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        mergedExportId: 'merged-previous',
        error: 'previous error',
      };
      const action = FileGenerationActions.mergeExport({ exportId: '1' });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.mergedExportId).toBeNull();
      expect(result.error).toBeNull();
    });

    it('mergeExportSuccess should set mergedExportId and mark matching export as merge in progress', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        exports: [
          {
            id: '1',
            publicationType: 'ED',
            fileName: 'ED_Export_File.pdf',
            status: ExportFileStatus.Ready,
          } as Export,
          {
            id: '2',
            publicationType: 'ES',
            fileName: 'ES_Export_File.pdf',
            status: ExportFileStatus.Ready,
          } as Export,
        ],
      };
      const action = FileGenerationActions.mergeExportSuccess({ response: { id: '1' } as any });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.mergedExportId).toBe('1');
      expect(result.lastProcessedExport).toEqual(
        expect.objectContaining({
          id: '1',
          status: ExportFileStatus.MergeInProgress,
        })
      );
      expect(result.exports?.find((item) => item.id === '1')?.status).toBe(ExportFileStatus.MergeInProgress);
      expect(result.exports?.find((item) => item.id === '2')?.status).toBe(ExportFileStatus.Ready);
    });

    it('mergeExportSuccess should keep exports unchanged and leave lastProcessedExport undefined when export is not found', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        exports: [
          {
            id: '1',
            publicationType: 'ED',
            fileName: 'ED_Export_File.pdf',
            status: ExportFileStatus.Ready,
          } as Export,
        ],
      };
      const action = FileGenerationActions.mergeExportSuccess({ response: { id: 'nonexistent' } as any });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.mergedExportId).toBe('nonexistent');
      expect(result.exports).toEqual(previousState.exports);
      expect(result.lastProcessedExport).toBeUndefined();
    });

    it('mergeExportFailure should clear mergedExportId and set error', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        mergedExportId: 'merged-previous',
      };
      const action = FileGenerationActions.mergeExportFailure({ error: 'Unable to merge export' });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.mergedExportId).toBeNull();
      expect(result.error).toBe('Unable to merge export');
    });

    it('loadPublicationTypesFailure should clear publication types and set error', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        publicationTypes,
      };
      const action = FileGenerationActions.loadPublicationTypesFailure({ error: 'Unable to load publication types' });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.publicationTypes).toEqual([]);
      expect(result.error).toBe('Unable to load publication types');
    });

    it('loadManufacturersSuccess should set manufacturers', () => {
      const action = FileGenerationActions.loadManufacturersSuccess({ manufacturers });

      const result: FileGenerationState = fileGenerationReducer(initialFileGenerationState, action);

      expect(result.manufacturers).toEqual(manufacturers);
      expect(result.error).toBeUndefined();
    });

    it('loadManufacturers should clear manufacturers while loading', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        manufacturers,
      };
      const action = FileGenerationActions.loadManufacturers({ publicationKey: 1 });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.manufacturers).toBeNull();
    });

    it('loadManufacturersFailure should clear manufacturers and set error', () => {
      const previousState: FileGenerationState = {
        ...initialFileGenerationState,
        manufacturers,
      };
      const action = FileGenerationActions.loadManufacturersFailure({ error: 'Unable to load manufacturers' });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.manufacturers).toEqual([]);
      expect(result.error).toBe('Unable to load manufacturers');
    });

    it('loadFormatsSuccess should set formats', () => {
      const action = FileGenerationActions.loadFormatsSuccess({ formats });

      const result: FileGenerationState = fileGenerationReducer(initialFileGenerationState, action);

      expect(result.formats).toEqual(formats);
      expect(result.error).toBeUndefined();
    });

    it('loadFormatsFailure should clear formats and set error', () => {
      const previousState: FileGenerationState = { ...initialFileGenerationState, formats };
      const action = FileGenerationActions.loadFormatsFailure({ error: 'Unable to load formats' });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.formats).toEqual([]);
      expect(result.error).toBe('Unable to load formats');
    });

    it('loadFieldSetsSuccess should set field sets', () => {
      const action = FileGenerationActions.loadFieldSetsSuccess({ fieldSets });

      const result: FileGenerationState = fileGenerationReducer(initialFileGenerationState, action);

      expect(result.fieldSets).toEqual(fieldSets);
      expect(result.error).toBeUndefined();
    });

    it('loadFieldSetsFailure should clear field sets and set error', () => {
      const previousState: FileGenerationState = { ...initialFileGenerationState, fieldSets };
      const action = FileGenerationActions.loadFieldSetsFailure({ error: 'Unable to load field sets' });

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result.fieldSets).toEqual([]);
      expect(result.error).toBe('Unable to load field sets');
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = fileGenerationReducer(initialFileGenerationState, action);

      expect(result).toBe(initialFileGenerationState);
    });
  });
});
