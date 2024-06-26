import { TestBed } from '@angular/core/testing';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable } from 'rxjs';
import * as SplitWindowDrawingBroadcastActions from './split-window-drawing-broadcast.actions';
import { SplitWindowDrawingBroadcastEffects } from './split-window-drawing-broadcast.effects';
import * as SplitWindowDrawingActions from './split-window-drawing.actions';

describe('SplitWindowDrawingBroadcastEffects', () => {
  let actions$: Observable<Action>;
  let effects: SplitWindowDrawingBroadcastEffects;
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
        SplitWindowDrawingBroadcastEffects,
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

    effects = TestBed.inject(SplitWindowDrawingBroadcastEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('combineWindowDrawing$', () => {
    it('should publish broadcastCombineWindowDrawing action when combineWindowDrawing action has been dispatched', () => {
      const action = SplitWindowDrawingActions.combineWindowDrawing();
      actions$ = hot('-a', { a: action });

      effects.combineWindowDrawing$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitWindowDrawingBroadcastActions.broadcastCombineWindowDrawing()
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
      const action = SplitWindowDrawingActions.linkLineItemAnnotation({ linkItem });
      actions$ = hot('-a', { a: action });

      effects.linkLineItemAnnotation$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitWindowDrawingBroadcastActions.broadcastLinkLineItemAnnotation({ linkItem })
      );
    });
  });

  describe('broadcastLinkLineItemAnnotationFailed$', () => {
    it('should show failure toast message on broadcastLinkLineItemAnnotationFailed action', () => {
      const message = 'failed link message';
      const args = 'splitWindowDrawingDataAccess.linkAnnotation.failedLink';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(message);

      const action = SplitWindowDrawingBroadcastActions.broadcastLinkLineItemAnnotationFailed();
      actions$ = hot('-a', { a: action });

      effects.broadcastLinkLineItemAnnotationFailed$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.error).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('broadcastUnlinkAnnotationFailed$', () => {
    it('should show failure toast message on SplitWindowDrawingBroadcastActions.broadcastUnlinkAnnotationFailed action', () => {
      const message = 'failed unlink annotation message';
      const args = 'splitWindowDrawingDataAccess.unlinkAnnotation.failedUnlink';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(message);
      actions$ = hot('-a', { a: SplitWindowDrawingBroadcastActions.broadcastUnlinkAnnotationFailed() });

      effects.broadcastUnlinkAnnotationFailed$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.error).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('broadcastUpdateScale$ $', () => {
    it('should publish broadcastUpdateScale action when updateScale action has been dispatched', () => {
      const action = SplitWindowDrawingActions.updateScale({ drawingId: 'drawingId', scaleMultiplier: 1.4 });
      actions$ = hot('-a', { a: action });

      effects.broadcastUpdateScale$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitWindowDrawingBroadcastActions.broadcastUpdateScale({ drawingId: 'drawingId', scaleMultiplier: 1.4 })
      );
    });
  });

  describe('broadcastStartDeleteTakeoff$', () => {
    it('should publish broadcastStartDeleteTakeoff action when updateScale action has been dispatched', () => {
      const action = SplitWindowDrawingActions.startDeleteTakeoff({
        estimateLineItemId: 'estimateLineItemId',
        annotationGroupId: 'annotationGroupId',
        estimateId: 'estimateId',
      });
      actions$ = hot('-a', { a: action });

      effects.broadcastStartDeleteTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitWindowDrawingBroadcastActions.broadcastStartDeleteTakeoff({
          estimateLineItemId: 'estimateLineItemId',
          annotationGroupId: 'annotationGroupId',
          estimateId: 'estimateId',
        })
      );
    });
  });

  describe('broadcastUpdateLineItemByChangingAnnotationGroup$', () => {
    it('should publish SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup action when SplitWindowDrawingActions.updateLineItemByChangingAnnotationGroup action has been dispatched', () => {
      const action = SplitWindowDrawingActions.updateLineItemByChangingAnnotationGroup({
        itemIds: [],
        annotationDetails: { annotationGroup: null, countedCount: 10, countedLength: 0 },
      });
      actions$ = hot('-a', { a: action });

      effects.broadcastUpdateLineItemByChangingAnnotationGroup$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup({
          itemIds: [],
          annotationDetails: { annotationGroup: null, countedCount: 10, countedLength: 0 },
        })
      );
    });
  });

  describe('broadcastUpdateLineItemByChangingAnnotationGroupSuccess$', () => {
    it('should show success toast message on SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess action', () => {
      const message = 'Update successful';
      const args = 'splitWindowDrawingDataAccess.updateLineItemByChangingAnnotationGroup.updateSuccess';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(message);
      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess(),
      });

      effects.broadcastUpdateLineItemByChangingAnnotationGroupSuccess$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('broadcastUpdateLineItemByChangingAnnotationGroupFailure$', () => {
    it('should show failure toast message on SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure action', () => {
      const message = 'Failed to update the Audit Trail';
      const args = 'splitWindowDrawingDataAccess.updateLineItemByChangingAnnotationGroup.updateFailure';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(message);
      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure(),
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

      const action = SplitWindowDrawingActions.setCurrentAnnotationGroup({
        currentAnnotation: annotation,
      });
      actions$ = hot('-a', { a: action });

      effects.broadcastSetCurrentAnnotationGroup$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitWindowDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup({
          currentAnnotation: annotation,
        })
      );
    });
  });

  describe('broadcastCancelTakeoff$', () => {
    it('should publish broadcastCancelTakeoffFromSplitDrawing action when cancelTakeoff action has been dispatched', () => {
      actions$ = hot('-a', { a: SplitWindowDrawingActions.cancelTakeoff() });

      effects.broadcastCancelTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitWindowDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing()
      );
    });
  });

  describe('broadcastCancelLinkAnnotation$', () => {
    it('should publish broadcastCancelLinkAnnotation action when cancelLinkAnnotation action has been dispatched', () => {
      const action = SplitWindowDrawingActions.cancelLinkAnnotation();
      actions$ = hot('-a', { a: action });

      effects.broadcastCancelLinkAnnotation$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitWindowDrawingBroadcastActions.broadcastCancelLinkAnnotation()
      );
    });
  });

  describe('broadcastToggleTakeoffToolbar$', () => {
    it('should publish broadcastToggleTakeoffToolbar action when toggleTakeoffOnDrawingCompare action has been dispatched', () => {
      const action = SplitWindowDrawingActions.toggleTakeoffOnDrawingCompare({ toggleTakeoff: true });
      actions$ = hot('-a', { a: action });

      effects.broadcastToggleTakeoffToolbar$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitWindowDrawingBroadcastActions.broadcastToggleTakeoffOnDrawingCompare({ toggleTakeoff: true })
      );
    });
  });

  describe('broadcastCommitTakeoff$', () => {
    it('should publish broadcastCommitTakeoffFromSplitDrawing action when commitTakeoff action has been dispatched', () => {
      actions$ = hot('-a', { a: SplitWindowDrawingActions.commitTakeoff() });

      effects.broadcastCommitTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitWindowDrawingBroadcastActions.broadcastCommitTakeoffFromSplitDrawing()
      );
    });
  });

  describe('broadcastTakeoffSuccess$', () => {
    it('should show success toast message on SplitWindowDrawingBroadcastActions.broadcastTakeoffSuccess action', () => {
      const message = 'Takeoff successful';
      const args = 'splitWindowDrawingDataAccess.takeoff.takeoffSuccess';
      const description = 'expected description';
      const translateSpy = spyOn(translocoServiceStub, 'translate').and.returnValue(message);

      actions$ = hot('-a', { a: SplitWindowDrawingBroadcastActions.broadcastTakeoffSuccess({ description }) });

      effects.broadcastTakeoffSuccess$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args, Object({ itemDescription: description }));
    });
  });

  describe('broadcastTakeoffThroughSagaSuccess$', () => {
    it('should show success toast message for line item on SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess action', () => {
      const message = 'Successfully added to Audit Trail';
      const args = 'splitWindowDrawingDataAccess.takeoff.takeoffSuccess';
      const itemDescription = 'line item description';
      const translateSpy = spyOn(translocoServiceStub, 'translate').and.returnValue(message);

      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess({ itemDescription }),
      });

      effects.broadcastTakeoffThroughSagaSuccess$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args, Object({ itemDescription: itemDescription }));
    });
  });

  describe('broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess$', () => {
    it('should show success toast message for item with fittings on SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess action', () => {
      const message = 'Successfully added to Audit Trail';
      const args = 'splitWindowDrawingDataAccess.takeoff.takeoffWithAutomaticFittingsSuccess';
      const itemDescription = 'line item with fittings description';
      const numberOfFittings = 1;
      const translateSpy = spyOn(translocoServiceStub, 'translate').and.returnValue(message);

      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess({
          itemDescription,
          numberOfFittings,
        }),
      });

      effects.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args, Object({ itemDescription, numberOfFittings }));
    });
  });

  describe('broadcastTakeoffFailure$', () => {
    it('should show success toast message on SplitWindowDrawingBroadcastActions.broadcastTakeoffFailure action', () => {
      const message = 'Takeoff failed';
      const translateSpy = spyOn(translocoServiceStub, 'translate').and.returnValue(message);
      actions$ = hot('-a', { a: SplitWindowDrawingBroadcastActions.broadcastTakeoffFailure() });

      effects.broadcastTakeoffFailure$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.error).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith('splitWindowDrawingDataAccess.takeoff.takeoffFailure');
    });
  });

  describe('broadcastSaveAnnotationGroups$', () => {
    it('should publish broadcastSaveAnnotationGroups action when saveAnnotationGroups action has been dispatched', () => {
      const linkedGroupToSave1 = {
        id: 'linked-group-to-save-id-1',
        estimateLineItemId: 'takeoff-to-save-id-1',
      } as AnnotationGroup;
      const unlinkedGroupToSave = {
        id: 'unlinked-group-to-save-id-1',
        estimateLineItemId: undefined,
      } as AnnotationGroup;

      const data = [
        {
          annotationGroup: linkedGroupToSave1,
          crudOperation: CrudOperation.save,
        },
        {
          annotationGroup: unlinkedGroupToSave,
          crudOperation: CrudOperation.save,
        },
      ] as AnnotationGroupSaveObject[];

      const action = SplitWindowDrawingActions.saveAnnotationGroups(data);
      actions$ = hot('-a', { a: action });

      effects.broadcastSaveAnnotationGroups$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        SplitWindowDrawingBroadcastActions.broadcastSaveAnnotationGroups(data)
      );
    });
  });
  describe('broadcastIsWindowDrawingLoaded$', () => {
    [true, false].forEach((testCase) => {
      it(`should publish SplitWindowDrawingBroadcastActions.broadcastSetIsWindowDrawingLoaded with ${testCase} when setIsWindowDrawingLoaded is dispached`, () => {
        actions$ = hot('a', {
          a: SplitWindowDrawingActions.setIsWindowDrawingLoaded({ isWindowDrawingLoaded: testCase }),
        });

        effects.broadcastIsWindowDrawingLoaded$.subscribe();
        getTestScheduler().flush();

        expect(broadcastServiceStub.publish).toHaveBeenCalledOnceWith(
          SplitWindowDrawingBroadcastActions.broadcastSetIsWindowDrawingLoaded({ isWindowDrawingLoaded: testCase })
        );
      });
    });
  });

  describe('isWindowDrawingDisabled$', () => {
    [true, false].forEach((testCase) => {
      it(`should publish SplitWindowDrawingBroadcastActions.broadcastSetIsWindowDrawingDisabled with ${testCase} when isWindowDrawingDisabled is dispached`, () => {
        actions$ = hot('a', {
          a: SplitWindowDrawingActions.setIsWindowDrawingDisabled({ isWindowDrawingDisabled: testCase }),
        });

        effects.isWindowDrawingDisabled$.subscribe();
        getTestScheduler().flush();

        expect(broadcastServiceStub.publish).toHaveBeenCalledOnceWith(
          SplitWindowDrawingBroadcastActions.broadcastSetIsWindowDrawingDisabled({ isWindowDrawingDisabled: testCase })
        );
      });
    });
  });

  describe('selectAnnotationByEstimateLineItemId$', () => {
    it('should publish broadcastSelectAnnotationByEstimateLineItemId via broadcastService', () => {
      const selectedLineItemId = 'line_item_id';
      actions$ = hot('a', {
        a: SplitWindowDrawingActions.selectAnnotationByEstimateLineItemId({ selectedLineItemId: selectedLineItemId }),
      });

      effects.selectAnnotationByEstimateLineItemId$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledOnceWith(
        SplitWindowDrawingBroadcastActions.broadcastSelectAnnotationByEstimateLineItemId({ selectedLineItemId })
      );
    });
  });
});
