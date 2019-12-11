import { ScheduleitemsLoaded } from './scheduleitems.actions';
import { ScheduleitemsState, initialState, reducer } from './scheduleitems.reducer';

describe('Scheduleitems Reducer', () => {
  const getScheduleitemsId = it => it['id'];
  let createScheduleitems;

  beforeEach(() => {
    createScheduleitems = (id: string, name = '') => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid Scheduleitems actions ', () => {
    it('should return set the list of known Scheduleitems', () => {
      const scheduleitemss = [createScheduleitems('PRODUCT-AAA'), createScheduleitems('PRODUCT-zzz')];
      const action = new ScheduleitemsLoaded(scheduleitemss);
      const result: ScheduleitemsState = reducer(initialState, action);
      const selId: string = getScheduleitemsId(result.scheduleItems[1]);

      expect(result.loaded).toBe(true);
      expect(result.scheduleItems.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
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