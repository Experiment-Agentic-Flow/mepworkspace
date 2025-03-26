import { Action } from '@ngrx/store';
import * as RequisitionsActions from './requisitions.actions';
import { initialState, requisitionsReducer } from './requisitions.reducer';
import { mockRequisitions } from '../assets/constants/mock-requisition-items.const';
import { Paginated, RequisitionDetails } from '@hcworkspace/sxmobile/requisitions/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { requisitionTabsConst } from '@hcworkspace/sxmobile/shared/model';

describe('Requisitions Reducer', () => {
  const mockBreadcrumbs = [
    {
      id: 'test-id-1',
      name: 'test-name-1',
      path: 'test-path-1',
    },
    {
      id: 'test-id-2',
      name: 'test-name-2',
      path: 'test-path-2',
    },
  ] as Breadcrumb[];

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
        requisitionBreadcrumbs: null,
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

      const state = requisitionsReducer({ ...initialState, requisitions: { ...mockedRequisitions } }, action);

      expect(state.requisitions).toEqual(mockedRequisitions);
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
  });

  describe('Set Requisition Breadcrumbs', () => {
    it('should set requisition breadcrumbs', () => {
      const action = RequisitionsActions.setRequisitionBreadcrumbs({
        requisitionBreadcrumbs: [{ name: 'requisitions', path: '/requisitions' }],
      });

      const result = requisitionsReducer(initialState, action);

      expect(result.requisitionBreadcrumbs).toEqual([{ name: 'requisitions', path: '/requisitions' }]);
    });
  });

  describe('Add New Breadcrumb', () => {
    it('should add new breadcrumb', () => {
      const action = RequisitionsActions.addNewBreadcrumb({
        requisitionBreadcrumbs: { name: 'requisitions', path: '/requisitions', id: 'requisitions' },
      });

      const originalState = { ...initialState, requisitionBreadcrumbs: mockBreadcrumbs };
      const result = requisitionsReducer(originalState, action);

      expect(result.requisitionBreadcrumbs.length).toEqual(3);
    });

    it("should not add new breadcrumb if it's already last", () => {
      const action = RequisitionsActions.addNewBreadcrumb({
        requisitionBreadcrumbs: { id: 'test-id-2', name: 'test-name-2', path: 'test-path-2' },
      });

      const originalState = { ...initialState, requisitionBreadcrumbs: mockBreadcrumbs };
      const result = requisitionsReducer(originalState, action);

      expect(result.requisitionBreadcrumbs.length).toEqual(2);
    });
  });

  describe('Project Breadcrumbs Changed', () => {
    it('should change breadcrumbs', () => {
      const action = RequisitionsActions.requisitionBreadcrumbsChanged({ index: 0 });

      const originalState = { ...initialState, requisitionBreadcrumbs: mockBreadcrumbs };
      const result = requisitionsReducer(originalState, action);

      expect(result.requisitionBreadcrumbs.length).toEqual(1);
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
