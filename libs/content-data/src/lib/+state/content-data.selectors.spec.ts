import { Entity, ContentDataState } from './content-data.reducer';
import { contentDataQuery } from './content-data.selectors';

describe('ContentData Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getContentDataId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createContentData = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      contentData: {
        list: [createContentData('PRODUCT-AAA'), createContentData('PRODUCT-BBB'), createContentData('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('ContentData Selectors', () => {
    it('getAllContentData() should return the list of ContentData', () => {
      const results = contentDataQuery.getAllContentData(storeState);
      const selId = getContentDataId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedContentData() should return the selected Entity', () => {
      const result = contentDataQuery.getSelectedContentData(storeState);
      const selId = getContentDataId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = contentDataQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = contentDataQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
