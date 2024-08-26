import { TrimbleContentListItem } from '../../models/trimble-content-list-item.model';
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
    it('should set extendedData to empty array on failure', () => {
      const state = Object.freeze({ ...initialState, extendedData: undefined });

      const newState = trimbleContentExplorerReducer(
        state,
        TrimbleContentExplorerActions.getExtendedDataFailure({ error: "Failure" })
      );
      expect(newState).toEqual({
        ...state,
        extendedData: null,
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
    [
      {
        item: { customLabor: 1, discountMultiplier: undefined, netPrice: undefined, customLaborManuallyChanged: true, netPriceManuallyChanged: true, discountMultiplierManuallyChanged: true },
        expected: { customLabor: 1, discountMultiplier: 8, netPrice: 8, customLaborManuallyChanged: true, netPriceManuallyChanged: undefined, discountMultiplierManuallyChanged: undefined },
      },
      {
        item: { customLabor: undefined, discountMultiplier: 5, netPrice: undefined, customLaborManuallyChanged: false, netPriceManuallyChanged: false, discountMultiplierManuallyChanged: true },
        expected: { customLabor: 8, discountMultiplier: 5, netPrice: 8, customLaborManuallyChanged: undefined, netPriceManuallyChanged: undefined, discountMultiplierManuallyChanged: true },
      },
      {
        item: { customLabor: undefined, discountMultiplier: undefined, netPrice: 6, customLaborManuallyChanged: undefined, netPriceManuallyChanged: true, discountMultiplierManuallyChanged: false },
        expected: { customLabor: 8, discountMultiplier: 8, netPrice: 6, customLaborManuallyChanged: undefined, netPriceManuallyChanged: true, discountMultiplierManuallyChanged: undefined },
      },
      {
        item: { customLabor: undefined, discountMultiplier: undefined, netPrice: undefined, customLaborManuallyChanged: undefined, netPriceManuallyChanged: false, discountMultiplierManuallyChanged: true },
        expected: { customLabor: 8, discountMultiplier: 8, netPrice: 8, customLaborManuallyChanged: undefined, netPriceManuallyChanged: undefined, discountMultiplierManuallyChanged: undefined },
      },
      {
        item: { customLabor: 1, discountMultiplier: 2, netPrice: 3, customLaborManuallyChanged: true, netPriceManuallyChanged: true, discountMultiplierManuallyChanged: true },
        expected: { customLabor: 1, discountMultiplier: 2, netPrice: 3, customLaborManuallyChanged: true, netPriceManuallyChanged: true, discountMultiplierManuallyChanged: true },
      },
    ].forEach((testCase) => {
      it(`should set updated value for each of the itemProps only if they are defined when updating found extended data item`, () => {
        const trimbleContentListItem = {
          id: '242756',
          itemProps: { netPrice: 8, customLabor: 8, discountMultiplier: 8 },
        } as TrimbleContentListItem;
        const state = Object.freeze({
          ...initialState,
          extendedData: [trimbleContentListItem] as TrimbleContentListItem[],
        });
        const expectedExtendedData = [
          {
            id: '242756',
            itemProps: {
              netPrice: testCase.expected.netPrice,
              customLabor: testCase.expected.customLabor,
              discountMultiplier: testCase.expected.discountMultiplier,
              customLaborManuallyChanged: testCase.expected.customLaborManuallyChanged,
              netPriceManuallyChanged: testCase.expected.netPriceManuallyChanged,
              discountMultiplierManuallyChanged: testCase.expected.discountMultiplierManuallyChanged
            },
          },
        ] as TrimbleContentListItem[];
        const newState = trimbleContentExplorerReducer(
          state,
          TrimbleContentExplorerActions.updateExtendedDataItemSuccess({
            id: '242756',
            itemProps: {
              netPrice: testCase.item.netPrice,
              customLabor: testCase.item.customLabor,
              discountMultiplier: testCase.item.discountMultiplier,
              customLaborManuallyChanged: testCase.item.customLaborManuallyChanged,
              netPriceManuallyChanged: testCase.item.netPriceManuallyChanged,
              discountMultiplierManuallyChanged: testCase.item.discountMultiplierManuallyChanged
            },
          })
        );
        expect(newState).toEqual({
          ...state,
          extendedData: expectedExtendedData,
        });
      });
    });

    it(`should not set updated values in itemProps if extended data item was not found`, () => {
      const trimbleContentListItem = {
        id: '111',
        itemProps: { netPrice: 8, customLabor: 8, discountMultiplier: 8 },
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
            discountMultiplier: 10,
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
});
