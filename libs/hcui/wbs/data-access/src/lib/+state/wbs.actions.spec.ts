import { DiscriminatorIndustry, RegionIndustryOption } from '@hcworkspace/data-models/estimate-models';
import { WbsReferenceData } from '../models/wbsReferenceData';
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

  it('should return createCustomerForestWbsSuccess action', () => {
    const treeResponse: WbsTreeResponse = <any>{
      forestId: 'testForestId'
    };
    expect(fromWbs.createCustomerForestWbsSuccess({ wbsTreeResponse: treeResponse }).type).toBe(
      '[Wbs] Create Customer Wbs Forest Success'
    );
  });

  it('should return loadWbsReferenceData action', () => {
    expect(fromWbs.loadWbsReferenceData().type).toBe('[Wbs] Load Reference Data');
  });

  it('should return loadReferenceDataSuccess action', () => {
    const referenceData: WbsReferenceData[] = <any>[];
    expect(fromWbs.loadWbsReferenceDataSuccess(referenceData).type).toBe('[Wbs] Load Reference Data Success');
  });

  it('should return wbsError action', () => {
    expect(fromWbs.wbsError({ message: 'Not Found', error: '404' }).type).toBe('[Wbs] WorkBreakdownStructures Error');
  });
});
