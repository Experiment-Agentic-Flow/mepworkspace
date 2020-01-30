import { ScheduleItemsState, scheduleItemsReducer, OptimisticUpdateStatus } from "./schedule-items.reducer";
import * as ScheduleItemActions from './schedule-items.actions';
import { QuantityType } from "../../models/schedule-item.model";
import { PickListViewModel } from "../../models/picklist.model";
import { Discriminator } from "../../models/discriminator.model";

describe('Schedule Items Reducer', () => {

  beforeEach(() => {
  });

  describe('Schedule Items', () => {

    describe('unassignedScheduleItemsLoadSuccess', () => {
      it('should update the unassigned schedule items to be a new list containing the unassigned schedule items in the payload', () => {

        const initialState: ScheduleItemsState = <any>{};
        const payload = [ { id: "abc-123", context: 2, name: "Equipment", used: false, tid: null, imageBase64: null, estimateId: "abc-123", parts: [], systemOrder: [], createdDate: "date123", modifiedDate: null, jobItem: true, discriminator: Discriminator.UK } ];
        const action = ScheduleItemActions.unassignedScheduleItemsLoadSuccess(payload);
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        expect(newState.unassignedScheduleItems).not.toBe(payload);
        expect(newState.unassignedScheduleItems).toEqual([{ id: "abc-123", context: 2, name: "Equipment", used: false, tid: null, imageBase64: null, estimateId: "abc-123", parts: [], systemOrder: [], createdDate: "date123", modifiedDate: null, jobItem: true, discriminator: Discriminator.UK }]);
      });
    })

    describe('scheduleItemsLoadSuccess', () => {
      it('should update the schedule items list to be a new list containing the schedule items in the payload', () => {
        const initialState: ScheduleItemsState = <any>{};
        const payload = [
          { id: '1', symbol: 'symbol', description: 'description', itemTypeId: '1', laborHours: 0, unitPrice: 0, quantityType: QuantityType.countBased }
        ];
        const action = ScheduleItemActions.scheduleItemsLoadSuccess(payload);
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        expect(newState.scheduleItems).not.toBe(payload);
        expect(newState.scheduleItems).toEqual([{ id: '1', symbol: 'symbol', description: 'description', itemTypeId: '1', laborHours: 0, unitPrice: 0, quantityType: QuantityType.countBased }]);
      });
    });

    describe('addScheduleItemOptimistic', () => {
      it('should NOT add a schedule item that has already exists', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: [{ id: '1', description: 'optimistically added schedule item' }] };
        const action = ScheduleItemActions.addScheduleItemOptimistic(<any>{ id: '1', description: 'optimistically added schedule item' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState).toEqual(initialState);
      });

      it('should update the schedule items list to be a new list that includes the item that is to be added optimistically with a status of pending', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: <any>[{ id: '1', description: 'schedule item' }] };
        const action = ScheduleItemActions.addScheduleItemOptimistic(<any>{ id: '2', description: 'optimistic schedule item' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems).not.toBe(initialState.scheduleItems);
        expect(newState.scheduleItems[1]).toEqual(<any>{ id: '2', description: 'optimistic schedule item', optimisticStatus: OptimisticUpdateStatus.pendingCreate});
      });
    });

    describe('addScheduleItem', () => {
      it('should flag optimistically added items with a status of creating', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: [{ id: '1', description: 'optimistically added schedule item', optimisticStatus: OptimisticUpdateStatus.pendingCreate }] };
        const action = ScheduleItemActions.addScheduleItem(<any>{ id: '1', description: 'optimistically added schedule item' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems[0].optimisticStatus).toEqual(OptimisticUpdateStatus.pendingCreate);
      });
    });

    describe('addScheduleItemSuccess', () => {
      it('should flag optimistically added schedule items that have been created as complete', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: [{ id: '1', description: 'optimistically added schedule item', optimisticStatus: OptimisticUpdateStatus.pendingCreate }] };
        const action = ScheduleItemActions.addScheduleItemSuccess('1');

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems).toEqual(<any>[{ id: '1', description: 'optimistically added schedule item', optimisticStatus: OptimisticUpdateStatus.Complete }]);
      });

      it('should update the schedule items list to be a new list that includes the saved item', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: <any>[{ id: '1', description: 'schedule item', optimisticStatus: OptimisticUpdateStatus.pendingCreate }] };
        const action = ScheduleItemActions.addScheduleItemSuccess('1');

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems).not.toBe(initialState.scheduleItems);
        expect(newState.scheduleItems.length).toEqual(1);
      });
    });

    describe('addScheduleItemUndo', () => {
      it('should remove the optimistically added schedule item that failed to create', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: [
          { id: '1', description: 'optimistically added schedule item', optimisticStatus: OptimisticUpdateStatus.pendingCreate }
        ] };
        const action = ScheduleItemActions.addScheduleItemUndo(<any>{ id: '1'});

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems).toEqual(<any>[]);
      });
    });

    describe('deleteScheduleItemSuccess', () => {
      it('should remove the schedule item from state', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: [{ id: '1', name: 'test 1' },{ id: '2', name: 'test 2' }] };
        const action = ScheduleItemActions.deleteScheduleItemSuccess('1');

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems).toEqual(<any>[{ id: '2', name: 'test 2' }]);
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
      it('should NOT add a schedule item type that has already exists', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [{ id: '1', name: 'optimistically added schedule item type' }] };
        const action = ScheduleItemActions.addScheduleItemTypeOptimistic({ id: '1', name: 'optimistically added schedule item type' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState).toEqual(initialState);
      });

      it('should update the schedule item types list to be a new list that includes the item type that is to be added optimistically with a status of pending', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [{ id: '1', name: 'schedule item type' }] };
        const action = ScheduleItemActions.addScheduleItemTypeOptimistic({ id: '2', name: 'optimistic item type' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItemTypes).not.toBe(initialState.scheduleItemTypes);
        expect(newState.scheduleItemTypes[0]).toEqual({ id: '1', name: 'schedule item type' });
        expect(newState.scheduleItemTypes[1]).toEqual({ id: '2', name: 'optimistic item type', optimisticStatus: OptimisticUpdateStatus.pendingCreate });
      });
    });

    describe('addScheduleItemType', () => {

      it('should flag optimistically added item types with a status of creating', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [{ id: '1', name: 'optimistically added schedule item type', optimisticStatus: OptimisticUpdateStatus.pendingCreate }] };
        const action = ScheduleItemActions.addScheduleItemType(<any>{ id: '1', name: 'optimistically added schedule item type' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItemTypes[0].optimisticStatus).toEqual(OptimisticUpdateStatus.pendingCreate);
      })
    });

    describe('addScheduleItemTypeSuccess', () => {

      it('should flag optimistically added schedule item types that have been created as complete', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [{ id: '1', name: 'optimistically added schedule item type',  optimisticStatus: OptimisticUpdateStatus.pendingCreate }] };
        const action = ScheduleItemActions.addScheduleItemTypeSuccess('1');

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItemTypes).toEqual([{ id: '1', name: 'optimistically added schedule item type', optimisticStatus: OptimisticUpdateStatus.Complete }]);
      });

      it('should update the item type list to be a new list containing the exsting item types.', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [{ id: '1', name: 'schedule item type', optimisticStatus: OptimisticUpdateStatus.pendingCreate }] };
        const action = ScheduleItemActions.addScheduleItemTypeSuccess('1');
        
        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItemTypes).not.toBe(initialState.scheduleItemTypes);
        expect(newState.scheduleItemTypes.length).toEqual(1);
      });
    });

    describe('addScheduleItemTypeUndo', () => {
      it('should remove the optimistically added schedule item type that has failed to create', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItemTypes: [
          { id: '1', name: 'optimistically added schedule item type', optimisticStatus: OptimisticUpdateStatus.pendingCreate }
        ]};
        const action = ScheduleItemActions.addScheduleItemTypeUndo(<any>{ id: '1'});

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
