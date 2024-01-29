import { TestBed } from '@angular/core/testing';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { SplitWindowDeleteOrchestratorEffects } from './split-window-delete.orchestrator.effects';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { BehaviorSubject } from 'rxjs';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as SharedGraphicalActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

describe('SplitWindowDeleteOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowDeleteOrchestratorEffects;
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
        SplitWindowDeleteOrchestratorEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowDeleteOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastStartDeleteTakeoff$', () => {
    it('should call TakeoffOrchestratorActions.startDeleteTakeoff when have featureSplitPrimaryDrawing and isPrimaryDrawingDetached', () => {
      const deleteItem = {
        estimateLineItemId: 'estimateLineItemId1',
        annotationGroupId: 'annotationGroupId1',
        estimateId: 'estimateId1',
      };

      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastStartDeleteTakeoff({
          estimateLineItemId: 'estimateLineItemId1',
          annotationGroupId: 'annotationGroupId1',
          estimateId: 'estimateId1',
        }),
      });

      const expected = hot('a', {
        a: TakeoffOrchestratorActions.startDeleteTakeoff({ deleteItem }),
      });

      expect(effects.broadcastStartDeleteTakeoff$).toBeObservable(expected);
    });
  });

  describe('broadcastDeleteTakeoffFailure$', () => {
    it('should call SharedGraphicalActions.restoreAnnotationGroupInCanvas', () => {
      const annotationGroupId = 'annotationGroupId1';

      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed({ annotationGroupId }),
      });

      const expected = hot('a', {
        a: SharedGraphicalActions.restoreAnnotationGroupInCanvas({ groupId: annotationGroupId }),
      });

      expect(effects.broadcastDeleteTakeoffFailure$).toBeObservable(expected);
    });

    it('should show failure toast message on SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed action', () => {
      const message = 'failed unlink annotation message';
      const args = 'estimateTakeoff.deleteItem.failureDelete';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(message);
      actions$ = hot('-a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed({ annotationGroupId: 'annotationGroupId' }),
      });

      effects.broadcastDeleteTakeoffFailure$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.error).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('broadcastDeleteTakeoffSuccess$', () => {
    it('should call SplitPrimaryDrawingActions.deleteTakeoffCompleted', () => {
      const deletedAnnotationGroupId = 'test-id';
      actions$ = hot('a', {
        a: AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess(deletedAnnotationGroupId),
      });

      const expected = hot('a', {
        a: SplitPrimaryDrawingActions.deleteTakeoffCompleted(),
      });

      expect(effects.broadcastDeleteTakeoffSuccess$).toBeObservable(expected);
    });
  });

  describe('broadcastDeleteLineItemsByAnnotations$', () => {
    it('should call GraphicalTakeoffActions.deleteLineItemsByAnnotations on broadcastDeleteLineItemsByAnnotations action ', () => {
      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotations({
          itemIds: [],
          annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
        }),
      });

      const expected = hot('a', {
        a: GraphicalTakeoffActions.deleteLineItemsByAnnotations({
          itemIds: [],
          annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
        }),
      });

      expect(effects.broadcastDeleteLineItemsByAnnotations$).toBeObservable(expected);
    });
  });

  describe('deleteTakeoffSuccess$', () => {
    it('should publish AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess via broadcastService when have isPrimaryDrawingDetached', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const deletedAnnotationGroupId = 'test-id';
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
          deleteInformation: { success: true, annotationGroupId: deletedAnnotationGroupId },
        }),
      });

      effects.deleteTakeoffSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledWith(
        AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess(deletedAnnotationGroupId)
      );
    });

    [
      { isPrimaryDrawingDetached: false, deletedAnnotationGroupId: 'test-id' },
      { isPrimaryDrawingDetached: true, deletedAnnotationGroupId: '' },
      { isPrimaryDrawingDetached: true, deletedAnnotationGroupId: null },
      { isPrimaryDrawingDetached: true, deletedAnnotationGroupId: undefined },
    ].forEach((testCase) => {
      it(`should NOT publish AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess via broadcastService when
        and isPrimaryDrawingDetached is ${testCase.isPrimaryDrawingDetached}
        and deletedAnnotationGroupId is ${testCase.deletedAnnotationGroupId}`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isPrimaryDrawingDetached
        );

        actions$ = hot('a', {
          a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
            deleteInformation: { success: true, annotationGroupId: testCase.deletedAnnotationGroupId },
          }),
        });

        effects.deleteTakeoffSuccess$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('deleteTakeoffFailed$', () => {
    it('should publish SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed via broadcastService when have isPrimaryDrawingDetached', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const deleteErrorInformation = { errorMessage: 'error message', annotationGroupId: 'id' };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffFailed({
          deleteErrorInformation,
        }),
      });

      effects.deleteTakeoffFailed$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed({
          annotationGroupId: deleteErrorInformation.annotationGroupId,
        })
      );
    });

    it(`should NOT publish SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed via broadcastService when isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      const deleteErrorInformation = { errorMessage: 'error message', annotationGroupId: 'id' };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffFailed({
          deleteErrorInformation,
        }),
      });

      effects.deleteTakeoffFailed$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('deleteLineItemsByAnnotationsFailed$', () => {
    it('should publish SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsFailed via broadcastService when isPrimaryDrawingDetached', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: EstimateTakeoffActions.estimateTakeoffError(),
      });

      effects.deleteLineItemsByAnnotationsFailed$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsFailed()
      );
    });

    it(`should NOT publish SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsFailed via broadcastService
      when isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: EstimateTakeoffActions.estimateTakeoffError(),
      });

      effects.deleteLineItemsByAnnotationsFailed$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('deleteLineItemsByAnnotationsSuccess$', () => {
    it('should publish SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess via broadcastService when isPrimaryDrawingDetached', () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess({
          annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
        }),
      });

      effects.deleteLineItemsByAnnotationsSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess()
      );
    });

    it(`should NOT publish SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess via broadcastService when
 isPrimaryDrawingDetached is false`, () => {
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess({
          annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
        }),
      });
      effects.deleteLineItemsByAnnotationsSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });
});
