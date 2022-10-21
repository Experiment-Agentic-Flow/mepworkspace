import { TestBed } from '@angular/core/testing';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from 'jasmine-marbles';

import { SymbolPointsEffects } from './symbol-points.effects';
import { SymbolPointsService } from '../services/symbol-points.service';
import * as SymbolPointsActions from './symbol-points.actions';
import { TranslocoService } from '@ngneat/transloco';

describe('SymbolPointsEffects', () => {
  let actions$: Observable<any>;
  let effects: SymbolPointsEffects;
  const symbolPointsstub = {
    getDefaultIds() {},
    getByIds() {},
    saveSelectedSymbolPoints() {},
    getSelectedSymbolPoints() {},
  };

  const transLocoServiceStub: TranslocoService = <any>{
    translate(): any {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        SymbolPointsEffects,
        DataPersistence,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: SymbolPointsService, useFactory: () => symbolPointsstub },
        { provide: TranslocoService, useFactory: () => transLocoServiceStub },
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
      const getDefaultIdsSpy = spyOn(symbolPointsService, 'getDefaultIds').and.returnValues(
        <any>of({ data: mockSymbolIDs })
      );
      const getByIdsSpy = spyOn(symbolPointsService, 'getByIds').and.returnValues(<any>of({ data: mockSymbolPoints }));

      actions$ = hot('a', { a: new SymbolPointsActions.RequestSymbolPoints() });

      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.loadSymbolPoints$).toBeObservable(
        hot('a', {
          a: SymbolPointsActions.loadSymbolPointsSuccess({
            payload: mockSymbolPoints,
          }),
        })
      );
      expect(getDefaultIdsSpy).toHaveBeenCalled();
      expect(getByIdsSpy).toHaveBeenCalled();
    });

    it('should call getDefaultIds() dispatch the action loadSymbolPointsFailure()', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const getDefaultIdsSpy = spyOn(symbolPointsService, 'getDefaultIds').and.returnValues(<any>throwError(EMPTY));
      const getByIdsSpy = spyOn(symbolPointsService, 'getByIds').and.returnValues(<any>throwError(EMPTY));
      const subject = TestBed.inject<SymbolPointsEffects>(SymbolPointsEffects);

      actions$ = hot('a', { a: new SymbolPointsActions.RequestSymbolPoints() });
      effects = TestBed.inject(SymbolPointsEffects);
      expect(subject.loadSymbolPoints$).toBeObservable(hot('a', { a: SymbolPointsActions.loadSymbolPointsFailure() }));
    });

    it('should call getDefaultIds() and success dispatch and getByIds() dispatch the action loadSymbolPointsFailure()', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const mockSymbolIDs = { data: ['1', '2'] };
      const getDefaultIdsSpy = spyOn(symbolPointsService, 'getDefaultIds').and.returnValues(
        <any>of({ data: mockSymbolIDs })
      );
      const getByIdsSpy = spyOn(symbolPointsService, 'getByIds').and.returnValues(<any>throwError(EMPTY));
      const subject = TestBed.inject<SymbolPointsEffects>(SymbolPointsEffects);
      actions$ = hot('a', { a: new SymbolPointsActions.RequestSymbolPoints() });
      effects = TestBed.inject(SymbolPointsEffects);
      expect(subject.loadSymbolPoints$).toBeObservable(hot('a', { a: SymbolPointsActions.loadSymbolPointsFailure() }));
      expect(getDefaultIdsSpy).toHaveBeenCalled();
    });
  });

  describe('loadSelectedSymbolPoints$', () => {
    it('should call getSelectedSymbolPoints() method and dispatch LoadSelectedSymbolPointIdsSuccess() action when service return is valid', () => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const selectedSymbolPoints = { data: { chosenSymbolPointIds: ['1', '2'] } };
      actions$ = hot('a', { a: new SymbolPointsActions.RequestSelectedSymbolPointIDs() });
      const serviceSpy = spyOn(symbolPointsService, 'getSelectedSymbolPoints').and.returnValue(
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
      actions$ = hot('a', { a: new SymbolPointsActions.RequestSelectedSymbolPointIDs() });
      const serviceSpy = spyOn(symbolPointsService, 'getSelectedSymbolPoints').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.loadSelectedSymbolPoints$).toBeObservable(
        hot('a', { a: SymbolPointsActions.loadSelectedSymbolPointIdsFailure() })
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
      const serviceSpy = spyOn(symbolPointsService, 'saveSelectedSymbolPoints').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.saveSymbolPoints$).toBeObservable(
        hot('a', { a: SymbolPointsActions.loadUpdatedSymbolPointIdsFailure() })
      );
    });
  });
});
