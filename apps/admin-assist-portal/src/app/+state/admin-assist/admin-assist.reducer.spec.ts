import { SearchDistributorBranches } from '../../models/admin-assist-service/requests/search-distributor-branches.model';
import { CompanySearchResults } from '../../models/admin-assist-service/responses/company-search-results.model';
import { CompanySummary } from '../../models/admin-assist-service/responses/company-summary.model';
import { DistributorSummary } from '../../models/admin-assist-service/responses/distributor-summary.model';
import { SummaryCounters } from '../../models/admin-assist-service/responses/summary-counters.model';
import {
  ExtractReport,
  ExtractReportFailure,
  ExtractReportSuccess,
  FilterIntegratedDistributors,
  LoadCompanyDetail,
  LoadCompanyDetailFailure,
  LoadCompanyDetailSuccess,
  LoadDistributorSummaryFailure,
  LoadDistributorSummarySuccess,
  ResetDistributorSummaryCache,
  ResetSearchRequestCache,
  ResetSearchResultsCache,
  SearchDistributorBranchesFailure,
  SearchDistributorBranchesSuccess,
} from './admin-assist.actions';
import { adminAssistInitialState, adminAssistReducer, AdminAssistState } from './admin-assist.reducer';
import { SearchDistributorBranches as SearchDistributorBranchesAction } from './admin-assist.actions';
import { CompanyDetail } from '../../models/admin-assist-service/responses/company-detail.model';
import { ReportResults } from '../../models/admin-assist-service/responses/report-results.model';
import { ReportResultsSet } from '../../models/admin-assist-service/responses/report-results-set.model';
import { ReportExtractField } from '../../models/admin-assist-service/responses/report-extract-field.model';
import { ExtractFieldEnum } from '../../models/admin-assist-service/enums/extract-field-type.enum';
import { IntegratedDistributorsFilters } from '../../models/admin-assist-service/responses/integrated-distributors-filter.model';

