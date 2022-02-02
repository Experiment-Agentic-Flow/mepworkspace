import { GraphicalTakeoffEntity } from './graphical-takeoff.models';
import { graphicalTakeoffAdapter, GraphicalTakeoffPartialState, initialState } from './graphical-takeoff.reducer';
import * as GraphicalTakeoffSelectors from './graphical-takeoff.selectors';

describe('GraphicalTakeoff Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getGraphicalTakeoffId = (it: GraphicalTakeoffEntity) => it.id;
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
          ...initialState
        }
      ),
    };
  });

  describe('GraphicalTakeoff Selectors', () => {
  });
});
