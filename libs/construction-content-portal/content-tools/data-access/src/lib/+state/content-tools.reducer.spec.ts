import { Action } from '@ngrx/store';
import { ContentToolsState, ContentToolsPartialState, contentToolsReducer } from './content-tools.reducer';
import * as contentToolsActions from './content-tools.actions';


describe('ContentTools Reducer', () => {
  let state: ContentToolsPartialState;

  describe('open job import dialog', () => {
    it('should open job import dialog', () => {
      let action = contentToolsActions.loaded({flag: true});
      const result = contentToolsReducer({ loaded: true } as ContentToolsState, action);

      expect(result).toBeTruthy();
    });
  });
});
