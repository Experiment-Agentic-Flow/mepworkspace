import { BehaviorSubject } from 'rxjs';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { provideMockActions } from '@ngrx/effects/testing';
import { SplitPrimaryDrawingBroadcastOrchestrationEffects } from './split-primary-drawing-broadcast.orchestration.effects';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import * as SharedGraphicalActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

describe('SplitPrimaryDrawingBroadcastOrchestrationEffects', () => {
  let actions$;
  let effects: SplitPrimaryDrawingBroadcastOrchestrationEffects;
  let broadcastService: BroadcastService;
  let licenseFacade: LicenseFacade;
  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;
  let translocoServiceStub: TranslocoService;
  let mepToastServiceStub: MepToastService;


  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    licenseFacade = MockService(LicenseFacade);
    licenseFacade.featureSplitPrimaryDrawing$ = new BehaviorSubject<boolean>(false);

    splitPrimaryDrawingFacade = MockService(SplitPrimaryDrawingFacade);
    splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = new BehaviorSubject<boolean>(false);

    mepToastServiceStub = MockService(MepToastService);
    spyOnAllFunctions(mepToastServiceStub);

    translocoServiceStub = MockService(TranslocoService);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: SplitPrimaryDrawingFacade, useValue: splitPrimaryDrawingFacade },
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

  describe('broadcastLinkLineItemAnnotation$', () => {
    it('should return linkLineItemAnnotation', () => {
      const linkItem = {
        annotationGroupId: 'annotationGroupId1',
        count: 3,
        estimateId: 'estId1',
        estimateLineItemId: 'estimateLineItemId1',
        length: 0,
        itemDescription: 'itemDescription',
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

  describe('broadcastLinkAnnotationSuccess$', () => {
    it('should return linkLineItemAnnotationCompleted', () => {
      const linkItem = {
        estimateLineItemId: 'estimateLineItemId1',
        annotationGroupId: 'annotationGroupId1',
        itemDescription: 'itemDescription',
      };

      actions$ = hot('a', {
        a: AnnotationBroadcastActions.broadcastLinkAnnotationSuccess(
          linkItem.estimateLineItemId,
          linkItem.annotationGroupId,
          linkItem.itemDescription
        ),
      });

      const expected = hot('a', {
        a: SplitPrimaryDrawingActions.linkLineItemAnnotationCompleted(),
      });

      expect(effects.broadcastLinkAnnotationSuccess$).toBeObservable(expected);
    });
  });

  describe('broadcastUpdateScale$', () => {
    it('should call TakeoffOrchestratorActions.updateScale when have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale({ drawingId: 'test', scaleMultiplier: 1.4 }),
      });

      const expected = hot('a', {
        a: TakeoffOrchestratorActions.updateScale({ drawingId: 'test', scaleMultiplierRatio: 1.4 }),
      });
      expect(effects.broadcastUpdateScale$).toBeObservable(expected);
    });

    [
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: true, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: true },
    ].forEach((testCase) => {
      it(`should NOT publish TakeoffOrchestratorActions.updateScale via broadcastService when 
        featureSplitPrimaryDrawing is ${testCase.featureSplitPrimaryDrawing} 
        and isPrimaryDrawingDetached is ${testCase.isPrimaryDrawingDetached}`, fakeAsync(() => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isPrimaryDrawingDetached
        );
        (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(
          testCase.featureSplitPrimaryDrawing
        );

        actions$ = hot('a', {
          a: SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale({ drawingId: 'test', scaleMultiplier: 1.4 }),
        });
        let updateScaleResult = {};

        effects.broadcastUpdateScale$.subscribe((data) => {
          updateScaleResult = data;
        });
        tick();
        expect(updateScaleResult).toEqual({});
      }));
    });
  });

  describe('broadcastStartDeleteTakeoff$', () => {
    it('should call TakeoffOrchestratorActions.startDeleteTakeoff when have featureSplitPrimaryDrawing and isPrimaryDrawingDetached', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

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

    [
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: true, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: true },
    ].forEach((testCase) => {
      it(`should NOT publish takeoffOrchestratorActions.startDeleteTakeoff via broadcastService when 
        featureSplitPrimaryDrawing is ${testCase.featureSplitPrimaryDrawing} 
        and isPrimaryDrawingDetached is ${testCase.isPrimaryDrawingDetached}`, fakeAsync(() => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isPrimaryDrawingDetached
        );
        (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(
          testCase.featureSplitPrimaryDrawing
        );
        actions$ = hot('a', {
          a: SplitPrimaryDrawingBroadcastActions.broadcastStartDeleteTakeoff({
            estimateLineItemId: 'estimateLineItemId1',
            annotationGroupId: 'annotationGroupId1',
            estimateId: 'estimateId1',
          }),
        });

        let deleteTakeoffResult = {};

        effects.broadcastStartDeleteTakeoff$.subscribe((data) => {
          deleteTakeoffResult = data;
        });
        tick();
        expect(deleteTakeoffResult).toEqual({});
      }));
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
    })
  });
});
