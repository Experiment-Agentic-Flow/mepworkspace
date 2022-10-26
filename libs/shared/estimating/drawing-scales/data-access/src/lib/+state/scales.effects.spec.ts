import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule, DataPersistence } from '@nrwl/angular';
import { ScalesEffects } from './scales.effects';
import * as ScalesActions from './scales.actions';
import { ScalesService } from '../services/scales.service';
import { ScalesFacade } from './scales.facade';

describe('ScalesEffects', () => {
  let actions$: Observable<any>;
  let effects: ScalesEffects;

  const scalesService: ScalesService = <any>{
    getScales() {},
    createScale() {},
    deleteScale() {},
  };

  const scalesFacade: ScalesFacade = <any>{
    getSelectedScaleId$: of('1234'),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ScalesEffects,
        DataPersistence,
        { provide: ScalesService, useFactory: () => scalesService },
        { provide: ScalesFacade, useFactory: () => scalesFacade },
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
      const mockScales = <any>{
        data: [
          {
            id: '132557',
            name: '1/39 = 1',
            screenLength: 1,
            screenLengthUoM: 'Inches',
            drawingLength: 5,
            drawingUoM: 'Meters',
            category: 'Metric',
          },
        ],
      };
      const getScalesSpy = spyOn(scalesService, 'getScales').and.returnValues(<any>of(mockScales.data));

      actions$ = hot('a', { a: ScalesActions.loadScales() });

      effects = TestBed.inject(ScalesEffects);
      expect(effects.loadScales$).toBeObservable(
        hot('a', {
          a: ScalesActions.loadScalesSuccess({
            payload: mockScales.data,
          }),
        })
      );
      expect(getScalesSpy).toHaveBeenCalled();
    });

    it('should dispatch loadScalesError action when service return result invalid', () => {
      const settingsService = TestBed.inject(ScalesService);
      actions$ = hot('a', { a: ScalesActions.loadScales() });
      const serviceSpy = spyOn(settingsService, 'getScales').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(ScalesEffects);
      expect(effects.loadScales$).toBeObservable(hot('a', { a: ScalesActions.loadScalesError() }));
    });
  });

  describe('createScale$', () => {
    it('should call createScale() and dispatch the action createScalesSuccess', () => {
      const scalesService = TestBed.inject(ScalesService);
      const mockScale = <any>{ name: 'first' };
      const mockCreatedScale = <any>{ name: 'first' };
      actions$ = hot('a', { a: ScalesActions.createScale(mockScale) });
      const serviceSpy = spyOn(scalesService, 'createScale').and.returnValue(<any>of(mockCreatedScale));
      effects = TestBed.inject(ScalesEffects);

      expect(effects.createScale$).toBeObservable(
        hot('a', {
          a: ScalesActions.createScaleSuccess({
            payload: mockCreatedScale,
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch LoadUpdatedSymbolPointIdsFailure when update returns a failure or invalid', () => {
      const scalesService = TestBed.inject(ScalesService);
      const mockScale = <any>{ name: 'first' };
      actions$ = hot('a', { a: ScalesActions.createScale(mockScale) });

      const serviceSpy = spyOn(scalesService, 'createScale').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(ScalesEffects);
      expect(effects.createScale$).toBeObservable(hot('a', { a: ScalesActions.createScaleError() }));
    });
  });

  describe('deleteScale$', () => {
    it('should call deleteScale() and dispatch the action deleteScaleSuccess', () => {
      actions$ = hot('a', { a: ScalesActions.deleteScale() });

      const scalesServiceStub = TestBed.inject(ScalesService);
      const drawingServiceSpy = spyOn(scalesServiceStub, 'deleteScale').and.returnValue(cold('a|', {}));

      const subject: ScalesEffects = TestBed.inject(ScalesEffects);
      subject.deleteScale$.subscribe();
      getTestScheduler().flush();

      expect(drawingServiceSpy).toHaveBeenCalled();
    });

    it('should fire a deleteScaleFailed action with deleteScale error', () => {
      const scalesService = TestBed.inject(ScalesService);
      actions$ = hot('a', { a: ScalesActions.deleteScale() });

      spyOn(scalesService, 'deleteScale').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(ScalesEffects);
      expect(effects.deleteScale$).toBeObservable(hot('a', { a: ScalesActions.deleteScaleFailed() }));
    });
  });
});
