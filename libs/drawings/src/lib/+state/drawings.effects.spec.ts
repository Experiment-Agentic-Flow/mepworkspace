import { async, TestBed } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';

import { DrawingsEffects } from './drawings.effects';
import { LoadDrawings, DrawingsLoaded, ConvertDrawing, ConvertDrawingError } from './drawings.actions';
import { DrawingsService } from '../services/drawings.service';
import { Drawing } from './drawings.reducer';
import { tap } from 'rxjs/operators';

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
        { provide: DrawingsService, useValue: {
          getDrawingForEstimate() { return cold('a|', { a: [] }); },
          convertDrawing() { return cold('a|', { a: 'some-job-id' }) }
        }},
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

  describe('convertDrawing$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new ConvertDrawing('drawingId', 'filename.pdf') });

      expect(effects.convertDrawing$).toBeObservable(
        hot('-a-|', { a: new LoadDrawings('some-job-id') })
      );
    });

    it('should handle errors', () => {
      actions = hot('-a-|', { a: new ConvertDrawing('drawingId', 'filename.pdf') });

      const drawingsService = TestBed.get(DrawingsService);
      const spy = spyOn(drawingsService, 'convertDrawing').and.returnValue(cold('#', {}, 'There has been an error!'));

      expect(effects.convertDrawing$).toBeObservable(
        hot('-a-|', { a: new ConvertDrawingError('There has been an error!') })
      );

      spy.and.callThrough();
    });
  });
});
