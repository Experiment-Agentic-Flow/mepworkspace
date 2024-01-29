import { TestBed } from '@angular/core/testing';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { SplitWindowTakeOffOrchestratorEffects } from './split-window-takeoff.orchestrator.effects';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { BehaviorSubject } from 'rxjs';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as AnnotationAction from '@hcworkspace/shared/estimating/annotations/data-access';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff, TakeoffDetail } from '@hcworkspace/hcui/takeoff/core/model';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';

describe('SplitWindowTakeOffOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowTakeOffOrchestratorEffects;
  let broadcastService: BroadcastService;
  let translocoServiceStub: TranslocoService;
  let mepToastServiceStub: MepToastService;
  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;
  let coreTakeoffFacade: CoreTakeoffFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    mepToastServiceStub = MockService(MepToastService);
    spyOnAllFunctions(mepToastServiceStub);

    splitPrimaryDrawingFacade = MockService(SplitPrimaryDrawingFacade);
    splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = new BehaviorSubject<boolean>(false);

    coreTakeoffFacade = MockService(CoreTakeoffFacade);
    coreTakeoffFacade.takeoffStarted$ = new BehaviorSubject<ActiveTakeoff>({
      id: '12354',
    } as ActiveTakeoff);

    translocoServiceStub = MockService(TranslocoService);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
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
});
