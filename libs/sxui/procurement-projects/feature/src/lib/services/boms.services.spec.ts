import { HttpClientTestingModule } from "@angular/common/http/testing";
import { TestBed, fakeAsync, tick } from "@angular/core/testing";
import { SxuiProjectsFacade } from "@hcworkspace/sxui/procurement-projects/data-access";
import { MockService } from "ng-mocks";
import { EMPTY, of } from "rxjs";
import { BomsService } from '@hcworkspace/sxui/procurement-projects/feature';
import { BomModel } from "@hcworkspace/sxui/procurement-projects/model";
import { Paginated } from "@hcworkspace/shared/content/distributor/management/model";

describe('BomService', () => {
  const projectsFacadeStub = {
    boms$: EMPTY,
    loadBoms() {},
    refreshBoms() {}
  };

  const mockBom1 = {
    id: '1',
    name: 'test BOM',
    description: 'Description of the test BOM',
    applicationName: 'MEP',
    createDate: new Date(),
    createdBy: 'John',
    lastUpdatedDate: new Date(),
    projectId: 'id',
  } as BomModel;

  const mockBom2 = {
    id: '2',
    name: 'BOM 1234',
    description: 'wonderful serenity',
    applicationName: 'MEP',
    createDate: new Date(),
    createdBy: 'Caroline',
    lastUpdatedDate: new Date(),
    projectId: 'id',
  } as BomModel;

  const mockBoms = {
    itemCount: 2,
    items: [
      mockBom1,
      mockBom2
  ] as BomModel[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 2,
    totalPages: 1
  } as Paginated<BomModel>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        BomsService,
        { provide: SxuiProjectsFacade, useFactory: () => MockService(SxuiProjectsFacade, projectsFacadeStub) },
      ],
    });
  });

  it('should be created', () => {
    const service: BomsService = TestBed.inject(BomsService);
    expect(service).toBeTruthy();
  });

  it('should get boms from server, only one page', fakeAsync(() => {
    const service: BomsService = TestBed.inject(BomsService);
    const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);

    sxuiProjectsFacade.boms$ = of(mockBoms);
    spyOn(sxuiProjectsFacade, 'loadBoms');
    spyOn(sxuiProjectsFacade, 'refreshBoms');

    let result = undefined;
    service.loadAllBoms('projectId').then((boms) => result = boms);

    tick(100);

    expect(sxuiProjectsFacade.loadBoms).toHaveBeenCalled();
    expect(sxuiProjectsFacade.refreshBoms).toHaveBeenCalled();
  }));

  it('should get boms from server, multiple pages', fakeAsync(() => {
    const service: BomsService = TestBed.inject(BomsService);
    const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);

    spyOn(sxuiProjectsFacade, 'loadBoms');
    spyOn(sxuiProjectsFacade, 'refreshBoms');

    mockBoms.totalPages = 2;
    sxuiProjectsFacade.boms$ = of(mockBoms);

    let result = undefined;
    service.loadAllBoms('projectId').then((boms) => result = boms);

    tick(100);

    expect(sxuiProjectsFacade.loadBoms).toHaveBeenCalled();
    expect(sxuiProjectsFacade.refreshBoms).toHaveBeenCalled();
  }));
});
