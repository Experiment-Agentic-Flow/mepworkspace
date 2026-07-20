import { Action } from '@ngrx/store';
import * as RequisitionsActions from './requisitions.actions';
import { initialState, requisitionsReducer } from './requisitions.reducer';
import { mockRequisitions } from '../assets/constants/mock-requisition-items.const';
import { Paginated, RequisitionDetails } from '@hcworkspace/sxmobile/requisitions/model';
import { requisitionTabsConst } from '@hcworkspace/sxmobile/shared/model';

describe('Requisitions Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = requisitionsReducer(
      {
        requisitions: {
          items: [],
          itemCount: null,
          totalPages: null,
          totalItems: null,
          pageNumber: null,
          pageSize: null,
        },
        selectedRequisitionId: null,
        selectedRequisitionDetails: null,
        activeTabId: null,
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('updateRequisitionsState', () => {
    const mockRestoredState = {
      ...initialState,
      selectedRequisitionId: 'test',
    };
    it('should update the state with the restored state', () => {
      const action = RequisitionsActions.updateRequisitionsState({
        restoredState: mockRestoredState,
      });
      const newState = requisitionsReducer(initialState, action);
      expect(newState).toEqual({
        ...initialState,
        ...mockRestoredState,
      });
    });

    it('should correctly override only the parts of state provided in the restored state', () => {
      const mockedRequisitions = {
        items: [...mockRequisitions],
        itemCount: 3,
        totalPages: 0,
        totalItems: 3,
        pageNumber: 1,
        pageSize: 25,
      } as Paginated<RequisitionDetails>;
      const action = RequisitionsActions.updateRequisitionsState({
        restoredState: {
          ...initialState,
          requisitions: mockedRequisitions,
        },
      });
      const newState = requisitionsReducer(initialState, action);
      expect(newState.requisitions).toEqual(mockedRequisitions);
    });

    it('should not modify state if restoredState is empty', () => {
      const action = RequisitionsActions.updateRequisitionsState({
        restoredState: {
          ...initialState,
        },
      });
      const newState = requisitionsReducer(initialState, action);
      expect(newState).toEqual(initialState);
    });
  });

  describe('loadRequisitionsSuccess', () => {
    it('should return success action after getting requisitions', () => {
      const mockedRequisitions = {
        items: [...mockRequisitions],
        itemCount: 3,
        totalPages: 0,
        totalItems: 3,
        pageNumber: 1,
        pageSize: 25,
      } as Paginated<RequisitionDetails>;

      const action = RequisitionsActions.loadRequisitionsSuccess({
        requisitions: mockedRequisitions,
      });

      const state = requisitionsReducer(initialState, action);
      expect(state.requisitions).toEqual(mockedRequisitions);
    });

    it('should handle undefined existing items and only use new items', () => {
      // Simulate a state where requisitions.items is undefined
      const initialStateWithUndefinedItems = {
        ...initialState,
        requisitions: {
          ...initialState.requisitions,
          items: undefined, // <-- This triggers the [] branch
        },
      };

      const newItems = [mockRequisitions[0], mockRequisitions[1]];
      const mockedRequisitions = {
        items: newItems,
        itemCount: 2,
        totalPages: 1,
        totalItems: 2,
        pageNumber: 1,
        pageSize: 25,
      } as Paginated<RequisitionDetails>;

      const action = RequisitionsActions.loadRequisitionsSuccess({ requisitions: mockedRequisitions });

      const state = requisitionsReducer(initialStateWithUndefinedItems, action);

      expect(state.requisitions.items).toEqual(newItems);
    });

    it('should set an empty items array if requisitions items are undefined', () => {
      const mockedRequisitions = {
        items: undefined,
        itemCount: 0,
        totalPages: 0,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 25,
      } as Paginated<RequisitionDetails>;

      const action = RequisitionsActions.loadRequisitionsSuccess({
        requisitions: mockedRequisitions,
      });

      const expectedRequisitions = {
        ...mockedRequisitions,
        items: [],
      };

      const state = requisitionsReducer(initialState, action);

      expect(state.requisitions).toEqual(expectedRequisitions);
    });

    it('should append new requisition items to existing ones', () => {
      const existingItems = [mockRequisitions[0]];
      const newItems = [mockRequisitions[1], mockRequisitions[2]];

      const initialStateWithItems = {
        ...initialState,
        requisitions: {
          ...initialState.requisitions,
          items: existingItems,
          itemCount: 1,
          totalPages: 2,
          totalItems: 3,
          pageNumber: 1,
          pageSize: 25,
        },
      };

      const mockedRequisitions = {
        items: newItems,
        itemCount: 3,
        totalPages: 1,
        totalItems: 3,
        pageNumber: 1,
        pageSize: 25,
      } as Paginated<RequisitionDetails>;

      const action = RequisitionsActions.loadRequisitionsSuccess({ requisitions: mockedRequisitions });

      const state = requisitionsReducer(initialStateWithItems, action);

      expect(state.requisitions.items).toEqual([...existingItems, ...newItems]);
      expect(state.requisitions.itemCount).toEqual(3);
      expect(state.requisitions.totalItems).toEqual(3);
    });
  });

  describe('setSelectedRequisitionId', () => {
    it('should set the selectedRequisitionId in the state', () => {
      const requisitionId = 'test-id';
      const action = RequisitionsActions.setSelectedRequisitionId({ requisitionId });
      const result = requisitionsReducer(initialState, action);

      expect(result.selectedRequisitionId).toEqual(requisitionId);
    });
  });

  describe('loadRequisitionByIdSuccess', () => {
    it('should set the selectedRequisitionDetails in the state', () => {
      const requisition = mockRequisitions[0] as RequisitionDetails;
      const action = RequisitionsActions.loadRequisitionByIdSuccess({ requisition });
      const result = requisitionsReducer(initialState, action);

      expect(result.selectedRequisitionDetails).toEqual(requisition);
    });
  });

  describe('resetRequisitionDetails', () => {
    it('should reset the selectedRequisitionDetails to null', () => {
      const initialStateWithDetails = {
        ...initialState,
        selectedRequisitionDetails: mockRequisitions[0] as RequisitionDetails,
      };

      const action = RequisitionsActions.resetRequisitionDetails();
      const result = requisitionsReducer(initialStateWithDetails, action);

      expect(result.selectedRequisitionDetails).toBeNull();
    });
  });

  describe('resetRequisitionSummary', () => {
    it('should reset the requisitions to initial state', () => {
      const initialStateWithRequisitions = {
        ...initialState,
        requisitions: {
          items: [...mockRequisitions],
          itemCount: 3,
          totalPages: 0,
          totalItems: 3,
          pageNumber: 1,
          pageSize: 25,
        },
      };

      const action = RequisitionsActions.resetRequisitionSummary();
      const result = requisitionsReducer(initialStateWithRequisitions, action);

      expect(result.requisitions).toEqual({
        items: [],
        itemCount: null,
        totalPages: null,
        totalItems: null,
        pageNumber: null,
        pageSize: null,
      });
    });
  });

  describe('setActiveTabId', () => {
    it('should set active tab id for the requisitions page', () => {
      const tabId = requisitionTabsConst.Submitted.id;
      const action = RequisitionsActions.setActiveTabId({ tabId });
      const result = requisitionsReducer(initialState, action);

      expect(result.activeTabId).toEqual(tabId);
    });
  });

  describe('resetState', () => {
    it('should reset current state to initial', () => {
      const expectedResult = { ...initialState };
      const action = RequisitionsActions.resetState();
      const result = requisitionsReducer(initialState, action);

      expect(result).toEqual(expectedResult);
    });
  });
});
