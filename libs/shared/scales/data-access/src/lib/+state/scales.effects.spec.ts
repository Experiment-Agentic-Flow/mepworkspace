import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { hot } from '@nrwl/angular/testing';
import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule, DataPersistence } from '@nrwl/angular';
import { ScalesEffects } from './scales.effects';
import * as ScalesActions from './scales.actions';
import { ScalesService } from '../services/scales.service';

describe('ScalesEffects', () => {
  let actions$: Observable<any>;
  let effects: ScalesEffects;

  let scalesService: ScalesService = <any>{
    getScales() { },

  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ScalesEffects,
        DataPersistence,
        { provide: ScalesService, useFactory: () => scalesService },
        provideMockActions(() => actions$),
      ],
    });
    effects = TestBed.inject(ScalesEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(ScalesEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadScales$', () => {
    it('should call getScales dispatch the action loadScalesSuccess()', () => {
      const scalesService = TestBed.inject(ScalesService);
      const mockScales = { data: [{ id: 132557, name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches", drawingLength: 5, drawingUoM: "Meters", category: "Metric" }] };
      const getScalesSpy = spyOn(scalesService, 'getScales').and
        .returnValues(<any>of(mockScales.data));

      actions$ = hot('a', { a: new ScalesActions.RequestScales() });

      effects = TestBed.inject(ScalesEffects);
      expect(effects.loadScales$).toBeObservable(hot('a', {
        a: ScalesActions.loadScalesSuccess({
          payload: mockScales.data
        })
      }));
      expect(getScalesSpy).toHaveBeenCalled();
    });

    it('should dispatch loadScalesError action when service return result invalid', () => {
      const settingsService = TestBed.inject(ScalesService);
      actions$ = hot('a', { a: new ScalesActions.RequestScales() });
      const serviceSpy = spyOn(settingsService, 'getScales').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(ScalesEffects);
      expect(effects.loadScales$).toBeObservable(hot('a', { a: ScalesActions.loadScalesError() }));
    });
  });
});


