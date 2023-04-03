import { Action } from '@ngrx/store';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import { initialState, libraryTakeoffReducer, LibraryTakeoffState } from './library-takeoff.reducer';
import cloneDeep from 'lodash/cloneDeep';

describe('LibraryTakeoffReducer', () => {
  let state: LibraryTakeoffState;

  beforeEach(() => {
    state = cloneDeep(initialState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: 'unknown' };

      const result = libraryTakeoffReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('contentSelected', () => {
    it('should set the catalog the content originates from', () => {
      const contentCatalog = 'catalog';
      const result = libraryTakeoffReducer(state, LibraryTakeoffAction.contentSelected({ catalog: contentCatalog, itemId: '' }));

      expect(result.contentCatalog).toEqual(contentCatalog);
    });
  });

  describe('availableSizesLoaded', () => {
    it('should set the available sizes', () => {
      const loadedSizes = ['1x1', '2x2'];
      const result = libraryTakeoffReducer(state, LibraryTakeoffAction.availableSizesLoaded({ sizes: loadedSizes }));

      expect(result.availableSizes).toEqual(loadedSizes);
      expect(result.availableSizes).not.toBe(loadedSizes);
    });

    it('should clear the current item size when more than one size is loaded', () => {
      const loadedSizes = ['1x1', '2x2'];
      state.itemSize = '1x1';
      const result = libraryTakeoffReducer(state, LibraryTakeoffAction.availableSizesLoaded({ sizes: loadedSizes }));

      expect(result.itemSize).toBeUndefined();
    });

    it('should automatically set the the current item size when there is a single avalable size', () => {
      const loadedSizes = ['1x1'];
      const result = libraryTakeoffReducer(state, LibraryTakeoffAction.availableSizesLoaded({ sizes: loadedSizes }));

      expect(result.itemSize).toEqual('1x1');
    });
  });

  describe('sizeSelected', () => {
    it('should set the item size', () => {
      const expectedSize = '1x1';
      const result = libraryTakeoffReducer(state, LibraryTakeoffAction.sizeSelected({ size: expectedSize }));

      expect(result.itemSize).toEqual(expectedSize);
    });
  });
});
