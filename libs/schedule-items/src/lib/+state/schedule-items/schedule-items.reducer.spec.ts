import { ScheduleItemsState, scheduleItemsReducer } from "./schedule-items.reducer";
import * as ScheduleItemActions from './schedule-items.actions';
import { QuantityType } from "../../models/schedule-item.model";

describe('Schedule Items Reducer', () => {

  beforeEach(() => {
  });

  describe('Schedule Items Load Success', () => {
    it('should overite the schedule items list with the payload version', () => {
      const initialState: ScheduleItemsState = <any>{};
      const action = ScheduleItemActions.scheduleItemsLoadSuccess([
        { id: '1', symbol: 'symbol', description: 'description', itemTypeId: '1', labor: 0, price: 0, quantityType: QuantityType.countBased }
      ]);
      const result: ScheduleItemsState = scheduleItemsReducer(initialState, action);

      expect(result.scheduleItems).toEqual([{ id: '1', symbol: 'symbol', description: 'description', itemTypeId: '1', labor: 0, price: 0, quantityType: QuantityType.countBased }]);
    });
  });

  describe('Schedule Item Types Load Success', () => {
    it('should overite the schedule item types list with the payload version', () => {
      const initialState: ScheduleItemsState = <any>{};
      const action = ScheduleItemActions.scheduleItemTypesLoadSuccess([
        { id: '1', name: 'item type' }
      ]);
      const result: ScheduleItemsState = scheduleItemsReducer(initialState, action);

      expect(result.scheduleItemTypes).toEqual([{ id: '1', name: 'item type' }]);
    });
  });

  describe('Save Schedule Item Success', () => {
    it('should add the saved schedule item to state', () => {
      const initialState: ScheduleItemsState = <any>{ scheduleItems: [] };
      const action = ScheduleItemActions.saveScheduleItemSuccess(
        <any>{ id: '1', description: 'saved schedile item' }
      );
      const result: ScheduleItemsState = scheduleItemsReducer(initialState, action);

      expect(result.scheduleItems).toEqual(<any>[{ id: '1', description: 'saved schedile item' }]);
    });
  });

  describe('Unknown Action', () => {
    it('should return the initial state', () => {
      const initialState: ScheduleItemsState = <any>{};
      const action = {} as any;
      const result = scheduleItemsReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
})
