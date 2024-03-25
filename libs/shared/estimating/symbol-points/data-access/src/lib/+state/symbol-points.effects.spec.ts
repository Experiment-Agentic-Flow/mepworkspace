import { TestBed } from '@angular/core/testing';
import { CompanySymbolPointsIds, SymbolPointResponse } from '@hcworkspace/shared/estimating/symbol-points/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { SymbolPointsService } from '../services/symbol-points.service';
import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsEffects } from './symbol-points.effects';
import { SymbolPointsFacade } from './symbol-points.facade';

describe('SymbolPointsEffects', () => {
  let actions$: Observable<any>;
  let effects: SymbolPointsEffects;
  let symbolPointsService: SymbolPointsService;
  let symbolPointsFacade: SymbolPointsFacade;

  beforeEach(() => {
    symbolPointsFacade = MockService(SymbolPointsFacade, {
      selectedCompanySymbolPointIds$: of(['5']),
    });

    symbolPointsService = MockService(SymbolPointsService);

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
        provideMockStore(),
        { provide: SymbolPointsFacade, useValue: symbolPointsFacade },
        { provide: SymbolPointsService, useValue: symbolPointsService },
      ],
    });

    effects = TestBed.inject(SymbolPointsEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(SymbolPointsEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadSymbolPointIDs$', () => {
    it('should call getDefaultIds() and getByIds() dispatch the action loadSymbolPointsSuccess()', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const mockSymbolIDs = { data: ['1', '2'] };
      const mockSymbolPoints = [<any>{ id: '1' }];
      const getAllIdsSpy = spyOn(symbolPointsService, 'getAllIds').and.returnValues(<any>of({ data: mockSymbolIDs }));
      const getByIdsSpy = spyOn(symbolPointsService, 'getByIds').and.returnValues(<any>of({ data: mockSymbolPoints }));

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

    it('should call getAllIds() and success dispatch and getByIds() dispatch the action loadSymbolPointsFailure()', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const mockSymbolIDs = { data: ['1', '2'] };
      const getAllIdsSpy = spyOn(symbolPointsService, 'getAllIds').and.returnValues(<any>of({ data: mockSymbolIDs }));
      spyOn(symbolPointsService, 'getByIds').and.returnValues(<any>throwError(EMPTY));
      const subject = TestBed.inject<SymbolPointsEffects>(SymbolPointsEffects);
      actions$ = hot('a', { a: SymbolPointsActions.loadSymbolPoints });
      effects = TestBed.inject(SymbolPointsEffects);
      expect(subject.loadSymbolPoints$).toBeObservable(hot('a', { a: SymbolPointsActions.loadSymbolPointsFailure() }));
      expect(getAllIdsSpy).toHaveBeenCalled();
    });
  });

  describe('loadSelectedSymbolPoints$', () => {
    it('should call getSelectedSymbolPoints() method and dispatch LoadSelectedSymbolPointIdsSuccess() action when service return is valid', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const selectedSymbolPoints = { data: { chosenSymbolPointIds: ['1', '2'] } };
      actions$ = hot('a', { a: SymbolPointsActions.loadSelectedSymbolPointIds });
      const serviceSpy = spyOn(symbolPointsService, 'getSelectedSymbolPointsIds').and.returnValue(
        <any>of(selectedSymbolPoints)
      );
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.loadSelectedSymbolPoints$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.loadSelectedSymbolPointIdsSuccess({
            payload: selectedSymbolPoints.data.chosenSymbolPointIds,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch LoadSelectedSymbolPointIdsFailure action when service return result invalid', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      actions$ = hot('a', { a: SymbolPointsActions.loadSelectedSymbolPointIds });
      const serviceSpy = spyOn(symbolPointsService, 'getSelectedSymbolPointsIds').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.loadSelectedSymbolPoints$).toBeObservable(
        hot('a', { a: SymbolPointsActions.loadSelectedSymbolPointIdsFailure() })
      );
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

  describe('saveSymbolPoints$', () => {
    it('should call the saveSelectedSymbolPoints() and dispatch LoadUpdatedSymbolPointIdsSuccess() action after save success', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const selectedSymbolPoints = { payload: ['1', '2'] };
      const updatedSymbolPoints = { data: { chosenSymbolPointIds: ['1', '2'] } };
      actions$ = hot('a', { a: SymbolPointsActions.loadUpdatedSymbolPointIds(selectedSymbolPoints) });
      const serviceSpy = spyOn(symbolPointsService, 'saveSelectedSymbolPoints').and.returnValue(
        <any>of(updatedSymbolPoints)
      );
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.saveSymbolPoints$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.loadUpdatedSymbolPointIdsSuccess({
            payload: updatedSymbolPoints.data.chosenSymbolPointIds,
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch LoadUpdatedSymbolPointIdsFailure when update returns a failure or invalid', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const selectedSymbolPoints = { payload: ['1', '2'] };
      actions$ = hot('a', { a: SymbolPointsActions.loadUpdatedSymbolPointIds(selectedSymbolPoints) });
      spyOn(symbolPointsService, 'saveSelectedSymbolPoints').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.saveSymbolPoints$).toBeObservable(
        hot('a', { a: SymbolPointsActions.loadUpdatedSymbolPointIdsFailure() })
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
});
