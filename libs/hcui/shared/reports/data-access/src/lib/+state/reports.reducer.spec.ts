import { ReportsActions } from './reports.actions';
import { reportsReducer, ReportsState } from './reports.reducer';
import { ReportConfiguration } from '@hcworkspace/hcui/shared/reports/model';

describe('ReportsReducer', () => {
  let initialState: ReportsState;

  beforeEach(() => {
    initialState = {
      reportConfiguration: null,
      quotationId: null,
      closeoutFinalPrice: null,
    };
  });

  describe('getQuotationEmbedConfigSuccess', () => {
    it('should set reportConfiguration', () => {
      const state = Object.freeze({ ...initialState, reportConfiguration: null });

      const action = ReportsActions.getQuotationEmbedConfigSuccess({
        reportConfiguration: {
          id: '123',
          embedUrl: 'testUrl',
          embedToken: { tokenId: 'testTokenId' },
        } as ReportConfiguration,
      });
      const result = reportsReducer(initialState, action);
      expect(result).toEqual({
        ...state,
        reportConfiguration: {
          embedUrl: 'testUrl',
          embedToken: { tokenId: 'testTokenId' },
          id: '123',
        },
      });
    });
  });

  describe('createQuotationReport', () => {
    it('should set reportConfiguration', () => {
      const state = Object.freeze({ ...initialState, reportConfiguration: null, quotationId: '1212' });

      const action = ReportsActions.createQuotationReport({
        estimateId: 'estimateId',
        userEstimateId: 'userEstimateId',
        estimateName: 'estimateName',
        projectTotal: 100,
        currency: '$',
      });
      const result = reportsReducer(initialState, action);
      expect(result).toEqual({
        ...state,
        quotationId: null,
      });
    });
  });

  describe('createQuotationReportSuccess', () => {
    it('should set reportConfiguration', () => {
      const state = Object.freeze({ ...initialState, reportConfiguration: null, quotationId: null });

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

  describe('refreshTokenSuccess', () => {
    it('should set reportConfiguration', () => {
      const state = Object.freeze({ ...initialState, reportConfiguration: null });

      const action = ReportsActions.refreshTokenSuccess({
        embedToken: { tokenId: 'testTokenId', token: 'test', expiration: 'testExpiration' },
      });
      const result = reportsReducer(initialState, action);
      expect(result).toEqual({
        ...state,
        reportConfiguration: {
          embedToken: { tokenId: 'testTokenId', token: 'test', expiration: 'testExpiration' },
        },
      });
    });
  });

  describe('resetReportConfiguration', () => {
    it('should set reportConfiguration to null', () => {
      const state = Object.freeze({
        ...initialState,
        reportConfiguration: {
          embedUrl: 'testUrl',
          embedToken: { tokenId: 'testTokenId' },
          id: '123',
        },
      });

      const action = ReportsActions.resetReportConfiguration();
      const result = reportsReducer(initialState, action);
      expect(result).toEqual({
        ...state,
        reportConfiguration: null,
      });
    });
  });

  describe('setCloseoutFinalPrice', () => {
    it('should set closeoutFinalPrice', () => {
      const state = Object.freeze({ ...initialState, closeoutFinalPrice: null });

      const action = ReportsActions.setCloseoutFinalPrice({ closeoutFinalPrice: 10 });
      const result = reportsReducer(initialState, action);
      expect(result).toEqual({
        ...state,
        closeoutFinalPrice: 10,
      });
    });
  });
});
