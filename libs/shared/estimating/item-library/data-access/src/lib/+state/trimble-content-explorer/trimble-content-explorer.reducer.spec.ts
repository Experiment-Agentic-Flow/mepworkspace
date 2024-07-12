import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import * as TrimbleContentExplorerActions from "./trimble-content-explorer.actions";
import { trimbleContentExplorerReducer, TrimbleContentExplorerState } from "./trimble-content-explorer.reducer";
describe('TrimbleContentExplorer Reducer', () => {
  let initialState: TrimbleContentExplorerState;

  beforeEach(() => {
    initialState = {
      customData: [],
    };
  });

  describe('getCustomDataSuccess', () => {
    it('should set customData from the service response', () => {
      const mockStateData = [
        {
          id: '242756',
          topazId: '04757',
          discountMultiplier: 2,
          netPrice: 36,
          customLabor: 1,
        },
      ];
      const state = Object.freeze({ ...initialState, customData: [] });

      const newState = trimbleContentExplorerReducer(
        state,
        TrimbleContentExplorerActions.getCustomDataSuccess({ customData: mockStateData })
      );
      expect(newState).toEqual({
        ...state,
        customData: mockStateData,
      });
    });
  });
});
