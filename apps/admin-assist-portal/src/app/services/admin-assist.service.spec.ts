import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AdminAssistService } from './admin-assist.service';
import { ADMIN_ASSIST_BASE_URI } from './token';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { UserProfile } from '../models/admin-assist-service/responses/user-profile.model';
import { SearchDistributorBranches } from '../models/admin-assist-service/requests/search-distributor-branches.model';
import { SortDirectionEnum } from '../models/admin-assist-service/enums/sort-direction.enum';
import { DistributorSummary } from '../models/admin-assist-service/responses/distributor-summary.model';
import { CompanySearchResults } from '../models/admin-assist-service/responses/company-search-results.model';
import { CompanySummary } from '../models/admin-assist-service/responses/company-summary.model';
import { SummaryCounters } from '../models/admin-assist-service/responses/summary-counters.model';
import { CompanyDetail } from '../models/admin-assist-service/responses/company-detail.model';
import { ExtractReport } from '../models/admin-assist-service/requests/extract-report.model';
import { ExtractTypeEnum } from '../models/admin-assist-service/enums/extract-type.enum';
import { ReportResults } from '../models/admin-assist-service/responses/report-results.model';
import { ReportResultsSet } from '../models/admin-assist-service/responses/report-results-set.model';
import { ReportExtractField } from '../models/admin-assist-service/responses/report-extract-field.model';
import { ExtractFieldEnum } from '../models/admin-assist-service/enums/extract-field-type.enum';

describe('AdminAssistService', () => {
  let mockUserProfile: UserProfile;
  let mockDetailCompany: CompanyDetail;
  let mockDistributorSummary: DistributorSummary;
  let mockCompanySearchResults: CompanySearchResults<CompanySummary>;
  let mockReportResults: ReportResults;

  beforeEach(() => {
    mockUserProfile = {
      userId: 1,
      emailAddress: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      userRoleTypes: ['Admin'],
    } as UserProfile;

    mockDistributorSummary = {
        lastRefreshedDateTimeUtc: new Date().toString(),
        summaryCounters: [
          { counterType: 'TotalDistributors', counterValue: 150 },
          { counterType: 'ActiveDistributors', counterValue: 120 },
          { counterType: 'InactiveDistributors', counterValue: 30 },
        ] as Array<SummaryCounters>,
      } as DistributorSummary;
      
    mockCompanySearchResults = {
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

    mockDetailCompany = {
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

    mockReportResults = {
      resultSets: [
        { 
          fields: [
            { name: 'CompanyName', type: ExtractFieldEnum.String }
          ] as ReportExtractField[],
          rows: [[ 
            "Test Company",
          ]] 
        } as ReportResultsSet
      ]
    } as ReportResults;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AdminAssistService,
        { provide: ADMIN_ASSIST_BASE_URI, useFactory: () => 'http://admin-assist' },
        { provide: ENVIRONMENT_TYPE, useFactory: () => 'test' },
      ],
    });
  });

  it('should be created', () => {
    const adminAssistService = TestBed.inject(AdminAssistService);
    expect(adminAssistService).toBeTruthy();
  });

  it('should get information about user', () => {
    const adminAssistURI = TestBed.inject(ADMIN_ASSIST_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(AdminAssistService);
    const results = [];

    subject.getInternalMe().subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${adminAssistURI}/Users/Internal/Me`);
    request.flush(mockUserProfile);

    expect(results[0]).toEqual(mockUserProfile);
    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual(`${adminAssistURI}/Users/Internal/Me`);
  });

  it('should get information about distributors', () => {
    const adminAssistURI = TestBed.inject(ADMIN_ASSIST_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(AdminAssistService);
    const results = [];

    subject.getDistributorSummary().subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${adminAssistURI}/Distributors/Summary`);
    request.flush(mockDistributorSummary);

    expect(results[0]).toEqual(mockDistributorSummary);
    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual(`${adminAssistURI}/Distributors/Summary`);
  });

  it('should get information about company', () => {
    const adminAssistURI = TestBed.inject(ADMIN_ASSIST_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(AdminAssistService);
    const results = [];

    subject.getCompanyDetail('1').subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${adminAssistURI}/Companies/1`);
    request.flush(mockDetailCompany);

    expect(results[0]).toEqual(mockDetailCompany);
    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual(`${adminAssistURI}/Companies/1`);
  });

  it('should get the extractReport base on the extract request', () => {
    const adminAssistURI = TestBed.inject(ADMIN_ASSIST_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(AdminAssistService);

    const results = [];
    const extractRequest = {
      extractType: ExtractTypeEnum.IntegratedDistributors,
      pageNumber: 1,
      pageSize: 1000
    } as ExtractReport;
    const expectedUrl = `${adminAssistURI}/Reports/Extract`;
    const expectedBody = {
      ExtractType: 'IntegratedDistributors',
      PageNumber: '1',
      PageSize: '1000'
    };

    subject.extractReport(extractRequest).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(expectedUrl);
    request.flush(mockReportResults);

    expect(results[0]).toEqual(mockReportResults);
    expect(request.request.method).toEqual('POST');
    expect(request.request.url).toEqual(expectedUrl);
    expect(request.request.body).toEqual(expectedBody);
  });

  it('should get the CompanySearchResults base on the search request', () => {
    const adminAssistURI = TestBed.inject(ADMIN_ASSIST_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(AdminAssistService);

    const results = [];
    const searchRequest = {
      pagination: { pageNumber: 2, pageSize: 50 },
      sortBy: { property: 'name', direction: SortDirectionEnum.Asc },
      companyType: 'distributor',
      companyStatus: 'active',
      companyHierarchyLevel: 'level1',
    } as SearchDistributorBranches;
    const expectedUrl =
      `${adminAssistURI}/Companies/Searches?` +
      'Pagination.PageNumber=2&' +
      'Pagination.PageSize=50&' +
      'SortBy.Property=name&' +
      'SortBy.Direction=Asc';

    subject.searchDistributorBranches(searchRequest).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(expectedUrl);
    request.flush(mockCompanySearchResults);

    expect(results[0]).toEqual(mockCompanySearchResults);
    expect(request.request.method).toEqual('POST');
    expect(request.request.url).toEqual(expectedUrl);
  });
});