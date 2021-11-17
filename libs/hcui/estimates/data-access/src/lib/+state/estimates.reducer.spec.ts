import { EstimatesEntity } from './estimates.models';
import * as EstimatesActions from './estimates.actions';
import { State, initialState, reducer } from './estimates.reducer';

describe('Estimates Reducer', () => {
  const createEstimatesEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as EstimatesEntity);

  beforeEach(() => {});

  describe('valid Estimates actions', () => {
    it('loadEstimatesSuccess should return set the list of known Estimates', () => {
      const estimates = [createEstimatesEntity('PRODUCT-AAA'), createEstimatesEntity('PRODUCT-zzz')];
      const action = EstimatesActions.loadEstimatesSuccess({ estimates });

      const result: State = reducer(initialState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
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
