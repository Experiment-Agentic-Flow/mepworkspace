import { ContentToolsPartialState, initialContentToolsState } from './content-tools.reducer';
import * as ContentToolsSelectors from './content-tools.selectors';

describe('ContentTools Selectors', () => {
  let state: ContentToolsPartialState;

  describe('isAddNewHeaderDialogVisible', () => {
    it('should return new header', () => {
      const data = {
        flag: true,
        productName: ""
      }
      state = {
        contentTools: {
          ...initialContentToolsState,
          rowClickEditComponent: {
            flag: true,
            productName: ""
          },
        },
      };
      const result = ContentToolsSelectors.isRowClicked(state);
      expect(result).toEqual(data);
    });
  });
});
