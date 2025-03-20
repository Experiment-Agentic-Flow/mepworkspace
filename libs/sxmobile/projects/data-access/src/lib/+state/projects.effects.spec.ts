import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, of, ReplaySubject, take, throwError, toArray } from 'rxjs';
import { SxmobileProjectsEffects } from './projects.effects';
import { SxmobileProjectsFacade } from './projects.facade';
import { SxmobileProjectsService } from '../services/projects.service';
import * as ProjectsActions from './projects.actions';
import { FilterType, Paginated, PresetList, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { MOBILE_PROCUREMENT_BASE_URI } from '@hcworkspace/sxmobile/projects/tokens';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { MockService } from 'ng-mocks';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { initialState, PROJECTS_FEATURE_KEY } from '@hcworkspace/sxmobile/projects/data-access';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: SxmobileProjectsEffects;
  let service: SxmobileProjectsService;
  let store: MockStore;

  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
    {
      id: '2',
      projectName: 'Children’s Hospital #223',
      formattedAddress: '123 Hospital ln., Cambridge, AL, 89098',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];

  const mockPresetLists: PresetList[] = [
    {
      id: '1',
      name: 'Office Supplies',
      updatedAt: '2024-07-25T10:00:00Z',
      ownerName: 'Alice Johnson',
      itemCount: 15,
      description: 'A collection of office supplies including pens, notepads, and staplers.',
    },
  ];

  const mockPurchaseLists: PurchaseList[] = [
    {
      id: '1',
      name: 'Office Supplies',
      updatedAt: '2024-07-25T10:00:00Z',
      ownerName: 'Alice Johnson',
      itemCount: 15,
      description: 'A collection of office supplies including pens, notepads, and staplers.',
    },
    {
      id: '2',
      name: 'Kitchen Appliances',
      updatedAt: '2024-07-25T11:00:00Z',
      ownerName: 'Bob Smith',
      itemCount: 8,
      description: 'Various kitchen appliances like a blender, toaster, and coffee maker.',
    },
  ];

  beforeEach(() => {
    const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
      selectedList$: of({ id: '123' }),
      selectedPresetListsIndustry$: of(''),
      selectedSortOrder$: of(''),
      getActiveCommodity$: of(['commodity']),
      getActiveMaterial$: of(['material']),
      getActiveSize$: of(['size']),
      getActiveManufacturer$: of(['manufacturer']),
      getActiveItemType$: of(['itemType']),
      getActiveFilters$: of([
        { property: FilterType.Commodity, values: ['commodity'] },
        { property: FilterType.Material, values: ['material'] },
        { property: FilterType.Size, values: ['size'] },
        { property: FilterType.Manufacturer, values: ['manufacturer'] },
        { property: FilterType.ItemType, values: ['itemType'] },
      ]),
    } as any);
    actions$ = new ReplaySubject(1);

    const serviceStub: SxmobileProjectsService = <any>{
      getProjects() {
        return of([]);
      },
      getPurchaseLists() {
        return of([]);
      },
      getPresetLists() {
        return of([]);
      },
      getProducts() {
        return of([]);
      },
      getProjectById() {
        return of([]);
      },
    };

    const storeStub = {
      select: () => EMPTY,
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SxmobileProjectsEffects,
        { provide: SxmobileProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: MOBILE_PROCUREMENT_BASE_URI, useFactory: () => 'http://mobile-procurement/v1' },
        { provide: SxmobileProjectsService, useFactory: () => serviceStub },
        { provide: Store, useValue: storeStub },
        provideMockActions(() => actions$),
        provideMockStore({
          selectors: [
            {
              selector: PROJECTS_FEATURE_KEY,
              value: {},
            },
          ],
        }),
      ],
    });

    effects = TestBed.inject(SxmobileProjectsEffects);
    service = TestBed.inject(SxmobileProjectsService);
    store = TestBed.inject(MockStore);
  });

  it('should be created', () => {
    const effects = TestBed.inject(SxmobileProjectsEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch projectsStateUpdateInit action on initialization', () => {
      const result = effects.ngrxOnInitEffects();
      expect(result).toEqual({ type: ProjectsActions.projectsStateUpdateInit.type });
    });
  });

  describe('initStateUpdate$', () => {
    it('should dispatch updateProjectsState with the restored state', () => {
      const currentState = {
        ...initialState,
        presetListsIndustries: ['testIndustry'],
      };

      const restoredState = {
        ...initialState,
        presetListsIndustries: ['testIndustry'],
      };

      jest.spyOn(effects['stateRestoreService'], 'restoreState').mockReturnValue(restoredState);

      jest.spyOn(store, 'select').mockReturnValue(of(currentState));

      let result: any;
      effects.initStateUpdate$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.projectsStateUpdateInit());

      expect(result).toEqual(ProjectsActions.updateProjectsState({ restoredState }));
    });
  });

  describe('loadProjects$', () => {
    it('should fetch all projects for the user and dispatch loadProjectsSuccess', () => {
      jest
        .spyOn(service, 'getProjects')
        .mockReturnValue(of({ body: { items: mockProjects } } as HttpResponse<Paginated<ProcurementProject>>));
      let result;
      effects.loadProjects$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadProjects({ pageNumber: 1, pageSize: 1 }));

      expect(service.getProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        ProjectsActions.loadProjectsSuccess({ projects: { items: mockProjects } as Paginated<ProcurementProject> })
      );
    });

    it('should return 204(NoContent) response and dispatch loadProjectsSuccess action', () => {
      const response = {
        status: 204,
        statusText: 'NoContent',
        ok: false,
        type: HttpEventType.Response,
      };

      const mockProjectsResponse = {
        items: [],
        itemCount: 0,
        totalPages: 1,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 100,
      } as Paginated<ProcurementProject>;

      jest.spyOn(service, 'getProjects').mockReturnValue(of(response as HttpResponse<Paginated<ProcurementProject>>));

      let result;
      effects.loadProjects$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadProjects({ pageNumber: 1, pageSize: 1 }));

      expect(service.getProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectsSuccess({ projects: mockProjectsResponse }));
    });

    it('should dispatch loadProjectsError action when error is thrown from getProjects on the service ', () => {
      jest.spyOn(service, 'getProjects').mockReturnValue(throwError('error'));
      let result;
      effects.loadProjects$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadProjects({ pageNumber: 1, pageSize: 1 }));

      expect(service.getProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectsFailure({ errorMessage: 'error' }));
    });
  });

  describe('loadPresetLists$', () => {
    it('should fetch all preset lists for the user and dispatch loadPresetListsSuccess', () => {
      jest
        .spyOn(service, 'getPresetLists')
        .mockReturnValue(of({ body: { items: mockPresetLists } } as HttpResponse<Paginated<PresetList>>));
      let result;
      effects.loadPresetLists$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadPresetLists({ pageNumber: 1, pageSize: 1 }));

      expect(service.getPresetLists).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        ProjectsActions.loadPresetListsSuccess({ presetLists: { items: mockPresetLists } as Paginated<PresetList> })
      );
    });

    it('should return 204(NoContent) response and dispatch loadPresetListsSuccess action', () => {
      const response = {
        status: 204,
        statusText: 'NoContent',
        ok: false,
        type: HttpEventType.Response,
      };

      const mockPresetListsResponse = {
        items: [],
        itemCount: 0,
        totalPages: 1,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 100,
      } as Paginated<PresetList>;

      jest.spyOn(service, 'getPresetLists').mockReturnValue(of(response as HttpResponse<Paginated<PresetList>>));

      let result;
      effects.loadPresetLists$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadPresetLists({ pageNumber: 1, pageSize: 1 }));

      expect(service.getPresetLists).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadPresetListsSuccess({ presetLists: mockPresetListsResponse }));
    });

    it('should dispatch loadPresetListsFailure action when error is thrown from getPresetLists on the service ', () => {
      jest.spyOn(service, 'getPresetLists').mockReturnValue(throwError('error'));
      let result;
      effects.loadPresetLists$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadPresetLists({ pageNumber: 1, pageSize: 1 }));

      expect(service.getPresetLists).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadPresetListsFailure({ errorMessage: 'error' }));
    });
  });

  describe('loadPurchaseLists$', () => {
    it('should fetch all purchase lists for the user and dispatch loadPurchaseListsSuccess', () => {
      jest
        .spyOn(service, 'getPurchaseLists')
        .mockReturnValue(of({ body: { items: mockPurchaseLists } } as HttpResponse<Paginated<PurchaseList>>));
      let result;
      effects.loadPurchaseLists$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadPurchaseLists({ pageNumber: 1, pageSize: 1 }));

      expect(service.getPurchaseLists).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        ProjectsActions.loadPurchaseListsSuccess({
          purchaseLists: { items: mockPurchaseLists } as Paginated<PurchaseList>,
        })
      );
    });

    it('should return 204(NoContent) response and dispatch loadPurchaseListsSuccess action', () => {
      const response = {
        status: 204,
        statusText: 'NoContent',
        ok: false,
        type: HttpEventType.Response,
      };

      const mockPurchaseListsResponse = {
        items: [],
        itemCount: 0,
        totalPages: 1,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 100,
      } as Paginated<PurchaseList>;

      jest.spyOn(service, 'getPurchaseLists').mockReturnValue(of(response as HttpResponse<Paginated<PurchaseList>>));

      let result;
      effects.loadPurchaseLists$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadPurchaseLists({ pageNumber: 1, pageSize: 1 }));

      expect(service.getPurchaseLists).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadPurchaseListsSuccess({ purchaseLists: mockPurchaseListsResponse }));
    });

    it('should dispatch loadPurchaseListsFailure action when error is thrown from getPurchaseLists on the service ', () => {
      jest.spyOn(service, 'getPurchaseLists').mockReturnValue(throwError('error'));
      let result;
      effects.loadPurchaseLists$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadPurchaseLists({ pageNumber: 1, pageSize: 1 }));

      expect(service.getPurchaseLists).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadPurchaseListsFailure({ errorMessage: 'error' }));
    });
  });

  describe('getProjectById', () => {
    it('should fetch project by ID and dispatch loadProjectByIdSuccess', () => {
      jest
        .spyOn(service, 'getProjectById')
        .mockReturnValue(of({ body: { ...mockProjects[0] } } as HttpResponse<ProcurementProject>));

      let result;
      effects.loadProjectById$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadProjectById({ projectId: '1' }));

      expect(service.getProjectById).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        ProjectsActions.loadProjectByIdSuccess({
          project: mockProjects[0],
        })
      );
    });

    it('should return 204(NoContent) response and dispatch loadProjectById action', () => {
      const response = {
        status: 204,
        statusText: 'NoContent',
        ok: false,
        type: HttpEventType.Response,
      };

      jest.spyOn(service, 'getProjectById').mockReturnValue(of(response as HttpResponse<ProcurementProject>));

      let result;
      effects.loadProjectById$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadProjectById({ projectId: '1' }));

      expect(service.getProjectById).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectByIdSuccess({ project: undefined }));
    });

    it('should dispatch loadProjectByIdFailure action when error is thrown from getProjectById on the service ', () => {
      jest.spyOn(service, 'getProjectById').mockReturnValue(throwError('error'));
      let result;
      effects.loadProjectById$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadProjectById({ projectId: '1' }));

      expect(service.getProjectById).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectByIdFailure({ errorMessage: 'error' }));
    });
  });

  describe('loadProductsFailure$', () => {
    it('should fetch project by ID and dispatch loadProjectByIdSuccess', () => {
      let result;
      effects.loadProductsFailure$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadProductsFailure({ errorMessage: 'error' }));

      expect(result).toEqual(ProjectsActions.refreshProducts());
    });

    it('should return 204(NoContent) response and dispatch loadProjectById action', () => {
      const response = {
        status: 204,
        statusText: 'NoContent',
        ok: false,
        type: HttpEventType.Response,
      };

      jest.spyOn(service, 'getProjectById').mockReturnValue(of(response as HttpResponse<ProcurementProject>));

      let result;
      effects.loadProjectById$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadProjectById({ projectId: '1' }));

      expect(service.getProjectById).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectByIdSuccess({ project: undefined }));
    });

    it('should dispatch loadProjectByIdFailure action when error is thrown from getProjectById on the service ', () => {
      jest.spyOn(service, 'getProjectById').mockReturnValue(throwError('error'));
      let result;
      effects.loadProjectById$.subscribe((action) => (result = action));

      actions$.next(ProjectsActions.loadProjectById({ projectId: '1' }));

      expect(service.getProjectById).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectByIdFailure({ errorMessage: 'error' }));
    });
  });

  describe('loadProducts$', () => {
    it('should dispatch loadProductsSuccess when getProducts succeeds', (done) => {
      const action = ProjectsActions.loadProducts({
        searchText: 'test',
        pageNumber: 1,
        pageSize: 10,
        mode: 'test',
      });

      const response = {
        status: 200,
        body: [{ id: 'product1' }, { id: 'product2' }],
      };

      service.getProducts = jest.fn().mockReturnValue(of(response));

      actions$ = new ReplaySubject(1);
      actions$.next(action);

      effects.loadProducts$.subscribe((result) => {
        expect(result).toEqual(
          ProjectsActions.loadProductsSuccess({
            products: response.body as any,
            mode: action.mode,
          })
        );
        done();
      });
    });

    it('should dispatch refreshProducts when getProducts returns 204 status', (done) => {
      const action = ProjectsActions.loadProducts({
        searchText: 'test',
        pageNumber: 1,
        pageSize: 10,
        mode: 'test',
      });

      const response = { status: 204 };

      service.getProducts = jest.fn().mockReturnValue(of(response));

      actions$ = new ReplaySubject(1);
      actions$.next(action);

      effects.loadProducts$.subscribe((result) => {
        expect(result).toEqual(ProjectsActions.refreshProducts());
        done();
      });
    });

    it('should dispatch loadProductsFailure when getProducts fails', (done) => {
      const action = ProjectsActions.loadProducts({
        searchText: 'test',
        pageNumber: 1,
        pageSize: 10,
        mode: 'test',
      });

      const error = new Error('Error loading products');

      service.getProducts = jest.fn().mockReturnValue(throwError(() => error));

      actions$ = new ReplaySubject(1);
      actions$.next(action);

      effects.loadProducts$.pipe(take(2), toArray()).subscribe((results) => {
        expect(results).toEqual([
          ProjectsActions.refreshProducts(),
          ProjectsActions.loadProductsFailure({ errorMessage: error }),
        ]);
        done();
      });
    });
  });

  describe('updateChildFilters$', () => {
    it('should dispatch updateChildFiltersSuccess when getProducts succeeds', (done) => {
      const action = ProjectsActions.updateChildFilters({
        filterType: FilterType.Size,
        parentFilters: [FilterType.Commodity, FilterType.Material],
        searchText: 'test',
        pageSize: 10,
        pageNumber: 1,
      });

      const response = {
        status: 200,
        body: [{ id: 'product1' }, { id: 'product2' }],
      };

      service.getProducts = jest.fn().mockReturnValue(of(response));

      actions$ = new ReplaySubject(1);
      actions$.next(action);

      effects.updateChildFilters$.subscribe((result) => {
        expect(result).toEqual(
          ProjectsActions.updateChildFiltersSuccess({
            products: response.body as any,
            filterType: FilterType.Size,
          })
        );
        done();
      });
    });

    it('should dispatch updateChildFiltersEmptyResponse when getProducts returns 204 status', (done) => {
      const action = ProjectsActions.updateChildFilters({
        filterType: FilterType.Size,
        parentFilters: [FilterType.Commodity, FilterType.Material],
        searchText: 'test',
        pageSize: 10,
        pageNumber: 1,
      });

      const response = { status: 204 };

      service.getProducts = jest.fn().mockReturnValue(of(response));

      actions$ = new ReplaySubject(1);
      actions$.next(action);

      effects.updateChildFilters$.subscribe((result) => {
        expect(result).toEqual(ProjectsActions.updateChildFiltersEmptyResponse());
        done();
      });
    });

    it('should dispatch updateChildFiltersFailure when getProducts fails', (done) => {
      const action = ProjectsActions.updateChildFilters({
        filterType: FilterType.Size,
        parentFilters: [FilterType.Commodity, FilterType.Material],
        searchText: 'test',
        pageSize: 10,
        pageNumber: 1,
      });

      const error = new Error('Error loading products');

      service.getProducts = jest.fn().mockReturnValue(throwError(() => error));

      actions$ = new ReplaySubject(1);
      actions$.next(action);

      effects.updateChildFilters$.subscribe((result) => {
        expect(result).toEqual(
          ProjectsActions.updateChildFiltersFailure({
            errorMessage: error,
          })
        );
        done();
      });
    });
  });
});
