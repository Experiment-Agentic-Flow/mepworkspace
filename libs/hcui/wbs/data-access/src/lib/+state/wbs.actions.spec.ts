import * as fromWbs from './wbs.actions';

describe('WBS Create Customer Forest', () => {
  it('should return an action', () => {
    expect(fromWbs.createCustomerWbsForest('customerId').type).toBe('[Wbs] Create Customer Forest');
  });
});
