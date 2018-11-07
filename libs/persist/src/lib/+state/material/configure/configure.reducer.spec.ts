import { ConfigureLoaded } from './configure.actions';
import {
  ConfigureState,
  Configure,
  initialState,
  configureReducer
} from './configure.reducer';

describe('Configure Reducer', () => {
  const getConfigureId = it => it['id'];
  let createConfigure;

  beforeEach(() => {
    createConfigure = (id: string, systemName = ''): Configure => ({
      id,
      systemName: name || `name-${id}`
    });
  });

  describe('valid Configure actions ', () => {
    it('should return set the list of known Configure', () => {
      const configures = [
        createConfigure('PRODUCT-AAA'),
        createConfigure('PRODUCT-zzz')
      ];
      const action = new ConfigureLoaded(configures);
      const result: ConfigureState = configureReducer(initialState, action);
      const selId: string = getConfigureId(result.configurelist[1]);

      expect(result.loaded).toBe(true);
      expect(result.configurelist.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = configureReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
