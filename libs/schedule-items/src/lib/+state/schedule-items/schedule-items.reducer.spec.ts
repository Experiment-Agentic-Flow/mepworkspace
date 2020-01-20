import { ScheduleItemsState, scheduleItemsReducer, initialState } from "./schedule-items.reducer";
import * as ScheduleItemActions from './schedule-items.actions';
import { QuantityType } from "../../models/schedule-item.model";

describe('Schedule Items Reducer', () => {

  beforeEach(() => {
  });

  describe('Schedule Items', () => {
    describe('scheduleItemsLoadSuccess', () => {
      it('should update the schedule items list to be a new list containing the schedule items in the payload', () => {
        const initialState: ScheduleItemsState = <any>{};
        const payload = [
          { id: '1', symbol: 'symbol', description: 'description', itemTypeId: '1', labor: 0, price: 0, quantityType: QuantityType.countBased }
        ];
        const action = ScheduleItemActions.scheduleItemsLoadSuccess(payload);
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        expect(newState.scheduleItems).not.toBe(payload);
        expect(newState.scheduleItems).toEqual([{ id: '1', symbol: 'symbol', description: 'description', itemTypeId: '1', labor: 0, price: 0, quantityType: QuantityType.countBased }]);
      });
    });

    describe('addScheduleItemOptimistic', () => {
      it('should NOT add a schedule item that has already been added', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: [{ id: '1', description: 'optimistically added schedule item', pending: true }] };
        const action = ScheduleItemActions.addScheduleItemOptimistic(<any>{ id: '1', description: 'optimistically added schedule item' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState).toEqual(initialState);
      });

      it('should update the schedule items list to be a new list that includes the saved item', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: <any>[{ id: '1', description: 'schedule item' }] };
        const action = ScheduleItemActions.addScheduleItemSuccess('1');

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems).not.toBe(initialState.scheduleItems);
        expect(newState.scheduleItems[0]).toEqual(<any>{ id: '1', description: 'schedule item'});
      });
    });

    describe('addScheduleItem', () => {
      it('should flag the item as pending update', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: [{ id: '1', description: 'optimistically added schedule item' }] };
        const action = ScheduleItemActions.addScheduleItem(<any>{ id: '1', description: 'optimistically added schedule item' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems[0].pending).toBeTruthy();
      })
    });

    describe('addScheduleItemSuccess', () => {
      it('should flag the optimistically added schedule item as no longer pending an update', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: [{ id: '1', description: 'optimistically added schedule item', pending: true }] };
        const action = ScheduleItemActions.addScheduleItemSuccess('1');

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems).toEqual(<any>[{ id: '1', description: 'optimistically added schedule item', pending: false }]);
      });


      it('should update the schedule items list to be a new list that includes the saved item', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: <any>[{ id: '1', description: 'schedule item', pending: true }] };
        const action = ScheduleItemActions.addScheduleItemSuccess('1');

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems).not.toBe(initialState.scheduleItems);
        expect(newState.scheduleItems.length).toEqual(1);
      });
    });

    describe('addScheduleItemUndo', () => {
      it('should remove the optimistically added schedule item', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: [{ id: '1', description: 'optimistically added schedule item', pending: true }] };
        const action = ScheduleItemActions.addScheduleItemUndo('1');

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems).toEqual(<any>[]);
      });
    });
  });

  describe('Schedule Item Types', () => {
    describe('scheduleItemTypesLoadSuccess', () => {
      it('should update the schedule item types list to be a copy containing the schedule item types in the payload', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: [] };
        const payload = [{ id: '1', name: 'item type' }]
        const action = ScheduleItemActions.scheduleItemTypesLoadSuccess(payload);

        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        expect(newState.scheduleItemTypes).not.toBe(payload);
        expect(newState.scheduleItemTypes).toEqual([{ id: '1', name: 'item type' }]);
      });
    });

    describe('addScheduleItemTypeOptimistic', () => {
      it('should NOT add a schedule item type that has already been added', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [{ id: '1', name: 'optimistically added schedule item type', pending: true }] };
        const action = ScheduleItemActions.addScheduleItemTypeOptimistic({ id: '1', name: 'optimistically added schedule item type' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState).toEqual(initialState);
      });

      it('should flag the optimistically added schedule item type as no longer pending an update', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [{ id: '1', name: 'optimistically added schedule item type', pending: true }] };
        const action = ScheduleItemActions.addScheduleItemTypeSuccess('1');

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItemTypes).toEqual([{ id: '1', name: 'optimistically added schedule item type', pending: false }]);
      });

      it('should update the schedule item type list to be a new list that includes the added item type', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [{ id: '1', name: 'schedule item type', pending: true }] };
        const action = ScheduleItemActions.addScheduleItemTypeSuccess('1');

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItemTypes).not.toBe(initialState.scheduleItemTypes);
        expect(newState.scheduleItemTypes.length).toEqual(1);
      });
    });

    describe('addScheduleItemType', () => {

      it('should flag the item type as pending update', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [{ id: '1', name: 'optimistically added schedule item type' }] };
        const action = ScheduleItemActions.addScheduleItemType(<any>{ id: '1', name: 'optimistically added schedule item type' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItemTypes[0].pending).toBeTruthy();
      })
    });

    describe('addScheduleItemTypeSuccess', () => {

      it('should flag the optimistically added schedule item type as no longer pending an update', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [{ id: '1', name: 'optimistically saved item type', pending: true }] };
        const action = ScheduleItemActions.addScheduleItemTypeSuccess('1');
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);
        expect(newState.scheduleItemTypes).toEqual([{ id: '1', name: 'optimistically saved item type', pending: false }]);
      });

      it('should update the item type list to be a new list containing the exsting item types.', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [{ id: '1', name: 'schedule item type', pending: true }] };
        const action = ScheduleItemActions.addScheduleItemTypeSuccess('1');
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        expect(newState.scheduleItemTypes).not.toBe(initialState.scheduleItemTypes);
        expect(newState.scheduleItemTypes.length).toEqual(1);
      });
    });

    describe('addScheduleItemTypeUndo', () => {
      it('should remove the optimistically added schedule item type', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [{ id: '1', name: 'optimistically added schedule item type', pending: true }] };
        const action = ScheduleItemActions.addScheduleItemTypeUndo('1');

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItemTypes).toEqual(<any>[]);
      });
    });
  });

  describe('Unknown Action', () => {
    it('should return the initial state', () => {
      const initialState: ScheduleItemsState = <any>{};
      const action = {} as any;

      const newState = scheduleItemsReducer(initialState, action);

      expect(newState).toBe(initialState);
    });
  });
})
