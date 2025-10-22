import { TrimbleContentListItem } from '../../models/trimble-content-list-item.model';
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { trimbleContentExplorerReducer, TrimbleContentExplorerState } from './trimble-content-explorer.reducer';
describe('TrimbleContentExplorer Reducer', () => {
  let initialState: TrimbleContentExplorerState;

  beforeEach(() => {
    initialState = {
      extendedData: [],
      listId: undefined,
      extendedDataLoadedSuccessfully: false,
    };
  });

  describe('getExtendedDataSuccess', () => {
    it('should set extendedData from the service response and update the status of loaded', () => {
      const mockStateData = [
        {
          id: '242756',
          sourceIdentifier: '04757',
          itemProps: { discountMultiplier: 2, customLabor: 1 },
        },
      ] as TrimbleContentListItem[];
      const state = Object.freeze({ ...initialState, extendedData: [] });

      const newState = trimbleContentExplorerReducer(
        state,
        TrimbleContentExplorerActions.getExtendedDataSuccess({ extendedData: mockStateData })
      );
      expect(newState).toEqual({
        ...state,
        extendedData: mockStateData,
        extendedDataLoadedSuccessfully: true,
      });
    });
  });

  describe('loadListSuccess', () => {
    it('should set listId from the service response', () => {
      const mockListId = '21757';
      const state = Object.freeze({ ...initialState, listId: undefined });

      const newState = trimbleContentExplorerReducer(
        state,
        TrimbleContentExplorerActions.loadListSuccess({ listId: mockListId })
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

      const newState = trimbleContentExplorerReducer(
        state,
        TrimbleContentExplorerActions.getExtendedData({ topazIds: [] })
      );
      expect(newState).toEqual({
        ...state,
        extendedData: undefined,
      });
    });
  });

  describe('getExtendedDataFailure', () => {
    it('should set extendedData to empty array on failure and update the status of loaded', () => {
      const state = Object.freeze({ ...initialState, extendedData: undefined });

      const newState = trimbleContentExplorerReducer(
        state,
        TrimbleContentExplorerActions.getExtendedDataFailure({ error: 'Failure' })
      );
      expect(newState).toEqual({
        ...state,
        extendedData: null,
        extendedDataLoadedSuccessfully: false,
      });
    });
  });

  describe('createExtendedDataItemSuccess', () => {
    it('should set extendedData to the created extended data item', () => {
      const state = Object.freeze({ ...initialState, extendedData: [] });
      const trimbleContentListItem = {
        id: '242756',
        itemProps: { netPrice: 4, customLabor: 1, discountMultiplier: 1 },
      } as TrimbleContentListItem;
      const expectedExtendedData = [trimbleContentListItem] as TrimbleContentListItem[];

      const newState = trimbleContentExplorerReducer(
        state,
        TrimbleContentExplorerActions.createExtendedDataItemSuccess({ item: trimbleContentListItem })
      );
      expect(newState).toEqual({
        ...state,
        extendedData: expectedExtendedData,
      });
    });
  });

  describe('updateExtendedDataItemSuccess', () => {
    it(`should set updated value for itemProps the found extended data item was successfully updated`, () => {
      const trimbleContentListItem = {
        id: '242756',
        itemProps: { discountMultiplier: 8 },
      } as TrimbleContentListItem;
      const state = Object.freeze({
        ...initialState,
        extendedData: [trimbleContentListItem] as TrimbleContentListItem[],
      });
      const expectedExtendedData = [
        {
          id: '242756',
          itemProps: {
            netPrice: 56,
          },
        },
      ] as TrimbleContentListItem[];
      const newState = trimbleContentExplorerReducer(
        state,
        TrimbleContentExplorerActions.updateExtendedDataItemSuccess({
          id: '242756',
          itemProps: {
            netPrice: 56,
          },
        })
      );
      expect(newState).toEqual({
        ...state,
        extendedData: expectedExtendedData,
      });
    });

    it(`should not set updated values in itemProps if extended data item was not found`, () => {
      const trimbleContentListItem = {
        id: '111',
        itemProps: { netPrice: 8, customLabor: 8 },
      } as TrimbleContentListItem;
      const state = Object.freeze({
        ...initialState,
        extendedData: [trimbleContentListItem] as TrimbleContentListItem[],
      });
      const expectedExtendedData = [trimbleContentListItem] as TrimbleContentListItem[];
      const newState = trimbleContentExplorerReducer(
        state,
        TrimbleContentExplorerActions.updateExtendedDataItemSuccess({
          id: '242756',
          itemProps: {
            netPrice: 3,
            customLabor: 4,
          },
        })
      );
      expect(newState).toEqual({
        ...state,
        extendedData: expectedExtendedData,
      });
    });
  });

  describe('deleteExtendedDataItemSuccess', () => {
    it('should delete the extended data item from extendedData', () => {
      const trimbleContentListItem = {
        id: '242756',
        itemProps: { netPrice: 4, customLabor: 1, discountMultiplier: 1 },
      } as TrimbleContentListItem;
      const state = Object.freeze({
        ...initialState,
        extendedData: [trimbleContentListItem] as TrimbleContentListItem[],
      });

      const expectedExtendedData = [] as TrimbleContentListItem[];

      const newState = trimbleContentExplorerReducer(
        state,
        TrimbleContentExplorerActions.deleteExtendedDataItemSuccess({ itemId: '242756' })
      );
      expect(newState).toEqual({
        ...state,
        extendedData: expectedExtendedData,
      });
    });
  });

  describe('resetLoadedExtendedDataSuccessfully', () => {
    it('should set extendedDataLoadedSuccessfully to false', () => {
      const state = Object.freeze({
        ...initialState,
        extendedDataLoadedSuccessfully: true,
      });

      const newState = trimbleContentExplorerReducer(
        state,
        TrimbleContentExplorerActions.resetLoadedExtendedDataSuccessfully()
      );

      expect(newState).toEqual({
        ...state,
        extendedDataLoadedSuccessfully: false,
      });
    });
  });
});
