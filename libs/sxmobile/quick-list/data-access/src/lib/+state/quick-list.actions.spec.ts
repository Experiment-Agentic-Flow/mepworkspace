import * as QuickListActions from './quick-list.actions';
import { CreateRequisitionRequest } from '@hcworkspace/sxmobile/projects/model';
import { MOCK_PURCHASE_LIST_ITEMS } from '@hcworkspace/sxmobile/projects/feature';

describe('Quick List Actions', () => {
  const mockRequisitionPayload: CreateRequisitionRequest = {
    projectId: '1',
    requisitionName: 'test requisition name',
    items: MOCK_PURCHASE_LIST_ITEMS,
    needByDate: new Date().toISOString(),
    comment: 'test comment',
  };

  it('should return submitQuickList action', () => {
    expect(QuickListActions.submitQuickList({ requisitionPayload: mockRequisitionPayload }).type).toBe(
      '[Quick List] Submit Quick List'
    );
  });
});
