import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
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
  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;
  let coreTakeoffFacade: CoreTakeoffFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    splitPrimaryDrawingFacade = MockService(SplitPrimaryDrawingFacade);
    splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = new BehaviorSubject<boolean>(false);

    coreTakeoffFacade = MockService(CoreTakeoffFacade);
    coreTakeoffFacade.takeoffStarted$ = new BehaviorSubject<ActiveTakeoff>({
      id: '12354',
    } as ActiveTakeoff);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: SplitPrimaryDrawingFacade, useValue: splitPrimaryDrawingFacade },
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
    it('should publish broadcastSetActiveTakeoff via broadcastService when isPrimaryDrawingDetached', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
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
        SplitPrimaryDrawingBroadcastActions.broadcastSetActiveTakeoff({
          itemDescription: 'test',
          estimateLineItemId: expectedTakeoffIdValue,
          measureType: ItemMeasureType.Length,
          isAssembly: false,
          mode: TakeoffMode.Add,
        })
      );
    });

    it(`should NOT publish broadcastSetActiveTakeoff via broadcastService when isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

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
      it('should publish broadcast finishTakeoff via broadcastService when isPrimaryDrawingDetached', () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

        actions$ = hot('a', {
          a: action,
        });

        effects.finishTakeoff$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).toHaveBeenCalledOnceWith(
          SplitPrimaryDrawingBroadcastActions.broadcastFinishTakeoffFromSplitTakeoff()
        );
      });
    });

    it(`should NOT publish broadcast finishTakeoff via broadcastService when isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffActions.panelCancelled(),
      });

      effects.finishTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('selectAnnotationByEstimateLineItemId$', () => {
    it('should publish broadcastSelectAnnotationByEstimateLineItemId via broadcastService', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const selectedLineItemId = 'line_item_id';
      actions$ = hot('a', {
        a: EstimateTakeoffActions.selectAnnotationByEstimateLineItemId({ selectedLineItemId: selectedLineItemId }),
      });

      effects.selectAnnotationByEstimateLineItemId$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastSelectAnnotationByEstimateLineItemId({ selectedLineItemId })
      );
    });
  });

  describe('measureTypeChanged$', () => {
    it(`should publish broadcastChangeMeasureType via broadcastService when MeasureTakeoffAction.measureTypeSelected and have isPrimaryDrawingDetached`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffActions.MeasureTakeoffAction.measureTypeSelected({
          measureType: ItemMeasureType.Length,
        }),
      });

      effects.measureTypeChanged$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastChangeMeasureType({
          measureType: ItemMeasureType.Length,
        })
      );
    });

    it(`should NOT publish broadcastChangeMeasureType via broadcastService when MeasureTakeoffAction.measureTypeSelected isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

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
        and have isPrimaryDrawingDetached`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffActions.CoreTakeoffAction.measureTypeChanged({
          measureType: ItemMeasureType.Length,
        }),
      });

      effects.measureTypeChanged$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastChangeMeasureType({
          measureType: ItemMeasureType.Length,
        })
      );
    });

    it(`should NOT publish broadcastChangeMeasureType via broadcastService when CoreTakeoffAction.measureTypeChanged and isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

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
    it('should publish SplitPrimaryDrawingBroadcastActions.broadcastLengthCleared via broadcastService when isPrimaryDrawingDetached', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: TakeoffMeasureActions.MeasureTakeoffAction.lengthCleared(),
      });

      effects.lengthCleared$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastLengthCleared()
      );
    });

    it(`should NOT publish SplitPrimaryDrawingBroadcastActions.broadcastLengthCleared via broadcastService when isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffMeasureActions.MeasureTakeoffAction.lengthCleared(),
      });
      effects.lengthCleared$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('countCleared$', () => {
    it('should publish SplitPrimaryDrawingBroadcastActions.broadcastCountCleared via broadcastService when isPrimaryDrawingDetached', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: TakeoffMeasureActions.MeasureTakeoffAction.countCleared(),
      });

      effects.countCleared$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastCountCleared()
      );
    });

    it(`should NOT publish SplitPrimaryDrawingBroadcastActions.broadcastCountCleared via broadcastService when isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffMeasureActions.MeasureTakeoffAction.countCleared(),
      });
      effects.countCleared$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('broadcastToggleTakeoffOnDrawingCompare$', () => {
    it("should call EstimateTakeoffActions.toggleTakeoff when SplitPrimaryDrawingBroadcastActions.broadcastToggleTakeoffOnDrawingCompare it's published", () => {
      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastToggleTakeoffOnDrawingCompare({ toggleTakeoff: true }),
      });

      const expected = hot('a', {
        a: EstimateTakeoffActions.toggleTakeoff({ toggleTakeoff: true }),
      });

      expect(effects.broadcastToggleTakeoffOnDrawingCompare$).toBeObservable(expected);
    });
  });

  describe('takeoffLineItemSuccess$', () => {
    it('should publish broadcastTakeoffSuccess via broadcastService when isPrimaryDrawingDetached is true', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const selectedLineItemId = { itemDescription: 'line_item_id' } as EstimateLineItem;
      actions$ = hot('a', {
        a: EstimateTakeoffActions.createLineItemSuccess({ item: selectedLineItemId }),
      });

      effects.takeoffLineItemSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastTakeoffSuccess({ description: selectedLineItemId.itemDescription })
      );
    });

    it('should not publish broadcastTakeoffSuccess via broadcastService when isPrimaryDrawingDetached is false', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);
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
    it('should publish broadcastTakeoffThroughSagaSuccess via broadcastService when isPrimaryDrawingDetached is true', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const itemDescription = 'test description';
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffThroughSagaSuccess({ itemDescription }),
      });

      effects.takeoffThroughSagaSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess({ itemDescription })
      );
    });

    it('should not publish broadcastTakeoffThroughSagaSuccess via broadcastService when isPrimaryDrawingDetached is false', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);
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
    it('should publish broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess via broadcastService when isPrimaryDrawingDetached is true', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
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
        SplitPrimaryDrawingBroadcastActions.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess({
          itemDescription,
          numberOfFittings,
        })
      );
    });

    it('should not publish broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess via broadcastService when isPrimaryDrawingDetached is false', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);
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
    it('should publish broadcastSaveAnnotationGroupBySagaSuccess via broadcastService when isPrimaryDrawingDetached is true', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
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

    it('should not publish broadcastSaveAnnotationGroupBySagaSuccess via broadcastService when isPrimaryDrawingDetached is false', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);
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
    it('should publish broadcastTakeoffFailure via broadcastService when isPrimaryDrawingDetached is true', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: CoreTakeoffAction.takeoffCommitFailure(),
      });

      effects.takeoffFailure$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastTakeoffFailure()
      );
    });

    it('should not publish broadcastTakeoffFailure via broadcastService when isPrimaryDrawingDetached is false', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      actions$ = hot('a', {
        a: CoreTakeoffAction.takeoffCommitFailure(),
      });

      effects.takeoffFailure$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('isPrimaryDrawingLoaded$', () => {
    [true, false].forEach((testCase) => {
      it(`should dispach EstimateTakeoffActions.setIsPrimaryDrawingLoaded with ${testCase} when isPrimaryDrawingDetached is true`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

        actions$ = hot('a', {
          a: SplitPrimaryDrawingBroadcastActions.broadcastSetIsPrimaryDrawingLoaded({
            isPrimaryDrawingLoaded: testCase,
          }),
        });

        const expected = hot('a', {
          a: EstimateTakeoffActions.setIsPrimaryDrawingLoaded({ isPrimaryDrawingLoaded: testCase }),
        });

        expect(effects.isPrimaryDrawingLoaded$).toBeObservable(expected);
      });
    });

    [true, false].forEach((testCase) => {
      it(`should not dispach EstimateTakeoffActions.setIsPrimaryDrawingLoaded with ${testCase} when isPrimaryDrawingDetached is false`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

        actions$ = hot('a', {
          a: SplitPrimaryDrawingBroadcastActions.broadcastSetIsPrimaryDrawingLoaded({
            isPrimaryDrawingLoaded: testCase,
          }),
        });

        const emits = [];
        effects.isPrimaryDrawingLoaded$.subscribe((emit) => emits.push(emit));
        expect(emits.length).toEqual(0);
      });
    });
  });
});
