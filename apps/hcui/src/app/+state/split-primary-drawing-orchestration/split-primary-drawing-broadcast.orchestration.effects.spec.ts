import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { BehaviorSubject } from 'rxjs';

import { SplitPrimaryDrawingBroadcastOrchestrationEffects } from './split-primary-drawing-broadcast.orchestration.effects';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { getTestScheduler, hot } from 'jasmine-marbles';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';

describe('SplitPrimaryDrawingBroadcastOrchestrationEffects', () => {
  let actions$;
  let effects: SplitPrimaryDrawingBroadcastOrchestrationEffects;
  let broadcastService: BroadcastService;
  let licenseFacade: LicenseFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    licenseFacade = MockService(LicenseFacade);
    licenseFacade.featureSplitPrimaryDrawing$ = new BehaviorSubject<boolean>(false);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: LicenseFacade, useValue: licenseFacade },
        SplitPrimaryDrawingBroadcastOrchestrationEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitPrimaryDrawingBroadcastOrchestrationEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('showDrawingSnackbarInPrimaryDrawingWindow$', () => {
    it('should publish broadcastShowSnackbarToLinkAnnotation via broadcastService when have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);

      const selectedLineItemId = '1';
      const itemDescription = 'item';
      const takeoffTool: CanvasCommand = {
        tool: {
          name: 'test',
        },
      } as CanvasCommand;

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.showDrawingSnackbarInPrimaryDrawingWindow({
          selectedLineItemId,
          itemDescription,
          takeoffTool,
        }),
      });

      effects.showDrawingSnackbarInPrimaryDrawingWindow$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastShowSnackbarToLinkAnnotation({
          selectedLineItemId,
          itemDescription,
          takeoffTool,
        })
      );
    });

    it('should NOT publish broadcastShowSnackbarToLinkAnnotation via broadcastService when do NOT have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(false);

      const selectedLineItemId = '1';
      const itemDescription = 'item';
      const takeoffTool: CanvasCommand = {
        tool: {
          name: 'test',
        },
      } as CanvasCommand;

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.showDrawingSnackbarInPrimaryDrawingWindow({
          selectedLineItemId,
          itemDescription,
          takeoffTool,
        }),
      });

      effects.showDrawingSnackbarInPrimaryDrawingWindow$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('linkLineItemAnnotationFailed$', () => {
    it('should publish broadcastLinkLineItemAnnotationFailed via broadcastService when have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationFailed({ linkErrorInformation: { errorMessage: 'error' } }),
      });

      effects.linkLineItemAnnotationFailed$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotationFailed()
      );
    });

    it('should NOT publish broadcastLinkLineItemAnnotationFailed via broadcastService when do NOT have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationFailed({ linkErrorInformation: { errorMessage: 'error' } }),
      });

      effects.linkLineItemAnnotationFailed$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('unlinkAnnotationSuccess$', () => {
    it('should publish AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess via broadcastService when the user has featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        { takeoffId: 'takeoff_Id1', groupId: 'group_Id1' },
        { takeoffId: 'takeoff_Id2', groupId: 'group_Id2' },
      ];
      actions$ = hot('a', {
        a: AnnotationActions.unlinkAnnotationSuccess({ unlinkTakeoffIds }),
      });

      effects.unlinkAnnotationSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess(unlinkTakeoffIds)
      );
    });

    it('should not publish AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess via broadcastService when the user does not have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(false);
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [];
      actions$ = hot('a', {
        a: AnnotationActions.unlinkAnnotationSuccess({ unlinkTakeoffIds }),
      });

      effects.unlinkAnnotationSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('unlinkAnnotationFailed$', () => {
    it('should publish SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed via broadcastService when the user has featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);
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

    it('should not publish SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed  via broadcastService when the user does not have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(false);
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

  describe('broadcastLinkLineItemAnnotation$', () => {
    it('should return linkLineItemAnnotation', () => {
      const linkItem = {
        annotationGroupId: 'annotationGroupId1',
        count: 3,
        estimateId: 'estId1',
        estimateLineItemId: 'estimateLineItemId1',
        length: 0,
        itemDescription: 'itemDescription',
        annotationSourceName: 'recepticle'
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

  describe('setTakeoffToolInSplitWindow$', () => {
    it('should publish broadcastStartTakeoffTool via broadcastService when have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);

      const takeoffTool: CanvasCommand = {
        tool: {
          name: 'test',
        },
      } as CanvasCommand;
      const estimateLineItemId = '1';

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.setTakeoffToolInSplitWindow({
          takeoffTool,
          estimateLineItemId,
        }),
      });

      effects.setTakeoffToolInSplitWindow$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastSetTakeoffTool({
          takeoffTool,
          estimateLineItemId,
        })
      );
    });

    it('should NOT publish broadcastSetTakeoffTool via broadcastService when do NOT have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(false);

      const takeoffTool: CanvasCommand = {
        tool: {
          name: 'test',
        },
      } as CanvasCommand;
      const estimateLineItemId = '1';

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.setTakeoffToolInSplitWindow({
          takeoffTool,
          estimateLineItemId,
        }),
      });

      effects.setTakeoffToolInSplitWindow$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).not.toHaveBeenCalled();
    });
  });

  describe('broadcastUpdateScale$', () => {
    it('should call GraphicalTakeoffActions.updateScale when have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale({ drawingId: 'test', scaleMultiplier: 1.4 }),
      });

      const expected = hot('a', {
        a: GraphicalTakeoffActions.updateScale({ drawingId: 'test', scaleMultiplierRatio: 1.4 }),
      });
      expect(effects.broadcastUpdateScale$).toBeObservable(expected);
    });

    it('should NOT call GraphicalTakeoffActions.updateScale when do NOT have featureSplitPrimaryDrawing', fakeAsync(() => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale({ drawingId: 'test', scaleMultiplier: 1.4 }),
      });
      let updateScaleResult = {};

      effects.broadcastUpdateScale$.subscribe(data => {
        updateScaleResult = data;
      });
      tick();
      expect(updateScaleResult).toEqual({});
    }));
  });


  describe('deleteAnnotationFailed$', () => {
    it('should publish broadcastDeleteAnnotationFailed via broadcastService when have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffFailed({ deleteErrorInformation: { errorMessage: 'error' } }),
      });

      effects.deleteAnnotationFailed$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastDeleteAnnotationFailed()
      );
    });

    it('should NOT publish broadcastDeleteAnnotationFailed via broadcastService when do NOT have featureSplitPrimaryDrawing', fakeAsync(() => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffFailed({ deleteErrorInformation: { errorMessage: 'error' } }),
      });

      effects.deleteAnnotationFailed$.subscribe();
      getTestScheduler().flush();
      tick();
      expect(broadcastService.publish).not.toHaveBeenCalled();
    }));
  });

  describe('deleteAnnotationSuccess$', () => {
    it('should publish broadcastDeleteAnnotationSuccess via broadcastService when have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffSuccess({ deleteInformation: { success: true, annotationGroupId: '' } }),
      });

      effects.deleteAnnotationSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastDeleteAnnotationSuccess()
      );
    });

    it('should NOT publish broadcastDeleteAnnotationSuccess via broadcastService when do NOT have featureSplitPrimaryDrawing', fakeAsync(() => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffSuccess({ deleteInformation: { success: true, annotationGroupId: '' } }),
      });

      effects.deleteAnnotationSuccess$.subscribe();
      getTestScheduler().flush();
      tick();
      expect(broadcastService.publish).not.toHaveBeenCalled();
    }));
  });

  describe('broadcastStartDeleteTakeoff$', () => {
    it('should call TakeoffOrchestratorActions.startDeleteTakeoff when have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);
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

    it('should NOT call TakeoffOrchestratorActions.startDeleteTakeoff when do NOT have featureSplitPrimaryDrawing', fakeAsync(() => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastStartDeleteTakeoff({
          estimateLineItemId: 'estimateLineItemId1',
          annotationGroupId: 'annotationGroupId1',
          estimateId: 'estimateId1',
        }),
      });

      let deleteTakeoffResult = {};

      effects.broadcastStartDeleteTakeoff$.subscribe(data => {
        deleteTakeoffResult = data;
      });
      tick();
      expect(deleteTakeoffResult).toEqual({});
    }));
  });
});
