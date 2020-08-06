import { scheduleItemsQuery } from "./schedule-items.selectors";
import { OptimisticUpdateStatus } from "./schedule-items.reducer";

describe('Schedule Items Selectors', () => {
  it('Should return the current list of Schedule Items', () => {
    const storeState = {
      scheduleitems: {
        scheduleItems: [{ id: '1', description: 'schedule item' }]
      }
    };
    const results = scheduleItemsQuery.getScheduleItems(storeState);

    expect(results.length).toBe(1);
    expect(results[0]).toEqual(<any>{ id: '1', description: 'schedule item' });
  });

  it('Should return the current list of Schedule Item Types', () => {
    const storeState = {
      scheduleitems: {
        scheduleItemTypes: [{ id: '1', name: 'item type' }]
      }
    };
    const results = scheduleItemsQuery.getScheduleItemTypes(storeState);

    expect(results.length).toBe(1);
    expect(results[0]).toEqual(<any>{ id: '1', name: 'item type' });
  });

  it('Should return the current list of unassigned schedule items', () => {
    const storeState = {
      scheduleitems: {
        unassignedScheduleItems: [{ id: '1', name: 'unassigned item' }]
      }
    };
    const results = scheduleItemsQuery.getUnassignedScheduleItems(storeState);

    expect(results.length).toBe(1);
    expect(results[0]).toEqual(<any>{ id: '1', name: 'unassigned item' });
  });

  it('Should return a map of the optimistic updates', () => {
    const storeState = {
      scheduleitems: {
        optimisticUpdateMap: { '1': [OptimisticUpdateStatus.Complete] }
      }
    };
    const result = scheduleItemsQuery.getOptimisticUpdates(storeState);

    expect(result).toEqual({ '1': [OptimisticUpdateStatus.Complete] });
  });

  it('Should indicate whether unassigned schedule items are loaded', () => {
    const storeState = {
      scheduleitems: {
        unassignedScheduleItemsLoaded: true
      }
    };
    const result = scheduleItemsQuery.getUnassignedScheduleItemsLoaded(storeState);

    expect(result).toEqual(true);
  });
});
