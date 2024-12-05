import * as ContentListItemActions from './content-list-item.actions';
import { contentListItemReducer, ContentListItemState } from './content-list-item.reducer';
import * as ContextActions from '../context/context.actions';

describe('ContentListItem Reducer', () => {
  let initialState: ContentListItemState;

  beforeEach(() => {
    initialState = {
      isAddItemSpinnerVisible: false,
      sanitizedCount: 0,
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

  describe('acceptAllSanitizedItemsSuccess', () => {
    it('should reset sanitizedCount', () => {
      const state = Object.freeze({ ...initialState, sanitizedCount: 10 });

      const newState = contentListItemReducer(state, ContextActions.acceptAllSanitizedItemsSuccess());
      expect(newState).toEqual({
        ...state,
        sanitizedCount: 0,
      });
    });
  });
});
