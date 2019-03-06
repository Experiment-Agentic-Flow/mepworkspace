import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { CloseoutEffects } from './closeout.effects';
import { LoadAllLaborTotals, AllLaborTotalsLoaded } from './closeout.actions';

describe('CloseoutEffects', () => {
  let actions: Observable<any>;
  let effects: CloseoutEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [CloseoutEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(CloseoutEffects);
  });

  xdescribe('loadCloseout$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadAllLaborTotals("estimateId") });
      expect(effects.loadAllLaborTotals$).toBeObservable(hot('-a-|', { a: new AllLaborTotalsLoaded({id: 'mock'}) }));
    });
  });
});
