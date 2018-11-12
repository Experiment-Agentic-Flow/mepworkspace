import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { LineItemsEffects } from './line-items.effects';
import { LoadLineItems, LineItemsLoaded } from './line-items.actions';

describe('LineItemsEffects', () => {
  let actions: Observable<any>;
  let effects: LineItemsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        LineItemsEffects,
        DataPersistence,
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(LineItemsEffects);
  });

  describe('loadLineItems$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadLineItems() });
      expect(effects.loadLineItems$).toBeObservable(
        hot('-a-|', { a: new LineItemsLoaded([]) })
      );
    });
  });
});
