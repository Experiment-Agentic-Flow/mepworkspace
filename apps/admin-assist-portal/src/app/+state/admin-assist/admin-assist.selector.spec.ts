import { ExtractFieldEnum } from '../../models/admin-assist-service/enums/extract-field-type.enum';
import { SearchDistributorBranches } from '../../models/admin-assist-service/requests/search-distributor-branches.model';
import { CompanyDetail } from '../../models/admin-assist-service/responses/company-detail.model';
import { CompanySearchResults } from '../../models/admin-assist-service/responses/company-search-results.model';
import { CompanySummary } from '../../models/admin-assist-service/responses/company-summary.model';
import { DistributorSummary } from '../../models/admin-assist-service/responses/distributor-summary.model';
import { IntegratedDistributor } from '../../models/admin-assist-service/responses/integrated-distributor.model';
import { ReportExtractField } from '../../models/admin-assist-service/responses/report-extract-field.model';
import { ReportResultsSet } from '../../models/admin-assist-service/responses/report-results-set.model';
import { ReportResults } from '../../models/admin-assist-service/responses/report-results.model';
import { SummaryCounters } from '../../models/admin-assist-service/responses/summary-counters.model';
import { IntegratedDistributorsFilterHelper } from '../../utils/integrated-distributors-filter-helper.util';
import { ReportMapper } from '../../utils/report-mapper.util';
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
    users: [],
  } as CompanyDetail;

  let mockReportResults = {
    resultSets: [
      {
        fields: [
          { name: 'CompanyName', type: ExtractFieldEnum.String },
          { name: 'ParentCompanyName', type: ExtractFieldEnum.String },
          { name: 'CompanyId', type: ExtractFieldEnum.Int },
          { name: 'ParentCompanyId', type: ExtractFieldEnum.Int },
          { name: 'IsIntegratedForPricing', type: ExtractFieldEnum.Boolean },
          { name: 'IsIntegratedForProcuement', type: ExtractFieldEnum.Boolean },
          { name: 'DirectConnectCheckDistributorItems', type: ExtractFieldEnum.Boolean },
          { name: 'DirectConnectEnabled', type: ExtractFieldEnum.Boolean },
          { name: 'DirectConnectUseBoomi', type: ExtractFieldEnum.Boolean },
          { name: 'DirectConnectMethod', type: ExtractFieldEnum.String },
          { name: 'DirectConnectUseParentProfile', type: ExtractFieldEnum.Boolean },
          { name: 'DirectConnectRelationshipsCount', type: ExtractFieldEnum.Int },
          { name: 'PriceFileRelationshipsCount', type: ExtractFieldEnum.Int },
          { name: 'CheckParentDuringSXItemMatch', type: ExtractFieldEnum.Boolean },
          { name: 'SXProEnabled', type: ExtractFieldEnum.Boolean },
          { name: 'TransactionalBillingEnabled', type: ExtractFieldEnum.Boolean },
          { name: 'DirectConnectUrl', type: ExtractFieldEnum.String },
          { name: 'ItemConfigurationLastProcessedDateTimeUtc', type: ExtractFieldEnum.DateTime },
        ] as ReportExtractField[],
        rows: [
          [
            'Test Company',
            'Test Parent Company',
            1234,
            12345,
            true,
            true,
            false,
            true,
            false,
            'Direct Connect Method',
            true,
            10,
            10,
            false,
            true,
            false,
            'https://test-url.com',
            '2024-03-20T10:30:00Z',
          ],
        ],
      } as ReportResultsSet,
    ],
  } as ReportResults;

  let mockIntegratedDistributorsResult = [
    {
      companyName: 'Test Company',
      parentCompanyName: 'Test Parent Company',
      companyId: 1234,
      parentCompanyId: 12345,
      isIntegratedForPricing: true,
      isIntegratedForProcurement: true,
      directConnectCheckDistributorItems: false,
      directConnectEnabled: true,
      directConnectUseBoomi: false,
      directConnectMethod: 'Direct Connect Method',
      directConnectUseParentProfile: true,
      directConnectRelationshipsCount: 10,
      priceFileRelationshipsCount: 10,
      checkParentDuringSXItemMatch: false,
      sxProEnabled: true,
      transactionalBillingEnabled: false,
      directConnectUrl: 'https://test-url.com',
      itemConfigurationLastProcessedDateTimeUtc: '2024-03-20T10:30:00Z',
    } as IntegratedDistributor,
  ];

  let mockIntegratedDistributorsFilters = {
    generalCompanyFilter: 'Test Company',
  };

  beforeEach(() => {
    storeState = {
      adminAssist: <any>{
        companyDetail: undefined,
        distributorSummary: undefined,
        companySearchResults: undefined,
        companySearchRequest: undefined,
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

  describe('getReportResults()', () => {
    it('should return the reportResults object from store', () => {
      storeState.adminAssist.reportResults = mockReportResults;

      const result = adminAssistQuery.getReportResults(storeState);
      expect(result).toEqual(mockReportResults);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if reportResults is ${value} in store`, () => {
        storeState.adminAssist.reportResults = value;

        const result = adminAssistQuery.getReportResults(storeState);
        expect(result).toEqual(value);
      });
    });
  });

  describe('getIntegratedDistributorsResult()', () => {
    it('should return mapped integrated distributors from reportResults', () => {
      storeState.adminAssist.reportResults = mockReportResults;
      const mapperSpy = jest.spyOn(ReportMapper, 'mapResult');

      const result = adminAssistQuery.getIntegratedDistributorsResult(storeState);

      expect(mapperSpy).toHaveBeenCalledWith(mockReportResults, IntegratedDistributor);
      expect(result).toEqual(mockIntegratedDistributorsResult);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if reportResults is ${value}`, () => {
        storeState.adminAssist.reportResults = value;
        const result = adminAssistQuery.getIntegratedDistributorsResult(storeState);
        expect(result).toEqual(ReportMapper.mapResult(value, IntegratedDistributor));
      });
    });
  });

  describe('getIntegratedDistributorsFilters()', () => {
    it('should return the integratedDistributorsFilters object from store', () => {
      storeState.adminAssist.integratedDistributorsFilters = mockIntegratedDistributorsFilters;

      const result = adminAssistQuery.getIntegratedDistributorsFilters(storeState);
      expect(result).toEqual(mockIntegratedDistributorsFilters);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if integratedDistributorsFilters is ${value} in store`, () => {
        storeState.adminAssist.integratedDistributorsFilters = value;

        const result = adminAssistQuery.getIntegratedDistributorsFilters(storeState);
        expect(result).toEqual(value);
      });
    });
  });

  describe('getFilteredIntegratedDistributors()', () => {
    it('should return filtered integrated distributors from integratedDistributorsResult', () => {
      storeState.adminAssist.reportResults = mockReportResults;
      storeState.adminAssist.integratedDistributorsFilters = mockIntegratedDistributorsFilters;
      const helperSpy = jest.spyOn(IntegratedDistributorsFilterHelper, 'filter');

      const result = adminAssistQuery.getFilteredIntegratedDistributors(storeState);

      expect(helperSpy).toHaveBeenCalledWith(mockIntegratedDistributorsResult, mockIntegratedDistributorsFilters);
      expect(result).toEqual(mockIntegratedDistributorsResult);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if reportResults is ${value}`, () => {
        storeState.adminAssist.reportResults = value;
        storeState.adminAssist.integratedDistributorsFilters = mockIntegratedDistributorsFilters;
        const result = adminAssistQuery.getFilteredIntegratedDistributors(storeState);
        expect(result).toEqual(IntegratedDistributorsFilterHelper.filter(value, mockIntegratedDistributorsFilters));
      });

      it(`should return all integrated distributors if reportResults is ${value}`, () => {
        storeState.adminAssist.reportResults = mockReportResults;
        storeState.adminAssist.integratedDistributorsFilters = value;
        const result = adminAssistQuery.getFilteredIntegratedDistributors(storeState);
        expect(result).toEqual(IntegratedDistributorsFilterHelper.filter(mockIntegratedDistributorsResult, value));
      });
    });
  });
});
