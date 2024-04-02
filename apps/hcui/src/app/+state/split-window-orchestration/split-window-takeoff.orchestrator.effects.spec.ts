import { TestBed } from '@angular/core/testing';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { SplitWindowTakeOffOrchestratorEffects } from './split-window-takeoff.orchestrator.effects';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff, TakeoffDetail } from '@hcworkspace/hcui/takeoff/core/model';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as TakeoffMeasureActions from '@hcworkspace/hcui/takeoff/core/data-access';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as AnnotationAction from '@hcworkspace/shared/estimating/annotations/data-access';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { BehaviorSubject } from 'rxjs';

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

  describe('broadcastSetCurrentAnnotationGroup$', () => {
    it('should call AnnotationAction.setCurrentAnnotationGroup on broadcastSetCurrentAnnotationGroup action ', () => {
      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup({
          currentAnnotation: null,
        }),
      });

      const expected = hot('a', {
        a: AnnotationAction.setCurrentAnnotationGroup(null),
      });

      expect(effects.broadcastSetCurrentAnnotationGroup$).toBeObservable(expected);
    });
  });

  describe('broadcastCancelTakeoff$', () => {
    it('should call CoreTakeoffActions.cancelTakeoff on broadcastCancelTakeoffFromSplitDrawing action ', () => {
      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing(),
      });

      const expected = hot('a', {
        a: CoreTakeoffAction.cancelTakeoff(),
      });

      expect(effects.broadcastCancelTakeoff$).toBeObservable(expected);
    });
  });

  describe('setActiveTakeoff$', () => {
    it('should publish broadcastSetActiveTakeoff via broadcastService when isPrimaryDrawingDetached', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const expectedTakeoffIdValue = '0';
      (coreTakeoffFacade.takeoffStarted$ as BehaviorSubject<ActiveTakeoff>).next({
        id: expectedTakeoffIdValue,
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
          estimateLineItemId: '1',
          measureType: ItemMeasureType.Length,
          takeoffIdValue: expectedTakeoffIdValue,
          isAssembly: false,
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

  describe('cancelTakeoff$', () => {
    [TakeoffActions.panelCancelled(), TakeoffActions.panelClosed()].forEach((action) => {
      it('should publish broadcast cancelTakeoff via broadcastService when isPrimaryDrawingDetached', () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

        actions$ = hot('a', {
          a: action,
        });

        effects.cancelTakeoff$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).toHaveBeenCalledOnceWith(
          SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitTakeoff()
        );
      });
    });

    it(`should NOT publish broadcast cancelTakeoff via broadcastService when isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffActions.panelCancelled(),
      });

      effects.cancelTakeoff$.subscribe();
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

  describe('broadcastUpdateLineItemByChangingAnnotationGroup$', () => {
    it('should call GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup on SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup action ', () => {
      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup({
          itemIds: [],
          annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
        }),
      });

      const expected = hot('a', {
        a: GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup({
          itemIds: [],
          annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
        }),
      });

      expect(effects.broadcastUpdateLineItemByChangingAnnotationGroup$).toBeObservable(expected);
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
    it('should call EstimateTakeoffActions.toggleTakeoff when SplitPrimaryDrawingBroadcastActions.broadcastToggleTakeoffOnDrawingCompare it\'s published', () => {
      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastToggleTakeoffOnDrawingCompare({ toggleTakeoff: true }),
      });

      const expected = hot('a', {
        a: EstimateTakeoffActions.toggleTakeoff({toggleTakeoff: true}),
      });

      expect(effects.broadcastToggleTakeoffOnDrawingCompare$).toBeObservable(expected);
    });
  });
});
