import * as ContentListManagementActions from './content-list-management.actions';
import {
  ContentListManagementState,
  clearFeatureState,
  contentListManagementReducer,
} from './content-list-management.reducer';
import { cloneDeep } from 'lodash';
import { initialState as initialContentListState } from './list/content-list.reducer';
import { initialState as initialContentListItemState } from './list-item/content-list-item.reducer';

describe('ContentListManagement Reducer', () => {
  let initialState: ContentListManagementState;

  beforeEach(() => {
    initialState = {
      list: { ...initialContentListState },
      listItems: { ...initialContentListItemState },
      showSanitizedContent: false,
    };
  });

  describe('Metareducer clearState', () => {
    [ContentListManagementActions.clearState].forEach((clearAction) => {
      it(`should clear the state when clear state action ${clearAction.type} type is received`, () => {
        const populatedState = cloneDeep(initialState);
        populatedState['categories'] = ['Electrical'];
        const reducer = clearFeatureState(contentListManagementReducer);
        const reducedState = reducer(populatedState, clearAction);

        expect(reducedState).toEqual(initialState);
      });
    });

    it('should NOT clear the state when a regular action is received', () => {
      const populatedState = cloneDeep(initialState);
      populatedState['categories'] = ['Electrical'];
      const reducer = clearFeatureState(contentListManagementReducer);
      const reducedState = reducer(populatedState, { type: 'action' });

      expect(reducedState).toEqual(populatedState);
    });
  });

  describe('Show sanitized content', () => {
    it('should set showSanitizedContent to true', () => {
      const action = ContentListManagementActions.showSanitizedContent();
      const reducedState = contentListManagementReducer(initialState, action);

      expect(reducedState.showSanitizedContent).toEqual(true);
    });
  });
});
