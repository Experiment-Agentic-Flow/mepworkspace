import { REQUISITIONS_FEATURE_KEY, SxmobileRequisitionsState } from './requisitions.reducer';
import { mockRequisitions } from '../assets/constants/mock-requisition-items.const';
import { Paginated, RequisitionDetails } from '@hcworkspace/sxmobile/requisitions/model';
import { getRequisitionsState, requisitionsQuery } from '@hcworkspace/sxmobile/requisitions/data-access';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { requisitionTabsConst } from '@hcworkspace/sxmobile/shared/model';

describe('Requisitions Selectors', () => {
  let storeState: {
    requisitions: SxmobileRequisitionsState;
  };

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

  const mockedRequisitionId = 'test-id-1';

  beforeEach(() => {
    storeState = {
      requisitions: {
        requisitions: { items: mockRequisitions } as Paginated<RequisitionDetails>,
        requisitionBreadcrumbs: mockBreadcrumbs,
        selectedRequisitionId: mockedRequisitionId,
        selectedRequisitionDetails: mockRequisitions[0],
        activeTabId: requisitionTabsConst.Submitted.id,
      },
    };
  });

  describe('getRequisitionsState', () => {
    it('should select the feature state', () => {
      const mockRequisitionsState: SxmobileRequisitionsState = {
        requisitions: { items: mockRequisitions } as Paginated<RequisitionDetails>,
        requisitionBreadcrumbs: mockBreadcrumbs,
        selectedRequisitionId: mockedRequisitionId,
        selectedRequisitionDetails: mockRequisitions[0],
        activeTabId: null,
      };
      const state = {
        [REQUISITIONS_FEATURE_KEY]: mockRequisitionsState,
      };

      const result = getRequisitionsState(state);
      expect(result).toBe(mockRequisitionsState);
    });
  });

  it('getAllRequisitions should return the list of All Requisitions', () => {
    const result = requisitionsQuery.getAllRequisitions(storeState);
    expect(result).toEqual({ items: mockRequisitions });
  });

  it('getRequisitionBreadcrumbs should return the list of breadcrumbs', () => {
    const result = requisitionsQuery.getRequisitionBreadcrumbs(storeState);
    expect(result).toEqual(mockBreadcrumbs);
  });
  it('getRequisitionId should return if of the selected requisition', () => {
    const result = requisitionsQuery.getRequisitionId(storeState);
    expect(result).toEqual(mockedRequisitionId);
  });

  it('getRequisitionDetails should return of the selected requisition', () => {
    const result = requisitionsQuery.getRequisitionDetails(storeState);
    expect(result).toEqual(mockRequisitions[0]);
  });

  it('getActiveTabId should return requisition active tab id', () => {
    const result = requisitionsQuery.getActiveTabId(storeState);
    expect(result).toEqual(requisitionTabsConst.Submitted.id);
  });
});
