import { ConfigureMaterialView, ConfigureMaterialState } from './configurematerial.reducer';
import { configureMaterialQuery } from './configurematerial.selectors';

describe('Configure Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getConfigureId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createConfigure = (id: string, name = ''): ConfigureMaterialView => ({
      id: '123',
      context: 'SEED',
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
    // UT FIX TODO
    // it('getAllConfigure() should return the list of Configure', () => {
    //   const results = configureMaterialQuery.getAllConfigureMaterial(storeState);
    //   const selId = getConfigureId(results[1]);

    //   expect(results.length).toBe(3);
    //   expect(selId).toBe('PRODUCT-BBB');
    // });

    // UT FIX TODO
    // it('getSelectedConfigure() should return the selected Entity', () => {
    //   const result = configureMaterialQuery.getSelectedConfigureMaterial(storeState);
    //   const selId = getConfigureId(result);

    //   expect(selId).toBe('PRODUCT-BBB');
    // });

    // UT FIX TODO
    // it("getLoaded() should return the current 'loaded' status", () => {
    //   const result = configureMaterialQuery.getLoadedForEstimate(storeState);

    //   expect(result).toBe(true);
    // });

    // UT FIX TODO
    // it("getError() should return the current 'error' storeState", () => {
    //   const result = configureMaterialQuery.getError(storeState);

    //   expect(result).toBe(ERROR_MSG);
    // });
  });
});
