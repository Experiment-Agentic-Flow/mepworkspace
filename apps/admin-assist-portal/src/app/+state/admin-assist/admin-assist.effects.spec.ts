import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { AdminAssistService } from '../../services/admin-assist.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { AdminAssistEffects } from './admin-assist.effects';
import * as AdminAssistActions from './admin-assist.actions';
import { AdminAssistFacade } from './admin-assist.facade';
import { SummaryCounters } from '../../models/admin-assist-service/responses/summary-counters.model';
import { DistributorSummary } from '../../models/admin-assist-service/responses/distributor-summary.model';
import { CompanySummary } from '../../models/admin-assist-service/responses/company-summary.model';
import { CompanySearchResults } from '../../models/admin-assist-service/responses/company-search-results.model';
import { CompanyDetail } from '../../models/admin-assist-service/responses/company-detail.model';

describe('AdminAssistEffects', () => {
  let actions$: Observable<any> | ReplaySubject<any>;
  let mockDistributorSummary = {
    lastRefreshedDateTimeUtc: new Date().toString(),
    summaryCounters: [
      { counterType: 'TotalDistributors', counterValue: 150 },
      { counterType: 'ActiveDistributors', counterValue: 120 },
      { counterType: 'InactiveDistributors', counterValue: 30 },
    ] as Array<SummaryCounters>,
  } as DistributorSummary;
  let mockCompanySearchResults = {
    itemCount: 2,
    pageNumber: 1,
    pageSize: 10,
    totalItems: 2,
    totalPages: 1,
    items: [
      { companyId: '1', companyBranchCode: '111', companyName: 'test1', tsoCompanyId: 1 } as CompanySummary,
      { companyId: '2', companyBranchCode: '222', companyName: 'test2', tsoCompanyId: 2 } as CompanySummary
    ] as CompanySummary[]
  } as CompanySearchResults<CompanySummary>;
  let mockDetailCompany = {
    companyId: '1',
    companyBranchCode: '111',
    companyName: 'test1',
    tsoCompanyId: 1,
    companyType: 'Type1',
    cmsAccountCode: 'CMS123',
    companyLogoUrl: 'http://logo.url',
    companyWebsiteUrl: 'http://website.url',
    users: []
  } as CompanyDetail;

  const mockAdminAssistService = {
    getCompanyDetail: jest.fn(),
    getDistributorSummary: jest.fn(),
    searchDistributorBranches: jest.fn(),
  } as Partial<AdminAssistService>;

  const mockAdminAssistFacade = {
    distributorSummary$: of(null),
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

  describe('loadDistributorSummary$', () => {
    it('should dispatch the ResetDistributorSummaryCache action', () => {
      actions$ = of(new AdminAssistActions.LoadDistributorSummary());

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const getDistributorSummarySpy = jest
        .spyOn(adminAssistService, 'getDistributorSummary')
        .mockReturnValue(of(mockDistributorSummary));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadDistributorSummary$.subscribe((result) => {
        emits.push(result);
      });

      const result = emits[0];
      
      expect(getDistributorSummarySpy).toHaveBeenCalled();
      expect(result).toBeInstanceOf(AdminAssistActions.ResetDistributorSummaryCache);
    });

    it('should dispatch the LoadDistributorSummarySuccess action when loading succeeds', () => {
      actions$ = of(new AdminAssistActions.LoadDistributorSummary());

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const getDistributorSummarySpy = jest
        .spyOn(adminAssistService, 'getDistributorSummary')
        .mockReturnValue(of(mockDistributorSummary));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadDistributorSummary$.subscribe((result) => {
        emits.push(result);
      });

      const result = emits[1];
      const { lastCacheRefresh, ...rest } = result.distributorSummary;

      expect(getDistributorSummarySpy).toHaveBeenCalled();
      expect(result).toBeInstanceOf(AdminAssistActions.LoadDistributorSummarySuccess);
      expect(rest).toEqual(mockDistributorSummary);
      expect(lastCacheRefresh).toBeInstanceOf(Date);
    });

    it('should dispatch the LoadDistributorSummaryFailure action when loading succeeds but the response is invalid', () => {
      actions$ = of(new AdminAssistActions.LoadDistributorSummary());

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const getDistributorSummarySpy = jest
        .spyOn(adminAssistService, 'getDistributorSummary')
        .mockReturnValue(of(undefined));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadDistributorSummary$.subscribe((result) => {
        emits.push(result);
      });

      expect(getDistributorSummarySpy).toHaveBeenCalled();
      expect(emits[1]).toStrictEqual(
        new AdminAssistActions.LoadDistributorSummaryFailure('No distributor summaries found.')
      );
    });

    it('should dispatch the LoadDistributorSummaryFailure action when loading fails', () => {
      actions$ = of(new AdminAssistActions.LoadDistributorSummary());

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const getDistributorSummarySpy = jest
        .spyOn(adminAssistService, 'getDistributorSummary')
        .mockReturnValue(throwError('Error'));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadDistributorSummary$.subscribe((result) => {
        emits.push(result);
      });

      expect(getDistributorSummarySpy).toHaveBeenCalled();
      expect(emits[1]).toStrictEqual(new AdminAssistActions.LoadDistributorSummaryFailure('Error'));
    });

    it('should return cached data if it is still valid', () => {
      const adminAssistFacade = TestBed.inject(AdminAssistFacade);
      const cachedSummary = {
        ...mockDistributorSummary,
        lastCacheRefresh: new Date(Date.now() + 10 * 60 * 1000),
      } as DistributorSummary;
      adminAssistFacade.distributorSummary$ = of(cachedSummary);

      actions$ = of(new AdminAssistActions.LoadDistributorSummary());

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const getDistributorSummarySpy = jest.spyOn(adminAssistService, 'getDistributorSummary');

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadDistributorSummary$.subscribe((result) => {
        emits.push(result);
      });

      expect(getDistributorSummarySpy).not.toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new AdminAssistActions.LoadDistributorSummarySuccess(cachedSummary));
    });
  });

  describe('searchDistributorBranches$', () => {
    it('should dispatch the SearchDistributorBranchesSuccess action when searching succeeds', () => {
      actions$ = of(new AdminAssistActions.SearchDistributorBranches(undefined));

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const searchDistributorBranchesSpy = jest
        .spyOn(adminAssistService, 'searchDistributorBranches')
        .mockReturnValue(of(mockCompanySearchResults));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.searchDistributorBranches$.subscribe((result) => {
        emits.push(result);
      });

      expect(searchDistributorBranchesSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new AdminAssistActions.SearchDistributorBranchesSuccess(mockCompanySearchResults));
    });

    it('should dispatch the SearchDistributorBranchesFailure action when search succeeds but the response is invalid', () => {
      actions$ = of(new AdminAssistActions.SearchDistributorBranches(undefined));

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const searchDistributorBranchesSpy = jest
        .spyOn(adminAssistService, 'searchDistributorBranches')
        .mockReturnValue(of(undefined));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.searchDistributorBranches$.subscribe((result) => {
        emits.push(result);
      });

      expect(searchDistributorBranchesSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(
        new AdminAssistActions.SearchDistributorBranchesFailure('No search results found.')
      );
    });

    it('should dispatch the SearchDistributorBranchesFailure action when search fails', () => {
      actions$ = of(new AdminAssistActions.SearchDistributorBranches(undefined));

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const searchDistributorBranchesSpy = jest
        .spyOn(adminAssistService, 'searchDistributorBranches')
        .mockReturnValue(throwError('Error'));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.searchDistributorBranches$.subscribe((result) => {
        emits.push(result);
      });

      expect(searchDistributorBranchesSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new AdminAssistActions.SearchDistributorBranchesFailure('Error'));
    });
  });

  describe('loadCompanyDetail$', () => {
    it('should dispatch the LoadCompanyDetailSuccess action when searching succeeds', () => {
      actions$ = of(new AdminAssistActions.LoadCompanyDetail(undefined));

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const loadCompanyDetailSpy = jest
        .spyOn(adminAssistService, 'getCompanyDetail')
        .mockReturnValue(of(mockDetailCompany));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadCompanyDetail$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadCompanyDetailSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new AdminAssistActions.LoadCompanyDetailSuccess(mockDetailCompany));
    });

    it('should dispatch the LoadCompanyDetailFailure action when load succeeds but the response is invalid', () => {
      actions$ = of(new AdminAssistActions.LoadCompanyDetail(undefined));

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const loadCompanyDetailSpy = jest
        .spyOn(adminAssistService, 'getCompanyDetail')
        .mockReturnValue(of(undefined));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadCompanyDetail$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadCompanyDetailSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(
        new AdminAssistActions.LoadCompanyDetailFailure('No company detail found.')
      );
    });

    it('should dispatch the LoadCompanyDetailFailure action when load fails', () => {
      actions$ = of(new AdminAssistActions.LoadCompanyDetail(undefined));

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const loadCompanyDetailSpy = jest
        .spyOn(adminAssistService, 'getCompanyDetail')
        .mockReturnValue(throwError('Error'));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadCompanyDetail$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadCompanyDetailSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new AdminAssistActions.LoadCompanyDetailFailure('Error'));
    });
  });
});