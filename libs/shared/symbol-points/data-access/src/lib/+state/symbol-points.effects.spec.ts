import { TestBed, async } from '@angular/core/testing';

import { EMPTY, Observable, of, throwError } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot, cold, getTestScheduler } from '@nrwl/angular/testing';

import { SymbolPointsEffects } from './symbol-points.effects';
import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsService } from '../services/symbol-points.service';
import { SymbolPoint } from '@hcworkspace/data-models/estimate-models';

describe('SymbolPointsEffects', () => {
  let actions$: Observable<any>;
  let effects: SymbolPointsEffects;
   const symbolPointsstub =  {
    getDefaultIds(){},
    getByIds(){}
  }
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        SymbolPointsEffects,
        DataPersistence,
        provideMockActions(() => actions$),
        provideMockStore(),
        {provide: SymbolPointsService, useFactory: () => symbolPointsstub}
      ],
    });

    effects = TestBed.get(SymbolPointsEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(SymbolPointsEffects);
    expect(effects).toBeTruthy();
  });
  describe('loadSymbolPointIDs$', () => {
    it('should call getDefaultIds() and getByIds() dispatch the action loadSymbolPointsSuccess()',() => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const mockSymbolIDs = {data:['1','2']};
      const mockSymbolPoints = [<any>{id: '1'}];
      const getDefaultIdsSpy = spyOn(symbolPointsService, 'getDefaultIds').and
      .returnValues(<any>of({data: mockSymbolIDs}));
      const getByIdsSpy = spyOn(symbolPointsService, 'getByIds').and
      .returnValues(<any>of({data: mockSymbolPoints}));

      actions$ = hot('a', {a: new SymbolPointsActions.RequestSymbolPoints()});
      
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.loadSymbolPointIDs$).toBeObservable(hot('a', {a: SymbolPointsActions.loadSymbolPointsSuccess({
        payload: mockSymbolPoints
      })}));
      expect(getDefaultIdsSpy).toHaveBeenCalled();
      expect(getByIdsSpy).toHaveBeenCalled();
    });  
 
    it('should call getDefaultIds() dispatch the action loadSymbolPointsFailure()',() => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const getDefaultIdsSpy = spyOn(symbolPointsService, 'getDefaultIds').and.returnValues(<any>throwError(EMPTY));
      const getByIdsSpy = spyOn(symbolPointsService, 'getByIds').and.returnValues(<any>throwError(EMPTY));
      const subject = TestBed.inject<SymbolPointsEffects>(SymbolPointsEffects);
      
      actions$ = hot('a', {a: new SymbolPointsActions.RequestSymbolPoints()});
      effects = TestBed.inject(SymbolPointsEffects);
      expect(subject.loadSymbolPointIDs$).toBeObservable(hot('a', {a: SymbolPointsActions.loadSymbolPointsFailure()}));
    }); 

    it('should call getDefaultIds() and success dispatch and getByIds() dispatch the action loadSymbolPointsFailure()',() => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const mockSymbolIDs = {data:['1','2']};
      const getDefaultIdsSpy =spyOn(symbolPointsService, 'getDefaultIds').and
      .returnValues(<any>of({data: mockSymbolIDs}));
      const getByIdsSpy = spyOn(symbolPointsService, 'getByIds').and.returnValues(<any>throwError(EMPTY));
      const subject = TestBed.inject<SymbolPointsEffects>(SymbolPointsEffects);
      actions$ = hot('a', {a: new SymbolPointsActions.RequestSymbolPoints()});
      effects = TestBed.inject(SymbolPointsEffects);
      expect(subject.loadSymbolPointIDs$).toBeObservable(hot('a', {a: SymbolPointsActions.loadSymbolPointsFailure()}));
      expect(getDefaultIdsSpy).toHaveBeenCalled();
    }); 
  });
  
});
