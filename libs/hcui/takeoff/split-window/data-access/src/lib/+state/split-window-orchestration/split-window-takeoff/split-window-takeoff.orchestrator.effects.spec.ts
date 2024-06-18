import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as SplitWindowDrawingBroadcastActions from '../../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../../split-window-drawing.facade';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';
import * as TakeoffMeasureActions from '@hcworkspace/hcui/takeoff/core/data-access';
import { CoreTakeoffAction, CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff, TakeoffDetail, TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { SplitWindowTakeOffOrchestratorEffects } from './split-window-takeoff.orchestrator.effects';

describe('SplitWindowTakeOffOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowTakeOffOrchestratorEffects;
  let broadcastService: BroadcastService;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;
  let coreTakeoffFacade: CoreTakeoffFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    splitWindowDrawingFacade = MockService(SplitWindowDrawingFacade);
    splitWindowDrawingFacade.isWindowDrawingDetached$ = new BehaviorSubject<boolean>(false);

    coreTakeoffFacade = MockService(CoreTakeoffFacade);
    coreTakeoffFacade.takeoffStarted$ = new BehaviorSubject<ActiveTakeoff>({
      id: '12354',
    } as ActiveTakeoff);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacade },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        SplitWindowTakeOffOrchestratorEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowTakeOffOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('setActiveTakeoff$', () => {
    it('should publish broadcastSetActiveTakeoff via broadcastService when isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const expectedTakeoffIdValue = '0';
      (coreTakeoffFacade.takeoffStarted$ as BehaviorSubject<ActiveTakeoff>).next({
        id: expectedTakeoffIdValue,
        mode: TakeoffMode.Add,
      } as ActiveTakeoff);

      actions$ = hot('a', {
        a: TakeoffActions.CoreTakeoffAction.detailsLoaded({
          count: 1,
          length: 1,
          isLinked: true,
          details: {
            description: 'test',
            itemId: '1',
            measureType: ItemMeasureType.Length,
            isAssembly: false,
          } as TakeoffDetail & { measureType: ItemMeasureType },
        }),
      });

      effects.setActiveTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitWindowDrawingBroadcastActions.broadcastSetActiveTakeoff({
          itemDescription: 'test',
          estimateLineItemId: expectedTakeoffIdValue,
          measureType: ItemMeasureType.Length,
          isAssembly: false,
          mode: TakeoffMode.Add,
        })
      );
    });

    it(`should NOT publish broadcastSetActiveTakeoff via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffActions.CoreTakeoffAction.detailsLoaded({
          count: 1,
          length: 1,
          isLinked: true,
          details: {
            description: 'test',
            itemId: '1',
            measureType: ItemMeasureType.Length,
          } as TakeoffDetail & { measureType: ItemMeasureType },
        }),
      });

      effects.setActiveTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('finishTakeoff$', () => {
    [TakeoffActions.panelCancelled(), TakeoffActions.panelClosed()].forEach((action) => {
      it('should publish broadcast finishTakeoff via broadcastService when isWindowDrawingDetached', () => {
        (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

        actions$ = hot('a', {
          a: action,
        });

        effects.finishTakeoff$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).toHaveBeenCalledOnceWith(
          SplitWindowDrawingBroadcastActions.broadcastFinishTakeoffFromSplitTakeoff()
        );
      });
    });

    it(`should NOT publish broadcast finishTakeoff via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffActions.panelCancelled(),
      });

      effects.finishTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('measureTypeChanged$', () => {
    it(`should publish broadcastChangeMeasureType via broadcastService when MeasureTakeoffAction.measureTypeSelected and have isWindowDrawingDetached`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffActions.MeasureTakeoffAction.measureTypeSelected({
          measureType: ItemMeasureType.Length,
        }),
      });

      effects.measureTypeChanged$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitWindowDrawingBroadcastActions.broadcastChangeMeasureType({
          measureType: ItemMeasureType.Length,
        })
      );
    });

    it(`should NOT publish broadcastChangeMeasureType via broadcastService when MeasureTakeoffAction.measureTypeSelected isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffActions.MeasureTakeoffAction.measureTypeSelected({
          measureType: ItemMeasureType.Length,
        }),
      });

      effects.setActiveTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });

    it(`should publish broadcastChangeMeasureType via broadcastService when CoreTakeoffAction.measureTypeChanged
        and have isWindowDrawingDetached`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffActions.CoreTakeoffAction.measureTypeChanged({
          measureType: ItemMeasureType.Length,
        }),
      });

      effects.measureTypeChanged$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitWindowDrawingBroadcastActions.broadcastChangeMeasureType({
          measureType: ItemMeasureType.Length,
        })
      );
    });

    it(`should NOT publish broadcastChangeMeasureType via broadcastService when CoreTakeoffAction.measureTypeChanged and isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffActions.CoreTakeoffAction.measureTypeChanged({
          measureType: ItemMeasureType.Length,
        }),
      });

      effects.setActiveTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('lengthCleared$', () => {
    it('should publish SplitWindowDrawingBroadcastActions.broadcastLengthCleared via broadcastService when isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: TakeoffMeasureActions.MeasureTakeoffAction.lengthCleared(),
      });

      effects.lengthCleared$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitWindowDrawingBroadcastActions.broadcastLengthCleared()
      );
    });

    it(`should NOT publish SplitWindowDrawingBroadcastActions.broadcastLengthCleared via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffMeasureActions.MeasureTakeoffAction.lengthCleared(),
      });
      effects.lengthCleared$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('countCleared$', () => {
    it('should publish SplitWindowDrawingBroadcastActions.broadcastCountCleared via broadcastService when isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: TakeoffMeasureActions.MeasureTakeoffAction.countCleared(),
      });

      effects.countCleared$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitWindowDrawingBroadcastActions.broadcastCountCleared()
      );
    });

    it(`should NOT publish SplitWindowDrawingBroadcastActions.broadcastCountCleared via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffMeasureActions.MeasureTakeoffAction.countCleared(),
      });
      effects.countCleared$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('broadcastToggleTakeoffOnDrawingCompare$', () => {
    it("should call EstimateTakeoffActions.toggleTakeoff when SplitWindowDrawingBroadcastActions.broadcastToggleTakeoffOnDrawingCompare it's published", () => {
      actions$ = hot('a', {
        a: SplitWindowDrawingBroadcastActions.broadcastToggleTakeoffOnDrawingCompare({ toggleTakeoff: true }),
      });

      const expected = hot('a', {
        a: EstimateTakeoffActions.toggleTakeoff({ toggleTakeoff: true }),
      });

      expect(effects.broadcastToggleTakeoffOnDrawingCompare$).toBeObservable(expected);
    });
  });

  describe('takeoffLineItemSuccess$', () => {
    it('should publish broadcastTakeoffSuccess via broadcastService when isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const selectedLineItemId = { itemDescription: 'line_item_id' } as EstimateLineItem;
      actions$ = hot('a', {
        a: EstimateTakeoffActions.createLineItemSuccess({ item: selectedLineItemId }),
      });

      effects.takeoffLineItemSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitWindowDrawingBroadcastActions.broadcastTakeoffSuccess({ description: selectedLineItemId.itemDescription })
      );
    });

    it('should not publish broadcastTakeoffSuccess via broadcastService when isWindowDrawingDetached is false', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      const selectedLineItemId = { itemDescription: 'line_item_id' } as EstimateLineItem;
      actions$ = hot('a', {
        a: EstimateTakeoffActions.createLineItemSuccess({ item: selectedLineItemId }),
      });

      effects.takeoffLineItemSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('takeoffThroughSagaSuccess$', () => {
    it('should publish broadcastTakeoffThroughSagaSuccess via broadcastService when isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const itemDescription = 'test description';
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffThroughSagaSuccess({ itemDescription }),
      });

      effects.takeoffThroughSagaSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess({ itemDescription })
      );
    });

    it('should not publish broadcastTakeoffThroughSagaSuccess via broadcastService when isWindowDrawingDetached is false', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      const itemDescription = 'test description';
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffThroughSagaSuccess({ itemDescription }),
      });

      effects.takeoffThroughSagaSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('takeoffThroughSagaWithAutomaticFittingsSuccess$', () => {
    it('should publish broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess via broadcastService when isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const itemDescription = 'test description';
      const numberOfFittings = 1;
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffThroughSagaWithAutomaticFittingsSuccess({
          itemDescription,
          numberOfFittings,
        }),
      });

      effects.takeoffThroughSagaWithAutomaticFittingsSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess({
          itemDescription,
          numberOfFittings,
        })
      );
    });

    it('should not publish broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess via broadcastService when isWindowDrawingDetached is false', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      const itemDescription = 'test description';
      const numberOfFittings = 1;
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffThroughSagaWithAutomaticFittingsSuccess({
          itemDescription,
          numberOfFittings,
        }),
      });

      effects.takeoffThroughSagaWithAutomaticFittingsSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('saveAnnotationGroupBySagaSuccess$', () => {
    it('should publish broadcastSaveAnnotationGroupBySagaSuccess via broadcastService when isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const annotationGroup = {
        id: 'test group',
        estimateLineItemId: 'test',
        annotations: [],
      } as AnnotationGroup;
      actions$ = hot('a', {
        a: AnnotationActions.saveAnnotationGroupBySagaSuccess(annotationGroup),
      });

      effects.saveAnnotationGroupBySagaSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        AnnotationBroadcastActions.broadcastSaveAnnotationGroupBySagaSuccess(annotationGroup)
      );
    });

    it('should not publish broadcastSaveAnnotationGroupBySagaSuccess via broadcastService when isWindowDrawingDetached is false', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      const annotationGroup = {
        id: 'test group',
        estimateLineItemId: 'test',
        annotations: [],
      } as AnnotationGroup;
      actions$ = hot('a', {
        a: AnnotationActions.saveAnnotationGroupBySagaSuccess(annotationGroup),
      });

      effects.saveAnnotationGroupBySagaSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('takeoffFailure$', () => {
    it('should publish broadcastTakeoffFailure via broadcastService when isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: CoreTakeoffAction.takeoffCommitFailure(),
      });

      effects.takeoffFailure$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitWindowDrawingBroadcastActions.broadcastTakeoffFailure()
      );
    });

    it('should not publish broadcastTakeoffFailure via broadcastService when isWindowDrawingDetached is false', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      actions$ = hot('a', {
        a: CoreTakeoffAction.takeoffCommitFailure(),
      });

      effects.takeoffFailure$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });
});
