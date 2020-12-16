import { WbsTreeResponse } from '../models/wbsTreeResponse';
import * as fromWbs from './wbs.actions';

describe('Wbs Actions', () => {
  it('should return createCustomerWbsForest action', () => {
    expect(fromWbs.createCustomerWbsForest({ customerId: 'customerId123' }).type).toBe(
      '[Wbs] Create Customer Wbs Forest'
    );
  });

  it('should return checkforCustomerWbsForest action', () => {
    expect(fromWbs.checkforCustomerWbsForest().type).toBe('[Wbs] Check for Customer Wbs Forest');
  });

  it('should return navigateToEstimates action', () => {
    expect(fromWbs.navigateToEstimates().type).toBe('[Wbs] Redirect to estimates');
  });

  it('should return createCustomerForestWbsSuccess action', () => {
    const treeResponse: WbsTreeResponse = <any>{
      forestId: 'testForestId'
    };
    expect(fromWbs.createCustomerForestWbsSuccess({ wbsTreeResponse: treeResponse }).type).toBe(
      '[Wbs] Create Customer Wbs Forest Success'
    );
  });

  it('should return wbsError action', () => {
    expect(fromWbs.wbsError({ message: 'Not Found', error: '404' }).type).toBe('[Wbs] WorkBreakdownStructures Error');
  });
});
