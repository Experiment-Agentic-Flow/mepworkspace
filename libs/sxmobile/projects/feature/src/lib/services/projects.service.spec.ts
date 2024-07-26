import { HttpClientTestingModule } from "@angular/common/http/testing";
import { TestBed, fakeAsync, tick } from "@angular/core/testing";
import { MockService } from "ng-mocks";
import { EMPTY, of } from "rxjs";
import { ProjectsService } from "./projects.service";
import { Paginated } from "@hcworkspace/sxmobile/projects/model";
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { ProcurementProject } from "@hcworkspace/sxmobile/projects/model";

describe('ProjectsService', () => {
  const projectsFacadeStub = {
    allUserProjects$: EMPTY,
    loadProjects() {},
    refreshProjects() {}
  };

  const mockProject1 = {
    id: '1',
    projectName: 'Westminster Building',
    managerName: 'Tom Green',
    formattedAddress: '123 A St. Beverly Hills, CA 90210',
    createdAt: new Date('01 July 2001').toDateString(),
    startDate: new Date('17 July 2001').toDateString(),
  };

  const mockProject2 = {
    id: '2',
    projectName: 'Children’s Hospital #223',
    managerName: 'Tom Green',
    formattedAddress: '123 Hospital ln., Cambridge, AL, 89098',
    createdAt: new Date('01 July 2001').toDateString(),
    startDate: new Date('17 July 2001').toDateString(),
  };

  const mockProjects = {
    itemCount: 2,
    items: [
      mockProject1,
      mockProject2
  ] as ProcurementProject[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 2,
    totalPages: 1
  } as Paginated<ProcurementProject>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ProjectsService,
        { provide: SxmobileProjectsFacade, useFactory: () => MockService(SxmobileProjectsFacade, projectsFacadeStub) },
      ],
    });
  });

  it('should be created', () => {
    const service: ProjectsService = TestBed.inject(ProjectsService);
    expect(service).toBeTruthy();
  });

  it('should get projects from server, only one page', fakeAsync(() => {
    const service: ProjectsService = TestBed.inject(ProjectsService);
    const sxmobileProjectsFacade = TestBed.inject(SxmobileProjectsFacade);

    sxmobileProjectsFacade.allUserProjects$ = of(mockProjects);
    jest.spyOn(sxmobileProjectsFacade, 'loadProjects');
    jest.spyOn(sxmobileProjectsFacade, 'refreshProjects');

    let result = undefined;
    service.loadAllProjects().then((projects) => result = projects);

    tick(100);

    expect(sxmobileProjectsFacade.loadProjects).toHaveBeenCalled();
    expect(sxmobileProjectsFacade.refreshProjects).toHaveBeenCalled();
  }));

  it('should get projects from server, multiple pages', fakeAsync(() => {
    const service: ProjectsService = TestBed.inject(ProjectsService);
    const sxmobileProjectsFacade = TestBed.inject(SxmobileProjectsFacade);

    jest.spyOn(sxmobileProjectsFacade, 'loadProjects');
    jest.spyOn(sxmobileProjectsFacade, 'refreshProjects');

    mockProjects.totalPages = 2;
    sxmobileProjectsFacade.allUserProjects$ = of(mockProjects);

    let result = undefined;
    service.loadAllProjects().then((projects) => result = projects);

    tick(100);

    expect(sxmobileProjectsFacade.loadProjects).toHaveBeenCalled();
    expect(sxmobileProjectsFacade.refreshProjects).toHaveBeenCalled();
  }));
});
