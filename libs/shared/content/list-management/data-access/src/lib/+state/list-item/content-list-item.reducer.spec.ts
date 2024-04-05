import * as ContentListItemActions from './content-list-item.actions';
import { ContentListItemState } from './content-list-item.reducer';
import { contentListItemReducer } from './content-list-item.reducer';

describe('ContentListItem Reducer', () => {
  let initialState: ContentListItemState;

  beforeEach(() => {
    initialState = {
      isAddItemSpinnerVisible: false,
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
});
