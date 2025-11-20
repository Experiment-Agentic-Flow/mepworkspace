import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { SummaryCounters } from '../../models/summary-counters.model';
import { DistributorsSummary } from '../../models/distributors-summary.model';
import { AdminAssistService } from '../../services/admin-assist.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { AdminAssistEffects } from './admin-assist.effects';
import * as AdminAssistActions from './admin-assist.actions';
import { AdminAssistFacade } from './admin-assist.facade';

describe('AdminAssistEffects', () => {
  let actions$: Observable<any> | ReplaySubject<any>;
  let mockDistributorsSummary = {
    lastRefreshedDateTimeUtc: new Date().toString(),
    summaryCounters: [
      { counterType: 'TotalDistributors', counterValue: 150 },
      { counterType: 'ActiveDistributors', counterValue: 120 },
      { counterType: 'InactiveDistributors', counterValue: 30 },
    ] as Array<SummaryCounters>,
  } as DistributorsSummary;

  const mockAdminAssistService = {
    getDistributorsSummary: jest.fn(),
  } as Partial<AdminAssistService>;

  const mockAdminAssistFacade = {
    distributorsSummary$: of(null),
  } as Partial<AdminAssistFacade>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AdminAssistEffects,
        { provide: AdminAssistService, useFactory: () => mockAdminAssistService },
        { provide: AdminAssistFacade, useFactory: () => mockAdminAssistFacade },
        provideMockActions(() => actions$),
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks(); 
  });

  it('should be created', () => {
    const effects = TestBed.inject(AdminAssistEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadDistributorsSummary$', () => {
    it('should dispatch the ResetDistributorsSummaryCache action', () => {
      actions$ = of(new AdminAssistActions.LoadDistributorsSummary());

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const getDistributorsSummarySpy = jest
        .spyOn(adminAssistService, 'getDistributorsSummary')
        .mockReturnValue(of(mockDistributorsSummary));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadDistributorsSummary$.subscribe((result) => {
        emits.push(result);
      });

      const result = emits[0];
      
      expect(getDistributorsSummarySpy).toHaveBeenCalled();
      expect(result).toBeInstanceOf(AdminAssistActions.ResetDistributorsSummaryCache);
    });

    it('should dispatch the LoadDistributorsSummarySuccess action when loading succeeds', () => {
      actions$ = of(new AdminAssistActions.LoadDistributorsSummary());

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const getDistributorsSummarySpy = jest
        .spyOn(adminAssistService, 'getDistributorsSummary')
        .mockReturnValue(of(mockDistributorsSummary));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadDistributorsSummary$.subscribe((result) => {
        emits.push(result);
      });

      const result = emits[1];
      const { lastCacheRefresh, ...rest } = result.distributorsSummary;

      expect(getDistributorsSummarySpy).toHaveBeenCalled();
      expect(result).toBeInstanceOf(AdminAssistActions.LoadDistributorsSummarySuccess);
      expect(rest).toEqual(mockDistributorsSummary);
      expect(lastCacheRefresh).toBeInstanceOf(Date);
    });

    it('should dispatch the LoadDistributorsSummaryFailure action when loading succeeds but the response is invalid', () => {
      actions$ = of(new AdminAssistActions.LoadDistributorsSummary());

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const getDistributorsSummarySpy = jest
        .spyOn(adminAssistService, 'getDistributorsSummary')
        .mockReturnValue(of(undefined));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadDistributorsSummary$.subscribe((result) => {
        emits.push(result);
      });

      expect(getDistributorsSummarySpy).toHaveBeenCalled();
      expect(emits[1]).toStrictEqual(
        new AdminAssistActions.LoadDistributorsSummaryFailure('No distributor summaries found.')
      );
    });

    it('should dispatch the LoadDistributorsSummaryFailure action when loading fails', () => {
      actions$ = of(new AdminAssistActions.LoadDistributorsSummary());

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const getDistributorsSummarySpy = jest
        .spyOn(adminAssistService, 'getDistributorsSummary')
        .mockReturnValue(throwError('Error'));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadDistributorsSummary$.subscribe((result) => {
        emits.push(result);
      });

      expect(getDistributorsSummarySpy).toHaveBeenCalled();
      expect(emits[1]).toStrictEqual(new AdminAssistActions.LoadDistributorsSummaryFailure('Error'));
    });

    it('should return cached data if it is still valid', () => {
      const adminAssistFacade = TestBed.inject(AdminAssistFacade);
      const cachedSummary = {
        ...mockDistributorsSummary,
        lastCacheRefresh: new Date(Date.now() + 10 * 60 * 1000),
      } as DistributorsSummary;
      adminAssistFacade.distributorsSummary$ = of(cachedSummary);

      actions$ = of(new AdminAssistActions.LoadDistributorsSummary());

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const getDistributorsSummarySpy = jest.spyOn(adminAssistService, 'getDistributorsSummary');

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadDistributorsSummary$.subscribe((result) => {
        emits.push(result);
      });

      expect(getDistributorsSummarySpy).not.toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new AdminAssistActions.LoadDistributorsSummarySuccess(cachedSummary));
    });
  });
});