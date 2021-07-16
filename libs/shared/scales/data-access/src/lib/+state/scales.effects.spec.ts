import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { hot } from '@nrwl/angular/testing';
import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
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
    it('should call getScales() method and dispatch loadScalesSuccess() action when service result is valid and return a json string object', () => {
      actions$ = hot('a', { a: ScalesActions.loadScales() });

      scalesService = TestBed.inject(ScalesService);

      const template = <any>{
        id: 132557, name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches", drawingLength: 5, drawingUoM: "Meters", category: "Metric"
      };

      const serviceSpy = spyOn(scalesService, 'getScales').and.returnValue(of(template));
      effects = TestBed.inject(ScalesEffects);

      expect(effects.loadScales$).toBeObservable(hot('a', { a: ScalesActions.loadScalesSuccess(template) }));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call getScales() method and dispatch loadScalesError when the service errors', () => {
      actions$ = hot('a', { a: ScalesActions.loadScales() });
      scalesService = TestBed.inject(ScalesService);

      const serviceSpy = spyOn(scalesService, 'getScales').and.returnValue(throwError("Load template error"));
      effects = TestBed.inject(ScalesEffects);

      expect(effects.loadScales$).toBeObservable(hot('a', { a: ScalesActions.loadScalesError() }));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });


});
