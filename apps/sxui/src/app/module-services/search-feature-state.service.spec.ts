import { TestBed } from '@angular/core/testing';
import { hot } from 'jasmine-marbles/es6';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import {EMPTY, of} from 'rxjs';
import { SearchFeatureStateService } from './search-feature-state.service';
import { TRANSLOCO_CONFIG, TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
import { DiscoveryDataAccessConfig } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { featureScopeName } from 'libs/sxui/manage-contractors/feature/src/lib/transloco.scope';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import {CompanySettings} from "@hcworkspace/data-models/estimate-models";
import {provideMockStore} from "@ngrx/store/testing";
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { BomLineInterface } from '@hcworkspace/sxui/search/feature';
import { MockService } from 'ng-mocks';
import { BomsService } from '@hcworkspace/sxui/procurement-projects/feature';

describe('Service: SearchStateService', () => {
  const config: DiscoveryDataAccessConfig = <any>{};
  let mockBom: BomModel;
  let mockProject: ProjectResponse;
  let mockBoms: Paginated<BomModel>;
  let mockNewBomLine: BomLineInterface;

  beforeEach(() => {
    const LicenseFacadeStub = <any>{
      featureFlagData$: EMPTY,
    };

    const appSettingsFacadeStub = <ApplicationSettingsFacade>{
      applicationSettings$: of(<CompanySettings>{}),
    };

    const projectFacadeStub = MockService(SxuiProjectsFacade, {
      selectedBom$: EMPTY,
      selectedProject$: EMPTY,
      isLoadBomsFailure$: EMPTY,
      isAddNewBomLinesSuccess$: EMPTY,
      isAddNewBomLinesFailure$: EMPTY,
      isAddNewBomSuccess$: EMPTY,
      isAddNewBomFailure$: EMPTY,
      searchOpenedFromBomPage$: EMPTY,
      boms$: EMPTY,
      allUserProjects$: EMPTY,

      selectProject: () => {},
      bomSelected: () => {},
      openSearchPageFromBomItem: () => {},
      addNewBom: () => {},
      addNewBomLines: () => {}
    });

    mockBom = {
      id: 'id-1',
      projectId: 'project-id',
      name: 'name',
      description: 'description',
      applicationName: 'application-name',
      createDate: new Date(),
      createdBy: 'createdBy',
      lastUpdatedDate: new Date(),
    } as BomModel;

    mockBoms = {
      items: [mockBom],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100
    } as Paginated<BomModel>;

    mockProject = {
      id: 'id',
      name: 'name',
      size: 1,
      filesCount: 10,
      usersCount: 2,
      description: 'description'
    } as ProjectResponse;

    mockNewBomLine = {
      Description: 'descripstion',
      Catalog: 'catalog',
      ManufacturerName: 'manufacturer',
      PriceQuantity: 1,
      ProductType: 'type',
      Size: '123',
    } as BomLineInterface;

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, HttpClientTestingModule],
      providers: [
        SearchFeatureStateService,
        provideMockStore({}),
        { provide: LicenseFacade, useFactory: () => LicenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: SxuiProjectsFacade, useFactory: () => projectFacadeStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DiscoveryDataAccessConfig, useFactory: () => config }
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SearchFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('isSearchItemEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { SX_SearchItemForBoms: value } });
        const subject = TestBed.inject(SearchFeatureStateService);
        expect(subject.isSearchItemEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('selectedBom$', () => {
    it('should provide the selectedBom$', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedBom$ = of(mockBom);

      const emits = [];
      const subject = TestBed.inject(SearchFeatureStateService);

      subject.selectedBom$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(mockBom);
    });

    it('should provide undefined selectedBom$ when selectedBom is undefined', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedBom$ = of(undefined);

      const emits = [];
      const subject = TestBed.inject(SearchFeatureStateService);

      subject.selectedBom$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(undefined);
    });
  });

  describe('selectedProject$', () => {
    it('should provide the selectedProject$', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of(mockProject);

      const emits = [];
      const subject = TestBed.inject(SearchFeatureStateService);

      subject.selectedProject$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(mockProject);
    });

    it('should provide undefined selectedProject$ when selectedProject is undefined', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of(undefined);

      const emits = [];
      const subject = TestBed.inject(SearchFeatureStateService);

      subject.selectedProject$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(undefined);
    });
  });

  describe('Bom Lines', () => {
    it('should return success status if new bom line added successfully', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      projectFacade.isAddNewBomLinesSuccess$ = of(<any> true);

      const subject = TestBed.inject(SearchFeatureStateService);
      const emits = [];
      subject.isAddNewBomLinesSuccess$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(true);
    });

    it('should return failure status if new bom line was not added successfully', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      projectFacade.isAddNewBomLinesFailure$ = of(<any> true);

      const subject = TestBed.inject(SearchFeatureStateService);
      const emits = [];
      subject.isAddNewBomLinesFailure$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(true);
    });
  });

  describe('Boms', () => {
    it('should return success status if new bom added successfully', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      projectFacade.isAddNewBomSuccess$ = of(<any> true);

      const subject = TestBed.inject(SearchFeatureStateService);
      const emits = [];
      subject.isAddNewBomSuccess$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(true);
    });

    it('should return failure status if new bom was not added successfully', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      projectFacade.isAddNewBomFailure$ = of(<any> true);

      const subject = TestBed.inject(SearchFeatureStateService);
      const emits = [];
      subject.isAddNewBomFailure$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(true);
    });

    it('should return failure status if boms were not loaded successfully', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      projectFacade.isLoadBomsFailure$ = of(<any> true);

      const subject = TestBed.inject(SearchFeatureStateService);
      const emits = [];
      subject.isLoadBomsFailure$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(true);
    });

    it('should provide the right boms$', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      projectFacade.boms$ = of(mockBoms);

      const emits = [];
      const subject = TestBed.inject(SearchFeatureStateService);

      subject.boms$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(mockBoms);
    });
  });

  describe('searchOpenedFromBomPage$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) to searchOpenedFromBomPage`, () => {
        const projectFacade = TestBed.inject(SxuiProjectsFacade);
        projectFacade.searchOpenedFromBomPage$ = of(<any>value);

        const subject = TestBed.inject(SearchFeatureStateService);
        const emits = [];
        subject.searchOpenedFromBomPage$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(value);
      })
    );
  });

  describe('allUserProjects$', () => {
    it('should provide the allUserProjects$', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      projectFacade.allUserProjects$ = of([mockProject]);

      const emits = [];
      const subject = TestBed.inject(SearchFeatureStateService);

      subject.allUserProjects$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual([mockProject]);
    });

    it('should provide empty list when allUserProjects is empty', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      projectFacade.allUserProjects$ = of([]);

      const emits = [];
      const subject = TestBed.inject(SearchFeatureStateService);

      subject.allUserProjects$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual([]);
    });
  });

  describe('selectProject', () => {
    it('should select the project', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectFacade, 'selectProject');

      const subject = TestBed.inject(SearchFeatureStateService);
      subject.selectProject('id');

      expect(projectFacade.selectProject).toHaveBeenCalledWith('id');
    });
  });

  describe('bomSelected', () => {
    it('should select the bom', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectFacade, 'bomSelected');

      const subject = TestBed.inject(SearchFeatureStateService);
      subject.bomSelected(mockBom);

      expect(projectFacade.bomSelected).toHaveBeenCalledWith(mockBom);
    });
  });

  describe('openSearchPageFromBomItem', () => {
    it('should open search page from bom item page', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectFacade, 'openSearchPageFromBomItem');

      const subject = TestBed.inject(SearchFeatureStateService);
      subject.openSearchPageFromBomItem(true);

      expect(projectFacade.openSearchPageFromBomItem).toHaveBeenCalledWith(true);
    });
  });

  describe('addNewBom', () => {
    it('should add new bom to an existing project', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectFacade, 'addNewBom');

      const subject = TestBed.inject(SearchFeatureStateService);
      subject.addNewBom(mockBom);

      expect(projectFacade.addNewBom).toHaveBeenCalledWith(mockBom);
    });
  });

  describe('addNewBomLines', () => {
    it('should add new bom line to an existing bom', () => {
      const projectFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectFacade, 'addNewBomLines');

      const subject = TestBed.inject(SearchFeatureStateService);
      subject.addNewBomLines('bomId', [mockNewBomLine]);

      expect(projectFacade.addNewBomLines).toHaveBeenCalledWith('bomId', [mockNewBomLine]);
    });
  });

  describe('loadAllBoms', () => {
    it('should loaded all boms for a specific project', () => {
      const bomsService = TestBed.inject(BomsService);
      spyOn(bomsService, 'loadAllBoms');

      const subject = TestBed.inject(SearchFeatureStateService);
      subject.loadAllBoms('projectId');

      expect(bomsService.loadAllBoms).toHaveBeenCalledWith('projectId');
    });
  });
});
