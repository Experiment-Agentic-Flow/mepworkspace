import { Entity, ScheduleitemsState } from './scheduleitems.reducer';
import { scheduleitemsQuery } from './scheduleitems.selectors';

describe('Scheduleitems Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getScheduleitemsId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createScheduleitems = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      scheduleitems: {
        list: [
          createScheduleitems('PRODUCT-AAA'),
          createScheduleitems('PRODUCT-BBB'),
          createScheduleitems('PRODUCT-CCC')
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Scheduleitems Selectors', () => {
    it('getAllScheduleitems() should return the list of Scheduleitems', () => {
      const results = scheduleitemsQuery.getAllScheduleitems(storeState);
      const selId = getScheduleitemsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedScheduleitems() should return the selected Entity', () => {
      const result = scheduleitemsQuery.getSelectedScheduleitems(storeState);
      const selId = getScheduleitemsId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = scheduleitemsQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = scheduleitemsQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
