import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, throwError } from 'rxjs';

import { ScaleChangeOrchestratorEffects } from './scale-change-orchestrator.effects';
import { TranslocoTestingModule } from '@ngneat/transloco';

import { MockService } from 'ng-mocks';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';
import * as TakeoffOrchestratorActions from '../takeoff-orchestrator.actions';
import { hot } from 'jasmine-marbles';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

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
          }
        })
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

  describe('updateLineItemsForScaleChange$', () => {
    it('should return the updateScaleSuccess action when the update scale request is successful', () => {
      const drawingId = 'drawingId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateScale({
          drawingId,
          scaleMultiplierRatio: 1,
        }),
      });

      jest.spyOn(estimateLineItemService, 'updateEstimateItemsOnScaleChange')
        .mockReturnValue(of({}));

      expect(effects.updateLineItemsForScaleChange$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.updateScaleSuccess({
            drawingId,
          }),
        })
      );
      expect(estimateLineItemService.updateEstimateItemsOnScaleChange).toHaveBeenCalledTimes(1);
      expect(estimateLineItemService.updateEstimateItemsOnScaleChange).toHaveBeenCalledWith(drawingId, 1);
    });

    it('should return the updateScaleFailure action when the update scale request throws an error', () => {
      const drawingId = 'drawingId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateScale({
          drawingId,
          scaleMultiplierRatio: 1,
        }),
      });

      jest.spyOn(estimateLineItemService, 'updateEstimateItemsOnScaleChange')
        .mockReturnValue(throwError(() => new Error('')));

      expect(effects.updateLineItemsForScaleChange$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.updateScaleFailure({
            message: null,
          }),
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
