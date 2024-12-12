import { REQUISITIONS_FEATURE_KEY, SxmobileRequisitionsState } from './requisitions.reducer';
import { mockRequisitions } from '../assets/constants/mock-requisition-items.const';
import { Paginated, RequisitionDetails } from '@hcworkspace/sxmobile/requisitions/model';
import { getRequisitionsState, requisitionsQuery } from '@hcworkspace/sxmobile/requisitions/data-access';

describe('Requisitions Selectors', () => {
  let storeState: {
    requisitions: SxmobileRequisitionsState;
  };

  beforeEach(() => {
    storeState = {
      requisitions: {
        requisitions: { items: mockRequisitions } as Paginated<RequisitionDetails>,
        requisitionBreadcrumbs: null,
        selectedRequisitionId: null,
        selectedRequisitionDetails: null,
      },
    };
  });

  describe('getRequisitionsState', () => {
    it('should select the feature state', () => {
      const mockRequisitionsState: SxmobileRequisitionsState = {
        requisitions: { items: mockRequisitions } as Paginated<RequisitionDetails>,
        requisitionBreadcrumbs: null,
        selectedRequisitionId: null,
        selectedRequisitionDetails: null,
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
});
