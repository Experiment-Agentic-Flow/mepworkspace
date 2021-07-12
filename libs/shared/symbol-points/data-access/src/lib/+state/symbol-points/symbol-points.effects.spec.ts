import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { SymbolPointsEffects } from './symbol-points.effects';
import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsService } from '../../symbol-points.service';
import { SymbolPoint } from './symbol-points.models';
describe('SymbolPointsEffects', () => {
  let actions$: Observable<any>;
  let effects: SymbolPointsEffects;

  const symbolPointsstub = {
    getSymbolPointIDs(){},
    getAllSymbolPoints(){}
  }
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [SymbolPointsEffects, 
        DataPersistence, 
        provideMockActions(() => actions$), 
        provideMockStore(),
        { provide: SymbolPointsService, useFactory: () => symbolPointsstub }
      ],
    });

    effects = TestBed.get(SymbolPointsEffects);
  });

  describe('loadSymbolPointIDs$', () => {
    it('should call getSymbolPointIDs() and dispatch the action loadSymbolPointIDsSuccess()',() => {
      const symbolPointsService = TestBed.inject(SymbolPointsService);
      const symbolIDs = {payload: ['1','2']};
      const symbolPoints: SymbolPoint[] = [{id: '1', name: 'first', tags: [], url: '', fileType: 'svg'}, {id: '2', name: 'second', tags: [], url: '', fileType: 'svg'}]
      actions$ = hot('a', SymbolPointsActions.loadSymbolPointIDs());
      const serviceSpy = spyOn(symbolPointsService, 'getSymbolPointIDs').and.returnValues(<any>of(symbolIDs));
      effects = TestBed.inject(SymbolPointsEffects);
      expect(effects.loadSymbolPointIDs$).toBeObservable(hot('a', {a: SymbolPointsActions.loadSymbolPointIDsSuccess({
        payload: symbolIDs.payload
      })}))
      expect(serviceSpy).toHaveBeenCalledTimes(2);
    });  
  });
});
