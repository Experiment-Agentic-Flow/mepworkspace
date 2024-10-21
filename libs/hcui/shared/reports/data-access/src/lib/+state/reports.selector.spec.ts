import { REPORTS_FEATURE_KEY, ReportsPartialState, ReportsState, initialState } from './reports.reducer';
import { reportsQuery } from './reports.selector';
import { cloneDeep } from 'lodash';
import { ConfigResponse } from '@hcworkspace/hcui/shared/reports/model';

describe('Reports Selectors', () => {
  let reportsInitialState: ReportsState;
  let storeState: ReportsPartialState;

  beforeEach(() => {
    reportsInitialState = cloneDeep(initialState);
    storeState = {
      [REPORTS_FEATURE_KEY]: reportsInitialState,
    };
  });

  it('getConfigResponse() should return the current state', () => {
    const mockResult = {
      id: '123',
      embedUrl: 'testUrl',
      embedToken: 'testToken',
    } as ConfigResponse;

    reportsInitialState.configResponse = mockResult;

    const result = reportsQuery.getConfigResponse(storeState);

    expect(result).toEqual(mockResult);
  });

  it('getQuotationId() should return the quotationId  from current state', () => {
    const quotationId = 'quotaionId';
    reportsInitialState.quotationId = quotationId;

    const result = reportsQuery.getQuotationId(storeState);

    expect(result).toEqual(quotationId);

  });
});
