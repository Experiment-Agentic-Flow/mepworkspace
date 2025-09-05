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
          fileName: null,
          applicationVersion: null,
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
    it('should set reportIssues.loading to true', () => {
      const initialState = {
        ...fittingIssuesInitialState,
        reportIssues: {
          items: [],
          loading: false,
        },
      };
      const action = FittingIssuesActions.loadReportIssues();
      const newState = fittingIssuesReducer(initialState, action);

      expect(newState.reportIssues.loading).toBe(true);
    });
  });

  describe('Load Report Issues Success', () => {
    it('should set report issues data with items when provided', () => {
      const items = [
        {
          id: 1,
          description: 'Issue 1',
          issueTypes: ['TypeA'],
          manufacturer: 'ManufacturerA',
          status: 'Open',
          submissionDate: new Date('2024-01-01T00:00:00Z'),
          userEmail: 'user1@example.com',
        },
        {
          id: 2,
          description: 'Issue 2',
          issueTypes: ['TypeB'],
          manufacturer: 'ManufacturerB',
          status: 'Closed',
          submissionDate: new Date('2024-01-02T00:00:00Z'),
          userEmail: 'user2@example.com',
        },
      ];
      const action = FittingIssuesActions.loadReportIssuesSuccess({
        reportIssues: items,
      });

      const newState = fittingIssuesReducer(fittingIssuesInitialState, action);

      expect(newState.reportIssues).toEqual({
        loading: false,
        items,
      });
    });

    it('should set report issues items to empty array if action.reportIssues is undefined', () => {
      const action = FittingIssuesActions.loadReportIssuesSuccess({
        reportIssues: undefined,
      });

      const newState = fittingIssuesReducer(fittingIssuesInitialState, action);

      expect(newState.reportIssues).toEqual({
        loading: false,
        items: [],
      });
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
        fileName: 'test',
        applicationVersion: null,
      });
      const newState = fittingIssuesReducer(fittingIssuesInitialState, action);

      expect(newState.reportFittingIssueProductInfo).toEqual({
        productId: 2,
        fileType: 'itm',
        fileName: 'test',
        applicationVersion: null,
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
