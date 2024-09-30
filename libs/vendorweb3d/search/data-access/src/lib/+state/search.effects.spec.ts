import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { Vendorweb3dSearchEffects } from './search.effects';
import { Vendorweb3dSearchFacade } from './search.facade';
import { SearchService } from '../services/search.service';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { BUILDING_DATA_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import * as SearchActions from './search.actions';

import { MaterialSchedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';
import {
  MOCK_PRODUCTS,
  MOCK_RECORD_COUNT,
  MOCK_SEARCH_KEY,
  MOCK_START_INDEX,
} from '@hcworkspace/vendorweb3d/shared/model';

describe('SearchEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: Vendorweb3dSearchEffects;
  let service: SearchService;

  const mockTreeData: TreeNode[] = [
    {
      folders: [
        {
          folders: [
            {
              folders: [],
              name: 'Stainless Steel',
              schedules: [
                {
                  id: '65299b4d043e3eaadcf1a6a6',
                  name: 'Pressure',
                  path: '.\\Imperial\\Accessories\\ABB\\SS Pressure Transmitter Thrd\\Stainless Steel\\Pressure',
                },
              ],
            },
          ],
          name: 'SS Pressure Transmitter Thrd',
          schedules: null,
        },
      ],
      name: 'ABB',
      schedules: null,
    },
  ];

  const mockScheduleData: MaterialSchedule = {
    data: {
      id: '1',
      name: 'Steel',
      path: 'ABB\\Steel',
      fittings: [
        {
          fittingEntryId: '',
          fittingIDNumber: '',
          imageBase64: '',
          longDescription: '',
        },
      ],
    },
  };

  beforeEach(() => {
    const vendorweb3dSearchFacadeStub = {};
    actions$ = new ReplaySubject(1);

    const serviceStub: SearchService = <any>{
      getTree() {
        return of({});
      },
      getScheduleDataById() {
        return of({});
      },
      getItems() {
        return of([]);
      },
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dSearchEffects,
        { provide: Vendorweb3dSearchFacade, useFactory: () => vendorweb3dSearchFacadeStub },
        { provide: BUILDING_DATA_BASE_URI, useFactory: () => 'https://dev-buildingdata.mepdevelopment.net' },
        { provide: SearchService, useFactory: () => serviceStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(Vendorweb3dSearchEffects);
    service = TestBed.inject(SearchService);
  });

  it('should be created', () => {
    const effects = TestBed.inject(Vendorweb3dSearchEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch projectsEffectsInit action', () => {
      const action = effects.ngrxOnInitEffects(); 
      expect(action).toEqual({ type: SearchActions.projectsEffectsInit.type }); 
    });
  });

  describe('loadTreeData$', () => {
    it('should fetch all tree nodes for the user and dispatch loadTreeDataSuccess', () => {
      jest.spyOn(service, 'getTree').mockReturnValue(of(mockTreeData));
      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData());

      expect(service.getTree).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadTreeDataSuccess({ nodes: mockTreeData }));
    });

    it('should return 204(NoContent) response and dispatch loadTreeDataSuccess action', () => {
      jest.spyOn(service, 'getTree').mockReturnValue(of(mockTreeData));

      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData());

      expect(service.getTree).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadTreeDataSuccess({ nodes: mockTreeData }));
    });

    it('should dispatch loadTreeError action when error is thrown from getTree on the service ', () => {
      jest.spyOn(service, 'getTree').mockReturnValue(throwError('error'));
      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData());

      expect(service.getTree).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadTreeDataFailure({ errorMessage: 'error' }));
    });

    it('should handle empty tree data and dispatch loadTreeDataSuccess', () => {
      jest.spyOn(service, 'getTree').mockReturnValue(of([]));
      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData());

      expect(service.getTree).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadTreeDataSuccess({ nodes: [] }));
    });
  });

  describe('loadSelectedSchedule$', () => {
    it('should fetch selected schedule for the user and dispatch loadMaterialScheduleSuccess', () => {
      jest.spyOn(service, 'getScheduleDataById').mockReturnValue(of(mockScheduleData));
      let result;
      effects.loadSelectedSchedule$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadMaterialSchedule({ id: '43223' }));

      expect(service.getScheduleDataById).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadMaterialScheduleSuccess({ schedule: mockScheduleData }));
    });

    it('should return 204(NoContent) response and dispatch loadMaterialScheduleSuccess action', () => {
      jest.spyOn(service, 'getScheduleDataById').mockReturnValue(of(mockScheduleData));

      let result;
      effects.loadSelectedSchedule$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadMaterialSchedule({ id: '43223' }));

      expect(service.getScheduleDataById).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadMaterialScheduleSuccess({ schedule: mockScheduleData }));
    });

    it('should dispatch loadScheduleError action when error is thrown from getScheduleDataById on the service ', () => {
      jest.spyOn(service, 'getScheduleDataById').mockReturnValue(throwError('error'));
      let result;
      effects.loadSelectedSchedule$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadMaterialSchedule({ id: '43223' }));

      expect(service.getScheduleDataById).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadMaterialScheduleFailure({ errorMessage: 'error' }));
    });

    it('should handle empty schedule and dispatch loadMaterialScheduleSuccess', () => {
      jest.spyOn(service, 'getScheduleDataById').mockReturnValue(of({} as MaterialSchedule));
      let result;
      effects.loadSelectedSchedule$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadMaterialSchedule({ id: '43223' }));

      expect(service.getScheduleDataById).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadMaterialScheduleSuccess({ schedule: {} as MaterialSchedule }));
    });
  });

  describe('loadProducts$', () => {
    it('should fetch all products for the user and dispatch loadProductsSuccess', () => {
      jest.spyOn(service, 'getItems').mockReturnValue(of({ data: { documents: MOCK_PRODUCTS } }));
      let result;
      effects.loadProducts$.subscribe((action) => (result = action));

      actions$.next(
        SearchActions.loadProducts({
          searchWords: MOCK_SEARCH_KEY,
          recordCount: MOCK_RECORD_COUNT,
          startIndex: MOCK_START_INDEX,
        })
      );
      expect(service.getItems).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadProductsSuccess({
        products: MOCK_PRODUCTS,
        searchWords: MOCK_SEARCH_KEY,
        recordCount: MOCK_RECORD_COUNT,
        startIndex: MOCK_START_INDEX,
      }));
    });

    it('should dispatch loadProductsFailure action when error is thrown from getTree on the service ', () => {
      jest.spyOn(service, 'getItems').mockReturnValue(throwError('error'));
      let result;
      effects.loadProducts$.subscribe((action) => (result = action));

      actions$.next(
        SearchActions.loadProducts({
          searchWords: MOCK_SEARCH_KEY,
          recordCount: MOCK_RECORD_COUNT,
          startIndex: MOCK_START_INDEX,
        })
      );

      expect(service.getItems).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadProductsFailure({ errorMessage: 'error' }));
    });

    it('should handle empty products and dispatch loadProductsSuccess', () => {
      jest.spyOn(service, 'getItems').mockReturnValue(of({ data: { documents: [] } }));
      let result;
      effects.loadProducts$.subscribe((action) => (result = action));

      actions$.next(
        SearchActions.loadProducts({
          searchWords: MOCK_SEARCH_KEY,
          recordCount: MOCK_RECORD_COUNT,
          startIndex: MOCK_START_INDEX,
        })
      );

      expect(service.getItems).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadProductsSuccess({
        products: [],
        searchWords: MOCK_SEARCH_KEY,
        recordCount: MOCK_RECORD_COUNT,
        startIndex: MOCK_START_INDEX,
      }));
    });
  });
});
