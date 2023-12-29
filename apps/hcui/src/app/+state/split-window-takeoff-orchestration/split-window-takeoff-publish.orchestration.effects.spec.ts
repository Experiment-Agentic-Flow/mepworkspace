import { BehaviorSubject } from 'rxjs';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { provideMockActions } from '@ngrx/effects/testing';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffDetail } from '@hcworkspace/hcui/takeoff/core/model';

import { SplitWindowTakeoffPublishOrchestrationEffects } from './split-window-takeoff-publish.orchestration.effects';

describe('SplitWindowTakeoffPublish.OrchestrationEffects', () => {
  let actions$;
  let effects: SplitWindowTakeoffPublishOrchestrationEffects;
  let broadcastService: BroadcastService;
  let licenseFacade: LicenseFacade;
  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    licenseFacade = MockService(LicenseFacade);
    licenseFacade.featureSplitPrimaryDrawing$ = new BehaviorSubject<boolean>(false);

    splitPrimaryDrawingFacade = MockService(SplitPrimaryDrawingFacade);
    splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = new BehaviorSubject<boolean>(false);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: SplitPrimaryDrawingFacade, useValue: splitPrimaryDrawingFacade },
        SplitWindowTakeoffPublishOrchestrationEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowTakeoffPublishOrchestrationEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('showDrawingSnackbarInPrimaryDrawingWindow$', () => {
    it('should publish broadcastShowSnackbarToLinkAnnotation via broadcastService when have featureSplitPrimaryDrawing and isPrimaryDrawingDetached', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const selectedLineItemId = '1';
      const itemDescription = 'item';
      const takeoffTool: CanvasCommand = {
        tool: {
          name: 'test',
        },
      } as CanvasCommand;

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.showLinkLineItemSnackbar({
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

    [
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: true, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: true },
    ].forEach((testCase) => {
      it(`should NOT publish broadcastShowSnackbarToLinkAnnotation via broadcastService when 
        featureSplitPrimaryDrawing is ${testCase.featureSplitPrimaryDrawing} 
        and isPrimaryDrawingDetached is ${testCase.isPrimaryDrawingDetached}`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isPrimaryDrawingDetached
        );
        (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(
          testCase.featureSplitPrimaryDrawing
        );

        const selectedLineItemId = '1';
        const itemDescription = 'item';
        const takeoffTool: CanvasCommand = {
          tool: {
            name: 'test',
          },
        } as CanvasCommand;

        actions$ = hot('a', {
          a: TakeoffOrchestratorActions.showLinkLineItemSnackbar({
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
  });

  describe('linkLineItemAnnotationFailed$', () => {
    it('should publish broadcastLinkLineItemAnnotationFailed via broadcastService when have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);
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

    [
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: true, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: true },
    ].forEach((testCase) => {
      it(`should NOT publish broadcastLinkLineItemAnnotationFailed via broadcastService when 
        featureSplitPrimaryDrawing is ${testCase.featureSplitPrimaryDrawing} 
        and isPrimaryDrawingDetached is ${testCase.isPrimaryDrawingDetached}`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isPrimaryDrawingDetached
        );
        (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(
          testCase.featureSplitPrimaryDrawing
        );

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
  });

  describe('unlinkAnnotationSuccess$', () => {
    it('should publish AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess via broadcastService when the user has featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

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

    [
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: true, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: true },
    ].forEach((testCase) => {
      it(`should NOT publish AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess via broadcastService when 
        featureSplitPrimaryDrawing is ${testCase.featureSplitPrimaryDrawing} 
        and isPrimaryDrawingDetached is ${testCase.isPrimaryDrawingDetached}`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isPrimaryDrawingDetached
        );
        (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(
          testCase.featureSplitPrimaryDrawing
        );
        const unlinkTakeoffIds: UnlinkTakeoffId[] = [];
        actions$ = hot('a', {
          a: AnnotationActions.unlinkAnnotationSuccess({ unlinkTakeoffIds }),
        });

        effects.unlinkAnnotationSuccess$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('unlinkAnnotationFailed$', () => {
    it('should publish SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed via broadcastService when the user has featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);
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

    [
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: true, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: true },
    ].forEach((testCase) => {
      it(`should NOT publish SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed via broadcastService when 
        featureSplitPrimaryDrawing is ${testCase.featureSplitPrimaryDrawing} 
        and isPrimaryDrawingDetached is ${testCase.isPrimaryDrawingDetached}`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isPrimaryDrawingDetached
        );
        (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(
          testCase.featureSplitPrimaryDrawing
        );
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
  });

  describe('setActiveTakeoff$', () => {
    it('should publish broadcastSetActiveTakeoff via broadcastService when have featureSplitPrimaryDrawing', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffActions.CoreTakeoffAction.detailsLoaded({
          count: 1,
          length: 1,
          isLinked: true,
          details: {
            description: 'test',
            itemId: '1',
            measureType: ItemMeasureType.Length,
          } as TakeoffDetail & { measureType: ItemMeasureType },
        }),
      });

      effects.setActiveTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastSetActiveTakeoff({
          itemDescription: 'test',
          estimateLineItemId: '1',
          measureType: ItemMeasureType.Length,
        })
      );
    });

    [
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: true, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: true },
    ].forEach((testCase) => {
      it(`should NOT publish broadcastSetActiveTakeoff via broadcastService when 
        featureSplitPrimaryDrawing is ${testCase.featureSplitPrimaryDrawing} 
        and isPrimaryDrawingDetached is ${testCase.isPrimaryDrawingDetached}`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isPrimaryDrawingDetached
        );
        (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(
          testCase.featureSplitPrimaryDrawing
        );

        actions$ = hot('a', {
          a: TakeoffActions.CoreTakeoffAction.detailsLoaded({
            count: 1,
            length: 1,
            isLinked: true,
            details: {
              description: 'test',
              itemId: '1',
              measureType: ItemMeasureType.Length,
            } as TakeoffDetail & { measureType: ItemMeasureType },
          }),
        });

        effects.setActiveTakeoff$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('measureTypeChanged$', () => {
    it(`should publish broadcastChangeMeasureType via broadcastService when MeasureTakeoffAction.measureTypeSelected 
        and have featureSplitPrimaryDrawing and isPrimaryDrawingDetached`, () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffActions.MeasureTakeoffAction.measureTypeSelected({
          measureType: ItemMeasureType.Length,
        }),
      });

      effects.measureTypeChanged$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastChangeMeasureType({
          measureType: ItemMeasureType.Length,
        })
      );
    });

    [
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: true, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: true },
    ].forEach((testCase) => {
      it(`should NOT publish broadcastChangeMeasureType via broadcastService when MeasureTakeoffAction.measureTypeSelected
        featureSplitPrimaryDrawing is ${testCase.featureSplitPrimaryDrawing} 
        and isPrimaryDrawingDetached is ${testCase.isPrimaryDrawingDetached}`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isPrimaryDrawingDetached
        );
        (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(
          testCase.featureSplitPrimaryDrawing
        );

        actions$ = hot('a', {
          a: TakeoffActions.MeasureTakeoffAction.measureTypeSelected({
            measureType: ItemMeasureType.Length,
          }),
        });

        effects.setActiveTakeoff$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });

    it(`should publish broadcastChangeMeasureType via broadcastService when CoreTakeoffAction.measureTypeChanged 
        and have featureSplitPrimaryDrawing and isPrimaryDrawingDetached`, () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffActions.CoreTakeoffAction.measureTypeChanged({
          measureType: ItemMeasureType.Length,
        }),
      });

      effects.measureTypeChanged$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SplitPrimaryDrawingBroadcastActions.broadcastChangeMeasureType({
          measureType: ItemMeasureType.Length,
        })
      );
    });

    [
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: true, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: true },
    ].forEach((testCase) => {
      it(`should NOT publish broadcastChangeMeasureType via broadcastService when CoreTakeoffAction.measureTypeChanged
        featureSplitPrimaryDrawing is ${testCase.featureSplitPrimaryDrawing} 
        and isPrimaryDrawingDetached is ${testCase.isPrimaryDrawingDetached}`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isPrimaryDrawingDetached
        );
        (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(
          testCase.featureSplitPrimaryDrawing
        );

        actions$ = hot('a', {
          a: TakeoffActions.CoreTakeoffAction.measureTypeChanged({
            measureType: ItemMeasureType.Length,
          }),
        });

        effects.setActiveTakeoff$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });


  describe('deleteTakeoffSuccess$', () => {
    it('should publish AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess via broadcastService when have featureSplitPrimaryDrawing and isPrimaryDrawingDetached', () => {
      (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);
      (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const deletedAnnotationGroupId = 'test-id';
      actions$ = hot('a', {
        a: AnnotationActions.deleteTakeoffSuccess(deletedAnnotationGroupId),
      });

      effects.deleteTakeoffSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledWith(
        AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess(deletedAnnotationGroupId)
      );
    });

    [
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: true, featureSplitPrimaryDrawing: false },
      { isPrimaryDrawingDetached: false, featureSplitPrimaryDrawing: true },
    ].forEach((testCase) => {
      it(`should NOT publish AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess via broadcastService 
        featureSplitPrimaryDrawing is ${testCase.featureSplitPrimaryDrawing} 
        and isPrimaryDrawingDetached is ${testCase.isPrimaryDrawingDetached}`, () => {
        (splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isPrimaryDrawingDetached
        );
        (licenseFacade.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(
          testCase.featureSplitPrimaryDrawing
        );

        const deletedAnnotationGroupId = 'test-id';
        actions$ = hot('a', {
          a: AnnotationActions.deleteTakeoffSuccess(deletedAnnotationGroupId),
        });

        effects.deleteTakeoffSuccess$.subscribe();
        getTestScheduler().flush();

        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });
});
