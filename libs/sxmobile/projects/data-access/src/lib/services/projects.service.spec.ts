import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SxmobileProjectsService } from './projects.service';
import { MockModule } from 'ng-mocks';
import { SxmobileProjectsDataAccessModule } from '@hcworkspace/sxmobile/projects/data-access';
import { MOBILE_PROCUREMENT_BASE_URI } from '@hcworkspace/sxmobile/projects/tokens';
import {
  CreateRequisitionRequest,
  IndustryType,
  ProcurementProject,
  Property,
  RequisitionStatuses,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { HttpResponse } from '@angular/common/http';
import { MOCK_PURCHASE_LIST_ITEMS } from '@hcworkspace/sxmobile/projects/feature';

describe('ProjectsService', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(SxmobileProjectsDataAccessModule)],
      providers: [
        SxmobileProjectsService,
        { provide: MOBILE_PROCUREMENT_BASE_URI, useFactory: () => 'http://mobile-procurement/v1' },
      ],
    });

    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    const projectsService: SxmobileProjectsService = TestBed.inject(SxmobileProjectsService);
    expect(projectsService).toBeTruthy();
  });

  it('should get all of the projects', () => {
    const mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SxmobileProjectsService = TestBed.inject(SxmobileProjectsService);

    subject.getProjects(1, 1).subscribe();

    const request = httpTestingController.expectOne(`${mobileProcurementURI}/projects?PageNumber=1&PageSize=1`);
    expect(request.request.method).toEqual('GET');
  });

  it('should get all of the preset lists', () => {
    const mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SxmobileProjectsService = TestBed.inject(SxmobileProjectsService);

    subject.getPresetLists(1, 1).subscribe();

    const request = httpTestingController.expectOne(`${mobileProcurementURI}/presetlists?PageNumber=1&PageSize=1`);
    expect(request.request.method).toEqual('GET');
  });

  it('should get all of the  purchase lists', () => {
    const mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SxmobileProjectsService = TestBed.inject(SxmobileProjectsService);

    subject.getPurchaseLists(1, 1).subscribe();

    const request = httpTestingController.expectOne(`${mobileProcurementURI}/purchaselists?PageNumber=1&PageSize=1`);
    expect(request.request.method).toEqual('GET');
  });

  it('should get project by ID', () => {
    const mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SxmobileProjectsService = TestBed.inject(SxmobileProjectsService);

    subject.getProjectById('1').subscribe();

    const request = httpTestingController.expectOne(`${mobileProcurementURI}/projects/1`);
    expect(request.request.method).toEqual('GET');
  });

  it('should call the correct URL with observe: response', () => {
    const mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);

    const service: SxmobileProjectsService = TestBed.inject(SxmobileProjectsService);

    const projectId = '12345';
    const mockResponse: HttpResponse<ProcurementProject> = new HttpResponse({
      body: {
        id: '1',
        projectName: 'Westminster Building',
        managerName: 'Tom Green',
        formattedAddress: '123 A St. Beverly Hills, CA 90210',
        createdAt: new Date('01 July 2001').toDateString(),
        startDate: new Date('17 July 2001').toDateString(),
      },
    });

    service.getProjectById(projectId).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${mobileProcurementURI}/projects/${projectId}`);
    expect(req.request.method).toBe('GET');

    req.flush(mockResponse);
  });

  describe('getProducts', () => {
    let service: SxmobileProjectsService;
    let httpMock: HttpTestingController;
    let mobileProcurementURI: string;

    beforeEach(() => {
      service = TestBed.inject(SxmobileProjectsService);
      httpMock = TestBed.inject(HttpTestingController);
      mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);
    });

    afterEach(() => {
      httpMock.verify();
    });

    it('should make a POST request to search products with filters', () => {
      const mockListId = '123';
      const mockSearchText = 'test';
      const mockPageNumber = 1;
      const mockPageSize = 10;
      const mockIndustryType = IndustryType.M;
      const mockSortOrder = SortOrder.ASC;
      const mockCommodityFilters = ['commodity1'];
      const mockMaterialFilters = ['material1'];
      const mockSizeFilters = ['size1'];

      service
        .getProducts(
          mockSearchText,
          mockListId,
          mockPageNumber,
          mockPageSize,
          mockIndustryType,
          mockSortOrder,
          mockCommodityFilters,
          mockMaterialFilters,
          mockSizeFilters
        )
        .subscribe();

      const req = httpMock.expectOne(
        `${mobileProcurementURI}/lists/${mockListId}/searches?PageNumber=${mockPageNumber}&PageSize=${mockPageSize}`
      );

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        industryType: mockIndustryType,
        searchText: mockSearchText,
        filters: [
          { property: Property.C, values: mockCommodityFilters },
          { property: Property.M, values: mockMaterialFilters },
          { property: Property.S, values: mockSizeFilters },
        ],
        sortOrder: mockSortOrder,
        returnFacets: true,
      });

      req.flush({});
    });

    it('should send correct request without optional filters if they are empty', () => {
      const mockListId = '123';
      const mockSearchText = '';
      const mockPageNumber = 1;
      const mockPageSize = 10;
      const mockIndustryType = IndustryType.P;
      const mockSortOrder = SortOrder.DESC;

      service
        .getProducts(
          mockSearchText,
          mockListId,
          mockPageNumber,
          mockPageSize,
          mockIndustryType,
          mockSortOrder,
          [],
          [],
          []
        )
        .subscribe();

      const req = httpMock.expectOne(
        `${mobileProcurementURI}/lists/${mockListId}/searches?PageNumber=${mockPageNumber}&PageSize=${mockPageSize}`
      );

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        industryType: mockIndustryType,
        searchText: mockSearchText,
        filters: [],
        sortOrder: mockSortOrder,
        returnFacets: true,
      });

      req.flush({});
    });
  });

  describe('submitRequisition', () => {
    let service: SxmobileProjectsService;
    let httpMock: HttpTestingController;
    let mobileProcurementURI: string;
    const mockRequisitionPayload: CreateRequisitionRequest = {
      projectId: '1',
      requisitionName: 'test requisition name',
      items: MOCK_PURCHASE_LIST_ITEMS,
      needByDate: new Date().toISOString(),
      comment: 'test comment',
    };

    beforeEach(() => {
      service = TestBed.inject(SxmobileProjectsService);
      httpMock = TestBed.inject(HttpTestingController);
      mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);
    });

    afterEach(() => {
      httpMock.verify();
    });

    it('should call submit requisition endpoint', () => {
      service.submitRequisition(mockRequisitionPayload).subscribe();

      const req = httpMock.expectOne(`${mobileProcurementURI}/requisitions`);

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockRequisitionPayload);

      req.flush({});
    });
  });

  it('should get requisitions', () => {
    const mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SxmobileProjectsService = TestBed.inject(SxmobileProjectsService);

    subject.getRequisitions(1, 1, RequisitionStatuses.Submitted).subscribe();

    const request = httpTestingController.expectOne(
      `${mobileProcurementURI}/requisitions?PageNumber=1&PageSize=1&status=Submitted`
    );
    expect(request.request.method).toEqual('GET');
  });
});
