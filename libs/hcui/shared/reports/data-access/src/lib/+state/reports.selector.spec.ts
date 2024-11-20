import { REPORTS_FEATURE_KEY, ReportsPartialState, ReportsState, initialState } from './reports.reducer';
import { reportsQuery } from './reports.selector';
import { cloneDeep } from 'lodash';
import { ReportConfiguration } from '@hcworkspace/hcui/shared/reports/model';

describe('Reports Selectors', () => {
  let reportsInitialState: ReportsState;
  let storeState: ReportsPartialState;

  beforeEach(() => {
    reportsInitialState = cloneDeep(initialState);
    storeState = {
      [REPORTS_FEATURE_KEY]: reportsInitialState,
    };
  });

  it('getReportConfiguration() should return the current state', () => {
    const mockResult = {
      id: '123',
      embedUrl: 'testUrl',
      embedToken: { tokenId: 'testTokenId' },
    } as ReportConfiguration;

    reportsInitialState.reportConfiguration = mockResult;

    const result = reportsQuery.getReportConfiguration(storeState);

    expect(result).toEqual(mockResult);
  });

  it('getQuotationId() should return the quotationId  from current state', () => {
    const quotationId = 'quotaionId';
    reportsInitialState.quotationId = quotationId;

    const result = reportsQuery.getQuotationId(storeState);

    expect(result).toEqual(quotationId);
  });

  it('getReportId() should return the reportId from current report configuration', () => {
    const reportId = 'reportId';
    reportsInitialState.reportConfiguration = { id: reportId } as ReportConfiguration;

    const result = reportsQuery.getReportId(storeState);

    expect(result).toEqual(reportId);
  });

  it('getEmbedToken() should return the embedToken from current report configuration', () => {
    const embedToken = { tokenId: 'testTokenId' };
    reportsInitialState.reportConfiguration = { embedToken } as ReportConfiguration;

    const result = reportsQuery.getEmbedToken(storeState);

    expect(result).toEqual(embedToken);
  });

  it('getCloseoutFinalPrice should return the closeoutFinalPrice from current state', () => {
    const closeoutFinalPrice = 10;
    reportsInitialState.closeoutFinalPrice = closeoutFinalPrice;

    const result = reportsQuery.getCloseoutFinalPrice(storeState);

    expect(result).toEqual(closeoutFinalPrice);
  });
});
