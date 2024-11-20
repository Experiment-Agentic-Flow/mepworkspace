import * as ContentListItemActions from './content-list-item.actions';
import { contentListItemReducer, ContentListItemState } from './content-list-item.reducer';

describe('ContentListItem Reducer', () => {
  let initialState: ContentListItemState;

  beforeEach(() => {
    initialState = {
      isAddItemSpinnerVisible: false,
      sanitizedCount: 0,
      isSanitizedItemChanged: false,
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

  describe('sanitizedItemsCountSuccess', () => {
    it('should set sanitizedCount to the value provided in the action', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListItemReducer(
        state,
        ContentListItemActions.sanitizedItemsCountSuccess({ sanitizedCount: 10 })
      );
      expect(newState).toEqual({
        ...state,
        sanitizedCount: 10,
      });
    });
  });

  describe('setSanitizedItemChanged', () => {
    it('should set sanitized item is changed', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListItemReducer(state, ContentListItemActions.setSanitizedItemChanged());
      expect(newState).toEqual({
        ...state,
        isSanitizedItemChanged: true,
      });
    });
  });

  describe('resetSanitizedItemChanged', () => {
    it('should reset sanitized item changed', () => {
      const state = Object.freeze({ ...initialState, isSanitizedItemChanged: true });

      const newState = contentListItemReducer(state, ContentListItemActions.resetSanitizedItemChanged());
      expect(newState).toEqual({
        ...state,
        isSanitizedItemChanged: false,
      });
    });
  });
});
