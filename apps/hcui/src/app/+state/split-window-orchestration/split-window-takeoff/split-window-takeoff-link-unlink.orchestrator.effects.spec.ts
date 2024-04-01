import { TestBed } from '@angular/core/testing';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { SplitWindowTakeoffLinkUnlinkOrchestratorEffects } from './split-window-takeoff-link-unlink.orchestrator.effects';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { BehaviorSubject } from 'rxjs';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';

describe('SplitWindowTakeoffLinkUnlinkOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowTakeoffLinkUnlinkOrchestratorEffects;
  let broadcastService: BroadcastService;
  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    splitPrimaryDrawingFacade = MockService(SplitPrimaryDrawingFacade);
    splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = new BehaviorSubject<boolean>(false);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: SplitPrimaryDrawingFacade, useValue: splitPrimaryDrawingFacade },
        SplitWindowTakeoffLinkUnlinkOrchestratorEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowTakeoffLinkUnlinkOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastLinkLineItemAnnotation$', () => {
    it('should return linkLineItemAnnotation', () => {
      const linkItem = {
        annotationGroupId: 'annotationGroupId1',
        count: 3,
        estimateId: 'estId1',
        estimateLineItemId: 'estimateLineItemId1',
        length: 0,
        itemDescription: 'itemDescription',
        annotationSourceName: 'recepticle',
      };

      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotation({ linkItem }),
      });

      const expected = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotation({ linkItem }),
      });

      expect(effects.broadcastLinkLineItemAnnotation$).toBeObservable(expected);
    });
  });


  describe('linkAnnotation$', () => {
    it('should publish broadcastLinkAnnotation via broadcastService when isPrimaryDrawingDetached', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const selectedLineItemId = '1';
      const itemDescription = 'item';

      actions$ = hot('a', {
        a: EstimateTakeoffActions.linkAnnotation({
          selectedLineItemId,
          itemDescription,
          lineItemType: AnnotationGroupType.manualCountTakeoff,
        }),
      });

      effects.linkAnnotation$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastLinkAnnotation({
          selectedLineItemId,
          itemDescription,
          lineItemType: AnnotationGroupType.manualCountTakeoff,
        })
      );
    });

    it(`should NOT publish broadcastLinkAnnotation via broadcastService when isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      const selectedLineItemId = '1';
      const itemDescription = 'item';

      actions$ = hot('a', {
        a: EstimateTakeoffActions.linkAnnotation({
          selectedLineItemId,
          itemDescription,
          lineItemType: AnnotationGroupType.manualCountTakeoff,
        }),
      });

      effects.linkAnnotation$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('linkLineItemAnnotationFailed$', () => {
    it('should publish broadcastLinkLineItemAnnotationFailed via broadcastService when have featureSplitPrimaryDrawing', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationFailed({ linkErrorInformation: { errorMessage: 'error' } }),
      });

      effects.linkLineItemAnnotationFailed$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotationFailed()
      );
    });

    it(`should NOT publish broadcastLinkLineItemAnnotationFailed via broadcastService when isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationFailed({
          linkErrorInformation: { errorMessage: 'error' },
        }),
      });

      effects.linkLineItemAnnotationFailed$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('linkLineItemAnnotationSuccess$', () => {
    it('should publish broadcastLinkAnnotationSuccess via broadcastService when isPrimaryDrawingDetached', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const linkInformation = {
        success: true,
        estimateLineItemId: 'estimateLineItemId',
        annotationGroupId: 'annotationGroupId',
        itemDescription: 'itemDescription',
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({ linkInformation }),
      });

      effects.linkLineItemAnnotationSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        AnnotationBroadcastActions.broadcastLinkAnnotationSuccess(
          linkInformation.estimateLineItemId,
          linkInformation.annotationGroupId,
          linkInformation.itemDescription
        )
      );
    });

    it(`should NOT publish broadcastLinkAnnotationSuccess via broadcastService when isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      const linkInformation = {
        success: true,
        estimateLineItemId: 'estimateLineItemId',
        annotationGroupId: 'annotationGroupId',
        itemDescription: 'itemDescription',
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({ linkInformation }),
      });

      effects.linkLineItemAnnotationSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('unlinkAnnotationSuccess$', () => {
    it('should publish AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess via broadcastService when isPrimaryDrawingDetached', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const estimateLineItemId = 'estimateLineItemId';
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess({
          unlinkInformation: { success: true, estimateLineItemId: estimateLineItemId },
        }),
      });
      effects.unlinkAnnotationSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess([{ takeoffId: estimateLineItemId }])
      );
    });

    it(`should NOT publish AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess via broadcastService when isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      const estimateLineItemId = 'estimateLineItemId';
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess({
          unlinkInformation: { success: true, estimateLineItemId: estimateLineItemId },
        }),
      });

      effects.unlinkAnnotationSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('unlinkAnnotationFailed$', () => {
    it('should publish SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed via broadcastService when the isPrimaryDrawingDetached', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const unlinkErrorInformation = { errorMessage: 'error message' };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.unlinkAnnotationFailed({
          unlinkErrorInformation: unlinkErrorInformation,
        }),
      });

      effects.unlinkAnnotationFailed$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed()
      );
    });

    it(`should NOT publish SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed via broadcastService when isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      const unlinkErrorInformation = { errorMessage: 'error message' };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.unlinkAnnotationFailed({
          unlinkErrorInformation: unlinkErrorInformation,
        }),
      });

      effects.unlinkAnnotationFailed$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('toggleTakeoff$', () => {
    it('should return EstimateTakeoffActions.toggleTakeoff when SplitPrimaryDrawingBroadcastActions.broadcastCancelLinkAnnotation emit and isPrimaryDrawingDetached is true', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastCancelLinkAnnotation(),
      });

      const expected = hot('a', {
        a: EstimateTakeoffActions.toggleTakeoff({ toggleTakeoff: false }),
      });

      expect(effects.enableTakeoff$).toBeObservable(expected);
    });


    it('should not emit EstimateTakeoffActions.enableTakeoff when SplitPrimaryDrawingBroadcastActions.broadcastCancelLinkAnnotation emit and isPrimaryDrawingDetached is false', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastCancelLinkAnnotation(),
      });

      const emits = [];
      effects.enableTakeoff$.subscribe((emit) => emits.push(emit));
      expect(emits.length).toEqual(0);
    });

    it('should return EstimateTakeoffActions.toggleTakeoff when TakeoffOrchestratorActions.linkLineItemAnnotationSuccess emit and isPrimaryDrawingDetached is true', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const linkInformation = {
        success: true,
        estimateLineItemId: 'lineItem_id1',
        annotationGroupId: 'annotationGroup_id1',
        itemDescription: 'itemDescription',
      };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({ linkInformation }),
      });

      const expected = hot('a', {
        a: EstimateTakeoffActions.toggleTakeoff({ toggleTakeoff: false }),
      });

      expect(effects.enableTakeoff$).toBeObservable(expected);
    });


    it('should not emit EstimateTakeoffActions.enableTakeoff when TakeoffOrchestratorActions.linkLineItemAnnotationSuccess emit and isPrimaryDrawingDetached is false', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      const linkInformation = {
        success: true,
        estimateLineItemId: 'lineItem_id1',
        annotationGroupId: 'annotationGroup_id1',
        itemDescription: 'itemDescription',
      };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({ linkInformation }),
      });

      const emits = [];
      effects.enableTakeoff$.subscribe((emit) => emits.push(emit));

      expect(emits.length).toEqual(0);
    });
  });
});
