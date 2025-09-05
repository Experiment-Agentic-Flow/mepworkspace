import { estimateItemsQuery } from "./estimate-items.selectors";
import { EstimateError } from "../../models/model";
import { EstimateItemModel } from "@hcworkspace/ecui/shared/estimates/model";

describe('EstimateItems Selectors', () => {
  let storeState;

  const createEstimateItem = (
    id: string,
    estimateId: string = '',
    description: string = '',
    takeoffId: string = '',
    childItems: EstimateItemModel[] = [],
    passesByNumber = {}
  ): EstimateItemModel => ({
    id,
    estimateId,
    description,
    takeoffId,
    childItems,
    passesByNumber
  });

  beforeEach(() => {
    storeState = {
      estimateItems: {
        item: [createEstimateItem('1'), createEstimateItem('2')],
        error: undefined,
        selectedEstimateItem: createEstimateItem('21')
      }
    };
  });

  it('should check getSelectedEstimateItems and getError', () => {
    let items: EstimateItemModel[] = estimateItemsQuery.getSelectedEstimateItems(storeState);
    let error = estimateItemsQuery.getError(storeState);

    expect(items.length).toBe(2);
    expect(error).toBeUndefined();

    storeState = {
      estimateItems: {
        ...storeState.units,
        item: createEstimateItem('1'),
        error: new EstimateError('add', 'error')
      }
    }

    let item: EstimateItemModel = estimateItemsQuery.getSelectedEstimateItems(storeState);
    error = estimateItemsQuery.getError(storeState);

    expect(item.id).toBe('1');
    expect(error.message).toBe('error');
    expect(error.type).toBe('add');
  });

  it('should check getSelectedEstimateItems', () => {
    const expected = createEstimateItem('21');
    let selectedEstimateItem = estimateItemsQuery.getSelectedEstimateItem(storeState);

    expect(selectedEstimateItem).toEqual(<any>expected);
  });
});
