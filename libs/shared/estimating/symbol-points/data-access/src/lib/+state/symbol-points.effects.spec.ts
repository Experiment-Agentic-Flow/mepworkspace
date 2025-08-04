import { TestBed } from '@angular/core/testing';
import { JSend, SymbolPoint, SymbolPointCompanySetting } from '@hcworkspace/shared/estimating/symbol-points/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { SymbolPointsService } from '../services/symbol-points.service';
import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsEffects } from './symbol-points.effects';
import { SymbolPointsFacade } from './symbol-points.facade';
import { SymbolPointsState, initialState } from './symbol-points.reducer';

describe('SymbolPointsEffects', () => {
  let actions$: Observable<any>;
  let effects: SymbolPointsEffects;
  let symbolPointsService: SymbolPointsService;
  let symbolPointsFacade: SymbolPointsFacade;
  let store: MockStore<SymbolPointsState>;
  let licenseApi: LicenseApi;
  let toastService: ToastService;

  beforeEach(() => {
    symbolPointsFacade = MockService(SymbolPointsFacade, {
      get selectedDefaultSymbolPointIds$() {
        return of(['default1']);
      },
      get selectedCompanySymbolPointIds$() {
        return of(['company1']);
      },
      get allSymbolPoints$() {
        return of([]);
      },
    });

    toastService = MockService(ToastService, {});

    symbolPointsService = MockService(SymbolPointsService);

    licenseApi = MockService(LicenseApi, {
      get licenseAccountId$() {
        return of(null);
      },
    });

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
        { provide: LicenseApi, useValue: licenseApi },
      ],
    });

    store = TestBed.inject(Store) as MockStore<SymbolPointsState>;
    jest.spyOn(store, 'dispatch');
  });

  it('should be created', () => {
    effects = TestBed.inject(SymbolPointsEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadSymbolPointIDs$', () => {
    it('should call getDefaultIds() and getByIds() dispatch the action loadSymbolPointsSuccess()', () => {
      const mockSymbolIDs = { status: 'status', message: 'message', data: ['1', '2'] } as JSend<string[]>;
      const mockSymbolPoints = [
        { id: '1', name: 'Point 1', fileType: 'type', tags: [], url: 'url', isDefault: false },
      ] as SymbolPoint[];
      const getAllIdsSpy = jest.spyOn(symbolPointsService, 'getAllIds').mockReturnValue(of(mockSymbolIDs));
      const getByIdsSpy = jest
        .spyOn(symbolPointsService, 'getByIds')
        .mockReturnValue(of({ status: 'status', message: 'message', data: mockSymbolPoints }));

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
      jest.spyOn(symbolPointsService, 'getAllIds').mockReturnValue(<any>throwError(EMPTY));
      jest.spyOn(symbolPointsService, 'getByIds').mockReturnValue(<any>throwError(EMPTY));
      const subject = TestBed.inject<SymbolPointsEffects>(SymbolPointsEffects);

      actions$ = hot('a', { a: SymbolPointsActions.loadSymbolPoints });
      effects = TestBed.inject(SymbolPointsEffects);
      expect(subject.loadSymbolPoints$).toBeObservable(hot('a', { a: SymbolPointsActions.loadSymbolPointsFailure() }));
    });

    it('should call getAllIds() and dispatch loadSymbolPointsFailure() when getByIds() fails', () => {
      const mockSymbolIDs = { status: 'status', message: 'message', data: ['1', '2'] } as JSend<string[]>;
      const getAllIdsSpy = jest.spyOn(symbolPointsService, 'getAllIds').mockReturnValue(of(mockSymbolIDs));
      const getByIdsSpy = jest.spyOn(symbolPointsService, 'getByIds').mockReturnValue(throwError(() => EMPTY));

      actions$ = hot('a', { a: SymbolPointsActions.loadSymbolPoints });

      effects = TestBed.inject(SymbolPointsEffects);

      expect(effects.loadSymbolPoints$).toBeObservable(hot('a', { a: SymbolPointsActions.loadSymbolPointsFailure() }));

      expect(getAllIdsSpy).toHaveBeenCalled();
      expect(getByIdsSpy).toHaveBeenCalled();
    });

    it('should not call getByIds() when IdsResponse.data is empty or null', () => {
      const mockSymbolIDsEmpty = { status: 'status', message: 'message', data: [] } as JSend<string[]>;
      const mockSymbolIDsNull = { status: 'status', message: 'message', data: null } as JSend<string[]>;

      jest
        .spyOn(symbolPointsService, 'getAllIds')
        .mockReturnValueOnce(of(mockSymbolIDsEmpty))
        .mockReturnValueOnce(of(mockSymbolIDsNull));
      const getByIdsSpy = jest.spyOn(symbolPointsService, 'getByIds').mockImplementation();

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
      const selectedCompanySymbolPointIds: JSend<SymbolPointCompanySetting> = {
        message: null,
        status: 'success',
        data: { chosenSymbolPointIds: ['1', '2'], chosenDefaultSymbolPointIds: ['3', '4'] },
      };
      actions$ = hot('a', { a: SymbolPointsActions.loadCompanySettings });
      const serviceSpy = jest
        .spyOn(symbolPointsService, 'getCompanySettings')
        .mockReturnValue(of(selectedCompanySymbolPointIds));
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.loadCompanySelectedSymbolPoints$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.loadCompanySettingsSuccess({
            chosenDefaultSymbolPointIds: selectedCompanySymbolPointIds.data.chosenDefaultSymbolPointIds,
            chosenSymbolPointIds: selectedCompanySymbolPointIds.data.chosenSymbolPointIds,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch LoadCompanySelectedSymbolPointIdsFailure action when service return result invalid', () => {
      actions$ = hot('a', { a: SymbolPointsActions.loadCompanySettings });
      jest.spyOn(symbolPointsService, 'getCompanySettings').mockReturnValue(<any>throwError(''));
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.loadCompanySelectedSymbolPoints$).toBeObservable(
        hot('a', { a: SymbolPointsActions.loadCompanySettingsFailure() })
      );
    });
  });

  describe('saveCompanySettings$', () => {
    it('should save company settings to server after 4 seconds - success', (done) => {
      jest
        .spyOn(symbolPointsFacade, 'selectedDefaultSymbolPointIds$', 'get')
        .mockReturnValue(of(['default1', 'default2']));
      jest
        .spyOn(symbolPointsFacade, 'selectedCompanySymbolPointIds$', 'get')
        .mockReturnValue(of(['company1', 'company2']));
      jest
        .spyOn(symbolPointsService, 'saveCompanySettings')
        .mockReturnValue(of({} as JSend<SymbolPointCompanySetting>));

      const scheduler = getTestScheduler();
      scheduler.run(() => {
        actions$ = hot('a', { a: SymbolPointsActions.saveCompanySettings() });
        effects = TestBed.inject(SymbolPointsEffects);

        expect(effects.saveCompanySettings$).toBeObservable(
          hot('4s a', { a: SymbolPointsActions.saveCompanySettingsSuccess() })
        );
        expect(symbolPointsService.saveCompanySettings).toHaveBeenCalledWith({
          chosenDefaultSymbolPointIds: ['default1', 'default2'],
          chosenSymbolPointIds: ['company1', 'company2'],
        });

        done();
      });
    });

    it('should save company settings to server after 4 seconds - success', (done) => {
      jest
        .spyOn(symbolPointsFacade, 'selectedDefaultSymbolPointIds$', 'get')
        .mockReturnValue(of(['default1', 'default2']));
      jest
        .spyOn(symbolPointsFacade, 'selectedCompanySymbolPointIds$', 'get')
        .mockReturnValue(of(['company1', 'company2']));
      jest.spyOn(symbolPointsService, 'saveCompanySettings').mockReturnValue(throwError(() => new Error('😭')));
      jest.spyOn(toastService, 'error');

      const scheduler = getTestScheduler();
      scheduler.run(() => {
        actions$ = hot('a', { a: SymbolPointsActions.saveCompanySettings() });
        effects = TestBed.inject(SymbolPointsEffects);

        expect(effects.saveCompanySettings$).toBeObservable(
          hot('4s a', { a: SymbolPointsActions.saveCompanySettingsFailure() })
        );
        expect(toastService.error).toHaveBeenCalledWith('symbolPoints.symbolPointsCouldNotBeUpdated');

        done();
      });
    });
  });

  describe('reloadCompanySettingsOnSaveFailure$', () => {
    it('should reload company settings', () => {
      actions$ = hot('a', { a: SymbolPointsActions.saveCompanySettingsFailure() });
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.reloadCompanySettingsOnSaveFailure$).toBeObservable(
        hot('a', { a: SymbolPointsActions.loadCompanySettings() })
      );
    });
  });

  describe('toggleCompanySelectedSymbolPoint$', () => {
    it('should save company settings', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.toggleCompanySelectedSymbolPoint({ symbolPointId: 'testSymbolPointId', selected: true }),
      });
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.toggleCompanySelectedSymbolPoint$).toBeObservable(
        hot('a', { a: SymbolPointsActions.saveCompanySettings() })
      );
    });
  });

  describe('createCustomSymbolPoint$', () => {
    it('should dispatch CreateCustomSymbolPointSuccess action when creating a custom symbol point', () => {
      const customSymbolPoint: JSend<SymbolPoint> = {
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

      const serviceSpy = jest
        .spyOn(symbolPointsService, 'createCompanySymbolPoint')
        .mockReturnValue(of(customSymbolPoint));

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
      actions$ = hot('a', {
        a: SymbolPointsActions.createCustomCompanySymbolPoint({ name: 'test', svgSymbolContent: '' }),
      });

      jest.spyOn(symbolPointsService, 'createCompanySymbolPoint').mockReturnValue(throwError(''));

      effects = TestBed.inject(SymbolPointsEffects);

      expect(effects.createCustomSymbolPoint$).toBeObservable(
        hot('a', { a: SymbolPointsActions.createCustomCompanySymbolPointFailure() })
      );
    });
  });

  describe('saveSelectedCustomCompanySymbolPointAfterCreating$', () => {
    it('should dispatch saveCompanySettings', () => {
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

      effects = TestBed.inject(SymbolPointsEffects);

      expect(effects.saveSelectedCustomCompanySymbolPointAfterCreating$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.saveCompanySettings(),
        })
      );
    });
  });

  describe('deleteCompanySymbolPoints$', () => {
    it('should dispatch deleteCompanySymbolPointsSuccess when server returns true', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.deleteCompanySymbolPoints({ symbolPointIds: ['1', '2'] }),
      });

      jest
        .spyOn(symbolPointsService, 'deleteSymbolPoints')
        .mockReturnValue(of({ status: 'success', message: 'message', data: true }));

      effects = TestBed.inject(SymbolPointsEffects);

      expect(effects.deleteCompanySymbolPoints$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.deleteCompanySymbolPointsSuccess({ symbolPointIds: ['1', '2'] }),
        })
      );
    });

    it('should dispatch deleteCompanySymbolPointsFailure when server returns false', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.deleteCompanySymbolPoints({ symbolPointIds: ['1', '2'] }),
      });

      jest
        .spyOn(symbolPointsService, 'deleteSymbolPoints')
        .mockReturnValue(of({ status: 'success', message: 'message', data: false }));

      effects = TestBed.inject(SymbolPointsEffects);

      expect(effects.deleteCompanySymbolPoints$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.deleteCompanySymbolPointsFailure(),
        })
      );
    });

    it('should dispatch deleteCompanySymbolPointsFailure when server returns error', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.deleteCompanySymbolPoints({ symbolPointIds: ['1', '2'] }),
      });

      jest.spyOn(symbolPointsService, 'deleteSymbolPoints').mockReturnValue(throwError(''));

      effects = TestBed.inject(SymbolPointsEffects);

      expect(effects.deleteCompanySymbolPoints$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.deleteCompanySymbolPointsFailure(),
        })
      );
    });
  });

  describe('updateCustomSymbolPoint$', () => {
    it('should call updateSymbolPoint and dispatch updateCustomCompanySymbolPointSuccess', () => {
      const action = SymbolPointsActions.updateCustomCompanySymbolPoint({
        symbolPointUpdateRequest: { id: '1', name: 'Updated Point' },
      });

      actions$ = hot('a', { a: action });

      jest
        .spyOn(symbolPointsService, 'updateSymbolPoint')
        .mockReturnValue(of({ status: 'success', message: null, data: null }));
      jest.spyOn(toastService, 'success');

      effects = TestBed.inject(SymbolPointsEffects);

      expect(effects.updateCustomSymbolPoint$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.updateCustomCompanySymbolPointSuccess({
            symbolPointUpdateRequest: action.symbolPointUpdateRequest,
          }),
        })
      );
      expect(symbolPointsService.updateSymbolPoint).toHaveBeenCalledWith(action.symbolPointUpdateRequest);
    });

    it('should call updateSymbolPoint and dispatch updateCustomCompanySymbolPointFailure on error', () => {
      const action = SymbolPointsActions.updateCustomCompanySymbolPoint({
        symbolPointUpdateRequest: { id: '1', name: 'Updated Point' },
      });

      actions$ = hot('a', { a: action });

      jest.spyOn(symbolPointsService, 'updateSymbolPoint').mockReturnValue(throwError(() => new Error('Error')));
      jest.spyOn(toastService, 'error');

      effects = TestBed.inject(SymbolPointsEffects);

      expect(effects.updateCustomSymbolPoint$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.updateCustomCompanySymbolPointFailure(),
        })
      );
      expect(symbolPointsService.updateSymbolPoint).toHaveBeenCalledWith(action.symbolPointUpdateRequest);
    });

    it('should not proceed with update if a symbol point with the same name already exists', () => {
      const action = SymbolPointsActions.updateCustomCompanySymbolPoint({
        symbolPointUpdateRequest: { id: '1', name: 'Existing Point' },
      });

      actions$ = hot('a', { a: action });

      jest.spyOn(symbolPointsService, 'updateSymbolPoint');
      jest
        .spyOn(symbolPointsFacade, 'allSymbolPoints$', 'get')
        .mockReturnValue(of([{ id: '2', name: 'Existing Point' } as SymbolPoint]));

      effects = TestBed.inject(SymbolPointsEffects);

      expect(effects.updateCustomSymbolPoint$).toBeObservable(hot(''));
      expect(symbolPointsService.updateSymbolPoint).not.toHaveBeenCalled();
    });
  });

  describe('constructor', () => {
    it('should not dispatch any actions when customerSelected$ emits false', () => {
      effects = TestBed.inject(SymbolPointsEffects);
      expect(store.dispatch).not.toHaveBeenCalled();
    });

    it('should dispatch loadSymbolPoints and loadCompanySettings actions when licenseAccountId$ emits truthy', () => {
      jest.spyOn(licenseApi, 'licenseAccountId$', 'get').mockReturnValue(of('id'));
      effects = TestBed.inject(SymbolPointsEffects);

      const actions = [SymbolPointsActions.loadSymbolPoints(), SymbolPointsActions.loadCompanySettings()];

      expect(store.dispatch).toHaveBeenCalledWith(actions[0]);
      expect(store.dispatch).toHaveBeenCalledWith(actions[1]);
    });
  });
});
