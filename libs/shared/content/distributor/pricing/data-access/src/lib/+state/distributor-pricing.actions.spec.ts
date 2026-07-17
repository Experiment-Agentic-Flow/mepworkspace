import * as DistributorPricingActions from './distributor-pricing.actions';

describe('Distributor Pricing Actions', () => {
  it('should return select distributors action', () => {
    expect(DistributorPricingActions.selectDistributors.type).toEqual('[DistributorPricing] Select Distributors');
  });

  it('should return publish pricing items action', () => {
    expect(DistributorPricingActions.publishPricingItems.type).toEqual('[DistributorPricing] Publish Pricing Items');
  });

  it('should return publish pricing items success action', () => {
    expect(DistributorPricingActions.publishPricingItemsSuccess.type).toEqual(
      '[DistributorPricing] Publish Pricing Items Success'
    );
  });

  it('should return publish pricing items failure action', () => {
    expect(DistributorPricingActions.publishPricingItemsFailure.type).toEqual(
      '[DistributorPricing] Publish Pricing Items Failure'
    );
  });

  it('should return publish distributors action', () => {
    expect(DistributorPricingActions.publishDistributors.type).toEqual('[DistributorPricing] Publish Distributors');
  });

  it('should return publish distributors success action', () => {
    expect(DistributorPricingActions.publishDistributorsSuccess.type).toEqual(
      '[DistributorPricing] Publish Distributors Success'
    );
  });

  it('should return publish distributors failure action', () => {
    expect(DistributorPricingActions.publishDistributorsFailure.type).toEqual(
      '[DistributorPricing] Publish Distributors Failure'
    );
  });

  it('should return pricing request completed action', () => {
    expect(DistributorPricingActions.pricingRequestCompleted.type).toEqual(
      '[DistributorPricing] Pricing Request Completed'
    );
  });

  it('should return pricing request cancelled action', () => {
    expect(DistributorPricingActions.pricingRequestCancelled.type).toEqual(
      '[DistributorPricing] Pricing Request Cancelled'
    );
  });

  it('should return apply pricing selections action', () => {
    expect(DistributorPricingActions.applyPricingSelections.type).toEqual(
      '[DistributorPricing] Apply Pricing Selections'
    );
  });

  it('should return apply pricing selections success action', () => {
    expect(DistributorPricingActions.applyPricingSelectionsSuccess.type).toEqual(
      '[DistributorPricing] Apply Pricing Selections Success'
    );
  });

  it('should return select lowest price action', () => {
    expect(DistributorPricingActions.selectLowestPrice.type).toEqual('[DistributorPricing] Select Lowest Price');
  });

  it('should return select lowest price success action', () => {
    expect(DistributorPricingActions.selectLowestPriceSuccess.type).toEqual(
      '[DistributorPricing] Select Lowest Price Success'
    );
  });

  it('should return display alternates items action', () => {
    expect(DistributorPricingActions.displayAlternatesItems.type).toEqual(
      '[DistributorPricing] Display Alternates Items'
    );
  });
});
