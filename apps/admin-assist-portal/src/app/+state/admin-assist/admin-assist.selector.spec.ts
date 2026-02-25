import { SearchDistributorBranches } from '../../models/admin-assist-service/requests/search-distributor-branches.model';
import { CompanyDetail } from '../../models/admin-assist-service/responses/company-detail.model';
import { CompanySearchResults } from '../../models/admin-assist-service/responses/company-search-results.model';
import { CompanySummary } from '../../models/admin-assist-service/responses/company-summary.model';
import { DistributorSummary } from '../../models/admin-assist-service/responses/distributor-summary.model';
import { SummaryCounters } from '../../models/admin-assist-service/responses/summary-counters.model';
import { AdminAssistState } from './admin-assist.reducer';
import { adminAssistQuery } from './admin-assist.selector';

describe('AdminAssistSelectors', () => {
  let storeState: {
    adminAssist: AdminAssistState;
  };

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
      { companyId: '2', companyBranchCode: '222', companyName: 'test2', tsoCompanyId: 2 } as CompanySummary,
    ] as CompanySummary[],
  } as CompanySearchResults<CompanySummary>;

  let mockCompanySearchRequest = {
    pagination: { pageNumber: 1, pageSize: 10 },
    companyType: 'Distributor',
    companyStatus: 'Active',
    companyHierarchyLevel: 'Branch',
    textFilterReferences: [],
  } as SearchDistributorBranches;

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

  beforeEach(() => {
    storeState = {
      adminAssist: <any>{
        companyDetail: undefined,
        distributorSummary: undefined,
        companySearchResults: undefined,
        companySearchRequest: undefined
      },
    };
  });

  describe('getCompanyDetail()', () => {
    it('should return the companyDetail object from store', () => {
      storeState.adminAssist.companyDetail = mockDetailCompany;

      const result = adminAssistQuery.getCompanyDetail(storeState);
      expect(result).toEqual(mockDetailCompany);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if getCompanyDetail is ${value} in store`, () => {
        storeState.adminAssist.companyDetail = value;

        const result = adminAssistQuery.getCompanyDetail(storeState);
        expect(result).toEqual(value);
      });
    });
  });

  describe('getDistributorSummary()', () => {
    it('should return the distributorSummary object from store', () => {
      storeState.adminAssist.distributorSummary = mockDistributorSummary;

      const result = adminAssistQuery.getDistributorSummary(storeState);
      expect(result).toEqual(mockDistributorSummary);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if distributorSummary is ${value} in store`, () => {
        storeState.adminAssist.distributorSummary = value;

        const result = adminAssistQuery.getDistributorSummary(storeState);
        expect(result).toEqual(value);
      });
    });
  });

  describe('getCompanySearchResults()', () => {
    it('should return the companySearchResults object from store', () => {
      storeState.adminAssist.companySearchResults = mockCompanySearchResults;

      const result = adminAssistQuery.getCompanySearchResults(storeState);
      expect(result).toEqual(mockCompanySearchResults);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if companySearchResults is ${value} in store`, () => {
        storeState.adminAssist.companySearchResults = value;

        const result = adminAssistQuery.getCompanySearchResults(storeState);
        expect(result).toEqual(value);
      });
    });
  });

  describe('getCompanySearchRequest()', () => {
    it('should return the getCompanySearchRequest object from store', () => {
      storeState.adminAssist.companySearchRequest = mockCompanySearchRequest;

      const result = adminAssistQuery.getCompanySearchRequest(storeState);
      expect(result).toEqual(mockCompanySearchRequest);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if getCompanySearchRequest is ${value} in store`, () => {
        storeState.adminAssist.companySearchRequest = value;

        const result = adminAssistQuery.getCompanySearchRequest(storeState);
        expect(result).toEqual(value);
      });
    });
  });
});