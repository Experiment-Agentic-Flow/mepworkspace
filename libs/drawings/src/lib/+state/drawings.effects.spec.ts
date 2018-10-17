import { TestBed, async } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';
import { DrawingsEffects } from './drawings.effects';
import { LoadDrawings, DrawingsLoaded, DrawingsLoadError } from './drawings.actions';
import { DrawingsService } from '../services/drawings.service';

describe('DrawingsEffects', () => {
  let actions: Observable<any>;
  let effects: DrawingsEffects;
  let drawingsServiceStub: DrawingsService;

  beforeEach(() => {
    
    drawingsServiceStub = <any>{ getDrawingForEstimate(id: string) { } };

    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        DrawingsEffects,
        DataPersistence,
        { provide: DrawingsService, useFactory: () => drawingsServiceStub },
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(DrawingsEffects);
  });

  describe('loadDrawings$', () => {
    it('should return a drawing loaded action with the drawings payload', () => {
      const drawingResponse = ['A', 'B'];
      spyOn(drawingsServiceStub, 'getDrawingForEstimate').and.returnValue(of(drawingResponse));
      actions = hot('-a-|', { a: new LoadDrawings('A1') });

      expect(effects.loadDrawings$).toBeObservable(
        hot('-a-|', { a: new DrawingsLoaded(<any>drawingResponse) })
      );
    });

    it('should make a request for the id provided in the payload', () => {
      const getDrawingForEstimateSpy = spyOn(drawingsServiceStub, 'getDrawingForEstimate').and.returnValue(of([]));

      const id = 'A1'
      actions = hot('-a-|', { a: new LoadDrawings(id) });

      effects.loadDrawings$.subscribe(x =>
      {
        expect(getDrawingForEstimateSpy).toHaveBeenCalledWith(id);
      });
    });

    it('should handle errors by returning a drawings load error action', () => {
      const drawingResponse = ['A', 'B'];
      spyOn(drawingsServiceStub, 'getDrawingForEstimate').and.returnValue(throwError('error loading drawings'));
      actions = hot('-a-|', { a: new LoadDrawings('A1') });

      expect(effects.loadDrawings$).toBeObservable(
        hot('-a-|', { a: new DrawingsLoadError('error loading drawings') })
      );
    });
  });
});
