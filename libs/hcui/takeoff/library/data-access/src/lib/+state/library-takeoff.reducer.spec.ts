import { Action } from '@ngrx/store';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import { initialState, libraryTakeoffReducer, LibraryTakeoffState } from './library-takeoff.reducer';

describe('LibraryTakeoffReducer', () => {
  let state: LibraryTakeoffState;

  beforeEach(() => {
    state = { ...initialState };
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: 'unknown' };

      const result = libraryTakeoffReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('availableSizesLoaded', () => {
    it('should set the available sizes', () => {
      const loadedSizes = ['size-a', 'size-b'];
      const result = libraryTakeoffReducer(state, LibraryTakeoffAction.availableSizesLoaded({ sizes: loadedSizes }));

      expect(result.availableSizes).toEqual(loadedSizes);
      expect(result.availableSizes).not.toBe(loadedSizes);
    });
  });
});
