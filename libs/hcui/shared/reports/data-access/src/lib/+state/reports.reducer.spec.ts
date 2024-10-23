import { ReportsActions } from './reports.actions';
import { reportsReducer, ReportsState } from './reports.reducer';
import { ConfigResponse } from '@hcworkspace/hcui/shared/reports/model';

describe('ReportsReducer', () => {
  let initialState: ReportsState;

  beforeEach(() => {
    initialState = {
      configResponse: null,
      quotationId: null,
    };
  });

  describe('getQuotationEmbedConfigSuccess', () => {
    it('should set configResponse', () => {
      const state = Object.freeze({ ...initialState, configResponse: null });

      const action = ReportsActions.getQuotationEmbedConfigSuccess({
        configResponse: {
          embedUrl: 'testUrl',
          embedToken: 'testToken',
          id: '123',
        } as ConfigResponse,
      });
      const result = reportsReducer(initialState, action);
      expect(result).toEqual({
        ...state,
        configResponse: {
          embedUrl: 'testUrl',
          embedToken: 'testToken',
          id: '123',
        },
      });
    });
  });

  describe('createQuotationReport', () => {
    it('should set configResponse', () => {
      const state = Object.freeze({ ...initialState, configResponse: null, quotationId: '1212' });

      const action = ReportsActions.createQuotationReport({
        estimateId: 'estimateId',
        userEstimateId: 'userEstimateId',
        estimateName: 'estimateName',
      });
      const result = reportsReducer(initialState, action);
      expect(result).toEqual({
        ...state,
        quotationId: null,
      });
    });
  });

  describe('createQuotationReportSuccess', () => {
    it('should set configResponse', () => {
      const state = Object.freeze({ ...initialState, configResponse: null, quotationId: null });

      const action = ReportsActions.createQuotationReportSuccess({
        quotationId: '123',
      });
      const result = reportsReducer(initialState, action);
      expect(result).toEqual({
        ...state,
        quotationId: '123',
      });
    });
  });
});
