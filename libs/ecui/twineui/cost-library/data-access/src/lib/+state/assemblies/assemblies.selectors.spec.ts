import { initialAssembliesState } from './assemblies.reducer';
import * as AssembliesSelectors from './assemblies.selectors';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { HttpClientModule } from '@angular/common/http';

describe('Assemblies Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getAssembliesId = it => it['id'];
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
    (new AssemblyDto()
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
    } as AssemblyDto*/);

  let state;

  beforeEach(() => {
    state = {
      assemblies: {
        assemblies: [
          createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '','',''),
          createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '','',''),
          createAssembly('3', 'CCC', '12', '1', 'CCS', '', '', '', '', '', '', '','','')
        ],
        ...initialAssembliesState,
        selectedId: '1',
        error: ERROR_MSG,
        loaded: true,
        createdAssembly: createAssembly('5', 'EEE', '12', '1', 'EES', '', '', '', '', '', '', '','',''),
        createAssemblyError: "error",
        updatedAssemblyError: "error",
        deletedAssemblyError: "error",
        uploadImageError: "error",
        deleteImageError: "error",
        loadAssembliesError:"error",
        downloadImageError: "error",
        updatedAssembly: createAssembly('1', 'AAA1', '12', '1', 'AAS', '', '', '', '', '', '', '','',''),
        deletedAssemblyId: '2',
        assembliesByLibraryId: [
          createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '','',''),
          createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '','',''),
          createAssembly('3', 'CCC', '12', '1', 'CCS', '', '', '', '', '', '', '','','')
        ],
      }
    };
  });

  describe('Assemblies Selectors', () => {
    it("getAssembliesLoaded() should return the current 'loaded' status", () => {
      const result = AssembliesSelectors.getAssembliesLoaded(state);

      expect(result).toBe(true);
    });

    it("getAssembliesError() should return the current 'error' state", () => {
      const result = AssembliesSelectors.getAssembliesError(state);

      expect(result).toBe(ERROR_MSG);
    });

    it("getAssembliesByLibraryId() should return the list of assemblies by library id", () => {
      state = {
        assemblies: {
          ...state.assemblies,
          loaded: false,
          assembliesByLibraryId: state.assemblies.assembliesByLibraryId
        }
      }

      const result = AssembliesSelectors.getAssembliesByLibraryId(state);
      expect(result.length).toBe(3);
    });

    it("getSelectedId() should return the 'selectedId' value", () => {
      const result = AssembliesSelectors.getSelectedId(state);

      expect(result).toBe('1');
    });

    // TODO: Revisit
    xit("createdAssembly() should return the 'createdAssembly' object", () => {
      const result = AssembliesSelectors.createdAssembly(state);

      expect(result.id).toBe('5');
    });

    it("createAssemblyError() should return the 'createAssemblyError' object", () => {
      const result = AssembliesSelectors.createAssemblyError(state);

      expect(result).toBe('error');
    });

    it("updateAssemblyError() should return the 'updateAssemblyError' object", () => {
      const result = AssembliesSelectors.updateAssemblyError(state);

      expect(result).toBe('error');
    });

    it("deleteAssemblyError() should return the 'deleteAssemblyError' object", () => {
      const result = AssembliesSelectors.deleteAssemblyError(state);

      expect(result).toBe('error');
    });

    it("getLoadAssembliesError() should return the 'loadAssembliesError' object", () => {
      const result = AssembliesSelectors.getLoadAssembliesError(state);

      expect(result).toBe('error');
    });

    it("uploadedImageError() should return the 'uploadedImageError' object", () => {
      const result = AssembliesSelectors.uploadedImageError(state);

      expect(result).toBe('error');
    });
    it("deletedImageError() should return the 'deletedImageError' object", () => {
      const result = AssembliesSelectors.deletedImageError(state);

      expect(result).toBe('error');
    });
    it("downloadImageError() should return the 'downloadImageError' object", () => {
      const result = AssembliesSelectors.downloadedImageError(state);

      expect(result).toBe('error');
    });

    // TODO: Revisit
    xit("updatedAssembly() should return the 'updatedAssembly' object", () => {
      const result = AssembliesSelectors.updatedAssembly(state);

      expect(result.id).toBe('1');
    });

    it("getDeletedAssemblyId () should return the 'deletedAssemblyId' state", () => {
      const result = AssembliesSelectors.getDeletedAssemblyId(state);

      expect(result).toBe('2');
    });

    it("uploadedImage () should return the 'deletedAssemblyId' state", () => {
      const result = AssembliesSelectors.uploadedImage(state);

      expect(result).toBeUndefined();
    });

    it("downloadedImage () should return the 'deletedAssemblyId' state", () => {
      const result = AssembliesSelectors.downloadedImage(state);

      expect(result).toBeUndefined();
    });

    it("deletedImage () should return the 'deletedAssemblyId' state", () => {
      const result = AssembliesSelectors.deletedImage(state);

      expect(result).toBeUndefined();
    });
  });
});
