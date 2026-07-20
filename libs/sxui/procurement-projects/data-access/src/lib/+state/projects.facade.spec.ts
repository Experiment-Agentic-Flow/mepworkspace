import { ProjectsActions, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { TestBed } from '@angular/core/testing';
import {
  AddNewBomModel,
  BomLineInterface,
  BomLineResponse,
  BomModel,
  CrossReference,
  ErpProjectResponse,
  JobContentsSource,
  OrderLineModel,
  Pricing,
  Product,
  Supplier,
  UpdateBomLineRequest,
  WorkBreakDown,
  Paginated,
  BatchResponse,
  BatchDeleteRequest,
  RefreshItemPriceView,
  RefreshItemPricesRequest,
} from '@hcworkspace/sxui/procurement-projects/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of, ReplaySubject } from 'rxjs';
import * as SxuiProjectsActions from './projects.actions';
import { SxuiProjectsFacade } from './projects.facade';
import { ProjectsPartialState } from './projects.reducer';
import { projectsQuery } from './projects.selectors';
import { MockService } from 'ng-mocks';
import { provideMockActions } from '@ngrx/effects/testing';

describe('ProjectsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<ProjectsPartialState>;
  let projectsService: ProjectsService;
  let mockErpProjectsResponse: Paginated<ErpProjectResponse>;
  let mockBomLine: BomLineResponse;
  let mockBomLines: Paginated<BomLineResponse>;
  let mockBom1, mockBom2: BomModel;
  let mockBoms: Paginated<BomModel>;
  let mockBomLinesBatch: BatchResponse<BomLineResponse>;

  beforeEach(() => {
    projectsService = MockService(ProjectsService);

    mockBom1 = {
      id: '1',
      name: 'test BOM',
      description: 'Description of the test BOM',
      applicationName: 'MEP',
      createDate: new Date(),
      createdBy: 'John',
      lastUpdatedDate: new Date(),
      projectId: 'id',
    } as BomModel;

    mockBom2 = {
      id: '2',
      name: 'BOM 1234',
      description: 'wonderful serenity',
      applicationName: 'MEP',
      createDate: new Date(),
      createdBy: 'Caroline',
      lastUpdatedDate: new Date(),
      projectId: 'id',
    } as BomModel;

    mockBoms = {
      itemCount: 2,
      items: [mockBom1, mockBom2] as BomModel[],
      pageNumber: 1,
      pageSize: 1,
      totalItems: 2,
      totalPages: 1,
    } as Paginated<BomModel>;

    mockErpProjectsResponse = {
      itemCount: 2,
      items: [
        {
          id: 'erpProjectId-1',
          name: 'erpProjectName-1',
          erpJobCode: 'erpProjectCode-1',
        },
        {
          id: 'erpProjectId-2',
          name: 'erpProjectName-2',
          erpJobCode: 'erpProjectCode-2',
        },
      ] as ErpProjectResponse[],
      pageNumber: 1,
      pageSize: 2,
      totalItems: 2,
      totalPages: 1,
    } as Paginated<ErpProjectResponse>;

    mockBomLine = {
      id: 'id',
      catalog: 'catalog-1',
      bomId: 'bomId',
      lastUpdatedDate: new Date(),
      orderLines: [
        {
          id: 'orderLine-id',
          isDeleted: false,
          orderId: 'order-id',
          quantity: 1,
        } as OrderLineModel,
      ] as OrderLineModel[],
      pricing: {
        uomQuantity: 1,
        sourcePrice: 10,
        supplierPrice: 1000,
        unitPrice: 1000,
      } as Pricing,
      product: {
        description: 'description',
        manufacturerName: 'manufacturer-name',
        type: 'type',
        size: 'size',
      } as Product,
      quantity: 20,
      references: [
        {
          source: 'source',
          identifier: 'identifier',
        } as CrossReference,
      ] as CrossReference[],
      supplier: {
        id: 'supplier-id',
        name: 'supplier-name',
        accountNumber: 'account-number',
      } as Supplier,
      workBreakdown: {
        phase: 'phase',
        costCode: 'costCode',
      } as WorkBreakDown,
    } as BomLineResponse;

    mockBomLines = {
      itemCount: 2,
      items: [mockBomLine] as BomLineResponse[],
      pageNumber: 1,
      pageSize: 1,
      totalItems: 1,
      totalPages: 1,
    } as Paginated<BomLineResponse>;

    mockBomLinesBatch = {
      requestCount: 1,
      missingCount: 0,
      itemCount: 1,
      items: [
        {
          identifier: mockBomLine.id,
          item: mockBomLine,
        },
      ],
    } as BatchResponse<BomLineResponse>;

    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        SxuiProjectsFacade,
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: ProjectsService, useValue: projectsService },
      ],
    });

    store = TestBed.inject(Store) as MockStore<ProjectsPartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(SxuiProjectsFacade);
    expect(projectsFacade).toBeTruthy();
  });

  describe('bomLines$', () => {
    it('should return list of bomLines', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === projectsQuery.getBomLines) {
          return of(mockBomLines);
        }
        return EMPTY;
      });

      const facade = TestBed.inject(SxuiProjectsFacade);
      let bomLines: Paginated<BomLineResponse>;
      facade.bomLines$.subscribe((response) => (bomLines = response));

      expect(bomLines).toEqual(mockBomLines);
    });
  });

  describe('BOMs', () => {
    it('should dispatch an action to load BOMs with default pageNumber and pageSize', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);

      subject.loadBoms('id');

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.loadBoms({ projectId: 'id', pageNumber: 1, pageSize: 100 })
      );
    });

    it('should dispatch an action to load BOMs with custom pageNumber and pageSize', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);

      subject.loadBoms(undefined, 2, 20);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.loadBoms({ projectId: '', pageNumber: 2, pageSize: 20 })
      );
    });

    it('should return list of BOMs', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === projectsQuery.getBoms) {
          return of(mockBoms);
        }
        return EMPTY;
      });
      const facade = TestBed.inject(SxuiProjectsFacade);
      let expectedBoms = undefined;

      facade.boms$.subscribe((boms) => (expectedBoms = boms));

      expect(expectedBoms).toEqual(mockBoms);
    });
  });

  describe('refreshBoms', () => {
    it('should dispatch an action to refresh boms from state', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(SxuiProjectsFacade);
      subject.refreshBoms();

      expect(storeMock.dispatch).toHaveBeenCalledWith(SxuiProjectsActions.refreshBoms());
    });
  });

  describe('BOM', () => {
    it('should dispatch an action to load bom', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);

      subject.loadBom('id');

      expect(storeMock.dispatch).toHaveBeenCalledWith(SxuiProjectsActions.loadBom({ bomId: 'id' }));
    });

    it('should return a bom', () => {
      const bom = {
        name: 'test BOM',
        description: 'Description of the test BOM',
        applicationName: 'MEP',
        createDate: new Date(),
        createdBy: 'John',
        lastUpdatedDate: new Date(),
        projectId: null,
      } as BomModel;

      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === projectsQuery.getBom) {
          return of(bom);
        }
        return EMPTY;
      });
      const facade = TestBed.inject(SxuiProjectsFacade);
      let expectedBom = null;

      facade.bom$.subscribe((bom) => (expectedBom = bom));

      expect(expectedBom).toEqual(bom);
    });
  });

  describe('getProject', () => {
    it('should dispatch an action to getProject', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);
      subject.getProject('projectId');

      expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.getProject('projectId'));
    });
  });

  describe('loadBomLines', () => {
    it('should dispatch an action to loadBomLines', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);
      subject.loadBomLines('bomId', 1, 1);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.loadBomLines({ bomId: 'bomId', pageNumber: 1, pageSize: 1 })
      );
    });
  });

  describe('loadBomLinesBatch', () => {
    it('should dispatch an action to loadBomLinesBatch', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);
      subject.loadBomLinesBatch({ bomLineIds: ['id-1'] });

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.loadBomLinesBatch({ request: { bomLineIds: ['id-1'] } })
      );
    });
  });

  describe('updateBomLine', () => {
    it('should dispatch an action to updateBomLine', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);
      const operations = [{ op: 'add', path: '/costCode', value: '123' }] as UpdateBomLineRequest[];
      subject.updateBomLine('bomLineId', operations);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.updateBomLine({
          bomLineId: 'bomLineId',
          operations: [{ op: 'add', path: '/costCode', value: '123' }] as UpdateBomLineRequest[],
        })
      );
    });
  });

  describe('selectedBomLines', () => {
    it('should dispatch an action to selectedBomLines', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(SxuiProjectsFacade);
      subject.selectedBomLines([mockBomLine]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.selectedBomLines({ selectedBomLines: [mockBomLine] })
      );
    });
  });

  describe('selectedBoms', () => {
    it('should dispatch an action to selectedBoms', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(SxuiProjectsFacade);
      subject.selectedBoms([mockBom1, mockBom2]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.selectedBoms({ selectedBoms: [mockBom1, mockBom2] })
      );
    });
  });

  describe('addNewBomLines', () => {
    it('should dispatch an action to addNewBomLines', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);
      const mapped = {
        Description: 'itemDescription',
        Catalog: 'Catalog',
        ManufacturerName: 'ManufacturerName',
        PriceQuantity: 123,
        ProductType: 'ProductType',
        Size: 'Size',
        CrossReferences: [
          {
            source: 'Topaz',
            identifier: '123',
          },
          {
            source: 'Topaz',
            identifier: '123',
          },
        ],
      } as BomLineInterface;

      subject.addNewBomLines('bomId', [mapped]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.addNewBomLines({ bomId: 'bomId', value: [mapped] })
      );
    });
  });

  describe('deleteBomLines', () => {
    it('should dispatch an action to deleteBomLines', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);

      subject.deleteBomLines({ Ids: ['bom-line-id-1', 'bom-line-id-2'] });

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.deleteBomLines({ operation: { Ids: ['bom-line-id-1', 'bom-line-id-2'] } })
      );
    });
  });

  describe('Selected BOM', () => {
    it('should dispatch an action that BOM was selected', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);
      const selectedBom = { name: 'selectedBom' } as any;
      subject.bomSelected(selectedBom);

      expect(storeMock.dispatch).toHaveBeenCalledWith(SxuiProjectsActions.bomSelected(selectedBom));
    });

    it('should expose the currently selected BOM state', () => {
      const selectedBom = { name: 'selectedBom' } as any;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(projectsQuery.getSelectedBom, selectedBom);

      const subject = TestBed.inject(SxuiProjectsFacade);

      const emits = [];
      subject.selectedBom$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(selectedBom);
    });
  });

  describe('BOM unloaded', () => {
    it('should dispatch an action that BOM was unloaded', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(SxuiProjectsFacade);

      subject.bomUnloaded();

      expect(storeMock.dispatch).toHaveBeenCalledWith(SxuiProjectsActions.bomUnloaded());
    });
  });

  describe('loadErpRegistrations', () => {
    it('should dispatch an action to load erpRegistrations', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);
      subject.loadErpRegistrations('distributorId', 'queryType');

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.loadErpRegistrations('distributorId', 'queryType')
      );
    });
  });

  describe('ErpProjects', () => {
    it('should dispatch an action to load erpProjects with provided pageNumber and pageSize', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(SxuiProjectsFacade);
      subject.loadErpProjects(1, 2);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.loadErpProjects({ pageNumber: 1, pageSize: 2 })
      );
    });

    it('should dispatch an action to load erpProjects with default pageNumber and pageSize', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(SxuiProjectsFacade);
      subject.loadErpProjects();

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.loadErpProjects({ pageNumber: 1, pageSize: 100 })
      );
    });

    it('should return erpProjectsResponse', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === projectsQuery.getErpProjects) {
          return of(mockErpProjectsResponse);
        }
        return EMPTY;
      });
      const facade = TestBed.inject(SxuiProjectsFacade);
      let expectedErpProjects: Paginated<ErpProjectResponse> = undefined;

      facade.erpProjects$.subscribe((erpProjects) => (expectedErpProjects = erpProjects));

      expect(expectedErpProjects).toEqual(mockErpProjectsResponse);
    });
  });

  describe('createBomDefinitions', () => {
    it('should dispatch an action to create Bom definition and upload file', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);
      subject.createBomDefinition(
        {
          createdByName: '',
          sourceId: '',
          applicationName: '',
          projectId: '',
          description: '',
          name: '',
          costCode: '',
        },
        new File([], ''),
        JobContentsSource.Estimation
      );

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.createBomDefinition(
          {
            createdByName: '',
            sourceId: '',
            applicationName: '',
            projectId: '',
            description: '',
            name: '',
            costCode: '',
          },
          new File([], ''),
          JobContentsSource.Estimation
        )
      );
    });
  });

  describe('isCreatedBomDefinitionFailure$', () => {
    it('should capture BOM definition created failure action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isCreatedBomDefinitionFailure$.subscribe((success) => emits.push(success));

      actions$.next(SxuiProjectsActions.createBomDefinitionFailed({ errorMessage: 'error' }));

      expect(emits[0]).toEqual(SxuiProjectsActions.createBomDefinitionFailed({ errorMessage: 'error' }));
    });
  });

  describe('isCreatedBomDefinitionSuccess$', () => {
    it('should capture BOM definition created success action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isCreatedBomDefinitionSuccess$.subscribe((bomDefinitionId) => emits.push(bomDefinitionId));

      actions$.next(SxuiProjectsActions.createBomDefinitionSuccess({ bomDefinitionId: 'id' }));

      expect(emits[0]).toEqual(SxuiProjectsActions.createBomDefinitionSuccess({ bomDefinitionId: 'id' }));
    });
  });

  describe('isLoadBomLinesSuccess$', () => {
    it('should capture BOM load success action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isLoadBomLinesSuccess$.subscribe((success) => emits.push(success));

      actions$.next(SxuiProjectsActions.loadBomLinesSuccess({ bomLines: mockBomLines }));

      expect(emits[0]).toEqual(SxuiProjectsActions.loadBomLinesSuccess({ bomLines: mockBomLines }));
    });
  });

  describe('isLoadBomLinesFailure$', () => {
    it('should capture BOM load failure action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isLoadBomLinesFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(SxuiProjectsActions.loadBomLinesFailure({ errorMessage: 'error' }));

      expect(emits[0]).toEqual(SxuiProjectsActions.loadBomLinesFailure({ errorMessage: 'error' }));
    });
  });

  describe('isLoadBomLinesBatchSuccess$', () => {
    it('should capture BOM load success action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isLoadBomLinesBatchSuccess$.subscribe((success) => emits.push(success));

      actions$.next(SxuiProjectsActions.loadBomLinesBatchSuccess({ batchResponse: mockBomLinesBatch }));

      expect(emits[0]).toEqual(SxuiProjectsActions.loadBomLinesBatchSuccess({ batchResponse: mockBomLinesBatch }));
    });
  });

  describe('isLoadBomLinesBatchFailure$', () => {
    it('should capture BOM load failure action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isLoadBomLinesBatchFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(SxuiProjectsActions.loadBomLinesBatchFailure({ errorMessage: 'error' }));

      expect(emits[0]).toEqual(SxuiProjectsActions.loadBomLinesBatchFailure({ errorMessage: 'error' }));
    });
  });

  describe('isUpdatedBomLineSuccess$', () => {
    it('should capture BOM updated success action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isUpdatedBomLineSuccess$.subscribe((success) => emits.push(success));

      actions$.next(SxuiProjectsActions.updateBomLineSuccess());

      expect(emits[0]).toEqual(SxuiProjectsActions.updateBomLineSuccess());
    });
  });

  describe('isUpdatedBomLineFailure$', () => {
    it('should capture BOM update failure action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isUpdatedBomLineFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(SxuiProjectsActions.updateBomLineFailure({ errorMessage: 'error' }));

      expect(emits[0]).toEqual(SxuiProjectsActions.updateBomLineFailure({ errorMessage: 'error' }));
    });
  });

  describe('isAddNewBomLinesSuccess$', () => {
    it('should capture add new bom lines success action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isAddNewBomLinesSuccess$.subscribe((success) => emits.push(success));

      actions$.next(SxuiProjectsActions.addNewBomLinesSuccess());

      expect(emits[0]).toEqual(SxuiProjectsActions.addNewBomLinesSuccess());
    });
  });

  describe('isAddNewBomLinesFailure$', () => {
    it('should capture add new bom lines failure action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isAddNewBomLinesFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(SxuiProjectsActions.addNewBomLinesFailure({ errorMessage: 'error' }));

      expect(emits[0]).toEqual(SxuiProjectsActions.addNewBomLinesFailure({ errorMessage: 'error' }));
    });
  });

  describe('isLoadBomsFailure$', () => {
    it('should capture add load boms failure action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isLoadBomsFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(SxuiProjectsActions.loadBomsFailure({ errorMessage: 'error' }));

      expect(emits[0]).toEqual(SxuiProjectsActions.loadBomsFailure({ errorMessage: 'error' }));
    });
  });

  describe('searchOpenedFromBomPage$', () => {
    it('should capture a state when search was opened from BOM page action', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === projectsQuery.getSearchOpenedFromState) {
          return of(true);
        }
        return EMPTY;
      });
      const facade = TestBed.inject(SxuiProjectsFacade);
      let expectedSearchOpenedFromBom = false;

      facade.searchOpenedFromBomPage$.subscribe((openedFromBom) => (expectedSearchOpenedFromBom = openedFromBom));

      expect(expectedSearchOpenedFromBom).toEqual(true);
    });
  });

  describe('openSearchPageFromBomItem', () => {
    it('should dispatch an action that search page was opened from BOM page', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);
      subject.openSearchPageFromBomItem(true);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.searchOpenedFromBomPage({ searchOpenedFromBomPage: true })
      );
    });
  });

  describe('bomImportStarted$', () => {
    it('should capture a state when bom import button was pressed', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === projectsQuery.getBomImportStarted) {
          return of(true);
        }
        return EMPTY;
      });
      const facade = TestBed.inject(SxuiProjectsFacade);
      let expectedBomImportStarted = false;

      facade.bomImportStarted$.subscribe((bomImportStarted) => (expectedBomImportStarted = bomImportStarted));

      expect(expectedBomImportStarted).toEqual(true);
    });
  });

  describe('bomImportStarted', () => {
    it('should dispatch an action that bom import button was pressed', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);
      subject.startBomImport(true);

      expect(storeMock.dispatch).toHaveBeenCalledWith(SxuiProjectsActions.bomImportStarted({ bomImportStarted: true }));
    });
  });

  describe('addNewBom', () => {
    it('should dispatch an action that will add a new BOM from search modal', () => {
      const addNewBomMock: AddNewBomModel = {
        applicationName: 'test',
        projectId: 'testProjId',
        name: 'testName',
        description: '',
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);
      subject.addNewBom(addNewBomMock);

      expect(storeMock.dispatch).toHaveBeenCalledWith(SxuiProjectsActions.addNewBom({ bom: addNewBomMock }));
    });
  });

  describe('isDeleteBomLinesSuccess$', () => {
    const bomLineIds = ['bom-line-id-1', 'bom-line-id-2', 'bom-line-id-3'];

    it('should capture delete bom lines success action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isDeleteBomLinesSuccess$.subscribe((success) => emits.push(success));

      actions$.next(SxuiProjectsActions.deleteBomLinesSuccess({ bomLineIds }));

      expect(emits[0]).toEqual(SxuiProjectsActions.deleteBomLinesSuccess({ bomLineIds }));
    });
  });

  describe('isAddNewBomLinesFailure$', () => {
    it('should capture add new bom lines failure action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isDeleteBomLinesFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(SxuiProjectsActions.deleteBomLinesFailure({ errorMessage: 'error' }));

      expect(emits[0]).toEqual(SxuiProjectsActions.deleteBomLinesFailure({ errorMessage: 'error' }));
    });
  });

  describe('isDeleteBomSuccess$', () => {
    it('should capture delete BOM success action', () => {
      const subject = TestBed.inject(SxuiProjectsFacade);
      const emits = [];
      subject.isDeleteBomSuccess$.subscribe((success) => emits.push(success));

      actions$.next(SxuiProjectsActions.deleteBomSuccess({ bomId: 'testId' }));

      expect(emits[0]).toEqual(SxuiProjectsActions.deleteBomSuccess({ bomId: 'testId' }));
    });
  });

  describe('deleteBom', () => {
    it('should dispatch an action to deleteBom', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);

      subject.deleteBom('bom-line-id-1');

      expect(storeMock.dispatch).toHaveBeenCalledWith(SxuiProjectsActions.deleteBom({ bomId: 'bom-line-id-1' }));
    });
  });

  it('assignProject should dispatch a assignProject action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(SxuiProjectsFacade);

    subject.assignProject('bomId', 'projectId');

    expect(storeMock.dispatch).toHaveBeenCalledWith(SxuiProjectsActions.assignProject('bomId', 'projectId'));
  });

  describe('refreshPrices', () => {
    it('refreshPrices should dispatch a refreshPrices action', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SxuiProjectsFacade);
      const mockRefreshItemPriceView: RefreshItemPriceView = {
        componentId: 'mockComponentId',
        source: 'mockSource',
        identifier: 'mockIdentifier',
        itemDescription: 'mockItemDescription',
        size: 'mockSize',
        quantity: 1,
        uom: 1,
        distributorId: 'mockDistributorId',
        distributorName: 'mockDistributorName',
      };

      const mockRefreshItemPricesRequest: RefreshItemPricesRequest = {
        aggregateId: 'mockAggregateId',
        applicationId: 'SupplierXchange',
        items: [mockRefreshItemPriceView],
      };

      subject.refreshPrices(mockRefreshItemPricesRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SxuiProjectsActions.refreshPrices({ refreshItemsRequest: mockRefreshItemPricesRequest })
      );
    });
  });
});
