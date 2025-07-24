import { estimateTakeoffQuery } from './estimate-takeoff.selectors';

describe('EstimateTakeoff Selectors', () => {
  let storeState;
  beforeEach(() => {
    storeState = { estimateTakeoff: { activated: true } };
  });

  it("getSelectedLineItem() should return the value of 'selectedEstimateLineItem'", () => {
    const item = <any>{ id: 'test' };
    const storeState = { estimateTakeoff: { selectedEstimateLineItem: item } };
    const result = estimateTakeoffQuery.getSelectedLineItem(storeState);

    expect(result).toEqual(item);
  });

  it("getIsLineItemCreated() should return the value of 'isEstimateItemCreated'", () => {
    const storeState = { estimateTakeoff: { isEstimateItemCreated: true } };
    const result = estimateTakeoffQuery.getIsLineItemCreated(storeState);

    expect(result).toBe(true);
  });

  it("getIsDuplicatedSuccessfully() should return the value of 'isEstimateItemDuplicated'", () => {
    const storeState = { estimateTakeoff: { isDuplicatedSuccessfully: true } };
    const result = estimateTakeoffQuery.getIsDuplicatedSuccessfully(storeState);

    expect(result).toBe(true);
  });

  it("getIsLineItemQuantityUpdated() should return the value of 'isEstimateUpdated'", () => {
    const storeState = { estimateTakeoff: { isEstimateItemQuantityUpdated: true } };
    const result = estimateTakeoffQuery.getIsLineItemQuantityUpdated(storeState);

    expect(result).toBe(true);
  });

  it("getAuditTrailExpandedRowDetails () should return the value of 'auditTrailExpandedRowDetails'", () => {
    const storeState = { estimateTakeoff: { auditTrailExpandedRowDetails: [{drawingId: "56789"}] }};
    const result = estimateTakeoffQuery.getAuditTrailExpandedRowDetails(storeState);

    expect(result).toEqual([{drawingId: "56789"}]);
  });

  it("getIsLineItemDeleted() should return the value of 'isEstimateItemDeleted'", () => {
    const storeState = { estimateTakeoff: { isEstimateItemDeleted: true } };
    const result = estimateTakeoffQuery.getIsLineItemDeleted(storeState);

    expect(result).toBe(true);
  });

  it("getIsLineItemError() should return the value of 'isEstimateItemError'", () => {
    const storeState = { estimateTakeoff: { isEstimateItemError: true } };
    const result = estimateTakeoffQuery.getIsLineItemError(storeState);

    expect(result).toBe(true);
  });

  it("getAvailableLineItemSizes() should return the available size name'", () => {
    const storeState = { estimateTakeoff: { availableLineItemSizes: [{ size: 'size', laborHours: 1, unitPrice: 2 }] } };
    const result = estimateTakeoffQuery.getAvailableLineItemSizes(storeState);

    expect(result).toEqual(['size']);
  });

  it("getIsLineItemDescriptionUniqueError() should return the value for isLineItemDescriptionUniqueError'", () => {
    const storeState = { estimateTakeoff: { isLineItemDescriptionUniqueError: true } };
    const result = estimateTakeoffQuery.getIsLineItemDescriptionUniqueError(storeState);

    expect(result).toEqual(true);
  });

  it("getIsAuditTrailLoaded() should return the current 'isAuditTrailLoaded' status", () => {
    const storeState = { estimateTakeoff: { isAuditTrailLoaded: true } };

    const result = estimateTakeoffQuery.getIsAuditTrailLoaded(storeState);

    expect(result).toBe(true);
  });

  it("getIsLineItemQuantitiesUpdated() should return the value of 'isLineItemQuantitiesUpdated'", () => {
    const storeState = { estimateTakeoff: { isLineItemQuantitiesUpdated: true } };
    const result = estimateTakeoffQuery.getIsLineItemQuantitiesUpdated(storeState);

    expect(result).toBe(true);
  });

  it("getIsLineItemReplaced() should return the value of 'isEstimateItemReplaced'", () => {
    const storeState = { estimateTakeoff: { isEstimateItemReplaced: true } };
    const result = estimateTakeoffQuery.getIsLineItemReplaced(storeState);

    expect(result).toBe(true);
  });
});

it("getIsWbsUpdatedSuccessfully() should return the value of 'isUpdatedWbsSuccessfully'", () => {
  const storeState = { estimateTakeoff: { isUpdatedWbsSuccessfully: true } };
  const result = estimateTakeoffQuery.getIsWbsUpdatedSuccessfully(storeState);

  expect(result).toBe(true);
});
