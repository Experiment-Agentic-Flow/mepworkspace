import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { MockService } from 'ng-mocks';
import { SxmobileRequisitionsEffects } from './requisitions.effects';
import { SxmobileRequisitionsService } from '../services/requisitions.service';
import { SxmobileRequisitionsFacade } from './requisitions.facade';
import { MOBILE_PROCUREMENT_BASE_URI } from '@hcworkspace/sxmobile/requisitions/tokens';
import { mockRequisitions } from '../assets/constants/mock-requisition-items.const';
import { Paginated, RequisitionDetails, RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';
import * as RequisitionsActions from './requisitions.actions';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { initialState, REQUISITIONS_FEATURE_KEY } from './requisitions.reducer';

describe('SxmobileRequisitionsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: SxmobileRequisitionsEffects;
  let service: SxmobileRequisitionsService;
  let store: MockStore;

  beforeEach(() => {
    const requisitionsFacadeStub = MockService(SxmobileRequisitionsFacade, {
      getRequisitionItems$: EMPTY,
      isRequisitionsLoadSuccess$: EMPTY,
      isRequisitionsLoadFailure$: EMPTY,
    });

    actions$ = new ReplaySubject(1);

    const serviceStub: SxmobileRequisitionsService = <any>{
      getRequisitions() {
        return of([]);
      },
      getRequisitionById() {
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
        SxmobileRequisitionsEffects,
        { provide: SxmobileRequisitionsFacade, useFactory: () => requisitionsFacadeStub },
        { provide: MOBILE_PROCUREMENT_BASE_URI, useFactory: () => 'http://mobile-procurement/v1' },
        { provide: SxmobileRequisitionsService, useFactory: () => serviceStub },
        { provide: Store, useValue: storeStub },
        provideMockActions(() => actions$),
        provideMockStore({
          selectors: [
            {
              selector: REQUISITIONS_FEATURE_KEY,
              value: {},
            },
          ],
        }),
      ],
    });

    effects = TestBed.inject(SxmobileRequisitionsEffects);
    service = TestBed.inject(SxmobileRequisitionsService);
    store = TestBed.inject(MockStore);
  });

  it('should be created', () => {
    const effects = TestBed.inject(SxmobileRequisitionsEffects);
    expect(effects).toBeTruthy();
  });

  it('should return requisitionStateUpdateInit action in ngrxOnInitEffects', () => {
    const action = effects.ngrxOnInitEffects();
    expect(action).toEqual(RequisitionsActions.requisitionStateUpdateInit());
  });

  describe('initStateUpdate$', () => {
    it('should dispatch updateRequisitionsState with the restored state', () => {
      const currentState = {
        ...initialState,
        selectedRequisitionId: 'testIndustry',
      };

      const restoredState = {
        ...initialState,
        selectedRequisitionId: 'testIndustry',
      };

      jest.spyOn(effects['stateRestoreService'], 'restoreState').mockReturnValue(restoredState);
      jest.spyOn(store, 'select').mockReturnValue(of(currentState));

      let result: any;
      effects.initStateUpdate$.subscribe((action) => (result = action));

      actions$.next(RequisitionsActions.requisitionStateUpdateInit());

      expect(result).toEqual(RequisitionsActions.updateRequisitionsState({ restoredState }));
    });
  });

  describe('loadRequisitions$', () => {
    it('should fetch requisitions for the user and dispatch loadRequisitionsSuccess', () => {
      jest
        .spyOn(service, 'getRequisitions')
        .mockReturnValue(of({ body: { items: mockRequisitions } } as HttpResponse<Paginated<RequisitionDetails>>));
      let result;
      effects.loadRequisitions$.subscribe((action) => (result = action));

      actions$.next(
        RequisitionsActions.loadRequisitions({
          pageNumber: 1,
          pageSize: 1,
          status: RequisitionStatuses.Submitted,
          projectId: '1',
        })
      );

      expect(service.getRequisitions).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        RequisitionsActions.loadRequisitionsSuccess({
          requisitions: { items: mockRequisitions } as Paginated<RequisitionDetails>,
        })
      );
    });

    it('should return 204(NoContent) response and dispatch loadRequisitionsSuccess action', () => {
      const response = {
        status: 204,
        statusText: 'NoContent',
        ok: false,
        type: HttpEventType.Response,
      };

      const mockedRequisitions = {
        items: [],
        itemCount: 0,
        totalPages: 0,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 25,
      } as Paginated<RequisitionDetails>;

      jest
        .spyOn(service, 'getRequisitions')
        .mockReturnValue(of(response as HttpResponse<Paginated<RequisitionDetails>>));

      let result;
      effects.loadRequisitions$.subscribe((action) => (result = action));

      actions$.next(
        RequisitionsActions.loadRequisitions({
          pageNumber: 1,
          pageSize: 1,
          status: RequisitionStatuses.Submitted,
        })
      );

      expect(service.getRequisitions).toHaveBeenCalledTimes(1);
      expect(result).toEqual(RequisitionsActions.loadRequisitionsSuccess({ requisitions: mockedRequisitions }));
    });

    it('should dispatch loadRequisitionsFailure action when error is thrown from getRequisitions on the service ', () => {
      jest.spyOn(service, 'getRequisitions').mockReturnValue(throwError('error'));
      let result;
      effects.loadRequisitions$.subscribe((action) => (result = action));

      actions$.next(
        RequisitionsActions.loadRequisitions({
          pageNumber: 1,
          pageSize: 1,
          status: RequisitionStatuses.Submitted,
        })
      );

      expect(service.getRequisitions).toHaveBeenCalledTimes(1);
      expect(result).toEqual(RequisitionsActions.loadRequisitionsFailure({ errorMessage: 'error' }));
    });
  });

  describe('loadRequisitionById$', () => {
    it('should fetch a requisition by ID and dispatch loadRequisitionByIdSuccess with requisition data', () => {
      const response = { body: mockRequisitions[0] } as HttpResponse<RequisitionDetails>;

      jest.spyOn(service, 'getRequisitionById').mockReturnValue(of(response));
      let result;
      effects.loadRequisitionById$.subscribe((action) => (result = action));

      actions$.next(RequisitionsActions.loadRequisitionById({ id: '1' }));

      expect(service.getRequisitionById).toHaveBeenCalledWith('1');
      expect(result).toEqual(RequisitionsActions.loadRequisitionByIdSuccess({ requisition: mockRequisitions[0] }));
    });

    it('should return 204(NoContent) and dispatch loadRequisitionByIdSuccess with null', () => {
      const response = {
        status: 204,
        statusText: 'NoContent',
        ok: false,
        type: HttpEventType.Response,
      };

      jest.spyOn(service, 'getRequisitionById').mockReturnValue(of(response as HttpResponse<RequisitionDetails>));
      let result;
      effects.loadRequisitionById$.subscribe((action) => (result = action));

      actions$.next(RequisitionsActions.loadRequisitionById({ id: '1' }));

      expect(service.getRequisitionById).toHaveBeenCalledWith('1');
      expect(result).toEqual(RequisitionsActions.loadRequisitionByIdSuccess({ requisition: null }));
    });

    it('should dispatch loadRequisitionByIdFailure when the service throws an error', () => {
      jest.spyOn(service, 'getRequisitionById').mockReturnValue(throwError('error'));
      let result;
      effects.loadRequisitionById$.subscribe((action) => (result = action));

      actions$.next(RequisitionsActions.loadRequisitionById({ id: '1' }));

      expect(service.getRequisitionById).toHaveBeenCalledWith('1');
      expect(result).toEqual(RequisitionsActions.loadRequisitionByIdFailure({ errorMessage: 'error' }));
    });
  });
});
