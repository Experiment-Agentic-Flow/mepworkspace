import { TestBed } from '@angular/core/testing';
import {
  CompanySymbolPointsIds,
  DefaultSymbolPointIds,
  SymbolPoint,
  SymbolPointResponse,
  SymbolPoints,
} from '@hcworkspace/shared/estimating/symbol-points/model';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { SymbolPointsService } from '../services/symbol-points.service';
import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsEffects } from './symbol-points.effects';
import { SymbolPointsFacade } from './symbol-points.facade';
import { SymbolPointsState, initialState } from './symbol-points.reducer';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

describe('SymbolPointsEffects', () => {
  let actions$: Observable<any>;
  let effects: SymbolPointsEffects;
  let symbolPointsService: SymbolPointsService;
  let symbolPointsFacade: SymbolPointsFacade;
  let store: MockStore<SymbolPointsState>;
  let customerFacadeStub: CustomerFacade;
  let toastService: ToastService;

  beforeEach(() => {
    symbolPointsFacade = MockService(SymbolPointsFacade, {
      selectedCompanySymbolPointIds$: of(['5']),
    });

    toastService = MockService(ToastService, {});

    symbolPointsService = MockService(SymbolPointsService);

    customerFacadeStub = <CustomerFacade>{
      selectedCustomerId$: of<string>(undefined),
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        SymbolPointsEffects,
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
        { provide: ToastService, useValue: toastService },
        { provide: SymbolPointsFacade, useValue: symbolPointsFacade },
        { provide: SymbolPointsService, useValue: symbolPointsService },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      ],
    });

    store = TestBed.inject(Store) as MockStore<SymbolPointsState>;

    spyOn(store, 'dispatch').and.callThrough();
  });

  it('should be created', () => {
    effects = TestBed.inject(SymbolPointsEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadSymbolPointIDs$', () => {
    it('should call getDefaultIds() and getByIds() dispatch the action loadSymbolPointsSuccess()', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const mockSymbolIDs = { status: 'status', message: 'message', data: ['1', '2'] } as DefaultSymbolPointIds;
      const mockSymbolPoints = [
        { id: '1', name: 'Point 1', fileType: 'type', tags: [], url: 'url', isDefault: false } as SymbolPoint,
      ];
      const getAllIdsSpy = spyOn(symbolPointsService, 'getAllIds').and.returnValue(of(mockSymbolIDs));
      const getByIdsSpy = spyOn(symbolPointsService, 'getByIds').and.returnValue(
        of({ status: 'status', message: 'message', data: mockSymbolPoints } as SymbolPoints)
      );

      actions$ = hot('a', { a: SymbolPointsActions.loadSymbolPoints });

      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.loadSymbolPoints$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.loadSymbolPointsSuccess({
            payload: mockSymbolPoints,
          }),
        })
      );
      expect(getAllIdsSpy).toHaveBeenCalled();
      expect(getByIdsSpy).toHaveBeenCalled();
    });

    it('should call getAllIds() dispatch the action loadSymbolPointsFailure()', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      spyOn(symbolPointsService, 'getAllIds').and.returnValues(<any>throwError(EMPTY));
      spyOn(symbolPointsService, 'getByIds').and.returnValues(<any>throwError(EMPTY));
      const subject = TestBed.inject<SymbolPointsEffects>(SymbolPointsEffects);

      actions$ = hot('a', { a: SymbolPointsActions.loadSymbolPoints });
      effects = TestBed.inject(SymbolPointsEffects);
      expect(subject.loadSymbolPoints$).toBeObservable(hot('a', { a: SymbolPointsActions.loadSymbolPointsFailure() }));
    });

    it('should call getAllIds() and dispatch loadSymbolPointsFailure() when getByIds() fails', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const mockSymbolIDs = { status: 'status', message: 'message', data: ['1', '2'] } as DefaultSymbolPointIds;
      const getAllIdsSpy = spyOn(symbolPointsService, 'getAllIds').and.returnValue(of(mockSymbolIDs));
      const getByIdsSpy = spyOn(symbolPointsService, 'getByIds').and.returnValue(throwError(() => EMPTY));

      actions$ = hot('a', { a: SymbolPointsActions.loadSymbolPoints });

      effects = TestBed.inject(SymbolPointsEffects);

      expect(effects.loadSymbolPoints$).toBeObservable(hot('a', { a: SymbolPointsActions.loadSymbolPointsFailure() }));

      expect(getAllIdsSpy).toHaveBeenCalled();
      expect(getByIdsSpy).toHaveBeenCalled();
    });

    it('should not call getByIds() when IdsResponse.data is empty or null', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const mockSymbolIDsEmpty = { status: 'status', message: 'message', data: [] } as DefaultSymbolPointIds;
      const mockSymbolIDsNull = { status: 'status', message: 'message', data: null } as DefaultSymbolPointIds;

      spyOn(symbolPointsService, 'getAllIds').and.returnValues(
        of(mockSymbolIDsEmpty),
        of(mockSymbolIDsNull)
      );
      const getByIdsSpy = spyOn(symbolPointsService, 'getByIds').and.stub();

      actions$ = hot('a', { a: SymbolPointsActions.loadSymbolPoints });

      effects = TestBed.inject(SymbolPointsEffects);

      // First case: data is empty
      expect(getByIdsSpy).not.toHaveBeenCalled();

      // Reset actions$ for the second case
      actions$ = hot('a', { a: SymbolPointsActions.loadSymbolPoints });

      // Second case: data is nul
      expect(getByIdsSpy).not.toHaveBeenCalled();
    });
  });

  describe('loadCompanySelectedSymbolPoints$', () => {
    it('should call getCompanySelectedSymbolPoints() method and dispatch LoadCompanySelectedSymbolPointIdsSuccess() action when service return is valid', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const selectedCompanySymbolPointIds: CompanySymbolPointsIds = {
        message: null,
        status: 'success',
        data: { chosenSymbolPointIds: ['1', '2'], chosenDefaultSymbolPointIds: ['3', '4'] },
      };
      actions$ = hot('a', { a: SymbolPointsActions.loadCompanySelectedSymbolPointIds });
      const serviceSpy = spyOn(symbolPointsService, 'getCompanySelectedSymbolPointsIds').and.returnValue(
        of(selectedCompanySymbolPointIds)
      );
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.loadCompanySelectedSymbolPoints$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.loadCompanySelectedSymbolPointIdsSuccess({
            chosenDefaultSymbolPointIds: selectedCompanySymbolPointIds.data.chosenDefaultSymbolPointIds,
            chosenSymbolPointIds: selectedCompanySymbolPointIds.data.chosenSymbolPointIds,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch LoadCompanySelectedSymbolPointIdsFailure action when service return result invalid', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      actions$ = hot('a', { a: SymbolPointsActions.loadCompanySelectedSymbolPointIds });
      spyOn(symbolPointsService, 'getCompanySelectedSymbolPointsIds').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.loadCompanySelectedSymbolPoints$).toBeObservable(
        hot('a', { a: SymbolPointsActions.loadCompanySelectedSymbolPointIdsFailure() })
      );
    });
  });

  describe('saveCompanySelectedSymbolPointIds$', () => {
    it('should call the saveCompanySelectedSymbolPoints() and dispatch LoadCompanySelectedSymbolPointIdsSuccess() action after save success', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const selectedSymbolPoints = ['1', '2'];
      actions$ = hot('a', {
        a: SymbolPointsActions.saveCompanySelectedSymbolPointIds({
          areDefaultSymbolPointIds: false,
          chosenSymbolPointIds: selectedSymbolPoints,
        }),
      });
      const savedCompanySelectedSymbolPoints: CompanySymbolPointsIds = {
        message: null,
        status: 'success',
        data: { chosenSymbolPointIds: ['1', '2'], chosenDefaultSymbolPointIds: ['3', '4'] },
      };
      const serviceSpy = spyOn(symbolPointsService, 'saveCompanySelectedSymbolPointIds').and.returnValue(
        of(savedCompanySelectedSymbolPoints)
      );
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.saveCompanySelectedSymbolPointIds$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.saveCompanySelectedSymbolPointIdsSuccess({
            chosenDefaultSymbolPointIds: savedCompanySelectedSymbolPoints.data.chosenDefaultSymbolPointIds,
            chosenSymbolPointIds: savedCompanySelectedSymbolPoints.data.chosenSymbolPointIds,
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch LoadCompanySelectedSymbolPointIdsFailure when update returns a failure or invalid', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const selectedSymbolPoints = ['1', '2'];
      actions$ = hot('a', {
        a: SymbolPointsActions.saveCompanySelectedSymbolPointIds({
          areDefaultSymbolPointIds: false,
          chosenSymbolPointIds: selectedSymbolPoints,
        }),
      });
      spyOn(symbolPointsService, 'saveCompanySelectedSymbolPointIds').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.saveCompanySelectedSymbolPointIds$).toBeObservable(
        hot('a', { a: SymbolPointsActions.saveCompanySelectedSymbolPointIdsFailure() })
      );
    });
  });

  describe('createCustomSymbolPoint$', () => {
    it('should dispatch CreateCustomSymbolPointSuccess action when creating a custom symbol point', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const customSymbolPoint: SymbolPointResponse = {
        status: 'success',
        message: null,
        data: {
          isDefault: false,
          id: 'custom-id-1',
          name: 'Custom Test 1',
          fileType: 'svg',
          url: 'https://url.to.file',
          tags: [],
        },
      };
      actions$ = hot('a', {
        a: SymbolPointsActions.createCustomCompanySymbolPoint({ name: 'test', svgSymbolContent: '' }),
      });

      const serviceSpy = spyOn(symbolPointsService, 'createCompanySymbolPoint').and.returnValue(of(customSymbolPoint));

      effects = TestBed.inject(SymbolPointsEffects);

      expect(effects.createCustomSymbolPoint$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.createCustomCompanySymbolPointSuccess({
            symbolPoint: customSymbolPoint.data,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch CreateCustomSymbolPointFailure action when custom symbol point creation fails', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      actions$ = hot('a', {
        a: SymbolPointsActions.createCustomCompanySymbolPoint({ name: 'test', svgSymbolContent: '' }),
      });

      spyOn(symbolPointsService, 'createCompanySymbolPoint').and.returnValue(throwError(''));

      effects = TestBed.inject(SymbolPointsEffects);

      expect(effects.createCustomSymbolPoint$).toBeObservable(
        hot('a', { a: SymbolPointsActions.createCustomCompanySymbolPointFailure() })
      );
    });
  });

  describe('saveSelectedCustomCompanySymbolPointAfterCreating$', () => {
    it('should dispatch SaveCompanySelectedSymbolPointIdsSuccess action when marking a custom symbol point as selected', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.createCustomCompanySymbolPointSuccess({
          symbolPoint: {
            isDefault: false,
            id: 'custom-id-1',
            name: 'Custom Test 1',
            fileType: 'svg',
            url: 'https://url.to.file',
            tags: [],
          },
        }),
      });

      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const saveCompanySelectedSymbolPointIdsResponse: CompanySymbolPointsIds = {
        message: null,
        status: 'success',
        data: { chosenSymbolPointIds: ['1', '2', 'custom-id-1'], chosenDefaultSymbolPointIds: ['3', '4'] },
      };
      const saveCompanySelectedSymbolPointIdsSpy = spyOn(
        symbolPointsService,
        'saveCompanySelectedSymbolPointIds'
      ).and.returnValue(of(saveCompanySelectedSymbolPointIdsResponse));

      effects = TestBed.inject(SymbolPointsEffects);

      const newSelectedCompanySymbolPointIds = ['1', '2', 'custom-id-1'];

      expect(effects.saveSelectedCustomCompanySymbolPointAfterCreating$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.saveCompanySelectedSymbolPointIdsSuccess({
            chosenDefaultSymbolPointIds: saveCompanySelectedSymbolPointIdsResponse.data.chosenDefaultSymbolPointIds,
            chosenSymbolPointIds: newSelectedCompanySymbolPointIds,
          }),
        })
      );
      expect(saveCompanySelectedSymbolPointIdsSpy).toHaveBeenCalledOnceWith(['5', 'custom-id-1'], false);
    });

    it('should dispatch SaveCompanySelectedSymbolPointIdsFailure action when marking a custom symbol point as selected fails', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      actions$ = hot('a', {
        a: SymbolPointsActions.createCustomCompanySymbolPointSuccess({
          symbolPoint: {
            isDefault: false,
            id: 'custom-id-1',
            name: 'Custom Test 1',
            fileType: 'svg',
            url: 'https://url.to.file',
            tags: [],
          },
        }),
      });

      spyOn(symbolPointsService, 'saveCompanySelectedSymbolPointIds').and.returnValue(throwError(''));

      effects = TestBed.inject(SymbolPointsEffects);

      expect(effects.saveSelectedCustomCompanySymbolPointAfterCreating$).toBeObservable(
        hot('a', { a: SymbolPointsActions.saveCompanySelectedSymbolPointIdsFailure() })
      );
    });
  });

  describe('constructor', () => {
    it('should not dispatch any actions when customerSelected$ emits false', () => {
      effects = TestBed.inject(SymbolPointsEffects);
      expect(store.dispatch).not.toHaveBeenCalled();
    });

    it('should dispatch loadSymbolPoints and loadCompanySelectedSymbolPointIds actions when customerSelected$ emits true', () => {
      customerFacadeStub.selectedCustomerId$ = of('id');
      effects = TestBed.inject(SymbolPointsEffects);

      const actions = [SymbolPointsActions.loadSymbolPoints(), SymbolPointsActions.loadCompanySelectedSymbolPointIds()];

      expect(store.dispatch).toHaveBeenCalledWith(actions[0]);
      expect(store.dispatch).toHaveBeenCalledWith(actions[1]);
    });
  });
});
