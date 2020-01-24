import { scheduleItemsQuery } from "./schedule-items.selectors";

describe('Schedule Items Selectors', () => {
  it('Should return the current list of Schedule Items', () => {
    const storeState = { scheduleitems: { 
      scheduleItems: [{ id: '1', description: 'schedule item'}] } 
    };
    const results = scheduleItemsQuery.getScheduleItems(storeState);

    expect(results.length).toBe(1);
    expect(results[0]).toEqual(<any>{ id: '1', description: 'schedule item'});
  });

  it('Should return the current list of Schedule Item Types', () => {
    const storeState = { scheduleitems: { 
      scheduleItemTypes: [{ id: '1', name: 'item type'}] } 
    };
    const results = scheduleItemsQuery.getScheduleItemTypes(storeState);

    expect(results.length).toBe(1);
    expect(results[0]).toEqual(<any>{ id: '1', name: 'item type'});
  });
});