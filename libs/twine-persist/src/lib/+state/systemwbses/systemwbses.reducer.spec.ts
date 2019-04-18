import { SystemwbsesLoaded } from './systemwbses.actions';
import { SystemwbsesState, Entity, initialSystemWbsesState, systemwbsesReducer } from './systemwbses.reducer';

describe('Systemwbses Reducer', () => {
  const getSystemwbsesId = it => it['id'];
  let createSystemwbses;

  beforeEach(() => {
    createSystemwbses = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid Systemwbses actions ', () => {
    it('should return set the list of known Systemwbses', () => {
      const systemwbsess = [createSystemwbses('PRODUCT-AAA'), createSystemwbses('PRODUCT-zzz')];
      const action = new SystemwbsesLoaded(systemwbsess);
      const result: SystemwbsesState = systemwbsesReducer(initialSystemWbsesState, action);
      const selId: string = getSystemwbsesId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = systemwbsesReducer(initialSystemWbsesState, action);

      expect(result).toBe(initialSystemWbsesState);
    });
  });
});
