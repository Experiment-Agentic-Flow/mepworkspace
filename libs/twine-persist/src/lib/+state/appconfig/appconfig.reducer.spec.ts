import { AppconfigLoaded } from './appconfig.actions';
import { AppconfigState, Entity, appConfigInitialState, reducer } from './appconfig.reducer';

describe('Appconfig Reducer', () => {
  const getAppconfigId = it => it['id'];
  let createAppconfig;

  beforeEach(() => {
    createAppconfig = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid Appconfig actions ', () => {
    it('should return set the list of known Appconfig', () => {
      const appconfigs = [createAppconfig('PRODUCT-AAA'), createAppconfig('PRODUCT-zzz')];
      const action = new AppconfigLoaded(appconfigs);
      const result: AppconfigState = reducer(appConfigInitialState, action);
      const selId: string = getAppconfigId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = reducer(appConfigInitialState, action);

      expect(result).toBe(appConfigInitialState);
    });
  });
});
