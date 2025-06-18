import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { SxmobileQuickListEffects } from './quick-list.effects';
import { SxmobileQuickListFacade } from './quick-list.facade';
import { SxmobileRequisitionsService } from '@hcworkspace/sxmobile/requisitions/data-access';
import { MOBILE_PROCUREMENT_BASE_URI } from '@hcworkspace/sxmobile/projects/tokens';
import { MockService } from 'ng-mocks';
import * as QuickListActions from './quick-list.actions';
import { CreateRequisitionRequest } from '@hcworkspace/sxmobile/shared/model';
import { HttpResponse } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { initialState, QUICK_LIST_FEATURE_KEY } from './quick-list.reducer';

const REQUISITION_MOCK: CreateRequisitionRequest = {
  projectId: '1',
  requisitionName: '',
  items: [],
  deliveryAddressId: 'deliveryAddressId',
};

const RESPONSE_MOCK = new HttpResponse<any>({ status: 200, statusText: 'Ok' });

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: SxmobileQuickListEffects;
  let service: SxmobileRequisitionsService;
  let store: MockStore;

  beforeEach(() => {
    const projectsFacadeStub = MockService(SxmobileQuickListFacade, {});
    actions$ = new ReplaySubject(1);

    const serviceStub: SxmobileRequisitionsService = <any>{
      submitRequisition() {
        return of({});
      },
    };

    const storeStub = {
      select: () => EMPTY,
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SxmobileQuickListEffects,
        { provide: SxmobileQuickListFacade, useFactory: () => projectsFacadeStub },
        { provide: MOBILE_PROCUREMENT_BASE_URI, useFactory: () => 'http://mobile-procurement/v1' },
        { provide: SxmobileRequisitionsService, useFactory: () => serviceStub },
        { provide: Store, useValue: storeStub },
        provideMockActions(() => actions$),
        provideMockStore({
          selectors: [
            {
              selector: QUICK_LIST_FEATURE_KEY,
              value: {},
            },
          ],
        }),
      ],
    });

    effects = TestBed.inject(SxmobileQuickListEffects);
    service = TestBed.inject(SxmobileRequisitionsService);
    store = TestBed.inject(MockStore);
  });

  it('should be created', () => {
    const effects = TestBed.inject(SxmobileQuickListEffects);
    expect(effects).toBeTruthy();
  });

  it('should return quickListStateUpdateInit action in ngrxOnInitEffects', () => {
    const action = effects.ngrxOnInitEffects();
    expect(action).toEqual(QuickListActions.quickListStateUpdateInit());
  });

  describe('initStateUpdate$', () => {
    it('should dispatch updateQuickListState with the restored state', () => {
      const currentState = {
        ...initialState,
        activeQuickList: 'testIndustry',
      };

      const restoredState = {
        ...initialState,
        activeQuickList: 'testIndustry',
      };

      jest.spyOn(effects['stateRestoreService'], 'restoreState').mockReturnValue(restoredState);
      jest.spyOn(store, 'select').mockReturnValue(of(currentState));

      let result: any;
      effects.initStateUpdate$.subscribe((action) => (result = action));

      actions$.next(QuickListActions.quickListStateUpdateInit());

      expect(result).toEqual(QuickListActions.updateQuickListState({ restoredState }));
    });
  });

  describe('submitRequisition$', () => {
    it('should submit requisition and dispatch submitQuickListSuccess', () => {
      jest.spyOn(service, 'submitRequisition').mockReturnValue(of(RESPONSE_MOCK));
      let result;
      effects.submitRequisition$.subscribe((action) => (result = action));

      actions$.next(
        QuickListActions.submitQuickList({
          requisitionPayload: REQUISITION_MOCK,
        })
      );
      expect(service.submitRequisition).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        QuickListActions.submitQuickListSuccess({
          projectId: REQUISITION_MOCK.projectId,
        })
      );
    });

    it('should dispatch submitQuickListFailure action when error is thrown from submitRequisition on the service', () => {
      jest.spyOn(service, 'submitRequisition').mockReturnValue(throwError('error'));
      let result;
      effects.submitRequisition$.subscribe((action) => (result = action));

      actions$.next(
        QuickListActions.submitQuickList({
          requisitionPayload: REQUISITION_MOCK,
        })
      );
      expect(service.submitRequisition).toHaveBeenCalledTimes(1);
      expect(result).toEqual(QuickListActions.submitQuickListFailure({ errorMessage: 'error' }));
    });
  });
});
