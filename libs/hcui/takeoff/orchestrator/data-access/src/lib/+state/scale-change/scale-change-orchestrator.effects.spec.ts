import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of, throwError } from 'rxjs';

import { ScaleChangeOrchestratorEffects } from './scale-change-orchestrator.effects';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MockService } from 'ng-mocks';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';
import * as TakeoffOrchestratorActions from '../takeoff-orchestrator.actions';
import { hot } from 'jasmine-marbles';

describe('LinkLineItemOrchestratorEffects', () => {
  let actions$: Observable<any>;
  let effects: ScaleChangeOrchestratorEffects;

  beforeEach(() => {

    const estimateLineItemServiceStub = MockService(EstimateLineItemService, {
      updateEstimateItemsOnScaleChange() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ScaleChangeOrchestratorEffects,
        provideMockActions(() => actions$),
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
      ]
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

      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateLineItemService, 'updateEstimateItemsOnScaleChange').and.returnValue(of({}));

      const effect = TestBed.inject(ScaleChangeOrchestratorEffects);

      expect(effect.updateLineItemsForScaleChange$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.updateScaleSuccess({
            drawingId
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return the updateScaleFailure action when the update scale request throws an error', () => {
      const drawingId = 'drawingId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateScale({
          drawingId,
          scaleMultiplierRatio: 1,
        }),
      });

      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateLineItemService, 'updateEstimateItemsOnScaleChange').and.returnValue(throwError(() => new Error('')));

      const effect = TestBed.inject(ScaleChangeOrchestratorEffects);

      expect(effect.updateLineItemsForScaleChange$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.updateScaleFailure({
            message: null
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(4);//3 retries
    });
  });
  
  describe('updateScaleSuccess$', () => {
    it('should return the auditTrailRefreshed action on updateScaleSuccess', () => {
      const drawingId = 'drawingId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateScaleSuccess({
          drawingId,
        }),
      });

      const effect = TestBed.inject(ScaleChangeOrchestratorEffects);

      expect(effect.updateScaleSuccess$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.auditTrailRefreshed(),
        })
      );
    });
  });
});
