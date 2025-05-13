import { Action } from '@ngrx/store';
import * as FittingIssuesActions from './fitting-issues.actions';
import {
  REPORT_FITTING_ISSUE_PRODUCT_INFO_EMPTY_STATE,
  REPORT_FITTING_ISSUE_EMPTY_STATE,
} from '@hcworkspace/vendorweb3d/shared/model';
import { fittingIssuesReducer, fittingIssuesInitialState } from './fitting-issues.reducer';

describe('Fitting Issues Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = fittingIssuesReducer(
      {
        reportIssues: { items: [], loading: true },
        reportFittingIssueProductInfo: REPORT_FITTING_ISSUE_PRODUCT_INFO_EMPTY_STATE,
        reportFittingIssue: REPORT_FITTING_ISSUE_EMPTY_STATE,
      },
      action
    );

    expect(result).toStrictEqual(fittingIssuesInitialState);
  });

  describe('Update Fitting Issues State', () => {
    it('should update the state with the restored state', () => {
      const restoredState = {
        reportIssues: {
          items: [],
          loading: false,
        },
        reportFittingIssueProductInfo: {
          productId: null,
          fileType: null,
        },
        reportFittingIssue: REPORT_FITTING_ISSUE_EMPTY_STATE,
      };

      const action = FittingIssuesActions.updateFittingIssuesState({ restoredState });
      const currentState = {
        ...fittingIssuesInitialState,
        reportIssues: {
          ...fittingIssuesInitialState.reportIssues,
          loading: false,
        },
      };

      const newState = fittingIssuesReducer(currentState, action);

      expect(newState).toEqual({
        ...currentState,
        ...restoredState,
      });
    });

    it('should preserve state properties not included in the restored state', () => {
      const restoredState = {
        ...fittingIssuesInitialState,
        downloadCSV: 'test1.csv',
      };

      const action = FittingIssuesActions.updateFittingIssuesState({ restoredState });
      const currentState = {
        ...fittingIssuesInitialState,
        downloadCSV: 'test1.csv',
      };

      const newState = fittingIssuesReducer(currentState, action);

      expect(newState).toEqual({
        ...currentState,
        ...restoredState,
      });
      expect(newState.reportIssues).toEqual(currentState.reportIssues);
    });
  });

  describe('Load Report Issues', () => {
    it('should update the state with the report issues', () => {
      const action = FittingIssuesActions.loadReportIssues();

      const newState = fittingIssuesReducer(fittingIssuesInitialState, action);

      expect(newState.reportIssues.loading).toBeTruthy();
    });
  });

  describe('Load Report Issues Success', () => {
    it('should set report issues data with items when provided', () => {
      const action = FittingIssuesActions.loadReportIssuesSuccess({
        reportIssues: [],
      });
    
      const newState = fittingIssuesReducer(fittingIssuesInitialState, action);
    
      expect(newState.reportIssues).toEqual({
        loading: false,
        items: [],
      });
    });
  });

  describe('Load Report Issues Failure', () => {
    it('should set report issues loading to false', () => {
      const errorMessage = 'Error loading report issues';
      const action = FittingIssuesActions.loadReportIssuesFailure({ errorMessage });
      const result = fittingIssuesReducer(fittingIssuesInitialState, action);

      expect(result.reportIssues.loading).toBeFalsy();
    });
  });

  describe('resetState', () => {
    it('should reset current state to initial', () => {
      const expectedResult = { ...fittingIssuesInitialState };
      const action = FittingIssuesActions.resetState();
      const result = fittingIssuesReducer(fittingIssuesInitialState, action);

      expect(result).toEqual(expectedResult);
    });
  });

  describe('Report Fitting Issue Product Info', () => {
    it('should set Report Fitting Issue Product Info', () => {
      const action = FittingIssuesActions.reportFittingIssueProductInfo({
        productId: 2,
        fileType: 'itm',
      });
      const newState = fittingIssuesReducer(fittingIssuesInitialState, action);

      expect(newState.reportFittingIssueProductInfo).toEqual({
        productId: 2,
        fileType: 'itm',
      });
    });
  });

  describe('Report Fitting Issue', () => {
    it('should set Report Fitting Issue info', () => {
      const formData = new FormData();
      const action = FittingIssuesActions.reportFittingIssue({ formData });
      const newState = fittingIssuesReducer(fittingIssuesInitialState, action);

      expect(newState.reportFittingIssue).toEqual({
        success: false,
      });
    });
  });

  describe('Report Fitting Issue Success', () => {
    it('should set Report Fitting Issue Success info', () => {
      const action = FittingIssuesActions.reportFittingIssueSuccess();
      const newState = fittingIssuesReducer(fittingIssuesInitialState, action);

      expect(newState.reportFittingIssue).toEqual({
        success: true,
      });
    });
  });
});
