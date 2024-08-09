import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ProjectsService } from './projects.service';
import { Paginated, PresetList, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';

describe('ProjectsService', () => {
  const projectsFacadeStub = {
    allUserProjects$: EMPTY,
    loadProjects() {},
    refreshProjects() {},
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
    items: [mockProject1, mockProject2] as ProcurementProject[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 2,
    totalPages: 1,
  } as Paginated<ProcurementProject>;

  const presetLists: PresetList[] = [
    {
      id: '1',
      name: 'Office Supplies',
      updatedAt: '2024-07-25T10:00:00Z',
      ownerName: 'Alice Johnson',
      itemCount: 15,
    },
    {
      id: '2',
      name: 'Kitchen Appliances',
      updatedAt: '2024-07-25T11:00:00Z',
      ownerName: 'Bob Smith',
      itemCount: 8,
    },
  ];

  const purchaseLists: PurchaseList[] = [
    {
      id: '1',
      name: 'Office Supplies',
      updatedAt: '2024-07-25T10:00:00Z',
      ownerName: 'Alice Johnson',
      itemCount: 15,
      description: 'test',
    },
    {
      id: '2',
      name: 'Kitchen Appliances',
      updatedAt: '2024-07-25T11:00:00Z',
      ownerName: 'Bob Smith',
      itemCount: 8,
      description: 'test',
    },
  ];

  const mockPresetLists = {
    itemCount: 2,
    items: [...presetLists] as PresetList[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 2,
    totalPages: 1,
  } as Paginated<PresetList>;

  const mockPurchaseLists = {
    itemCount: 2,
    items: [...purchaseLists] as PurchaseList[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 2,
    totalPages: 1,
  } as Paginated<PurchaseList>;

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
    service.loadAllProjects().then((projects) => (result = projects));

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
    service.loadAllProjects().then((projects) => (result = projects));

    tick(100);

    expect(sxmobileProjectsFacade.loadProjects).toHaveBeenCalled();
    expect(sxmobileProjectsFacade.refreshProjects).toHaveBeenCalled();
  }));

  it('should get preset lists from server, only one page', fakeAsync(() => {
    const service: ProjectsService = TestBed.inject(ProjectsService);
    const sxmobileProjectsFacade = TestBed.inject(SxmobileProjectsFacade);

    sxmobileProjectsFacade.allPresetLists$ = of(mockPresetLists);
    jest.spyOn(sxmobileProjectsFacade, 'loadPresetLists');
    jest.spyOn(sxmobileProjectsFacade, 'refreshPresetLists');

    let result = undefined;
    service.loadAllPresetLists().then((presetLists) => (result = presetLists));

    tick(100);

    expect(sxmobileProjectsFacade.loadPresetLists).toHaveBeenCalled();
    expect(sxmobileProjectsFacade.refreshPresetLists).toHaveBeenCalled();
  }));

  it('should get preset lists from server, multiple pages', fakeAsync(() => {
    const service: ProjectsService = TestBed.inject(ProjectsService);
    const sxmobileProjectsFacade = TestBed.inject(SxmobileProjectsFacade);

    jest.spyOn(sxmobileProjectsFacade, 'loadPresetLists');
    jest.spyOn(sxmobileProjectsFacade, 'refreshPresetLists');

    mockPresetLists.totalPages = 2;
    sxmobileProjectsFacade.allPresetLists$ = of(mockPresetLists);

    let result = undefined;
    service.loadAllPresetLists().then((presetLists) => (result = presetLists));

    tick(100);

    expect(sxmobileProjectsFacade.loadPresetLists).toHaveBeenCalled();
    expect(sxmobileProjectsFacade.refreshPresetLists).toHaveBeenCalled();
  }));

  it('should get purchase lists from server, only one page', fakeAsync(() => {
    const service: ProjectsService = TestBed.inject(ProjectsService);
    const sxmobileProjectsFacade = TestBed.inject(SxmobileProjectsFacade);

    sxmobileProjectsFacade.allPurchaseLists$ = of(mockPurchaseLists);
    jest.spyOn(sxmobileProjectsFacade, 'loadPurchaseLists');
    jest.spyOn(sxmobileProjectsFacade, 'refreshPurchaseLists');

    let result = undefined;
    service.loadAllPurchaseLists().then((purchaseLists) => (result = purchaseLists));

    tick(100);

    expect(sxmobileProjectsFacade.loadPurchaseLists).toHaveBeenCalled();
    expect(sxmobileProjectsFacade.refreshPurchaseLists).toHaveBeenCalled();
  }));

  it('should get purchase lists from server, multiple pages', fakeAsync(() => {
    const service: ProjectsService = TestBed.inject(ProjectsService);
    const sxmobileProjectsFacade = TestBed.inject(SxmobileProjectsFacade);

    jest.spyOn(sxmobileProjectsFacade, 'loadPurchaseLists');
    jest.spyOn(sxmobileProjectsFacade, 'refreshPurchaseLists');

    mockPurchaseLists.totalPages = 2;
    sxmobileProjectsFacade.allPurchaseLists$ = of(mockPurchaseLists);

    let result = undefined;
    service.loadAllPurchaseLists().then((purchaseLists) => (result = purchaseLists));

    tick(100);

    expect(sxmobileProjectsFacade.loadPurchaseLists).toHaveBeenCalled();
    expect(sxmobileProjectsFacade.refreshPurchaseLists).toHaveBeenCalled();
  }));
});
