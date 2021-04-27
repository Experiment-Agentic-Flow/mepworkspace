import { GraphicalTakeoffEntity } from './graphical-takeoff.models';
import { State, graphicalTakeoffAdapter, initialState } from './graphical-takeoff.reducer';
import * as GraphicalTakeoffSelectors from './graphical-takeoff.selectors';

describe('GraphicalTakeoff Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getGraphicalTakeoffId = (it) => it['id'];
  const createGraphicalTakeoffEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as GraphicalTakeoffEntity);

  let state;

  beforeEach(() => {
    state = {
      graphicalTakeoff: graphicalTakeoffAdapter.setAll(
        [
          createGraphicalTakeoffEntity('PRODUCT-AAA'),
          createGraphicalTakeoffEntity('PRODUCT-BBB'),
          createGraphicalTakeoffEntity('PRODUCT-CCC'),
        ],
        {
          ...initialState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('GraphicalTakeoff Selectors', () => {
    it('getAllGraphicalTakeoff() should return the list of GraphicalTakeoff', () => {
      const results = GraphicalTakeoffSelectors.getAllGraphicalTakeoff(state);
      const selId = getGraphicalTakeoffId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = GraphicalTakeoffSelectors.getSelected(state);
      const selId = getGraphicalTakeoffId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getGraphicalTakeoffLoaded() should return the current 'loaded' status", () => {
      const result = GraphicalTakeoffSelectors.getGraphicalTakeoffLoaded(state);

      expect(result).toBe(true);
    });

    it("getGraphicalTakeoffError() should return the current 'error' state", () => {
      const result = GraphicalTakeoffSelectors.getGraphicalTakeoffError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
