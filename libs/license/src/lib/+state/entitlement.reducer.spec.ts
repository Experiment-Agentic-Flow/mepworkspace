import { EntitlementLoaded } from './entitlement.actions';
import {
  EntitlementState,
  Entity,
  initialStateEntitlement,
  entitlementReducer
} from './entitlement.reducer';

describe('Entitlement Reducer', () => {
  const getEntitlementId = it => it['id'];
  let createEntitlement;

  beforeEach(() => {
    createEntitlement = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid Entitlement actions ', () => {
    it('should return set the list of known Entitlement', () => {
      const entitlements = [
        createEntitlement('PRODUCT-AAA'),
        createEntitlement('PRODUCT-zzz')
      ];
      const action = new EntitlementLoaded(entitlements);
      const result: EntitlementState = entitlementReducer(initialStateEntitlement, action);
      const selId: string = getEntitlementId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = entitlementReducer(initialStateEntitlement, action);

      expect(result).toBe(initialStateEntitlement);
    });
  });
});
