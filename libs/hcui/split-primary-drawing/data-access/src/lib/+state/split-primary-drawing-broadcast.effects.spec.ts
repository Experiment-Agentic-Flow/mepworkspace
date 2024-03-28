import { TestBed } from '@angular/core/testing';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable } from 'rxjs';
import * as SplitPrimaryDrawingBroadcastActions from './split-primary-drawing-broadcast.actions';
import { SplitPrimaryDrawingBroadcastEffects } from './split-primary-drawing-broadcast.effects';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';

describe('SplitPrimaryDrawingBroadcastEffects', () => {
  let actions$: Observable<Action>;
  let effects: SplitPrimaryDrawingBroadcastEffects;
  let broadcastServiceStub: BroadcastService;
  let translocoServiceStub: TranslocoService;
  let mepToastServiceStub: MepToastService;

  beforeEach(() => {
    broadcastServiceStub = MockService(BroadcastService);
    spyOnAllFunctions(broadcastServiceStub);

    mepToastServiceStub = MockService(MepToastService);
    spyOnAllFunctions(mepToastServiceStub);

    translocoServiceStub = MockService(TranslocoService);

    TestBed.configureTestingModule({
      providers: [
        SplitPrimaryDrawingBroadcastEffects,
        provideMockStore({}),
        provideMockActions(() => actions$),
        {
          provide: BroadcastService,
          useValue: broadcastServiceStub,
        },
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
      ],
    });

    effects = TestBed.inject(SplitPrimaryDrawingBroadcastEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('combinePrimaryDrawing$', () => {
    it('should publish broadcastCombinePrimaryDrawing action when combinePrimaryDrawing action has been dispatched', () => {
      const action = SplitPrimaryDrawingActions.combinePrimaryDrawing();
      actions$ = hot('-a', { a: action });

      effects.combinePrimaryDrawing$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitPrimaryDrawingBroadcastActions.broadcastCombinePrimaryDrawing()
      );
    });
  });

  describe('linkLineItemAnnotation$', () => {
    it('should publish broadcastLinkLineItemAnnotation action when linkLineItemAnnotation action has been dispatched', () => {
      const linkItem = {
        annotationGroupId: 'annotationGroupId1',
        count: 3,
        estimateId: 'estId1',
        estimateLineItemId: 'estimateLineItemId1',
        length: 0,
        itemDescription: 'itemDescription',
        annotationSourceName: 'recepticle',
      };
      const action = SplitPrimaryDrawingActions.linkLineItemAnnotation({ linkItem });
      actions$ = hot('-a', { a: action });

      effects.linkLineItemAnnotation$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotation({ linkItem })
      );
    });
  });

  describe('broadcastLinkLineItemAnnotationFailed$', () => {
    it('should show failure toast message on broadcastLinkLineItemAnnotationFailed action', () => {
      const message = 'failed link message';
      const args = 'splitPrimaryDrawingDataAccess.linkAnnotation.failedLink';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(message);

      const action = SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotationFailed();
      actions$ = hot('-a', { a: action });

      effects.broadcastLinkLineItemAnnotationFailed$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.error).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('broadcastUnlinkAnnotationFailed$', () => {
    it('should show failure toast message on SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed action', () => {
      const message = 'failed unlink annotation message';
      const args = 'splitPrimaryDrawingDataAccess.unlinkAnnotation.failedUnlink';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(message);
      actions$ = hot('-a', { a: SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed() });

      effects.broadcastUnlinkAnnotationFailed$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.error).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('broadcastUpdateScale$ $', () => {
    it('should publish broadcastUpdateScale action when updateScale action has been dispatched', () => {
      const action = SplitPrimaryDrawingActions.updateScale({ drawingId: 'drawingId', scaleMultiplier: 1.4 });
      actions$ = hot('-a', { a: action });

      effects.broadcastUpdateScale$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale({ drawingId: 'drawingId', scaleMultiplier: 1.4 })
      );
    });
  });

  describe('broadcastStartDeleteTakeoff$', () => {
    it('should publish broadcastStartDeleteTakeoff action when updateScale action has been dispatched', () => {
      const action = SplitPrimaryDrawingActions.startDeleteTakeoff({
        estimateLineItemId: 'estimateLineItemId',
        annotationGroupId: 'annotationGroupId',
        estimateId: 'estimateId',
      });
      actions$ = hot('-a', { a: action });

      effects.broadcastStartDeleteTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitPrimaryDrawingBroadcastActions.broadcastStartDeleteTakeoff({
          estimateLineItemId: 'estimateLineItemId',
          annotationGroupId: 'annotationGroupId',
          estimateId: 'estimateId',
        })
      );
    });
  });

  describe('broadcastUpdateLineItemByChangingAnnotationGroup$', () => {
    it('should publish SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup action when SplitPrimaryDrawingActions.updateLineItemByChangingAnnotationGroup action has been dispatched', () => {
      const action = SplitPrimaryDrawingActions.updateLineItemByChangingAnnotationGroup({
        itemIds: [],
        annotationDetails: { annotationGroup: null, countedCount: 10, countedLength: 0 },
      });
      actions$ = hot('-a', { a: action });

      effects.broadcastUpdateLineItemByChangingAnnotationGroup$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup({
          itemIds: [],
          annotationDetails: { annotationGroup: null, countedCount: 10, countedLength: 0 },
        })
      );
    });
  });

  describe('broadcastUpdateLineItemByChangingAnnotationGroupSuccess$', () => {
    it('should show success toast message on SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess action', () => {
      const message = 'Update successful';
      const args = 'splitPrimaryDrawingDataAccess.updateLineItemByChangingAnnotationGroup.updateSuccess';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(message);
      actions$ = hot('-a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess(),
      });

      effects.broadcastUpdateLineItemByChangingAnnotationGroupSuccess$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('broadcastUpdateLineItemByChangingAnnotationGroupFailure$', () => {
    it('should show failure toast message on SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure action', () => {
      const message = 'Failed to update the Audit Trail';
      const args = 'splitPrimaryDrawingDataAccess.updateLineItemByChangingAnnotationGroup.updateFailure';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(message);
      actions$ = hot('-a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure(),
      });

      effects.broadcastUpdateLineItemByChangingAnnotationGroupFailure$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.error).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('broadcastSetCurrentAnnotationGroup$', () => {
    it('should publish broadcastSetCurrentAnnotationGroup action when setCurrentAnnotationGroup action has been dispatched', () => {
      const annotation = {
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        annotations: [],
      } as AnnotationGroup;

      const action = SplitPrimaryDrawingActions.setCurrentAnnotationGroup({
        currentAnnotation: annotation,
      });
      actions$ = hot('-a', { a: action });

      effects.broadcastSetCurrentAnnotationGroup$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitPrimaryDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup({
          currentAnnotation: annotation,
        })
      );
    });
  });

  describe('broadcastCancelTakeoff$', () => {
    it('should publish broadcastCancelTakeoffFromSplitDrawing action when cancelTakeoff action has been dispatched', () => {
      actions$ = hot('-a', { a: SplitPrimaryDrawingActions.cancelTakeoff() });

      effects.broadcastCancelTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing()
      );
    });
  });

  describe('broadcastCancelLinkAnnotation$', () => {
    it('should publish broadcastCancelLinkAnnotation action when cancelLinkAnnotation action has been dispatched', () => {

      const action = SplitPrimaryDrawingActions.cancelLinkAnnotation();
      actions$ = hot('-a', { a: action });

      effects.broadcastCancelLinkAnnotation$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitPrimaryDrawingBroadcastActions.broadcastCancelLinkAnnotation()
      );
    });
  });

  describe('broadcastCommitTakeoff$', () => {
    it('should publish broadcastCommitTakeoffFromSplitDrawing action when commitTakeoff action has been dispatched', () => {
      actions$ = hot('-a', { a: SplitPrimaryDrawingActions.commitTakeoff() });

      effects.broadcastCommitTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitPrimaryDrawingBroadcastActions.broadcastCommitTakeoffFromSplitDrawing()
      );
    });
  });

  describe('broadcastTakeoffSuccess$', () => {
    it('should show success toast message on SplitPrimaryDrawingBroadcastActions.broadcastTakeoffSuccess action', () => {
      const message = 'Takeoff successful';
      const args = 'splitPrimaryDrawingDataAccess.takeoff.takeoffSuccess';
      const description = 'expected description';
      const translateSpy = spyOn(translocoServiceStub, 'translate').and.returnValue(message);

      actions$ = hot('-a', { a: SplitPrimaryDrawingBroadcastActions.broadcastTakeoffSuccess({ description }) });

      effects.broadcastTakeoffSuccess$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args, Object({ itemDescription: description }));
    });
  });

  describe('broadcastTakeoffThroughSagaSuccess$', () => {
    [
      {
        id: '1',
        annotationGroupId: '11345',
        annotationId: null,
        isAutomaticFitting: false,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: null,
        isAutomaticFitting: false,
        itemDescription: 'description',
      } as EstimateLineItem,

      {
        id: '1',
        annotationGroupId: '12345',
        annotationId: '12',
        isAutomaticFitting: null,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: '1234',
        annotationId: null,
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: '12',
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: '123',
        annotationId: '12',
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: null,
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: '12',
        isAutomaticFitting: null,
        itemDescription: 'description',
      } as EstimateLineItem,
      { id: '1', annotationGroupId: '11345', itemDescription: 'description' } as EstimateLineItem,
    ].forEach((lineItem) => {
      it('should show success toast message for line item on SplitPrimaryDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess action', () => {
        const message = 'Successfully added to Audit Trail';
        const args = 'splitPrimaryDrawingDataAccess.takeoff.takeoffSuccess';
        const description = lineItem.itemDescription;
        const translateSpy = spyOn(translocoServiceStub, 'translate').and.returnValue(message);
        const takeoffInformation: { estimateLineItems: EstimateLineItem[]; annotationGroup: AnnotationGroup } = {
          estimateLineItems: [lineItem],
          annotationGroup: { id: '3' } as AnnotationGroup,
        };

        actions$ = hot('-a', {
          a: SplitPrimaryDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess({ takeoffInformation }),
        });

        effects.broadcastTakeoffThroughSagaSuccess$.subscribe();
        getTestScheduler().flush();

        expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(message);
        expect(translateSpy).toHaveBeenCalledOnceWith(args, Object({ itemDescription: description }));
      });
    });

    [
      {
        id: '1',
        annotationGroupId: null,
        annotationId: null,
        isAutomaticFitting: false,
        itemDescription: 'description',
      } as EstimateLineItem,

      {
        id: '1',
        annotationGroupId: '12345',
        annotationId: '12',
        isAutomaticFitting: null,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: '1234',
        annotationId: null,
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: '12',
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: '123',
        annotationId: '12',
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: null,
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: '12',
        isAutomaticFitting: null,
        itemDescription: 'description',
      } as EstimateLineItem,
    ].forEach((lineItem) => {
      it('should show success toast message for line item on SplitPrimaryDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess action', () => {
        const message = 'Successfully added to Audit Trail';
        const args = 'splitPrimaryDrawingDataAccess.takeoff.takeoffSuccess';
        const description = lineItem.itemDescription;
        const translateSpy = spyOn(translocoServiceStub, 'translate').and.returnValue(message);
        const takeoffInformation: { estimateLineItems: EstimateLineItem[]; annotationGroup: AnnotationGroup } = {
          estimateLineItems: [
            lineItem,
            { id: '1', annotationGroupId: '11345', itemDescription: 'description' } as EstimateLineItem,
          ],
          annotationGroup: { id: '3' } as AnnotationGroup,
        };

        actions$ = hot('-a', {
          a: SplitPrimaryDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess({ takeoffInformation }),
        });

        effects.broadcastTakeoffThroughSagaSuccess$.subscribe();
        getTestScheduler().flush();

        expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(message);
        expect(translateSpy).toHaveBeenCalledOnceWith(args, Object({ itemDescription: description }));
      });
    });

    [
      {
        id: '1',
        annotationGroupId: '11345',
        annotationId: null,
        isAutomaticFitting: false,
        itemDescription: 'description',
      } as EstimateLineItem,
      { id: '1', annotationGroupId: '11345', annotationId: null, itemDescription: 'description' } as EstimateLineItem,
    ].forEach((lineItem) => {
      it('should show success toast message for item with fittings on SplitPrimaryDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess action', () => {
        const message = 'Successfully added to Audit Trail';
        const args = 'splitPrimaryDrawingDataAccess.takeoff.takeoffWithAutomaticFittingsSuccess';
        const description = lineItem.itemDescription;
        const translateSpy = spyOn(translocoServiceStub, 'translate').and.returnValue(message);
        const takeoffInformation: { estimateLineItems: EstimateLineItem[]; annotationGroup: AnnotationGroup } = {
          estimateLineItems: [
            lineItem,
            { id: '1', annotationGroupId: '11345', itemDescription: 'description' } as EstimateLineItem,
          ],
          annotationGroup: { id: '3' } as AnnotationGroup,
        };

        actions$ = hot('-a', {
          a: SplitPrimaryDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess({ takeoffInformation }),
        });

        effects.broadcastTakeoffThroughSagaSuccess$.subscribe();
        getTestScheduler().flush();

        expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(message);
        expect(translateSpy).toHaveBeenCalledOnceWith(
          args,
          Object({ itemDescription: description, numberOfFittings: 1 })
        );
      });
    });
  });

  describe('broadcastTakeoffFailure$', () => {
    it('should show success toast message on SplitPrimaryDrawingBroadcastActions.broadcastTakeoffFailure action', () => {
      const message = 'Takeoff failed';
      const translateSpy = spyOn(translocoServiceStub, 'translate').and.returnValue(message);
      actions$ = hot('-a', { a: SplitPrimaryDrawingBroadcastActions.broadcastTakeoffFailure() });

      effects.broadcastTakeoffFailure$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.error).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith('splitPrimaryDrawingDataAccess.takeoff.takeoffFailure');
    });
  });
});
