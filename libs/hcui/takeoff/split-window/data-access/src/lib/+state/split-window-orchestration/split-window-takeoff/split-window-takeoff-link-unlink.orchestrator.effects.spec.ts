import { TestBed } from '@angular/core/testing';
import { Annotation, AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../../split-window-drawing.facade';
import { SplitWindowTakeoffLinkUnlinkOrchestratorEffects } from './split-window-takeoff-link-unlink.orchestrator.effects';

describe('SplitWindowTakeoffLinkUnlinkOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowTakeoffLinkUnlinkOrchestratorEffects;
  let broadcastService: BroadcastService;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    splitWindowDrawingFacade = MockService(SplitWindowDrawingFacade);
    splitWindowDrawingFacade.isWindowDrawingDetached$ = new BehaviorSubject<boolean>(false);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacade },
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
        measurementId: 'measurementId1',
        count: 3,
        estimateId: 'estId1',
        estimateLineItemId: 'estimateLineItemId1',
        length: 0,
        itemDescription: 'itemDescription',
        annotationSourceName: 'receptacle',
        drawingId: 'drawingId',
      };

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastLinkLineItemAnnotation({ linkItem }),
      });

      const expected = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotation({ linkItem }),
      });

      expect(effects.broadcastLinkLineItemAnnotation$).toSatisfyOnFlush(() => {
        expect(effects.broadcastLinkLineItemAnnotation$).toBeObservable(expected);
      });
    });
  });

  describe('linkAnnotation$', () => {
    it('should publish broadcastLinkAnnotation via broadcastService when isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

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
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastLinkAnnotation({
            selectedLineItemId,
            itemDescription,
            lineItemType: AnnotationGroupType.manualCountTakeoff,
          })
        );
      });
    });

    it(`should NOT publish broadcastLinkAnnotation via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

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
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('linkLineItemAnnotationFailed$', () => {
    it('should publish broadcastLinkLineItemAnnotationFailed via broadcastService when have featureSplitWindowDrawing', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationFailed({ linkErrorInformation: { errorMessage: 'error' } }),
      });

      effects.linkLineItemAnnotationFailed$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastLinkLineItemAnnotationFailed()
        );
      });
    });

    it(`should NOT publish broadcastLinkLineItemAnnotationFailed via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationFailed({
          linkErrorInformation: { errorMessage: 'error' },
        }),
      });

      effects.linkLineItemAnnotationFailed$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('linkLineItemAnnotationSuccess$', () => {
    it('should publish broadcastLinkLineItemAnnotationSuccess via broadcastService when isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const linkInformation = {
        success: true,
        estimateLineItemId: 'estimateLineItemId',
        measurementId: 'measurementId',
        itemDescription: 'itemDescription',
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({ linkInformation }),
      });

      effects.linkLineItemAnnotationSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastLinkLineItemAnnotationSuccess({
            estimateLineItemId: linkInformation.estimateLineItemId,
            measurementId: linkInformation.measurementId,
            itemDescription: linkInformation.itemDescription,
          })
        );
      });
    });

    it(`should NOT publish broadcastLinkLineItemAnnotationSuccess via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      const linkInformation = {
        success: true,
        estimateLineItemId: 'estimateLineItemId',
        measurementId: 'measurementId',
        itemDescription: 'itemDescription',
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({ linkInformation }),
      });

      effects.linkLineItemAnnotationSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('unlinkAnnotationSuccess$', () => {
    it('should publish broadcastUnlinkLineItemAnnotationSuccess via broadcastService when isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const estimateLineItemId = 'estimateLineItemId';
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess({
          unlinkInformation: { success: true, estimateLineItemId: estimateLineItemId },
        }),
      });

      effects.unlinkAnnotationSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastUnlinkLineItemAnnotationSuccess({
            estimateLineItemId: estimateLineItemId,
          })
        );
      });
    });

    it(`should NOT publish broadcastUnlinkLineItemAnnotationSuccess via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      const estimateLineItemId = 'estimateLineItemId';
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess({
          unlinkInformation: { success: true, estimateLineItemId: estimateLineItemId },
        }),
      });

      effects.unlinkAnnotationSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('unlinkAnnotationFailed$', () => {
    it('should publish SplitWindowBroadcastActions.broadcastUnlinkAnnotationFailed via broadcastService when the isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const unlinkErrorInformation = { errorMessage: 'error message' };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.unlinkAnnotationFailed({
          unlinkErrorInformation: unlinkErrorInformation,
        }),
      });

      effects.unlinkAnnotationFailed$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastUnlinkAnnotationFailed()
        );
      });
    });

    it(`should NOT publish SplitWindowBroadcastActions.broadcastUnlinkAnnotationFailed via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      const unlinkErrorInformation = { errorMessage: 'error message' };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.unlinkAnnotationFailed({
          unlinkErrorInformation: unlinkErrorInformation,
        }),
      });

      effects.unlinkAnnotationFailed$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('toggleTakeoff$', () => {
    it('should return EstimateTakeoffActions.toggleTakeoff when SplitWindowBroadcastActions.broadcastCancelLinkAnnotation emit and isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastCancelLinkAnnotation(),
      });

      const expected = hot('a', {
        a: EstimateTakeoffActions.toggleTakeoff({ toggleTakeoff: false }),
      });

      expect(effects.enableTakeoff$).toSatisfyOnFlush(() => {
        expect(effects.enableTakeoff$).toBeObservable(expected);
      });
    });

    it('should not emit EstimateTakeoffActions.enableTakeoff when SplitWindowBroadcastActions.broadcastCancelLinkAnnotation emit and isWindowDrawingDetached is false', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastCancelLinkAnnotation(),
      });

      const emits = [];
      effects.enableTakeoff$.subscribe((emit) => emits.push(emit));
      expect(emits.length).toEqual(0);
    });

    it('should return EstimateTakeoffActions.toggleTakeoff when TakeoffOrchestratorActions.linkLineItemAnnotationSuccess emit and isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const linkInformation = {
        success: true,
        estimateLineItemId: 'lineItem_id1',
        measurementId: 'measurementId1',
        itemDescription: 'itemDescription',
      };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({ linkInformation }),
      });

      const expected = hot('a', {
        a: EstimateTakeoffActions.toggleTakeoff({ toggleTakeoff: false }),
      });

      expect(effects.enableTakeoff$).toSatisfyOnFlush(() => {
        expect(effects.enableTakeoff$).toBeObservable(expected);
      });
    });

    it('should not emit EstimateTakeoffActions.enableTakeoff when TakeoffOrchestratorActions.linkLineItemAnnotationSuccess emit and isWindowDrawingDetached is false', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      const linkInformation = {
        success: true,
        estimateLineItemId: 'lineItem_id1',
        measurementId: 'measurementId1',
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

  describe('syncSavedAnnotationGroups$', () => {
    it('should publish broadcast syncSavedAnnotationGroups via broadcastService when isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const annotationGroups: AnnotationGroup[] = [
        {
          id: 'annotationGroupId1',
          annotations: [{ id: 'annotationId1' } as Annotation],
        } as AnnotationGroup,
      ];

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.syncSavedAnnotationGroups({ annotationGroups }),
      });

      expect(effects.syncSavedAnnotationGroups$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastSyncSavedAnnotationGroups({ annotationGroups })
        );
      });
    });
  });

  describe('syncLinkedAnnotationGroup$', () => {
    it('should publish broadcast syncLinkedAnnotationGroup via broadcastService when isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const estimateLineItemId = 'estimateLineItemId1';
      const measurementId = 'measurementId1';
      const itemDescription = 'itemDescription1';
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.syncLinkedAnnotationGroup({
          estimateLineItemId,
          measurementId,
          itemDescription,
        }),
      });

      expect(effects.syncLinkedAnnotationGroup$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastSyncLinkedAnnotationGroup({
            estimateLineItemId,
            measurementId,
            itemDescription,
          })
        );
      });
    });
  });
});
