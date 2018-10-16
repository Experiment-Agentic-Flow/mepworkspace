import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';

import { DrawingsEffects } from './drawings.effects';
import { LoadDrawings, DrawingsLoaded } from './drawings.actions';
import { DrawingsService } from '../services/drawings.service';

describe('DrawingsEffects', () => {
  let actions: Observable<any>;
  let effects: DrawingsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        DrawingsEffects,
        DataPersistence,
        { provide: DrawingsService, useValue: { getDrawingByJob() { return cold('a|', []); } } },
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(DrawingsEffects);
  });

  describe('loadDrawings$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadDrawings('') });

      expect(effects.loadDrawings$).toBeObservable(
        hot('-a-|', { a: new DrawingsLoaded([]) })
      );
    });
  });
});
