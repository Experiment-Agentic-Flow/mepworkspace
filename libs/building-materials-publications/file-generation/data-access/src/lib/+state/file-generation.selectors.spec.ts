import {
  FileGenerationEntity,
  PublicationType,
  Manufacturer,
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
      id: '0',
      publicationType: 'ED',
      formatName: 'Format A',
      fieldSetName: 'Field Set A',
      section: 'Section A',
      page: 1,
      manufacturerName: 'Manufacturer A',
      subtitle: 'Subtitle A',
      manufacturerUCC: 'UCC-A',
      tscZone: 'TSC-A',
      manufacturerZone: 'MFG-A',
      issueDate: '2026-03-24',
    },
    {
      id: '1',
      publicationType: 'ES',
      formatName: 'Format B',
      fieldSetName: 'Field Set B',
      section: 'Section B',
      page: 2,
      manufacturerName: 'Manufacturer B',
      manufacturerUCC: 'UCC-B',
      tscZone: 'TSC-B',
      manufacturerZone: 'MFG-B',
      issueDate: '2026-03-24',
    },
  ];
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
          publicationTypes: publicationTypes,
          manufacturers: manufacturers,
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
  });
});
