import * as fromWbs from './wbs.actions';

describe('WBS Create Customer Forest', () => {
  it('should return an action', () => {
    expect(fromWbs.createCustomerForest('customerId').type).toBe('[Wbs] Create Customer Forest');
  });
});
