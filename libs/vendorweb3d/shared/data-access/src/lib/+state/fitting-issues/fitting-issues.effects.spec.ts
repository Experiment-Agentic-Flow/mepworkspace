import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { Vendorweb3dFittingIssuesEffects } from './fitting-issues.effects';
import { Vendorweb3dFittingIssuesFacade } from './fitting-issues.facade';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import * as FittingIssuesActions from './fitting-issues.actions';
import { FileDownloadParams } from '@hcworkspace/vendorweb3d/shared/model';
import { Action, Store } from '@ngrx/store';
import { FittingIssuesService } from '../../services/fitting-issues/fitting-issues.service';

describe('fittingIssuesEffects', () => {
  let actions$: ReplaySubject<
    | { params: void | FileDownloadParams[] }
    | Action<'[Fitting Issues] Load Report Issues'>
    | Action<'[Fitting Issues] Report Fitting Issue'>
  >;

  let effects: Vendorweb3dFittingIssuesEffects;
  let fittingIssuesService: FittingIssuesService;

  beforeEach(() => {
    const mockDownloadFilesFacade = {
      clearDownloadsHistory: jest.fn(),
    };
    actions$ = new ReplaySubject(1);

    const fittingIssuesServiceStub: Partial<FittingIssuesService> = {
      reportFittingIssue: jest.fn().mockReturnValue(of({})),
      getIssueReports: jest.fn().mockReturnValue(of([])),
    };

    const storeStub = {
      select() {},
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dFittingIssuesEffects,
        { provide: Vendorweb3dFittingIssuesFacade, useFactory: () => mockDownloadFilesFacade },
        { provide: CONTENT_BASE_URI, useFactory: () => 'https://cloud.dev.api.trimblecloud.com' },
        { provide: FittingIssuesService, useFactory: () => fittingIssuesServiceStub },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(Vendorweb3dFittingIssuesEffects);

    fittingIssuesService = TestBed.inject(FittingIssuesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    const effects = TestBed.inject(Vendorweb3dFittingIssuesEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch fittingIssuesEffectsInit action', () => {
      const action = effects.ngrxOnInitEffects();
      expect(action).toEqual({ type: FittingIssuesActions.fittingIssuesEffectsInit.type });
    });
  });

  describe('loadReportIssues$', () => {
    it('should dispatch loadReportIssuesSuccess on successful reportIssues load', () => {
      jest.spyOn(fittingIssuesService, 'getIssueReports').mockReturnValue(
        of([
          {
            description: null,
            id: null,
            issueTypes: [],
            manufacturer: null,
            status: null,
            submissionDate: null,
            userEmail: null,
          },
        ])
      );

      effects.loadReportIssues$.subscribe((action) => {
        expect(action).toEqual(
          FittingIssuesActions.loadReportIssuesSuccess({
            reportIssues: [
              {
                description: null,
                id: null,
                issueTypes: [],
                manufacturer: null,
                status: null,
                submissionDate: null,
                userEmail: null,
              },
            ],
          })
        );
        expect(fittingIssuesService.getIssueReports).toHaveBeenCalledTimes(1);
      });

      actions$.next(FittingIssuesActions.loadReportIssues());
    });

    it('should dispatch loadReportIssuesFailure on error', () => {
      const errorMessage = 'Error loading download history';
      jest.spyOn(fittingIssuesService, 'getIssueReports').mockReturnValue(throwError(errorMessage));

      effects.loadReportIssues$.subscribe((action) => {
        expect(action).toEqual(FittingIssuesActions.loadReportIssuesFailure({ errorMessage }));
        expect(fittingIssuesService.getIssueReports).toHaveBeenCalledTimes(1);
      });

      actions$.next(FittingIssuesActions.loadReportIssues());
    });
  });

  describe('reportFittingIssue$', () => {
    it('should call reportFittingIssue and dispatch reportFittingIssueSuccess', () => {
      const formData = new FormData();
      jest.spyOn(fittingIssuesService, 'reportFittingIssue').mockReturnValue(of());

      actions$.next(FittingIssuesActions.reportFittingIssue({ formData }));

      effects.reportFittingIssue$.subscribe((action) => {
        expect(fittingIssuesService.reportFittingIssue).toHaveBeenCalledWith(formData);
        expect(action).toEqual(FittingIssuesActions.reportFittingIssueSuccess());
      });
    });
  });
});
