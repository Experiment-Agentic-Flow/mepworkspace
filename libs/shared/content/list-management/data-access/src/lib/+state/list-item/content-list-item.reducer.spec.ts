import * as ContentListItemActions from './content-list-item.actions';
import { contentListItemReducer, ContentListItemState } from './content-list-item.reducer';

describe('ContentListItem Reducer', () => {
  let initialState: ContentListItemState;

  beforeEach(() => {
    initialState = {
      isAddItemSpinnerVisible: false,
      customData: []
    };
  });
  describe('itemSelectedToAdd', () => {
    it('should set isAddItemSpinnerVisible to true', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListItemReducer(state, ContentListItemActions.itemSelectedToAdd({} as any));
      expect(newState).toEqual({
        ...state,
        isAddItemSpinnerVisible: true,
      });
    });
  });

  describe('itemResolveFailure', () => {
    it('should set isAddItemSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState, isAddItemSpinnerVisible: true });

      const newState = contentListItemReducer(state, ContentListItemActions.itemResolveFailure());
      expect(newState).toEqual({
        ...state,
        isAddItemSpinnerVisible: false,
      });
    });
  });

  describe('itemAddedToListSuccess', () => {
    it('should set isAddItemSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState, isAddItemSpinnerVisible: true });

      const newState = contentListItemReducer(state, ContentListItemActions.itemAddedToListSuccess({} as any));
      expect(newState).toEqual({
        ...state,
        isAddItemSpinnerVisible: false,
      });
    });
  });

  describe('itemAddedToListFailure', () => {
    it('should set isAddItemSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState, isAddItemSpinnerVisible: true });

      const newState = contentListItemReducer(state, ContentListItemActions.itemAddedToListFailure());
      expect(newState).toEqual({
        ...state,
        isAddItemSpinnerVisible: false,
      });
    });
  });

  describe('loadCustomDataSuccess', () => {
    it('should set customData from the service response', () => {
      const mockStateData = [{
        id: '242756',
        topazId: '04757',
        discountMultiplier: 2,
        netPrice: 36,
        customLabor: 1
      }]
      const state = Object.freeze({ ...initialState, customData: [] });

      const newState = contentListItemReducer(state, ContentListItemActions.loadCustomDataSuccess({ customData: mockStateData }));
      expect(newState).toEqual({
        ...state,
        customData: mockStateData,
      });
    });
  });
});
