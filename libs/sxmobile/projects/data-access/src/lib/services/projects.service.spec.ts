import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SxmobileProjectsService } from './projects.service';
import { MockModule } from 'ng-mocks';
import { SxmobileProjectsDataAccessModule } from '@hcworkspace/sxmobile/projects/data-access';
import { MOBILE_PROCUREMENT_BASE_URI } from '@hcworkspace/sxmobile/projects/tokens';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { HttpResponse } from '@angular/common/http';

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
});
