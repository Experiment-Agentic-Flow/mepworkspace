import {
  CreateExportError,
  Export,
  FieldSet,
  FileGenerationEntity,
  Format,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import {
  fileGenerationAdapter,
  FileGenerationPartialState,
  initialFileGenerationState,
} from './file-generation.reducer';
import * as FileGenerationSelectors from './file-generation.selectors';

describe('FileGeneration Selectors', () => {
  const ERROR_MSG = 'No Error Available';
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
  const fieldSets: FieldSet[] = [
    { key: 1, name: 'ED General' },
    { key: 2, name: 'ES General' },
  ];
  const exports: Export[] = [{ id: '1', publicationType: 'ED', fileName: 'ED_Export_File.pdf' } as Export];
  const getFileGenerationId = (it: FileGenerationEntity) => it.id;
  const createFileGenerationEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    }) as FileGenerationEntity;

  let state: FileGenerationPartialState;

  beforeEach(() => {
    state = {
      fileGeneration: fileGenerationAdapter.setAll(
        [
          createFileGenerationEntity('PRODUCT-AAA'),
          createFileGenerationEntity('PRODUCT-BBB'),
          createFileGenerationEntity('PRODUCT-CCC'),
        ],
        {
          ...initialFileGenerationState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
          exports: exports,
          publicationTypes: publicationTypes,
          manufacturers: manufacturers,
          formats: formats,
          fieldSets: fieldSets,
        }
      ),
    };
  });

  describe('FileGeneration Selectors', () => {
    it('selectAllFileGeneration() should return the list of FileGeneration', () => {
      const results = FileGenerationSelectors.selectAllFileGeneration(state);
      const selId = getFileGenerationId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = FileGenerationSelectors.selectEntity(state) as FileGenerationEntity;
      const selId = getFileGenerationId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectFileGenerationLoaded() should return the current "loaded" status', () => {
      const result = FileGenerationSelectors.selectFileGenerationLoaded(state);

      expect(result).toBe(true);
    });

    it('selectFileGenerationError() should return the current "error" state', () => {
      const result = FileGenerationSelectors.selectFileGenerationError(state);

      expect(result).toBe(ERROR_MSG);
    });

    it('selectFileGenerationEntities() should return the entities dictionary', () => {
      const result = FileGenerationSelectors.selectFileGenerationEntities(state);

      expect(result['PRODUCT-AAA']).toBeDefined();
      expect(result['PRODUCT-BBB']).toBeDefined();
      expect(result['PRODUCT-CCC']).toBeDefined();
      expect(result['PRODUCT-AAA']?.name).toBe('name-PRODUCT-AAA');
    });

    it('selectSelectedId() should return the selected ID', () => {
      const result = FileGenerationSelectors.selectSelectedId(state);

      expect(result).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return undefined when no entity is selected', () => {
      const stateWithoutSelection: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          selectedId: undefined,
        },
      };

      const result = FileGenerationSelectors.selectEntity(stateWithoutSelection);

      expect(result).toBeUndefined();
    });

    it('selectSelectedId() should return undefined when no entity is selected', () => {
      const stateWithoutSelection: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          selectedId: undefined,
        },
      };

      const result = FileGenerationSelectors.selectSelectedId(stateWithoutSelection);

      expect(result).toBeUndefined();
    });

    it('selectFileGenerationError() should return null when no error exists', () => {
      const stateWithoutError: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          error: null,
        },
      };

      const result = FileGenerationSelectors.selectFileGenerationError(stateWithoutError);

      expect(result).toBeNull();
    });

    it('selectPublicationTypes() should return the publication types list', () => {
      const result = FileGenerationSelectors.selectPublicationTypes(state);

      expect(result).toEqual(publicationTypes);
    });

    it('selectExports() should return the exports list', () => {
      const result = FileGenerationSelectors.selectExports(state);

      expect(result).toEqual(exports);
    });

    it('selectCreatedExportId() should return the created export id', () => {
      const stateWithCreatedExportId: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          createdExportId: 'export-123',
        },
      };

      const result = FileGenerationSelectors.selectCreatedExportId(stateWithCreatedExportId);

      expect(result).toBe('export-123');
    });

    it('selectCreatedExportId() should return null when no export id exists', () => {
      const stateWithoutCreatedExportId: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          createdExportId: null,
        },
      };

      const result = FileGenerationSelectors.selectCreatedExportId(stateWithoutCreatedExportId);

      expect(result).toBeNull();
    });

    it('selectCreateExportError() should return the create export error', () => {
      const createExportError: CreateExportError = {
        errorMessage: 'Unable to create export',
      };
      const stateWithCreateExportError: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          createExportError,
        },
      };

      const result = FileGenerationSelectors.selectCreateExportError(stateWithCreateExportError);

      expect(result).toEqual(createExportError);
    });

    it('selectIsDownloading() should return true when a download is in progress', () => {
      const downloadingState: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          isDownloading: true,
        },
      };

      const result = FileGenerationSelectors.selectIsDownloading(downloadingState);

      expect(result).toBe(true);
    });

    it('selectIsDownloading() should return false when no download is in progress', () => {
      const notDownloadingState: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          isDownloading: false,
        },
      };

      const result = FileGenerationSelectors.selectIsDownloading(notDownloadingState);

      expect(result).toBe(false);
    });

    it('selectIsFailedToDownloadFile() should return true when download fails', () => {
      const failedDownloadState: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          isFailedToDownloadFile: true,
        },
      };

      const result = FileGenerationSelectors.selectIsFailedToDownloadFile(failedDownloadState);

      expect(result).toBe(true);
    });

    it('selectIsFailedToDownloadFile() should return false when download does not fail', () => {
      const successfulDownloadState: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          isFailedToDownloadFile: false,
        },
      };

      const result = FileGenerationSelectors.selectIsFailedToDownloadFile(successfulDownloadState);

      expect(result).toBe(false);
    });

    it('selectExports() should return an empty list when none exist', () => {
      const stateWithoutExports: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          exports: [],
        },
      };

      const result = FileGenerationSelectors.selectExports(stateWithoutExports);

      expect(result).toEqual([]);
    });

    it('selectPublicationTypes() should return an empty list when none exist', () => {
      const stateWithoutPublicationTypes: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          publicationTypes: [],
        },
      };

      const result = FileGenerationSelectors.selectPublicationTypes(stateWithoutPublicationTypes);

      expect(result).toEqual([]);
    });

    it('selectManufacturers() should return the manufacturers list', () => {
      const result = FileGenerationSelectors.selectManufacturers(state);

      expect(result).toEqual(manufacturers);
    });

    it('selectManufacturers() should return an empty list when none exist', () => {
      const stateWithoutManufacturers: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          manufacturers: [],
        },
      };

      const result = FileGenerationSelectors.selectManufacturers(stateWithoutManufacturers);

      expect(result).toEqual([]);
    });

    it('selectFormats() should return the formats list', () => {
      const result = FileGenerationSelectors.selectFormats(state);

      expect(result).toEqual(formats);
    });

    it('selectFormats() should return an empty list when none exist', () => {
      const stateWithoutFormats: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          formats: [],
        },
      };

      const result = FileGenerationSelectors.selectFormats(stateWithoutFormats);

      expect(result).toEqual([]);
    });

    it('selectFieldSets() should return the field sets list', () => {
      const result = FileGenerationSelectors.selectFieldSets(state);

      expect(result).toEqual(fieldSets);
    });

    it('selectFieldSets() should return an empty list when none exist', () => {
      const stateWithoutFieldSets: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          fieldSets: [],
        },
      };

      const result = FileGenerationSelectors.selectFieldSets(stateWithoutFieldSets);

      expect(result).toEqual([]);
    });

    it('selectDeletedExportFileName() should return the deleted export file name', () => {
      const stateWithDeletedFileName: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          deletedExportFileName: 'ED_Export_File.pdf',
        },
      };

      const result = FileGenerationSelectors.selectDeletedExportFileName(stateWithDeletedFileName);

      expect(result).toBe('ED_Export_File.pdf');
    });

    it('selectDeletedExportFileName() should return null when no file was deleted', () => {
      const stateWithoutDeletedFileName: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          deletedExportFileName: null,
        },
      };

      const result = FileGenerationSelectors.selectDeletedExportFileName(stateWithoutDeletedFileName);

      expect(result).toBeNull();
    });

    it('selectDownloadingFileName() should return the current downloading file name', () => {
      const stateWithDownloadingFileName: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          downloadingFileName: 'ED_Export_File.pdf',
        },
      };

      const result = FileGenerationSelectors.selectDownloadingFileName(stateWithDownloadingFileName);

      expect(result).toBe('ED_Export_File.pdf');
    });

    it('selectLastProcessedExport() should return the last processed export', () => {
      const lastProcessedExport: Export = {
        id: '2',
        publicationType: 'ES',
        fileName: 'ES_Export_File.pdf',
      } as Export;
      const stateWithLastProcessedExport: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          lastProcessedExport,
        },
      };

      const result = FileGenerationSelectors.selectLastProcessedExport(stateWithLastProcessedExport);

      expect(result).toEqual(lastProcessedExport);
    });

    it('selectMergedExportId() should return the merged export id', () => {
      const stateWithMergedExportId: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          mergedExportId: 'export-456',
        },
      };

      const result = FileGenerationSelectors.selectMergedExportId(stateWithMergedExportId);

      expect(result).toBe('export-456');
    });

    it('selectMergedExportId() should return null when no merged export id exists', () => {
      const stateWithoutMergedExportId: FileGenerationPartialState = {
        fileGeneration: {
          ...state.fileGeneration,
          mergedExportId: null,
        },
      };

      const result = FileGenerationSelectors.selectMergedExportId(stateWithoutMergedExportId);

      expect(result).toBeNull();
    });
  });
});
