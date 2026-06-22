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
import { ExtractReport } from '../../models/admin-assist-service/requests/extract-report.model';
import { ReportResults } from '../../models/admin-assist-service/responses/report-results.model';
import { ExtractTypeEnum } from '../../models/admin-assist-service/enums/extract-type.enum';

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
    extractReport: jest.fn(),
  } as Partial<AdminAssistService>;

  const mockAdminAssistFacade = {
    distributorSummary$: of(null),
  } as Partial<AdminAssistFacade>;

  const mockExtractReportRequest = {
    extractType: ExtractTypeEnum.IntegratedDistributors,
    pageNumber: 1,
    pageSize: 2,
  } as ExtractReport;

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
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      actions$ = of(new AdminAssistActions.LoadDistributorSummary());

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const getDistributorSummarySpy = jest
        .spyOn(adminAssistService, 'getDistributorSummary')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadDistributorSummary$.subscribe((result) => {
        emits.push(result);
      });

      expect(getDistributorSummarySpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Distributor Summary Load Error:', 'Fake Error');
      expect(emits[1]).toStrictEqual(new AdminAssistActions.LoadDistributorSummaryFailure('Fake Error'));

      consoleSpy.mockRestore();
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
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      actions$ = of(new AdminAssistActions.SearchDistributorBranches(undefined));

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const searchDistributorBranchesSpy = jest
        .spyOn(adminAssistService, 'searchDistributorBranches')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.searchDistributorBranches$.subscribe((result) => {
        emits.push(result);
      });

      expect(searchDistributorBranchesSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Search Distributor Branches Error:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new AdminAssistActions.SearchDistributorBranchesFailure('Fake Error'));

      consoleSpy.mockRestore();
    });
  });

  describe('extractReport$', () => {
    it('should dispatch the ExtractReportSuccess action when extraction succeeds with a single page', () => {
      actions$ = of(new AdminAssistActions.ExtractReport(mockExtractReportRequest));

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const singlePageReport = {
        resultSets: [
          { fields: [], rows: [['row-1']] },
        ],
      } as ReportResults;

      const extractReportSpy = jest.spyOn(adminAssistService, 'extractReport').mockReturnValue(of(singlePageReport));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.extractReport$.subscribe((result) => {
        emits.push(result);
      });

      expect(extractReportSpy).toHaveBeenCalledTimes(1);
      expect(extractReportSpy).toHaveBeenCalledWith(mockExtractReportRequest);
      expect(emits[0]).toStrictEqual(new AdminAssistActions.ExtractReportSuccess(singlePageReport));
    });

    it('should dispatch the ExtractReportSuccess action with merged rows when extraction has multiple pages', () => {
      actions$ = of(new AdminAssistActions.ExtractReport(mockExtractReportRequest));

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);

      const firstPageReport = {
        resultSets: [
          { fields: [], rows: [['row-1'], ['row-2']] },
        ],
      } as ReportResults;

      const secondPageReport = {
        resultSets: [
          { fields: [], rows: [['row-3']] },
        ],
      } as ReportResults;

      const extractReportSpy = jest.spyOn(adminAssistService, 'extractReport')
        .mockReturnValueOnce(of(firstPageReport))
        .mockReturnValueOnce(of(secondPageReport));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.extractReport$.subscribe((result) => {
        emits.push(result);
      });

      expect(extractReportSpy).toHaveBeenCalledTimes(2);
      expect(extractReportSpy).toHaveBeenNthCalledWith(1, mockExtractReportRequest);
      expect(extractReportSpy).toHaveBeenNthCalledWith(2, {
        ...mockExtractReportRequest,
        pageNumber: 2,
      });
      expect(emits[0]).toStrictEqual(
        new AdminAssistActions.ExtractReportSuccess({
          ...secondPageReport,
          resultSets: [
            {
              ...secondPageReport.resultSets[0],
              rows: [['row-1'], ['row-2'], ['row-3']],
            },
          ],
        } as ReportResults)
      );
    });

    it('should dispatch the ExtractReportSuccess action with merged rows when extraction has multiple pages and the second page has more result sets than the first page', () => {
      actions$ = of(new AdminAssistActions.ExtractReport(mockExtractReportRequest));

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);

      const firstPageReport = {
        resultSets: [
          { fields: [], rows: [['row-1'], ['row-2']] },
        ],
      } as ReportResults;

      const secondPageReport = {
        resultSets: [
          { fields: [], rows: [['row-3']] },
          { fields: [], rows: [['new-set-row-1']] },
        ],
      } as ReportResults;

      const extractReportSpy = jest.spyOn(adminAssistService, 'extractReport')
        .mockReturnValueOnce(of(firstPageReport))
        .mockReturnValueOnce(of(secondPageReport));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.extractReport$.subscribe((result) => {
        emits.push(result);
      });

      expect(extractReportSpy).toHaveBeenCalledTimes(2);

      expect(emits[0]).toStrictEqual(
        new AdminAssistActions.ExtractReportSuccess({
          ...secondPageReport,
          resultSets: [
            {
              ...secondPageReport.resultSets[0],
              rows: [['row-1'], ['row-2'], ['row-3']],
            },
            {
              ...secondPageReport.resultSets[1],
              rows: [['new-set-row-1']],
            },
          ],
        } as ReportResults)
      );
    });

    it('should dispatch the ExtractReportFailure action when extraction fails', () => {
      actions$ = of(new AdminAssistActions.ExtractReport(mockExtractReportRequest));

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const extractReportSpy = jest.spyOn(adminAssistService, 'extractReport').mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.extractReport$.subscribe((result) => {
        emits.push(result);
      });

      expect(extractReportSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new AdminAssistActions.ExtractReportFailure('Fake Error'));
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
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      actions$ = of(new AdminAssistActions.LoadCompanyDetail(undefined));

      const emits = [];
      const adminAssistService = TestBed.inject(AdminAssistService);
      const loadCompanyDetailSpy = jest
        .spyOn(adminAssistService, 'getCompanyDetail')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(AdminAssistEffects);
      effect.loadCompanyDetail$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadCompanyDetailSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Load Company Detail Error:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new AdminAssistActions.LoadCompanyDetailFailure('Fake Error'));

      consoleSpy.mockRestore();
    });
  });
});
