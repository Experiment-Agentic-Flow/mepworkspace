import { initialAssembliesState } from './assemblies.reducer';
import * as AssembliesSelectors from './assemblies.selectors';
import { HttpClientModule } from '@angular/common/http';
import { AssemblyDto } from '../../models/assembly';

describe('Assemblies Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getAssembliesId = (it) => it['id'];
  // TODO: Fix it: error TS2352: Conversion of type
  const createAssembly = (
    id: string,
    name = '',
    code,
    libraryId,
    description,
    formulaDefinition,
    formulaMetaData,
    members,
    unit,
    variables,
    wbses,
    note,
    imageId,
    imageName
  ) =>
    new AssemblyDto();
    /*{
      id,
      name: name || `name-${id}`,
      code,
      libraryId,
      description,
      formulaDefinition,
      members,
      unit,
      variables,
      wbses,
      note,
      imageId
    } as AssemblyDto*/

  let state;

  beforeEach(() => {
    state = {
      assemblies: {
        assemblies: [
          createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '', '', ''),
          createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '', '', ''),
          createAssembly('3', 'CCC', '12', '1', 'CCS', '', '', '', '', '', '', '', '', ''),
        ],
        ...initialAssembliesState,
        selectedId: '1',
        error: ERROR_MSG,
        loaded: true,
        createdAssembly: createAssembly('5', 'EEE', '12', '1', 'EES', '', '', '', '', '', '', '', '', ''),
        createAssemblyError: 'error',
        updatedAssemblyError: 'error',
        deletedAssemblyError: 'error',
        uploadImageError: 'error',
        deleteImageError: 'error',
        loadAssembliesError: 'error',
        downloadImageError: 'error',
        updatedAssembly: createAssembly('1', 'AAA1', '12', '1', 'AAS', '', '', '', '', '', '', '', '', ''),
        deletedAssemblyId: '2',
        assembliesByLibraryId: [
          createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '', '', ''),
          createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '', '', ''),
          createAssembly('3', 'CCC', '12', '1', 'CCS', '', '', '', '', '', '', '', '', ''),
        ],
      },
    };
  });

  describe('getAssembliesLoaded', () => {
    it("should return the current 'loaded' status", () => {
      const result = AssembliesSelectors.getAssembliesLoaded(state);

      expect(result).toBe(true);
    });
  });

  describe('getAssembliesError', () => {
    it("should return the current 'error' state", () => {
      const result = AssembliesSelectors.getAssembliesError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('getAssembliesByLibraryId', () => {
    it('should return the list of assemblies by library id', () => {
      state = {
        assemblies: {
          ...state.assemblies,
          loaded: false,
          assembliesByLibraryId: state.assemblies.assembliesByLibraryId,
        },
      };

      const result = AssembliesSelectors.getAssembliesByLibraryId(state);
      expect(result.length).toBe(3);
    });
  });

  describe('getSelectedId', () => {
    it("should return the 'selectedId' value", () => {
      const result = AssembliesSelectors.getSelectedId(state);

      expect(result).toBe('1');
    });
  });

  describe('createdAssembly', () => {
    // TODO: Revisit
    xit("should return the 'createdAssembly' object", () => {
      const result = AssembliesSelectors.createdAssembly(state);

      expect(result.id).toBe('5');
    });
  });

  describe('createAssemblyError', () => {
    it("should return the 'createAssemblyError' object", () => {
      const result = AssembliesSelectors.createAssemblyError(state);

      expect(result).toBe('error');
    });
  });

  describe('updateAssemblyError', () => {
    it("should return the 'updateAssemblyError' object", () => {
      const result = AssembliesSelectors.updateAssemblyError(state);

      expect(result).toBe('error');
    });
  });

  describe('deleteAssemblyError', () => {
    it("should return the 'deleteAssemblyError' object", () => {
      const result = AssembliesSelectors.deleteAssemblyError(state);

      expect(result).toBe('error');
    });
  });

  describe('getLoadAssembliesError', () => {
    it("should return the 'loadAssembliesError' object", () => {
      const result = AssembliesSelectors.getLoadAssembliesError(state);

      expect(result).toBe('error');
    });
  });

  describe('uploadedImageError', () => {
    it("should return the 'uploadedImageError' object", () => {
      const result = AssembliesSelectors.uploadedImageError(state);

      expect(result).toBe('error');
    });
  });

  describe('deletedImageError', () => {
    it("should return the 'deletedImageError' object", () => {
      const result = AssembliesSelectors.deletedImageError(state);

      expect(result).toBe('error');
    });
  });

  describe('downloadedImageError', () => {
    it("should return the 'downloadImageError' object", () => {
      const result = AssembliesSelectors.downloadedImageError(state);

      expect(result).toBe('error');
    });
  });

  describe('updatedAssembly', () => {
    // TODO: Revisit
    xit("should return the 'updatedAssembly' object", () => {
      const result = AssembliesSelectors.updatedAssembly(state);

      expect(result.id).toBe('1');
    });
  });

  describe('getDeletedAssemblyId', () => {
    it("should return the 'deletedAssemblyId' state", () => {
      const result = AssembliesSelectors.getDeletedAssemblyId(state);

      expect(result).toBe('2');
    });
  });

  describe('uploadedImage', () => {
    it('should return undefined when image upload state is not set', () => {
      // COVERAGE_ONLY
      const result = AssembliesSelectors.uploadedImage(state);

      expect(result).toBeUndefined();
    });
  });

  describe('downloadedImage', () => {
    it('should return undefined when image download state is not set', () => {
      // COVERAGE_ONLY
      const result = AssembliesSelectors.downloadedImage(state);

      expect(result).toBeUndefined();
    });
  });

  describe('deletedImage', () => {
    it('should return undefined when image delete state is not set', () => {
      // COVERAGE_ONLY
      const result = AssembliesSelectors.deletedImage(state);

      expect(result).toBeUndefined();
    });
  });
});
