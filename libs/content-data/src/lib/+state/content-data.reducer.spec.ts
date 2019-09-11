import { ContentDataLoaded, RowItemSelected, ClearContentData } from './content-data.actions';
import { ContentDataState, initialState, contentDataReducer } from './content-data.reducer';

describe('ContentData Reducer', () => {
  describe('valid ContentData actions ', () => {
    it('should return set the list of known ContentData', () => {
      const contentDatas = [<any>{}];

      const action = new ContentDataLoaded(contentDatas);
      const result: ContentDataState = contentDataReducer(initialState, action);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(1);
      expect(result.showSearchResults).toBe(true);
    });

    it('should return the item form selected row', () => {
      const selectedItem = '1234';
      const action = new RowItemSelected(selectedItem);
      const state = { list: [], showSearchResults: true, loaded: true };

      const result: ContentDataState = contentDataReducer(state, action);

      expect(result.selectedId).toBe(selectedItem);
    });

    it('ClearContentData - should remove the result from the grid and set loaded to false', () => {
      const action = new ClearContentData();
      const state = {
        list: <any>[{ tsiItemCode: '1234', catalogueNumber: 'cnr1234', description: 'description' }],
        showSearchResults: true,
        loaded: true
      };

      const result: ContentDataState = contentDataReducer(state, action);
      expect(result.list.length).toBe(0);
      expect(result.loaded).toBe(false);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = contentDataReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
