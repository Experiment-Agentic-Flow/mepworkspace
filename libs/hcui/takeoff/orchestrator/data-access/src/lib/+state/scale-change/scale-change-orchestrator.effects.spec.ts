import { TestBed } from '@angular/core/testing';
import { SplitWindowDrawingApi } from '@hcworkspace/hcui/takeoff/split-window/api';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffOrchestratorEvents } from '@hcworkspace/takeoff/orchestrator/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import * as TakeoffOrchestratorActions from '../takeoff-orchestrator.actions';
import { ScaleChangeOrchestratorEffects } from './scale-change-orchestrator.effects';

describe('ScaleChangeOrchestratorEffects', () => {
  let actions$: Observable<any>;
  let effects: ScaleChangeOrchestratorEffects;
  let estimateLineItemService: EstimateLineItemService;
  let splitWindowDrawingApiStub: { isPrimaryDrawingDetached$: BehaviorSubject<boolean> };
  beforeEach(async () => {
    estimateLineItemService = MockService(EstimateLineItemService);
    splitWindowDrawingApiStub = {
      isPrimaryDrawingDetached$: new BehaviorSubject<boolean>(false),
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        ScaleChangeOrchestratorEffects,
        provideMockActions(() => actions$),
        { provide: MepToastService, useValue: MockService(MepToastService) },
        { provide: EstimateLineItemService, useValue: estimateLineItemService },
        { provide: SplitWindowDrawingApi, useValue: splitWindowDrawingApiStub },
      ],
    });

    effects = TestBed.inject(ScaleChangeOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
  describe('scaleChanged$', () => {
    it('should return TakeoffOrchestratorEvents.updateScaleSuccess when triggered by DrawingsEvents.scaleChanged, update is successful, and drawing is detached', () => {
      const drawingId = 'drawingId';
      const scaleMultiplierRatio = 1;
      actions$ = hot('a', {
        a: DrawingsEvents.scaleChanged({
          drawingId,
          scaleMultiplierRatio,
        }),
      });
      jest.spyOn(estimateLineItemService, 'updateEstimateItemsOnScaleChange').mockReturnValue(of({}));
      splitWindowDrawingApiStub.isPrimaryDrawingDetached$.next(true);

      expect(effects.updateLineItemsForScaleChange$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorEvents.updateScaleSuccess({ drawingId }),
        })
      );
      expect(estimateLineItemService.updateEstimateItemsOnScaleChange).toHaveBeenCalledTimes(1);
      expect(estimateLineItemService.updateEstimateItemsOnScaleChange).toHaveBeenCalledWith(
        drawingId,
        scaleMultiplierRatio
      );
    });

    it('should return TakeoffOrchestratorActions.updateScaleSuccess when triggered by DrawingsEvents.scaleChanged, update is successful, but drawing is not detached', () => {
      const drawingId = 'drawingId';
      const scaleMultiplierRatio = 1;
      actions$ = hot('a', {
        a: DrawingsEvents.scaleChanged({
          drawingId,
          scaleMultiplierRatio,
        }),
      });
      jest.spyOn(estimateLineItemService, 'updateEstimateItemsOnScaleChange').mockReturnValue(of({}));
      splitWindowDrawingApiStub.isPrimaryDrawingDetached$.next(false);

      expect(effects.updateLineItemsForScaleChange$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.updateScaleSuccess({ drawingId }),
        })
      );
      expect(estimateLineItemService.updateEstimateItemsOnScaleChange).toHaveBeenCalledTimes(1);
      expect(estimateLineItemService.updateEstimateItemsOnScaleChange).toHaveBeenCalledWith(
        drawingId,
        scaleMultiplierRatio
      );
    });

    it('should return the updateScaleFailure action when triggered by DrawingsEvents.scaleChanged and the update throws an error', () => {
      const drawingId = 'drawingId';
      const scaleMultiplierRatio = 1;
      actions$ = hot('a', {
        a: DrawingsEvents.scaleChanged({
          drawingId,
          scaleMultiplierRatio,
        }),
      });

      jest
        .spyOn(estimateLineItemService, 'updateEstimateItemsOnScaleChange')
        .mockReturnValue(throwError(() => new Error('')));

      expect(effects.updateLineItemsForScaleChange$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.updateScaleFailure({ message: null }),
        })
      );
      expect(estimateLineItemService.updateEstimateItemsOnScaleChange).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateScaleSuccess$', () => {
    it('should return the updateScaleCompleted action on updateScaleSuccess', () => {
      const drawingId = 'drawingId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateScaleSuccess({
          drawingId,
        }),
      });

      expect(effects.updateScaleSuccess$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.updateScaleCompleted(),
        })
      );
    });
  });
});
