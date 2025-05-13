import { Vendorweb3dFittingIssuesState } from './fitting-issues.reducer';
import { fittingIssuesQuery } from './fitting-issues.selectors';
import {
  REPORT_FITTING_ISSUE_PRODUCT_INFO_EMPTY_STATE,
  REPORT_FITTING_ISSUE_EMPTY_STATE,
  REPORT_ISSUES_EMPTY_STATE,
} from '@hcworkspace/vendorweb3d/shared/model';

describe('Fitting Issues Selectors', () => {
  let storeState: {
    fittingIssues: Vendorweb3dFittingIssuesState;
  };

  beforeEach(() => {
    storeState = {
      fittingIssues: {
        reportIssues: REPORT_ISSUES_EMPTY_STATE,
        reportFittingIssueProductInfo: REPORT_FITTING_ISSUE_PRODUCT_INFO_EMPTY_STATE,
        reportFittingIssue: REPORT_FITTING_ISSUE_EMPTY_STATE,
      },
    };
  });

  describe('getReportIssues', () => {
    it('should return the current report issues', () => {
      const result = fittingIssuesQuery.getReportIssues(storeState);
      expect(result).toEqual(REPORT_ISSUES_EMPTY_STATE);
    });

    it('should handle undefined report issues', () => {
      storeState = {
        fittingIssues: {
          ...storeState.fittingIssues,
          reportIssues: undefined,
        },
      };
      const result = fittingIssuesQuery.getReportIssues(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getReportFittingIssueProductInfo', () => {
    it('should return report fitting issue product info', () => {
      const result = fittingIssuesQuery.getReportFittingIssueProductInfo(storeState);
      expect(result).toEqual(REPORT_FITTING_ISSUE_PRODUCT_INFO_EMPTY_STATE);
    });
  });

  describe('getIsReportIssueSuccess', () => {
    it('should return report issue success', () => {
      const result = fittingIssuesQuery.getIsReportIssueSuccess(storeState);
      expect(result).toEqual(null);
    });
  });

    describe('getReportIssuesLoading', () => {
      it('should return the loading state', () => {
        const result = fittingIssuesQuery.getReportIssuesLoading(storeState);
        expect(result).toEqual(true);
      });
    });
});
