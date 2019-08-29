import { ContentDataLoaded, RowItemSelected } from './content-data.actions';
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
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = contentDataReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
