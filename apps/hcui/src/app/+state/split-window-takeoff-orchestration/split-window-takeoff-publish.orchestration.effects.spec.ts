import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';
import * as TakeoffMeasureActions from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff, TakeoffDetail } from '@hcworkspace/hcui/takeoff/core/model';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';

import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { SplitWindowTakeoffPublishOrchestrationEffects } from './split-window-takeoff-publish.orchestration.effects';

describe('SplitWindowTakeoffPublish.OrchestrationEffects', () => {
  let actions$;
  let effects: SplitWindowTakeoffPublishOrchestrationEffects;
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
        SplitWindowTakeoffPublishOrchestrationEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowTakeoffPublishOrchestrationEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  // describe('showDrawingSnackbarInPrimaryDrawingWindow$', () => {
  //   it('should publish broadcastShowSnackbarToLinkAnnotation via broadcastService when isPrimaryDrawingDetached', () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

  //     const selectedLineItemId = '1';
  //     const itemDescription = 'item';

  //     actions$ = hot('a', {
  //       a: TakeoffOrchestratorActions.showLinkLineItemSnackbar({
  //         selectedLineItemId,
  //         itemDescription,
  //         lineItemType: AnnotationGroupType.manualCountTakeoff,
  //       }),
  //     });

  //     effects.showDrawingSnackbarInPrimaryDrawingWindow$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).toHaveBeenCalledOnceWith(
  //       SplitPrimaryDrawingBroadcastActions.broadcastShowSnackbarToLinkAnnotation({
  //         selectedLineItemId,
  //         itemDescription,
  //         lineItemType: AnnotationGroupType.manualCountTakeoff,
  //       })
  //     );
  //   });

  //   it(`should NOT publish broadcastShowSnackbarToLinkAnnotation via broadcastService when isPrimaryDrawingDetached is false`, () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

  //     const selectedLineItemId = '1';
  //     const itemDescription = 'item';

  //     actions$ = hot('a', {
  //       a: TakeoffOrchestratorActions.showLinkLineItemSnackbar({
  //         selectedLineItemId,
  //         itemDescription,
  //         lineItemType: AnnotationGroupType.manualCountTakeoff,
  //       }),
  //     });

  //     effects.showDrawingSnackbarInPrimaryDrawingWindow$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).not.toHaveBeenCalled();
  //   });
  // });

  // describe('selectAnnotationByEstimateLineItemId$', () => {
  //   it('should publish broadcastSelectAnnotationByEstimateLineItemId via broadcastService', () => {
  //     const selectedLineItemId = 'line_item_id';
  //     actions$ = hot('a', {
  //       a: EstimateTakeoffActions.selectAnnotationByEstimateLineItemId({ selectedLineItemId: selectedLineItemId }),
  //     });

  //     effects.selectAnnotationByEstimateLineItemId$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).toHaveBeenCalledOnceWith(
  //       SplitPrimaryDrawingBroadcastActions.broadcastSelectAnnotationByEstimateLineItemId({ selectedLineItemId })
  //     );
  //   });
  // });

  // describe('linkLineItemAnnotationFailed$', () => {
  //   it('should publish broadcastLinkLineItemAnnotationFailed via broadcastService when have featureSplitPrimaryDrawing', () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

  //     actions$ = hot('a', {
  //       a: TakeoffOrchestratorActions.linkLineItemAnnotationFailed({ linkErrorInformation: { errorMessage: 'error' } }),
  //     });

  //     effects.linkLineItemAnnotationFailed$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).toHaveBeenCalledOnceWith(
  //       SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotationFailed()
  //     );
  //   });

  //   it(`should NOT publish broadcastLinkLineItemAnnotationFailed via broadcastService when isPrimaryDrawingDetached is false`, () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

  //     actions$ = hot('a', {
  //       a: TakeoffOrchestratorActions.linkLineItemAnnotationFailed({
  //         linkErrorInformation: { errorMessage: 'error' },
  //       }),
  //     });

  //     effects.linkLineItemAnnotationFailed$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).not.toHaveBeenCalled();
  //   });
  // });

  // describe('linkAnnotationSuccess$', () => {
  //   it('should publish broadcastLinkAnnotationSuccess via broadcastService when isPrimaryDrawingDetached', () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

  //     const linkInformation = {
  //       success: true,
  //       estimateLineItemId: 'estimateLineItemId',
  //       annotationGroupId: 'annotationGroupId',
  //       itemDescription: 'itemDescription',
  //     };

  //     actions$ = hot('a', {
  //       a: TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({ linkInformation }),
  //     });

  //     effects.linkAnnotationSuccess$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).toHaveBeenCalledOnceWith(
  //       AnnotationBroadcastActions.broadcastLinkAnnotationSuccess(
  //         linkInformation.estimateLineItemId,
  //         linkInformation.annotationGroupId,
  //         linkInformation.itemDescription
  //       )
  //     );
  //   });

  //   it(`should NOT publish broadcastLinkAnnotationSuccess via broadcastService when isPrimaryDrawingDetached is false`, () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

  //     const linkInformation = {
  //       success: true,
  //       estimateLineItemId: 'estimateLineItemId',
  //       annotationGroupId: 'annotationGroupId',
  //       itemDescription: 'itemDescription',
  //     };

  //     actions$ = hot('a', {
  //       a: TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({ linkInformation }),
  //     });

  //     effects.linkAnnotationSuccess$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).not.toHaveBeenCalled();
  //   });
  // });

  // describe('unlinkAnnotationSuccess$', () => {
  //   it('should publish AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess via broadcastService when isPrimaryDrawingDetached', () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

  //     const estimateLineItemId = 'estimateLineItemId';
  //     actions$ = hot('a', {
  //       a: TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess({
  //         unlinkInformation: { success: true, estimateLineItemId: estimateLineItemId },
  //       }),
  //     });
  //     effects.unlinkAnnotationSuccess$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).toHaveBeenCalledOnceWith(
  //       AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess([{ takeoffId: estimateLineItemId }])
  //     );
  //   });

  //   it(`should NOT publish AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess via broadcastService when isPrimaryDrawingDetached is false`, () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

  //     const estimateLineItemId = 'estimateLineItemId';
  //     actions$ = hot('a', {
  //       a: TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess({
  //         unlinkInformation: { success: true, estimateLineItemId: estimateLineItemId },
  //       }),
  //     });

  //     effects.unlinkAnnotationSuccess$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).not.toHaveBeenCalled();
  //   });
  // });

  // describe('unlinkAnnotationFailed$', () => {
  //   it('should publish SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed via broadcastService when the isPrimaryDrawingDetached', () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

  //     const unlinkErrorInformation = { errorMessage: 'error message' };
  //     actions$ = hot('a', {
  //       a: TakeoffOrchestratorActions.unlinkAnnotationFailed({
  //         unlinkErrorInformation: unlinkErrorInformation,
  //       }),
  //     });

  //     effects.unlinkAnnotationFailed$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).toHaveBeenCalledOnceWith(
  //       SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed()
  //     );
  //   });

  //   it(`should NOT publish SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed via broadcastService when isPrimaryDrawingDetached is false`, () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);
  //     const unlinkErrorInformation = { errorMessage: 'error message' };
  //     actions$ = hot('a', {
  //       a: TakeoffOrchestratorActions.unlinkAnnotationFailed({
  //         unlinkErrorInformation: unlinkErrorInformation,
  //       }),
  //     });

  //     effects.unlinkAnnotationFailed$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).not.toHaveBeenCalled();
  //   });
  // });

  // describe('setActiveTakeoff$', () => {
  //   it('should publish broadcastSetActiveTakeoff via broadcastService when isPrimaryDrawingDetached', () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
  //     const expectedTakeoffIdValue = '0';
  //     (coreTakeoffFacade.takeoffStarted$ as BehaviorSubject<ActiveTakeoff>).next({
  //       id: expectedTakeoffIdValue,
  //     } as ActiveTakeoff);

  //     actions$ = hot('a', {
  //       a: TakeoffActions.CoreTakeoffAction.detailsLoaded({
  //         count: 1,
  //         length: 1,
  //         isLinked: true,
  //         details: {
  //           description: 'test',
  //           itemId: '1',
  //           measureType: ItemMeasureType.Length,
  //         } as TakeoffDetail & { measureType: ItemMeasureType },
  //       }),
  //     });

  //     effects.setActiveTakeoff$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).toHaveBeenCalledOnceWith(
  //       SplitPrimaryDrawingBroadcastActions.broadcastSetActiveTakeoff({
  //         itemDescription: 'test',
  //         estimateLineItemId: '1',
  //         measureType: ItemMeasureType.Length,
  //         takeoffIdValue: expectedTakeoffIdValue,
  //       })
  //     );
  //   });

  //   it(`should NOT publish broadcastSetActiveTakeoff via broadcastService when isPrimaryDrawingDetached is false`, () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

  //     actions$ = hot('a', {
  //       a: TakeoffActions.CoreTakeoffAction.detailsLoaded({
  //         count: 1,
  //         length: 1,
  //         isLinked: true,
  //         details: {
  //           description: 'test',
  //           itemId: '1',
  //           measureType: ItemMeasureType.Length,
  //         } as TakeoffDetail & { measureType: ItemMeasureType },
  //       }),
  //     });

  //     effects.setActiveTakeoff$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).not.toHaveBeenCalled();
  //   });
  // });

  // describe('cancelTakeoff$', () => {
  //   [TakeoffActions.panelCancelled(), TakeoffActions.panelClosed()].forEach((action) => {
  //     it('should publish broadcast cancelTakeoff via broadcastService when isPrimaryDrawingDetached', () => {
  //       (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

  //       actions$ = hot('a', {
  //         a: action,
  //       });

  //       effects.cancelTakeoff$.subscribe();
  //       getTestScheduler().flush();

  //       expect(broadcastService.publish).toHaveBeenCalledOnceWith(
  //         SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitTakeoff()
  //       );
  //     });
  //   });

  //   it(`should NOT publish broadcast cancelTakeoff via broadcastService when isPrimaryDrawingDetached is false`, () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

  //     actions$ = hot('a', {
  //       a: TakeoffActions.panelCancelled(),
  //     });

  //     effects.cancelTakeoff$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).not.toHaveBeenCalled();
  //   });
  // });

  // describe('measureTypeChanged$', () => {
  //   it(`should publish broadcastChangeMeasureType via broadcastService when MeasureTakeoffAction.measureTypeSelected and have isPrimaryDrawingDetached`, () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

  //     actions$ = hot('a', {
  //       a: TakeoffActions.MeasureTakeoffAction.measureTypeSelected({
  //         measureType: ItemMeasureType.Length,
  //       }),
  //     });

  //     effects.measureTypeChanged$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).toHaveBeenCalledOnceWith(
  //       SplitPrimaryDrawingBroadcastActions.broadcastChangeMeasureType({
  //         measureType: ItemMeasureType.Length,
  //       })
  //     );
  //   });

  //   it(`should NOT publish broadcastChangeMeasureType via broadcastService when MeasureTakeoffAction.measureTypeSelected isPrimaryDrawingDetached is false`, () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

  //     actions$ = hot('a', {
  //       a: TakeoffActions.MeasureTakeoffAction.measureTypeSelected({
  //         measureType: ItemMeasureType.Length,
  //       }),
  //     });

  //     effects.setActiveTakeoff$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).not.toHaveBeenCalled();
  //   });

  //   it(`should publish broadcastChangeMeasureType via broadcastService when CoreTakeoffAction.measureTypeChanged
  //       and have isPrimaryDrawingDetached`, () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

  //     actions$ = hot('a', {
  //       a: TakeoffActions.CoreTakeoffAction.measureTypeChanged({
  //         measureType: ItemMeasureType.Length,
  //       }),
  //     });

  //     effects.measureTypeChanged$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).toHaveBeenCalledOnceWith(
  //       SplitPrimaryDrawingBroadcastActions.broadcastChangeMeasureType({
  //         measureType: ItemMeasureType.Length,
  //       })
  //     );
  //   });

  //   it(`should NOT publish broadcastChangeMeasureType via broadcastService when CoreTakeoffAction.measureTypeChanged and isPrimaryDrawingDetached is false`, () => {
  //     (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

  //     actions$ = hot('a', {
  //       a: TakeoffActions.CoreTakeoffAction.measureTypeChanged({
  //         measureType: ItemMeasureType.Length,
  //       }),
  //     });

  //     effects.setActiveTakeoff$.subscribe();
  //     getTestScheduler().flush();

  //     expect(broadcastService.publish).not.toHaveBeenCalled();
  //   });
  // });

  //   describe('deleteTakeoffSuccess$', () => {
  //     it('should publish AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess via broadcastService when have isPrimaryDrawingDetached', () => {
  //       (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

  //       const deletedAnnotationGroupId = 'test-id';
  //       actions$ = hot('a', {
  //         a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
  //           deleteInformation: { success: true, annotationGroupId: deletedAnnotationGroupId },
  //         }),
  //       });

  //       effects.deleteTakeoffSuccess$.subscribe();
  //       getTestScheduler().flush();

  //       expect(broadcastService.publish).toHaveBeenCalledWith(
  //         AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess(deletedAnnotationGroupId)
  //       );
  //     });

  //     [
  //       { isPrimaryDrawingDetached: false, deletedAnnotationGroupId: 'test-id' },
  //       { isPrimaryDrawingDetached: true, deletedAnnotationGroupId: '' },
  //       { isPrimaryDrawingDetached: true, deletedAnnotationGroupId: null },
  //       { isPrimaryDrawingDetached: true, deletedAnnotationGroupId: undefined },
  //     ].forEach((testCase) => {
  //       it(`should NOT publish AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess via broadcastService when
  //         and isPrimaryDrawingDetached is ${testCase.isPrimaryDrawingDetached}
  //         and deletedAnnotationGroupId is ${testCase.deletedAnnotationGroupId}`, () => {
  //         (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(
  //           testCase.isPrimaryDrawingDetached
  //         );

  //         actions$ = hot('a', {
  //           a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
  //             deleteInformation: { success: true, annotationGroupId: testCase.deletedAnnotationGroupId },
  //           }),
  //         });

  //         effects.deleteTakeoffSuccess$.subscribe();
  //         getTestScheduler().flush();

  //         expect(broadcastService.publish).not.toHaveBeenCalled();
  //       });
  //     });
  //   });

  //   describe('deleteTakeoffFailed$', () => {
  //     it('should publish SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed via broadcastService when have isPrimaryDrawingDetached', () => {
  //       (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
  //       const deleteErrorInformation = { errorMessage: 'error message', annotationGroupId: 'id' };
  //       actions$ = hot('a', {
  //         a: TakeoffOrchestratorActions.deleteTakeoffFailed({
  //           deleteErrorInformation,
  //         }),
  //       });

  //       effects.deleteTakeoffFailed$.subscribe();
  //       getTestScheduler().flush();

  //       expect(broadcastService.publish).toHaveBeenCalledOnceWith(
  //         SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed({
  //           annotationGroupId: deleteErrorInformation.annotationGroupId,
  //         })
  //       );
  //     });

  //     it(`should NOT publish SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed via broadcastService when isPrimaryDrawingDetached is false`, () => {
  //       (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);
  //       const deleteErrorInformation = { errorMessage: 'error message', annotationGroupId: 'id' };
  //       actions$ = hot('a', {
  //         a: TakeoffOrchestratorActions.deleteTakeoffFailed({
  //           deleteErrorInformation,
  //         }),
  //       });

  //       effects.deleteTakeoffFailed$.subscribe();
  //       getTestScheduler().flush();

  //       expect(broadcastService.publish).not.toHaveBeenCalled();
  //     });
  //   });

  //   describe('deleteLineItemsByAnnotationsFailed$', () => {
  //     it('should publish SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsFailed via broadcastService when isPrimaryDrawingDetached', () => {
  //       (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
  //       actions$ = hot('a', {
  //         a: EstimateTakeoffActions.estimateTakeoffError(),
  //       });

  //       effects.deleteLineItemsByAnnotationsFailed$.subscribe();
  //       getTestScheduler().flush();

  //       expect(broadcastService.publish).toHaveBeenCalledOnceWith(
  //         SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsFailed()
  //       );
  //     });

  //     it(`should NOT publish SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsFailed via broadcastService
  //       when isPrimaryDrawingDetached is false`, () => {
  //       (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

  //       actions$ = hot('a', {
  //         a: EstimateTakeoffActions.estimateTakeoffError(),
  //       });

  //       effects.deleteLineItemsByAnnotationsFailed$.subscribe();
  //       getTestScheduler().flush();

  //       expect(broadcastService.publish).not.toHaveBeenCalled();
  //     });
  //   });

  //   describe('deleteLineItemsByAnnotationsSuccess$', () => {
  //     it('should publish SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess via broadcastService when isPrimaryDrawingDetached', () => {
  //       (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
  //       actions$ = hot('a', {
  //         a: EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess({
  //           annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
  //         }),
  //       });

  //       effects.deleteLineItemsByAnnotationsSuccess$.subscribe();
  //       getTestScheduler().flush();

  //       expect(broadcastService.publish).toHaveBeenCalledOnceWith(
  //         SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess()
  //       );
  //     });

  //     it(`should NOT publish SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess via broadcastService when
  //  isPrimaryDrawingDetached is false`, () => {
  //       (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

  //       actions$ = hot('a', {
  //         a: EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess({
  //           annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
  //         }),
  //       });
  //       effects.deleteLineItemsByAnnotationsSuccess$.subscribe();
  //       getTestScheduler().flush();

  //       expect(broadcastService.publish).not.toHaveBeenCalled();
  //     });
  //   });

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
});
