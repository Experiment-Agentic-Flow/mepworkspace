import { estimateItemsQuery } from "./estimate-items.selectors";
import { MEPAuditViewEstimateItemDto } from "../../models/dto/estimate-item";
import { EstimateError } from "../../models/model";

describe('EstimateItems Selectors', () => {
  let storeState;

  const createEstimateItem = (
    groupId: string,
    groupOrder: number = 0,
    itemId: string = '',
    auditType: string = 'Takeoff',
    primaryPayload: string = '[]',
    secondaryPayload: string = '',
    payload = null
  ): MEPAuditViewEstimateItemDto => ({
    groupId,
    groupOrder,
    itemId,
    auditType,
    primaryPayload,
    secondaryPayload,
    payload
  });

  beforeEach(() => {
    storeState = {
      estimateItems: {
        item: [createEstimateItem('1'), createEstimateItem('2')],
        error: undefined
      }
    };
  });

  it('should check getSelectedEstimateItems and getError', () => {
    let item = estimateItemsQuery.getSelectedEstimateItems(storeState);
    let error = estimateItemsQuery.getError(storeState);

    expect(item.length).toBe(2);
    expect(error).toBeUndefined();

    storeState = {
      estimateItems: {
        ...storeState.units,
        item: createEstimateItem('1'),
        error: new EstimateError('add', 'error')
      }
    }

    item = estimateItemsQuery.getSelectedEstimateItems(storeState);
    error = estimateItemsQuery.getError(storeState);

    expect(item.groupId).toBe('1');
    expect(error.message).toBe('error');
    expect(error.type).toBe('add');
  });
});
