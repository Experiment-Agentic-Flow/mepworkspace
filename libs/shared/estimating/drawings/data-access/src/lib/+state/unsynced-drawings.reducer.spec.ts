import { DrawingsSelectionOptions } from '@hcworkspace/shared/estimating/drawings/model';
import { setCurrentDrawingsSelection } from './drawings.actions';
import {
  UnSyncedDrawingsState,
  initialUnSyncedDrawingsState,
  unSyncedDrawingsReducer,
} from './unsynced-drawings.reducer';

describe('UnSyncedDrawingsReducer', () => {
  it('should return the initial state', () => {
    const action = {} as any;

    const result = unSyncedDrawingsReducer(initialUnSyncedDrawingsState, action);

    expect(result).toBe(initialUnSyncedDrawingsState);
  });

  describe('setCurrentDrawingsSelection', () => {
    it('should set selected value of connect folder', () => {
      const state: UnSyncedDrawingsState = {
        currentDrawingsSelection: { type: DrawingsSelectionOptions.folder, id: 'abc', name: 'abc' },
      };
      const action = setCurrentDrawingsSelection({ currentDrawingsSelection: { type: DrawingsSelectionOptions.all } });
      const result: UnSyncedDrawingsState = unSyncedDrawingsReducer(state, action);

      expect(result.currentDrawingsSelection).toEqual({ type: DrawingsSelectionOptions.all });
    });

    it('should return if the value is the same for connected folder', () => {
      const folderValue = { type: DrawingsSelectionOptions.folder, id: 'abc', name: 'abc' };
      const state: UnSyncedDrawingsState = {
        currentDrawingsSelection: folderValue,
      };
      const action = setCurrentDrawingsSelection({ currentDrawingsSelection: folderValue });
      const result: UnSyncedDrawingsState = unSyncedDrawingsReducer(state, action);

      expect(result.currentDrawingsSelection).toEqual(folderValue);
    });
  });
});
