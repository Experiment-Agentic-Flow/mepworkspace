import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { trimbleContentExplorerReducer, TrimbleContentExplorerState } from './trimble-content-explorer.reducer';
describe('TrimbleContentExplorer Reducer', () => {
  let initialState: TrimbleContentExplorerState;

  beforeEach(() => {
    initialState = {
      extendedData: [],
      listId: undefined,
    };
  });

  describe('getExtendedDataSuccess', () => {
    it('should set extendedData from the service response', () => {
      const mockStateData = [
        {
          id: '242756',
          topazId: '04757',
          discountMultiplier: 2,
          netPrice: 36,
          customLabor: 1,
        },
      ];
      const state = Object.freeze({ ...initialState, extendedData: [] });

      const newState = trimbleContentExplorerReducer(
        state,
        TrimbleContentExplorerActions.getExtendedDataSuccess({ extendedData: mockStateData })
      );
      expect(newState).toEqual({
        ...state,
        extendedData: mockStateData,
      });
    });
  });

  describe('loadListIdSuccess', () => {
    it('should set listId from the service response', () => {
      const mockListId = '21757';
      const state = Object.freeze({ ...initialState, listId: undefined });

      const newState = trimbleContentExplorerReducer(
        state,
        TrimbleContentExplorerActions.loadListIdSuccess({ ListId: mockListId })
      );
      expect(newState).toEqual({
        ...state,
        listId: mockListId,
      });
    });
  });

  describe('getExtendedData', () => {
    it('should set extendedData to undefined', () => {
      const state = Object.freeze({ ...initialState, extendedData: [] });

      const newState = trimbleContentExplorerReducer(state, TrimbleContentExplorerActions.getExtendedData({ topazIds: [] }));
      expect(newState).toEqual({
        ...state,
        extendedData: undefined,
      });
    });
  });
});
