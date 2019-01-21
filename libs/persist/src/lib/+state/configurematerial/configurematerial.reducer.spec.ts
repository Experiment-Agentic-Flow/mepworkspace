
import {
  ConfigureMaterialState,
  ConfigureMaterialView,
  configureMaterialInitialState,
  configureReducer
} from './configurematerial.reducer';
import { ConfigureMaterialLoadedByEstimate } from './configurematerial.actions';

describe('Configure Reducer', () => {
  const getConfigureId = it => it['id'];
  let createConfigure;

  beforeEach(() => {
    createConfigure = (id: string, systemName = ''): ConfigureMaterialView => ({
      id,
      systemColor: '',
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: 'abc',
      update: true,
      context: null,
      systemName: name || `name-${id}`
    });
  });

  describe('valid Configure actions ', () => {
    it('should return set the list of known Configure', () => {
      const configures = [
        createConfigure('PRODUCT-AAA'),
        createConfigure('PRODUCT-zzz')
      ];
      const action = new ConfigureMaterialLoadedByEstimate(configures);
      const result: ConfigureMaterialState = configureReducer(configureMaterialInitialState, action);
      const selId: string = getConfigureId(result.configuremateriallistByEstimtate[1]);

      expect(result.loadedConfigureMaterialEstimate).toBe(true);
      expect(result.configuremateriallistByEstimtate.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = configureReducer(configureMaterialInitialState, action);

      expect(result).toBe(configureMaterialInitialState);
    });
  });
});
