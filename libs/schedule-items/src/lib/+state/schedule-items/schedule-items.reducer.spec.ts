import { ScheduleItemsState, scheduleItemsReducer, OptimisticUpdateStatus } from "./schedule-items.reducer";
import * as ScheduleItemActions from './schedule-items.actions';
import { QuantityType } from "../../models/schedule-item.model";
import { Discriminator } from "../../models/discriminator.model";
import { optimisticUpdate } from "@nrwl/nx";

describe('Schedule Items Reducer', () => {

  beforeEach(() => {
  });

  describe('Schedule Items', () => {

    describe('unassignedScheduleItemsLoadSuccess', () => {
      it('should update the unassigned schedule items to be a new list containing the unassigned schedule items in the payload', () => {
        const initialState: ScheduleItemsState = <any>{};
        const payload = [{ id: "abc-123", context: 2, name: "Equipment", used: false, tid: null, imageBase64: null, estimateId: "abc-123", parts: [], systemOrder: [], createdDate: "date123", modifiedDate: null, jobItem: true, discriminator: Discriminator.UK }];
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
      it('should NOT add a schedule item that already exists', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: [{ id: '1', description: 'optimistically added schedule item' }] };
        const action = ScheduleItemActions.addScheduleItemOptimistic(<any>{ id: '1', description: 'optimistically added schedule item' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState).toEqual(initialState);
      });

      it('should update the schedule items list to be a new list that includes the optimistically added item', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: <any>[{ id: '1', description: 'schedule item' }] };
        const action = ScheduleItemActions.addScheduleItemOptimistic(<any>{ id: '2', description: 'optimistic schedule item' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems).not.toBe(initialState.scheduleItems);
        expect(newState.scheduleItems[1]).toEqual(<any>{ id: '2', description: 'optimistic schedule item' });
      });

      it('should update the schedule items optimistic update status as pending creation', () => {
        const initialState: ScheduleItemsState = <any>{ scheduleItems: [], optimisticUpdateMap: {} };
        const action = ScheduleItemActions.addScheduleItemOptimistic(<any>{ id: '2', description: 'optimistic schedule item' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        console.dir(newState.optimisticUpdateMap['2']);
        expect(newState.optimisticUpdateMap['2']).toEqual([OptimisticUpdateStatus.PendingCreate]);
        
      });
    });

    describe('addScheduleItemSuccess', () => {
      it('should update the created schedule items optimistic update status as complete', () => {
        const initialState: ScheduleItemsState = <any>{
          scheduleItems: [{ id: '1', description: 'optimistically added schedule item' }],
          optimisticUpdateMap: { '1': [OptimisticUpdateStatus.PendingCreate] }
        };
        const action = ScheduleItemActions.addScheduleItemSuccess(<any>{ id: '1' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.optimisticUpdateMap['1']).toEqual([OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete]);
      });
    });

    describe('addScheduleItemUndo', () => {
      it('should update the schedule items to be a new list that does not include the optimistically added item', () => {
        const initialState: ScheduleItemsState = <any>{
          scheduleItems: [
            { id: '1', description: 'optimistically added schedule item' } 
          ],
          optimisticUpdateMap: { '1': [OptimisticUpdateStatus.PendingCreate] }
        };
        const action = ScheduleItemActions.addScheduleItemUndo(<any>{ id: '1' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems).not.toBe(initialState.scheduleItems);
        expect(newState.scheduleItems).toEqual(<any>[]);
      });

      it('should update the schedule items optimistic update status to failed', () => {
        const initialState: ScheduleItemsState = <any>{
          scheduleItems: [
            { id: '1', description: 'optimistically added schedule item' } 
          ],
          optimisticUpdateMap: { '1': [OptimisticUpdateStatus.PendingCreate] }
        };
        const action = ScheduleItemActions.addScheduleItemUndo(<any>{ id: '1' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.optimisticUpdateMap['1']).toEqual([OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Failed]);
      });
    });

    describe('deleteScheduleItemOptimistic', ()=> {
      it('should update the schedule items optimistic update status as pending delete', () => {
        const initialState: ScheduleItemsState = <any>{ 
          scheduleItems: [{ id: '1', name: 'schedule item 1' }],
          optimisticUpdateMap: { } 
        };
        const action = ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: '1' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.optimisticUpdateMap).not.toBe(initialState.optimisticUpdateMap);
        expect(newState.optimisticUpdateMap['1']).toEqual([OptimisticUpdateStatus.PendingDelete]);
      });
    });

    describe('deleteScheduleItemSuccess', () => {
      
      it('should update the schedule items to be a new list that does not include the optimistically deleted item', () => {
        const initialState: ScheduleItemsState = <any>{ 
          scheduleItems: [{ id: '1', name: 'schedule item 1' }, { id: '2', name: 'schedule item 2' }]
        };
        const action = ScheduleItemActions.deleteScheduleItemSuccess(<any>{ id: '1' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems).not.toBe(initialState.scheduleItems);
        expect(newState.scheduleItems).toEqual(<any>[{ id: '2', name: 'schedule item 2' }]);
      });

      it('should remove all optimistic update statuses for the schedule item', () => {
        const initialState: ScheduleItemsState = <any>{ 
          scheduleItems: [{ id: '1', name: 'schedule item 1' }],
          optimisticUpdateMap: { ['1']: [OptimisticUpdateStatus.PendingDelete] }
        };
        const action = ScheduleItemActions.deleteScheduleItemSuccess(<any>{ id: '1' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.optimisticUpdateMap).not.toBe(initialState.optimisticUpdateMap);
        expect(newState.optimisticUpdateMap['1']).toBeUndefined();
      });

    });

    describe('deleteScheduleItemUndo', () => {
      
      it('should set the optimistic update status for the schedule item as failed', () => {
        const initialState: ScheduleItemsState = <any>{ 
          scheduleItems: [{ id: '1', name: 'schedule item 1' }],
          optimisticUpdateMap: { ['1']: [OptimisticUpdateStatus.PendingDelete] }
        };
        const action = ScheduleItemActions.deleteScheduleItemUndo(<any>{ id: '1' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.optimisticUpdateMap).not.toBe(initialState.optimisticUpdateMap);
        expect(newState.optimisticUpdateMap['1']).toEqual([OptimisticUpdateStatus.PendingDelete, OptimisticUpdateStatus.Failed]);
      });

    });

    describe('saveScheduleItemOptimistic', () => {
      it('should update the schedule items optimistic update status as pending update', () => {
        const initialState: ScheduleItemsState = <any>{
          scheduleItems: [
            { id: '1', description: 'existing schedule item' }
          ],
          optimisticUpdateMap: {}
        }
        const action = ScheduleItemActions.saveScheduleItemOptimistic(<any>{ id: '1', description: 'optimistic schedule item' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.optimisticUpdateMap['1']).toEqual([OptimisticUpdateStatus.PendingUpdate]);
      });

      it('should update the schedule item', () => {
        const initialState: ScheduleItemsState = <any>{
          scheduleItems: <any>[{ id: '1', description: 'schedule item' }]
        };
        const action = ScheduleItemActions.saveScheduleItemOptimistic(<any>{ id: '1', description: 'edited schedule item' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItems).not.toBe(initialState.scheduleItems);
        expect(newState.scheduleItems[0]).toEqual(<any>{ id: '1', description: 'edited schedule item' });
        expect(newState.scheduleItems.length).toEqual(1);
      });
    });

    describe('saveScheduleItemSuccess', () => {
      it('should update the schedule items optimistic update status as complete', () => {
        const initialState: ScheduleItemsState = <any>{
          scheduleItems: [{ id: '1', description: 'schedule item' }],
          optimisticUpdateMap: { '1': [OptimisticUpdateStatus.PendingUpdate] }
        };
        const action = ScheduleItemActions.saveScheduleItemSuccess('1');

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.optimisticUpdateMap['1']).toEqual([OptimisticUpdateStatus.PendingUpdate, OptimisticUpdateStatus.Complete]);
      });
    });

    describe('saveScheduleItemUndo', () => {
      it('should update the schedule items optimistic update status as failed', () => {
        const initialState: ScheduleItemsState = <any>{
          scheduleItems: [
            { id: '1', description: 'optimistically edited schedule item' }
          ],
          optimisticUpdateMap: { '1': [OptimisticUpdateStatus.PendingUpdate] },
          optimisticUndo: { key: '1', description: 'original schedule item' }
        };
        const action = ScheduleItemActions.saveScheduleItemUndo(<any>{ id: '1', description: 'optimistically edited schedule item' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.optimisticUpdateMap['1']).toEqual([OptimisticUpdateStatus.Failed]);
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
        //expect(newState.scheduleItemTypes[1]).toEqual({ id: '2', name: 'optimistic item type', optimisticStatus: OptimisticUpdateStatus.pendingCreate });
      });
    });

    describe('addScheduleItemTypeOptimistic', () => {
      it('should NOT add a schedule item type that already exists', () => {
        const initialState: ScheduleItemsState = <any>{ 
          scheduleItemTypes: [
          { id: '1', description: 'optimistically added schedule item type' }] 
        };
        const action = ScheduleItemActions.addScheduleItemTypeOptimistic(<any>{ id: '1', description: 'optimistically added schedule item type' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState).toEqual(initialState);
      });

      it('should update the schedule item type list to be a new list that includes the optimistically added item type', () => {
        const initialState: ScheduleItemsState = <any>{ 
          scheduleItemTypes: <any>[{ id: '1', description: 'schedule item type' }] 
        };
        const action = ScheduleItemActions.addScheduleItemTypeOptimistic(<any>{ id: '2', description: 'optimistic schedule item type' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItemTypes).not.toBe(initialState.scheduleItemTypes);
        expect(newState.scheduleItemTypes[1]).toEqual(<any>{ id: '2', description: 'optimistic schedule item type' });
      });

      it('should update the schedule item type optimistic update status as pending creation', () => {
        const initialState: ScheduleItemsState = <any>{ 
          scheduleItemTypes: [], 
          optimisticUpdateMap: {} 
        };
        const action = ScheduleItemActions.addScheduleItemTypeOptimistic(<any>{ id: '2', description: 'optimistic schedule item type' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.optimisticUpdateMap['2']).toEqual([OptimisticUpdateStatus.PendingCreate]);
      });
    });

    describe('addScheduleItemTypeSuccess', () => {
      it('should update the schedule item types to be a new list that includes the added item type', () => {
        const initialState: ScheduleItemsState = <any>{ 
          scheduleItemTypes: <any>[{ id: '1', description: 'schedule item type' }],
          optimisticUpdateMap: { '1': [OptimisticUpdateStatus.PendingCreate] }
        };
        const action = ScheduleItemActions.addScheduleItemTypeSuccess(<any>{ id: '1' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItemTypes).not.toBe(initialState.scheduleItemTypes);
        expect(newState.scheduleItemTypes[0]).not.toBe(initialState.scheduleItemTypes[0]);
        expect(newState.scheduleItemTypes.length).toEqual(1);
      });

      it('should update the schedule item type optimistic update status as complete', () => {
        const initialState: ScheduleItemsState = <any>{
          scheduleItemTypes: [{ id: '1', description: 'optimistically added schedule item type' }],
          optimisticUpdateMap: { '1': [OptimisticUpdateStatus.PendingCreate] }
        };
        const action = ScheduleItemActions.addScheduleItemTypeSuccess(<any>{ id: '1' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.optimisticUpdateMap['1']).toEqual([OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Complete]);
      });
    });

    describe('addScheduleItemTypeUndo', () => {
      it('should update the schedule items to be a new list that does not include the optimistically added item type', () => {
        const initialState: ScheduleItemsState = <any>{
          scheduleItemTypes: [
            { id: '1', description: 'optimistically added schedule item type' } 
          ],
          optimisticUpdateMap: { '1': [OptimisticUpdateStatus.PendingCreate]}
        };
        const action = ScheduleItemActions.addScheduleItemTypeUndo(<any>{ id: '1' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.scheduleItemTypes).not.toBe(initialState.scheduleItemTypes);
        expect(newState.scheduleItemTypes).toEqual(<any>[]);
      });

      it('should update the schedule item type optimistic update status to include the failure', () => {
        const initialState: ScheduleItemsState = <any>{
          scheduleItemTypes: [
            { id: '1', description: 'optimistically added schedule item type' } 
          ],
          optimisticUpdateMap: { '1': [OptimisticUpdateStatus.PendingCreate] }
        };
        const action = ScheduleItemActions.addScheduleItemTypeUndo(<any>{ id: '1' });

        // Act
        const newState: ScheduleItemsState = scheduleItemsReducer(initialState, action);

        // Assert
        expect(newState.optimisticUpdateMap['1']).toEqual([OptimisticUpdateStatus.PendingCreate, OptimisticUpdateStatus.Failed]);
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