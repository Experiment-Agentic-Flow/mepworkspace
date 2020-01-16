import { ScheduleItemsState, scheduleItemsReducer } from "./schedule-items.reducer";
import * as ScheduleItemActions from './schedule-items.actions';
import { QuantityType } from "../../models/schedule-item.model";

describe('Schedule Items Reducer', () => {

  beforeEach(() => {
  });

  describe('Schedule Items', ()=> {
    describe('Load Success', () => {
      it('should mutate the schedule items list to be a copy of the payload', () => {
        const initialState: ScheduleItemsState = <any>{};
        const payload = [
          { id: '1', symbol: 'symbol', description: 'description', itemTypeId: '1', labor: 0, price: 0, quantityType: QuantityType.countBased }
        ];
        const action = ScheduleItemActions.scheduleItemsLoadSuccess(payload);
        const result: ScheduleItemsState = scheduleItemsReducer(initialState, action);
  
        expect(result.scheduleItems).not.toBe(payload);
        expect(result.scheduleItems).toEqual([{ id: '1', symbol: 'symbol', description: 'description', itemTypeId: '1', labor: 0, price: 0, quantityType: QuantityType.countBased }]);
      });
    });

    describe('Save Success', () => {
      it('should mutate schedule items list to be a copy that includes the saved item', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: [] };
        const action = ScheduleItemActions.saveScheduleItemSuccess(
          <any>{ id: '1', description: 'saved schedule item' }
        );
        const result: ScheduleItemsState = scheduleItemsReducer(initialState, action);
        
        expect(result.scheduleItems).not.toBe(initialState.scheduleItems);
        expect(result.scheduleItems).toEqual(<any>[{ id: '1', description: 'saved schedule item' }]);
      });
    });

  });

  describe('Schedule Item Types', ()=> {
    describe('Load Success', () => {
      it('should mutate the schedule item types list to be a copy of the payload', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: []};
        const payload = [{ id: '1', name: 'item type' }]
        const action = ScheduleItemActions.scheduleItemTypesLoadSuccess(payload);
  
        const result: ScheduleItemsState = scheduleItemsReducer(initialState, action);
  
        expect(result.scheduleItemTypes).not.toBe(payload);
        expect(result.scheduleItemTypes).toEqual([{ id: '1', name: 'item type' }]);
      });
    });

    describe('Save Success', () => {
      it('should mutate schedule items types list to be a copy that includes the saved item', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [] };
        const action = ScheduleItemActions.saveScheduleItemTypeSuccess(
          { id: '1', name: 'saved schedule item type' }
        );
        const result: ScheduleItemsState = scheduleItemsReducer(initialState, action);
        
        expect(result.scheduleItemTypes).not.toBe(initialState.scheduleItemTypes);
        expect(result.scheduleItemTypes).toEqual(<any>[{ id: '1', name: 'saved schedule item type' }]);
      });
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
