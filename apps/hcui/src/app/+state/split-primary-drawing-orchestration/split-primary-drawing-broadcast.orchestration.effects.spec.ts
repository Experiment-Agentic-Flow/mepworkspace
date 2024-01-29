import { TestBed } from '@angular/core/testing';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as AnnotationAction from '@hcworkspace/shared/estimating/annotations/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as SharedGraphicalActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { SplitPrimaryDrawingBroadcastOrchestrationEffects } from './split-primary-drawing-broadcast.orchestration.effects';

describe('SplitPrimaryDrawingBroadcastOrchestrationEffects', () => {
  let actions$;
  let effects: SplitPrimaryDrawingBroadcastOrchestrationEffects;
  let broadcastService: BroadcastService;
  let translocoServiceStub: TranslocoService;
  let mepToastServiceStub: MepToastService;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    mepToastServiceStub = MockService(MepToastService);
    spyOnAllFunctions(mepToastServiceStub);

    translocoServiceStub = MockService(TranslocoService);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        SplitPrimaryDrawingBroadcastOrchestrationEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitPrimaryDrawingBroadcastOrchestrationEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  // describe('broadcastLinkLineItemAnnotation$', () => {
  //   it('should return linkLineItemAnnotation', () => {
  //     const linkItem = {
  //       annotationGroupId: 'annotationGroupId1',
  //       count: 3,
  //       estimateId: 'estId1',
  //       estimateLineItemId: 'estimateLineItemId1',
  //       length: 0,
  //       itemDescription: 'itemDescription',
  //       annotationSourceName: 'recepticle',
  //     };

  //     actions$ = hot('a', {
  //       a: SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotation({ linkItem }),
  //     });

  //     const expected = hot('a', {
  //       a: TakeoffOrchestratorActions.linkLineItemAnnotation({ linkItem }),
  //     });

  //     expect(effects.broadcastLinkLineItemAnnotation$).toBeObservable(expected);
  //   });
  // });

  // describe('broadcastLinkAnnotationSuccess$', () => {
  //   it('should return linkLineItemAnnotationCompleted', () => {
  //     const linkItem = {
  //       estimateLineItemId: 'estimateLineItemId1',
  //       annotationGroupId: 'annotationGroupId1',
  //       itemDescription: 'itemDescription',
  //     };

  //     actions$ = hot('a', {
  //       a: AnnotationBroadcastActions.broadcastLinkAnnotationSuccess(
  //         linkItem.estimateLineItemId,
  //         linkItem.annotationGroupId,
  //         linkItem.itemDescription
  //       ),
  //     });

  //     const expected = hot('a', {
  //       a: SplitPrimaryDrawingActions.linkLineItemAnnotationCompleted(),
  //     });

  //     expect(effects.broadcastLinkAnnotationSuccess$).toBeObservable(expected);
  //   });
  // });

  // describe('broadcastUpdateScale$', () => {
  //   it('should call TakeoffOrchestratorActions.updateScale when have featureSplitPrimaryDrawing', () => {
  //     actions$ = hot('a', {
  //       a: SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale({ drawingId: 'test', scaleMultiplier: 1.4 }),
  //     });

  //     const expected = hot('a', {
  //       a: TakeoffOrchestratorActions.updateScale({ drawingId: 'test', scaleMultiplierRatio: 1.4 }),
  //     });
  //     expect(effects.broadcastUpdateScale$).toBeObservable(expected);
  //   });
  // });

  // describe('broadcastStartDeleteTakeoff$', () => {
  //   it('should call TakeoffOrchestratorActions.startDeleteTakeoff when have featureSplitPrimaryDrawing and isPrimaryDrawingDetached', () => {
  //     const deleteItem = {
  //       estimateLineItemId: 'estimateLineItemId1',
  //       annotationGroupId: 'annotationGroupId1',
  //       estimateId: 'estimateId1',
  //     };

  //     actions$ = hot('a', {
  //       a: SplitPrimaryDrawingBroadcastActions.broadcastStartDeleteTakeoff({
  //         estimateLineItemId: 'estimateLineItemId1',
  //         annotationGroupId: 'annotationGroupId1',
  //         estimateId: 'estimateId1',
  //       }),
  //     });

  //     const expected = hot('a', {
  //       a: TakeoffOrchestratorActions.startDeleteTakeoff({ deleteItem }),
  //     });

  //     expect(effects.broadcastStartDeleteTakeoff$).toBeObservable(expected);
  //   });
  // });

  // describe('broadcastDeleteTakeoffFailure$', () => {
  //   it('should call SharedGraphicalActions.restoreAnnotationGroupInCanvas', () => {
  //     const annotationGroupId = 'annotationGroupId1';

  //     actions$ = hot('a', {
  //       a: SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed({ annotationGroupId }),
  //     });

  //     const expected = hot('a', {
  //       a: SharedGraphicalActions.restoreAnnotationGroupInCanvas({ groupId: annotationGroupId }),
  //     });

  //     expect(effects.broadcastDeleteTakeoffFailure$).toBeObservable(expected);
  //   });

  //   it('should show failure toast message on SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed action', () => {
  //     const message = 'failed unlink annotation message';
  //     const args = 'estimateTakeoff.deleteItem.failureDelete';
  //     const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(message);
  //     actions$ = hot('-a', {
  //       a: SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed({ annotationGroupId: 'annotationGroupId' }),
  //     });

  //     effects.broadcastDeleteTakeoffFailure$.subscribe();
  //     getTestScheduler().flush();

  //     expect(mepToastServiceStub.error).toHaveBeenCalledOnceWith(message);
  //     expect(translateSpy).toHaveBeenCalledOnceWith(args);
  //   });
  // });

  // describe('broadcastDeleteTakeoffSuccess$', () => {
  //   it('should call SplitPrimaryDrawingActions.deleteTakeoffCompleted', () => {
  //     const deletedAnnotationGroupId = 'test-id';
  //     actions$ = hot('a', {
  //       a: AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess(deletedAnnotationGroupId),
  //     });

  //     const expected = hot('a', {
  //       a: SplitPrimaryDrawingActions.deleteTakeoffCompleted(),
  //     });

  //     expect(effects.broadcastDeleteTakeoffSuccess$).toBeObservable(expected);
  //   });
  // });

  // describe('broadcastDeleteLineItemsByAnnotations$', () => {
  //   it('should call GraphicalTakeoffActions.deleteLineItemsByAnnotations on broadcastDeleteLineItemsByAnnotations action ', () => {
  //     actions$ = hot('a', {
  //       a: SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotations({
  //         itemIds: [],
  //         annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
  //       }),
  //     });

  //     const expected = hot('a', {
  //       a: GraphicalTakeoffActions.deleteLineItemsByAnnotations({
  //         itemIds: [],
  //         annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
  //       }),
  //     });

  //     expect(effects.broadcastDeleteLineItemsByAnnotations$).toBeObservable(expected);
  //   });
  // });

  // describe('broadcastCancelTakeoff$', () => {
  //   it('should call CoreTakeoffActions.cancelTakeoff on broadcastCancelTakeoffFromSplitDrawing action ', () => {
  //     actions$ = hot('a', {
  //       a: SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing(),
  //     });

  //     const expected = hot('a', {
  //       a: CoreTakeoffAction.cancelTakeoff(),
  //     });

  //     expect(effects.broadcastCancelTakeoff$).toBeObservable(expected);
  //   });
  // });

  // describe('broadcastSetCurrentAnnotationGroup$', () => {
  //   it('should call AnnotationAction.setCurrentAnnotationGroup on broadcastSetCurrentAnnotationGroup action ', () => {
  //     actions$ = hot('a', {
  //       a: SplitPrimaryDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup({
  //         currentAnnotation: null,
  //       }),
  //     });

  //     const expected = hot('a', {
  //       a: AnnotationAction.setCurrentAnnotationGroup(null),
  //     });

  //     expect(effects.broadcastSetCurrentAnnotationGroup$).toBeObservable(expected);
  //   });
  // });
});