describe('AdminAssistReducer', () => {
  let mockDistributorSummary = {
    lastRefreshedDateTimeUtc: new Date().toString(),
    summaryCounters: [
      { counterType: 'TotalDistributors', counterValue: 150 },
      { counterType: 'ActiveDistributors', counterValue: 120 },
      { counterType: 'InactiveDistributors', counterValue: 30 },
    ] as Array<SummaryCounters>,
  } as DistributorSummary;

  let mockReportResults = {
    resultSets: [
      {
        fields: [
          {
            name: 'CompanyId',
            type: ExtractFieldEnum.Int,
          } as ReportExtractField,
        ],
        rows: [[]],
      } as ReportResultsSet,
    ],
  } as ReportResults;

  let mockIntegratedDistributorsFilters = {
    companyFilter: 'Test Company',
  } as IntegratedDistributorsFilters;

  let mockCompanySearchResults = {
    itemCount: 2,
    pageNumber: 1,
    pageSize: 10,
    totalItems: 2,
    totalPages: 1,
    items: [
      { companyId: '1', companyBranchCode: '111', companyName: 'test1', tsoCompanyId: 1 } as CompanySummary,
      { companyId: '2', companyBranchCode: '222', companyName: 'test2', tsoCompanyId: 2 } as CompanySummary,
    ] as CompanySummary[],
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
    users: [],
  } as CompanyDetail;

  class FakeState implements AdminAssistState {
    companyDetail: CompanyDetail | null;
    distributorSummary: DistributorSummary | null;
    companySearchRequest: SearchDistributorBranches | null;
    companySearchResults: CompanySearchResults<CompanySummary> | null;
  }

  beforeEach(() => {});

  it('should return init state', () => {
    const action = {} as any;
    const newState = adminAssistReducer(undefined, action);

    expect(newState).toEqual(adminAssistInitialState);
  });

  it('should set the distributorSummary object in state if the LoadDistributorSummarySuccess action is dispatched', () => {
    const initial = adminAssistInitialState;
    const action = new LoadDistributorSummarySuccess(mockDistributorSummary);
    const newState = adminAssistReducer(initial, action);

    expect(newState.distributorSummary).toEqual(mockDistributorSummary);
  });

  it('should clear the distributorSummary object in state if the LoadDistributorSummaryFailure action is dispatched', () => {
    const fake = new FakeState();
    fake.distributorSummary = mockDistributorSummary;

    const action = new LoadDistributorSummaryFailure(null);
    const newState = adminAssistReducer(fake, action);

    expect(newState.distributorSummary).toEqual(null);
  });

  it('should set the reportResults object in state if the ExtractReportSuccess action is dispatched', () => {
    const initial = adminAssistInitialState;
    const action = new ExtractReportSuccess(mockReportResults);
    const newState = adminAssistReducer(initial, action);

    expect(newState.reportResults).toEqual(mockReportResults);
  });

  it('should clear the reportResults object in state if the ExtractReport action is dispatched', () => {
    const fake = new FakeState();
    fake.reportResults = mockReportResults;

    const action = new ExtractReport(null);
    const newState = adminAssistReducer(fake, action);

    expect(newState.reportResults).toEqual(null);
  });

  it('should clear the reportResults object in state if the ExtractReportFailure action is dispatched', () => {
    const fake = new FakeState();
    fake.reportResults = mockReportResults;

    const action = new ExtractReportFailure(null);
    const newState = adminAssistReducer(fake, action);

    expect(newState.reportResults).toEqual(null);
  });

  it('should set the FilterIntegratedDistributors object in state if the FilterIntegratedDistributors action is dispatched', () => {
    const initial = adminAssistInitialState;
    const action = new FilterIntegratedDistributors(mockIntegratedDistributorsFilters);
    const newState = adminAssistReducer(initial, action);

    expect(newState.integratedDistributorsFilters).toEqual(mockIntegratedDistributorsFilters);
  });

  it('should set the companyDetail object in state if the LoadCompanyDetailSuccess action is dispatched', () => {
    const initial = adminAssistInitialState;
    const action = new LoadCompanyDetailSuccess(mockDetailCompany);
    const newState = adminAssistReducer(initial, action);

    expect(newState.companyDetail).toEqual(mockDetailCompany);
  });

  it('should clear the companyDetail object in state if the LoadCompanyDetail action is dispatched', () => {
    const fake = new FakeState();
    fake.companyDetail = mockDetailCompany;

    const action = new LoadCompanyDetail(null);
    const newState = adminAssistReducer(fake, action);

    expect(newState.companyDetail).toEqual(null);
  });

  it('should clear the companyDetail object in state if the LoadCompanyDetailFailure action is dispatched', () => {
    const fake = new FakeState();
    fake.companyDetail = mockDetailCompany;

    const action = new LoadCompanyDetailFailure(null);
    const newState = adminAssistReducer(fake, action);

    expect(newState.companyDetail).toEqual(null);
  });

  it('should clear the companySearchResults object in state if the ResetSearchResultsCache action is dispatched', () => {
    const fake = new FakeState();
    fake.companySearchResults = mockCompanySearchResults;

    const action = new ResetSearchResultsCache();
    const newState = adminAssistReducer(fake, action);

    expect(newState.companySearchResults).toEqual(null);
  });

  it('should clear the companySearchRequest object in state if the ResetSearchRequestCache action is dispatched', () => {
    const fake = new FakeState();
    fake.companySearchRequest = { companyHierarchyLevel: 'test', companyType: 'testType' } as SearchDistributorBranches;

    const action = new ResetSearchRequestCache();
    const newState = adminAssistReducer(fake, action);

    expect(newState.companySearchRequest).toEqual(null);
  });

  it('should clear the distributorSummary object in state if the ResetDistributorSummaryCache action is dispatched', () => {
    const fake = new FakeState();
    fake.distributorSummary = mockDistributorSummary;

    const action = new ResetDistributorSummaryCache();
    const newState = adminAssistReducer(fake, action);

    expect(newState.distributorSummary).toEqual(null);
  });

  it('should set the companySearchResults object in state if the SearchDistributorBranchesSuccess action is dispatched', () => {
    const initial = adminAssistInitialState;
    const action = new SearchDistributorBranchesSuccess(mockCompanySearchResults);
    const newState = adminAssistReducer(initial, action);

    expect(newState.companySearchResults).toEqual(mockCompanySearchResults);
  });

  it('should clear the companySearchResults object in state if the SearchDistributorBranchesFailure action is dispatched', () => {
    const fake = new FakeState();
    fake.companySearchResults = mockCompanySearchResults;

    const action = new SearchDistributorBranchesFailure(null);
    const newState = adminAssistReducer(fake, action);

    expect(newState.companySearchResults).toBe(null);
  });

  it('should clear the companySearchResults object in state if the SearchDistributorBranches action is dispatched', () => {
    const request = { companyHierarchyLevel: 'test', companyType: 'testType' } as SearchDistributorBranches;
    const fake = new FakeState();
    fake.companySearchResults = mockCompanySearchResults;

    const action = new SearchDistributorBranchesAction(request);
    const newState = adminAssistReducer(fake, action);

    expect(newState.companySearchRequest).toEqual(request);
    expect(newState.companySearchResults).toBe(null);
  });
});
