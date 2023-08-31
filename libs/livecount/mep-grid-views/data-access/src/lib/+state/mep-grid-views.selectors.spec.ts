import { MepGridViewsEntity } from './mep-grid-views.models';
import { mepGridViewsAdapter, MepGridViewsPartialState, initialMepGridViewsState } from './mep-grid-views.reducer';
import * as MepGridViewsSelectors from './mep-grid-views.selectors';

describe('MepGridViews Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getMepGridViewsId = (it: MepGridViewsEntity) => it.id;
  const createMepGridViewsEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as MepGridViewsEntity);

  let state: MepGridViewsPartialState;

  beforeEach(() => {
    state = {
      mepGridViews: mepGridViewsAdapter.setAll(
        [
          createMepGridViewsEntity('PRODUCT-AAA'),
          createMepGridViewsEntity('PRODUCT-BBB'),
          createMepGridViewsEntity('PRODUCT-CCC'),
        ],
        {
          ...initialMepGridViewsState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('MepGridViews Selectors', () => {
    it('selectAllMepGridViews() should return the list of MepGridViews', () => {
      const results = MepGridViewsSelectors.selectAllMepGridViews(state);
      const selId = getMepGridViewsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });
  });
});
