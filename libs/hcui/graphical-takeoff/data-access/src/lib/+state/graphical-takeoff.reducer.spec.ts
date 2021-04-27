import { GraphicalTakeoffEntity } from './graphical-takeoff.models';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { State, initialState, reducer } from './graphical-takeoff.reducer';

describe('GraphicalTakeoff Reducer', () => {
  const createGraphicalTakeoffEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as GraphicalTakeoffEntity);

  beforeEach(() => {});

  describe('valid GraphicalTakeoff actions', () => {
    it('loadGraphicalTakeoffSuccess should return set the list of known GraphicalTakeoff', () => {
      const graphicalTakeoff = [
        createGraphicalTakeoffEntity('PRODUCT-AAA'),
        createGraphicalTakeoffEntity('PRODUCT-zzz'),
      ];
      const action = GraphicalTakeoffActions.loadGraphicalTakeoffSuccess({ graphicalTakeoff });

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
