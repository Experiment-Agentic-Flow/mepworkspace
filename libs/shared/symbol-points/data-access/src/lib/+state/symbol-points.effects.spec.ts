import { TestBed, async } from '@angular/core/testing';

import { Observable, of, throwError } from 'rxjs';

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

    // fit('should call getDefaultIds() and getByIds() dispatch the action loadSymbolPointsSuccess()',() => {
    //   const mockSymbolIDs = ['1','2'];
    //   const symbolPointsService = TestBed.inject(SymbolPointsService);
    //   const getDefaultIdsSpy = spyOn(symbolPointsService, 'getDefaultIds').and.returnValues(<any>of({data: mockSymbolIDs}));;
    
    //   actions$ = hot('a', { a: new SymbolPointsActions.RequestSymbolPoints() });
    //   const expected = cold('(b)', {
    //     b: symbolPointsService.getByIds(mockSymbolIDs),
    //   });
    //   effects = TestBed.inject(SymbolPointsEffects);
    //   // expect(effects.loadSymbolPointIDs$).toHaveBeenCalled();
    //   expect(getDefaultIdsSpy).toHaveBeenCalled();
    //   // expect(symbolPointsService.getByIds).toHaveBeenCalledWith(mockSymbolIDs);
    //   // expect(effects.loadSymbolPointIDs$)
    // });


    fit('should call getDefaultIds() and getByIds() dispatch the action loadSymbolPointsSuccess()',() => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const mockSymbolIDs = {data:['1','2']};
      const mockSymbolPoints = [<any>{id: '1'}];
      const getDefaultIdsSpy = spyOn(symbolPointsService, 'getDefaultIds').and
      .returnValues(<any>of({data: mockSymbolIDs}));
      const getByIdsSpy = spyOn(symbolPointsService, 'getByIds').and
      .returnValues(<any>of({data: mockSymbolPoints}));

      actions$ = hot('a', {a: new SymbolPointsActions.RequestSymbolPoints()});
      
      effects = TestBed.inject(SymbolPointsEffects);
      // getTestScheduler().flush();
      expect(effects.loadSymbolPointIDs$).toBeObservable(hot('a', {a: SymbolPointsActions.loadSymbolPointsSuccess({
        payload: mockSymbolPoints
      })}));
      expect(getDefaultIdsSpy).toHaveBeenCalled();
      expect(getByIdsSpy).toHaveBeenCalled();
    });  

    it('should call getDefaultIds() and getByIds() dispatch the action loadSymbolPointsFailure()',() => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const mockSymbolIDs = {data:['1','2']};
      const mockSymbolPoints: SymbolPoint[] = [<any>{id: '1'}];
      const getDefaultIdsSpy = spyOn(symbolPointsService, 'getDefaultIds').and.returnValues(<any>throwError(''));
      const getByIdsSpy = spyOn(symbolPointsService, 'getByIds').and.returnValues(<any>throwError(''));
      
      actions$ = hot('a', {a: new SymbolPointsActions.RequestSymbolPoints()});
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.loadSymbolPointIDs$).toBeObservable(hot('a', {a: SymbolPointsActions.loadSymbolPointsFailure()}));
      expect(getDefaultIdsSpy).toHaveBeenCalled();
    }); 
  });
  
});
