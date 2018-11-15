import { Configure, ConfigureState } from './configure.reducer';
import { configureQuery } from './configure.selectors';

describe('Configure Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getConfigureId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createConfigure = (id: string, name = ''): Configure => ({
      id: '123',
      systemName: 'cookies',
      systemColor: 'black',
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: '123',
      update: false
    });
    storeState = {
      configure: {
        list: [
          createConfigure('PRODUCT-AAA'),
          createConfigure('PRODUCT-BBB'),
          createConfigure('PRODUCT-CCC')
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Configure Selectors', () => {
    it('getAllConfigure() should return the list of Configure', () => {
      const results = configureQuery.getAllConfigure(storeState);
      const selId = getConfigureId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedConfigure() should return the selected Entity', () => {
      const result = configureQuery.getSelectedConfigure(storeState);
      const selId = getConfigureId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = configureQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = configureQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
