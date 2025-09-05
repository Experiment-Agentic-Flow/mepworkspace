import * as RequisitionsActions from './requisitions.actions';
import {
  Paginated,
  RequisitionDetails,
  RequisitionStatuses
} from '@hcworkspace/sxmobile/requisitions/model';
import { mockRequisitions } from "../assets/constants/mock-requisition-items.const";

describe('Requisitions Actions', () => {

  it('should return loadRequisitions action', () => {
    expect(
      RequisitionsActions.loadRequisitions({
        pageNumber: 1,
        pageSize: 1,
        status: RequisitionStatuses.Approved,
      }).type
    ).toBe('[Requisitions] Load Requisitions');
  });

  it('should return loadRequisitionsSuccess action', () => {
    const mockedRequisitions = {
      items: [...mockRequisitions],
      itemCount: 3,
      totalPages: 0,
      totalItems: 3,
      pageNumber: 1,
      pageSize: 25,
    } as Paginated<RequisitionDetails>;
    expect(
      RequisitionsActions.loadRequisitionsSuccess({ requisitions: mockedRequisitions }).type
    ).toBe('[Requisitions] Load Requisitions Success');
  });

  it('should return loadRequisitionsFailure action', () => {
    expect(RequisitionsActions.loadRequisitionsFailure({ errorMessage: 'failed' }).type).toBe(
      '[Requisitions] Load Requisitions Failure'
    );
  });

  it('should return resetRequisitionSummary action', () => {
    expect(RequisitionsActions.resetRequisitionSummary().type).toBe('[Requisitions] Reset Requisition Summary');
  })
});
