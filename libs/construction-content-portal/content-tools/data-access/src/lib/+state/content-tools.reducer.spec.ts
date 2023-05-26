import { ContentToolsState, ContentToolsPartialState, contentToolsReducer } from './content-tools.reducer';
import * as contentToolsActions from './content-tools.actions';

describe('ContentTools Reducer', () => {
  let state: ContentToolsPartialState;
  const data = {
    flag: false,
    productName: "abcdef"
  }
  describe('open content tools import', () => {
    it('should open content tools import', () => {
      let action = contentToolsActions.handleRowClickEditComponent({ EditComponentDetails: data } );
      const result = contentToolsReducer({ rowClickEditComponent: data} as ContentToolsState, action);

      expect(result).toBeTruthy();
    });
  });
});
