import { TestBed } from '@angular/core/testing';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { SplitWindowUpdateOrchestratorEffects } from './split-window-update.orchestrator.effect';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { BehaviorSubject } from 'rxjs';

describe('SplitWindowUpdateOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowUpdateOrchestratorEffects;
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
        SplitWindowUpdateOrchestratorEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowUpdateOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('updateLineItemByChangingAnnotationGroupSuccess$', () => {
    [
      { action: EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess },
      { action: GraphicalTakeoffActions.updateAnnotationGroupSuccess },
    ].forEach((testCase) => {
      it(`should publish SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess via broadcastService when isPrimaryDrawingDetached and ${testCase.action} is dispatched`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
        actions$ = hot('a', {
          a: testCase.action({
            annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
          }),
        });

        effects.updateLineItemByChangingAnnotationGroupSuccess$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).toHaveBeenCalledOnceWith(
          SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess()
        );
      });

      it(`should NOT publish SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess via broadcastService when
 isPrimaryDrawingDetached is false and ${testCase.action} is dispatched`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

        actions$ = hot('a', {
          a: testCase.action({
            annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
          }),
        });
        effects.updateLineItemByChangingAnnotationGroupSuccess$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('updateLineItemByChangingAnnotationGroupFailure$', () => {
    [
      { action: EstimateTakeoffActions.estimateTakeoffError },
      { action: GraphicalTakeoffActions.updateAnnotationGroupFailure },
    ].forEach((testCase) => {
      it(`should publish SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure via broadcastService when isPrimaryDrawingDetached and ${testCase.action} is dispatched`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
        actions$ = hot('a', {
          a: testCase.action,
        });

        effects.updateLineItemByChangingAnnotationGroupFailure$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).toHaveBeenCalledOnceWith(
          SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure()
        );
      });

      it(`should NOT publish SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure via broadcastService
      when isPrimaryDrawingDetached is false and ${testCase.action} is dispatched`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

        actions$ = hot('a', {
          a: testCase.action,
        });

        effects.updateLineItemByChangingAnnotationGroupFailure$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('broadcastUpdateScale$', () => {
    it('should call TakeoffOrchestratorActions.updateScale when have featureSplitPrimaryDrawing', () => {
      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale({ drawingId: 'test', scaleMultiplier: 1.4 }),
      });

      const expected = hot('a', {
        a: TakeoffOrchestratorActions.updateScale({ drawingId: 'test', scaleMultiplierRatio: 1.4 }),
      });
      expect(effects.broadcastUpdateScale$).toBeObservable(expected);
    });
  });

  describe('isPrimaryDrawingDisabled$', () => {
    [true, false].forEach((testCase) => {
      it(`should publish SplitPrimaryDrawingBroadcastActions.broadcastSetIsPrimaryDrawingDisabled with ${testCase} when isPrimaryDrawingDetached is true`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

        actions$ = hot('a', {
          a: EstimateTakeoffActions.setIsPrimaryDrawingDisabled({ isPrimaryDrawingDisabled: testCase }),
        });

        effects.isPrimaryDrawingDisabled$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).toHaveBeenCalledOnceWith(SplitPrimaryDrawingBroadcastActions.broadcastSetIsPrimaryDrawingDisabled({ isPrimaryDrawingDisabled: testCase }));
      })
    });

    [true, false].forEach((testCase) => {
      it(`should not publish SplitPrimaryDrawingBroadcastActions.broadcastSetIsPrimaryDrawingDisabled with ${testCase} when isPrimaryDrawingDetached is false`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

        actions$ = hot('a', {
          a: EstimateTakeoffActions.setIsPrimaryDrawingDisabled({ isPrimaryDrawingDisabled: testCase }),
        });

        effects.isPrimaryDrawingDisabled$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).not.toHaveBeenCalled();
      })
    });
  });

  describe('isPrimaryDrawingLoaded$', () => {
    [true, false].forEach((testCase) => {
      it(`should publish EstimateTakeoffActions.setIsPrimaryDrawingLoaded with ${testCase} when isPrimaryDrawingDetached is true`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

        actions$ = hot('a', {
          a: SplitPrimaryDrawingBroadcastActions.broadcastSetIsPrimaryDrawingLoaded({ isPrimaryDrawingLoaded: testCase }),
        });

        effects.isPrimaryDrawingLoaded$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).toHaveBeenCalledOnceWith(EstimateTakeoffActions.setIsPrimaryDrawingLoaded({ isPrimaryDrawingLoaded: testCase }));
      })
    });

    [true, false].forEach((testCase) => {
      it(`should not publish EstimateTakeoffActions.setIsPrimaryDrawingLoaded with ${testCase} when isPrimaryDrawingDetached is false`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

        actions$ = hot('a', {
          a: SplitPrimaryDrawingBroadcastActions.broadcastSetIsPrimaryDrawingLoaded({ isPrimaryDrawingLoaded: testCase }),
        });

        effects.isPrimaryDrawingLoaded$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).not.toHaveBeenCalled();
      })
    });
  })
});
