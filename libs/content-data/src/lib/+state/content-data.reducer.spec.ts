import { ContentDataLoaded } from './content-data.actions';
import { ContentDataState, Entity, initialState, reducer } from './content-data.reducer';

describe('ContentData Reducer', () => {
  const getContentDataId = it => it['id'];
  let createContentData;

  beforeEach(() => {
    createContentData = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid ContentData actions ', () => {
    it('should return set the list of known ContentData', () => {
      const contentDatas = [createContentData('PRODUCT-AAA'), createContentData('PRODUCT-zzz')];
      const action = new ContentDataLoaded(contentDatas);
      const result: ContentDataState = reducer(initialState, action);
      const selId: string = getContentDataId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
