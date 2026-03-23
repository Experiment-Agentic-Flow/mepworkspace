import { Action } from '@ngrx/store';

import * as FileGenerationActions from './file-generation.actions';
import {
  FileGenerationEntity,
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
        publicationTypes,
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
        publicationTypes,
      };
      const action = FileGenerationActions.resetState();

      const result: FileGenerationState = fileGenerationReducer(previousState, action);

      expect(result).toEqual(initialFileGenerationState);
      expect(result.loaded).toBe(false);
      expect(result.ids.length).toBe(0);
      expect(result.selectedId).toBeUndefined();
      expect(result.error).toBeUndefined();
    });

    it('loadPublicationTypesSuccess should set publication types', () => {
      const action = FileGenerationActions.loadPublicationTypesSuccess({ publicationTypes });

      const result: FileGenerationState = fileGenerationReducer(initialFileGenerationState, action);

      expect(result.publicationTypes).toEqual(publicationTypes);
      expect(result.error).toBeUndefined();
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
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = fileGenerationReducer(initialFileGenerationState, action);

      expect(result).toBe(initialFileGenerationState);
    });
  });
});
