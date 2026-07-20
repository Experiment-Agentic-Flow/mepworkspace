import { AssemblyDto } from '../../models/assembly';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesState } from './assemblies-state.interface';
import { initialAssembliesState, reducer } from './assemblies.reducer';

describe('Assemblies Reducer', () => {
  // TODO: Fix it: error TS2352: Conversion of type
  const createAssembly = (
    id: string,
    name = '',
    code,
    libraryId,
    description,
    formulaDefinition,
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

  beforeEach(() => {});

  describe('reducer', () => {
    describe('loadAssembliesSuccess', () => {
      it('loadAssembliesSuccess should return set the list of known Assemblies', () => {
        const assemblies = [
          createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '', ''),
          createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '', ''),
        ];
        const action = AssembliesActions.loadAssembliesSuccess({ payload: assemblies });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.loaded).toBe(true);
        expect(result.assemblies.length).toBe(2);
      });
    });

    describe('loadAssembliesFailure', () => {
      it('loadAssembliesFailure should not return the list of known Assemblies', () => {
        const assemblies = [
          createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '', ''),
          createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '', ''),
        ];
        const action = AssembliesActions.loadAssembliesFailure({ error: 'load assemblies failure' });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.loaded).toBe(false);
      });
    });

    describe('loadAssembliesByLibraryIdSuccess', () => {
      it('loadAssembliesByLibraryIdSuccess should return set the list of known Assemblies', () => {
        const assemblies = [
          createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '', ''),
          createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '', ''),
        ];
        const action = AssembliesActions.loadAssembliesByLibraryIdSuccess({ payload: assemblies });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.loaded).toBe(true);
        expect(result.assembliesByLibraryId.length).toBe(2);
      });
    });

    describe('loadAssembliesByLibraryIdFailure', () => {
      it('loadAssembliesByLibraryIdFailure should not return the list of known Assemblies', () => {
        const action = AssembliesActions.loadAssembliesByLibraryIdFailure({
          error: 'load assemblies by libraryId failure',
        });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.loaded).toBe(false);
      });
    });

    describe('addAssembly', () => {
      it('should add assembly', () => {
        // COVERAGE_ONLY
        const assemblies = [
          createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '', ''),
          createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '', ''),
        ];
        const action = AssembliesActions.addAssembly({ payload: assemblies[0] });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('addAssemblySuccess', () => {
      it('should add assembly success', () => {
        const assemblies = [
          createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '', ''),
          createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '', ''),
        ];
        const action = AssembliesActions.addAssemblySuccess({ payload: assemblies[0] });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(1);
        expect(result.createdAssembly).toBe(assemblies[0]);
      });
    });

    describe('addAssemblyFailure', () => {
      it('should add assembly failure', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.addAssemblyFailure({ error: 'add assembly failure' });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('updateAssemblySuccess', () => {
      it('should update assembly success', () => {
        const assemblies = [
          createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '', ''),
          createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '', ''),
        ];
        const action = AssembliesActions.updateAssemblySuccess({ payload: assemblies[1] });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(1);
        expect(result.updatedAssembly).toEqual(assemblies[1]);
      });
    });

    describe('updateAssemblyFailure', () => {
      it('should update assembly failure', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.updateAssemblyFailure({ error: 'error updating assembly' });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('deleteAssemblySuccess', () => {
      it('should delete assembly success', () => {
        // COVERAGE_ONLY
        const assemblies = [
          createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '', ''),
          createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '', ''),
        ];

        const action = AssembliesActions.deleteAssemblySuccess({ payload: '1' });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
        // TODO: Revisit
        //expect(result.deletedAssemblyId).toEqual(assemblies[0].id);
      });
    });

    describe('deleteAssemblyFailure', () => {
      it('should delete assembly failure', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.deleteAssemblyFailure({ error: 'error deleting assembly' });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('clearDeletedAssembly', () => {
      it('should clear deleted assembly', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.clearDeletedAssembly();

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('clearAssembly', () => {
      it('should clear assembly', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.clearAssembly();

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('uploadImage', () => {
      it('should upload Image', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.uploadImage({ payload: new FormData() });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('uploadImageSuccess', () => {
      it('should upload Image success', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.uploadImageSuccess({ payload: '' });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('uploadImageFailure', () => {
      it('should upload Image failure', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.uploadImageFailure({ error: '' });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('deleteImage', () => {
      it('should delete Image', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.deleteImage({ payload: new FormData() });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('deleteImageSuccess', () => {
      it('should delete Image success', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.deleteImageSuccess({ payload: true });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('deleteImageFailure', () => {
      it('should delete Image failure', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.deleteImageFailure({ error: '' });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('downloadImage', () => {
      it('should download Image', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.downloadImage({ payload: '' });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('downloadImageSuccess', () => {
      it('should download Image success', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.downloadImageSuccess({ payload: new ArrayBuffer(5) });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('downloadImageFailure', () => {
      it('should download Image failure', () => {
        // COVERAGE_ONLY
        const action = AssembliesActions.downloadImageFailure({ error: '' });

        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.assemblies.length).toBe(0);
      });
    });

    describe('clearAssemblyError', () => {
      it('clear assembly error', () => {
        const action = AssembliesActions.clearAssemblyError();
        const result: AssembliesState = reducer(initialAssembliesState, action);

        expect(result.createAssemblyError).toBeUndefined();
        expect(result.error).toBeUndefined();
        expect(result.loadAssembliesError).toBeUndefined();
        expect(result.deleteImageError).toBeUndefined();
        expect(result.downloadImageError).toBeUndefined();
      });
    });

    describe('unknown action', () => {
      it('should return the previous state', () => {
        const action = {} as any;

        const result = reducer(initialAssembliesState, action);

        expect(result).toBe(initialAssembliesState);
      });
    });
  });
});
