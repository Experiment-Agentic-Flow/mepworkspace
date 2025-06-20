import { TestBed } from '@angular/core/testing';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffOrchestratorEvents } from '@hcworkspace/takeoff/orchestrator/api';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of, throwError } from 'rxjs';
import * as TakeoffOrchestratorActions from '../takeoff-orchestrator.actions';
import { ScaleChangeOrchestratorEffects } from './scale-change-orchestrator.effects';

describe('ScaleChangeOrchestratorEffects', () => {
  let actions$: Observable<any>;
  let effects: ScaleChangeOrchestratorEffects;
  let estimateLineItemService: EstimateLineItemService;

  beforeEach(async () => {
    estimateLineItemService = MockService(EstimateLineItemService);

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
      ],
    });

    effects = TestBed.inject(ScaleChangeOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('scaleChanged$', () => {
    it('should return both updateScaleSuccess actions when triggered by DrawingsEvents.scaleChanged and the update is successful', () => {
      const drawingId = 'drawingId';
      const scaleMultiplierRatio = 1;
      actions$ = hot('a', {
        a: DrawingsEvents.scaleChanged({
          drawingId,
          scaleMultiplierRatio,
        }),
      });

      jest.spyOn(estimateLineItemService, 'updateEstimateItemsOnScaleChange').mockReturnValue(of({}));

      expect(effects.updateLineItemsForScaleChange$).toBeObservable(
        hot('(ab)', {
          a: TakeoffOrchestratorActions.updateScaleSuccess({ drawingId }),
          b: TakeoffOrchestratorEvents.updateScaleSuccess({ drawingId }),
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
