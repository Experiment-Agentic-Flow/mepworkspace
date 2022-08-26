import { GraphicalTakeoffEntity } from './graphical-takeoff.models';
import { graphicalTakeoffAdapter, GraphicalTakeoffPartialState, initialState } from './graphical-takeoff.reducer';

describe('GraphicalTakeoff Selectors', () => {
  const createGraphicalTakeoffEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as GraphicalTakeoffEntity);

  let state: GraphicalTakeoffPartialState;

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
        }
      ),
    };
  });

  describe('GraphicalTakeoff Selectors', () => {});
});
