import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';
import * as TakeoffMeasureActions from '@hcworkspace/hcui/takeoff/core/data-access';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff, TakeoffContext, TakeoffDetail, TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../../split-window-drawing.facade';
import { SplitWindowTakeOffOrchestratorEffects } from './split-window-takeoff.orchestrator.effects';

describe('SplitWindowTakeOffOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowTakeOffOrchestratorEffects;
  let broadcastService: BroadcastService;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;
  let coreTakeoffApi: CoreTakeoffApi;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    splitWindowDrawingFacade = MockService(SplitWindowDrawingFacade);
    splitWindowDrawingFacade.isWindowDrawingDetached$ = new BehaviorSubject<boolean>(false);

    coreTakeoffApi = MockService(CoreTakeoffApi);
    coreTakeoffApi.takeoffStarted$ = new BehaviorSubject<ActiveTakeoff>({
      id: '12354',
    } as ActiveTakeoff);
    coreTakeoffApi.takeoffContext$ = new BehaviorSubject<TakeoffContext>({
      isTwoStageCommit: false,
      isLinkedMeasureCommitted: false,
    });

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacade },
        { provide: CoreTakeoffApi, useValue: coreTakeoffApi },
        SplitWindowTakeOffOrchestratorEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowTakeOffOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('setActiveTakeoff$', () => {
    it('should publish broadcastSetActiveTakeoff via broadcastService when isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const expectedTakeoffIdValue = '0';
      (coreTakeoffApi.takeoffStarted$ as BehaviorSubject<ActiveTakeoff>).next({
        id: expectedTakeoffIdValue,
        mode: TakeoffMode.Add,
      } as ActiveTakeoff);
      (coreTakeoffApi.takeoffContext$ as BehaviorSubject<TakeoffContext>).next({
        isLinkedMeasureCommitted: false,
      } as any);

      actions$ = hot('a', {
        a: TakeoffActions.CoreTakeoffAction.detailsLoaded({
          count: 1,
          length: 1,
          isLinked: true,
          details: {
            description: 'test',
            itemId: '1',
            measureType: ItemMeasureType.Length,
            isAssembly: false,
          } as TakeoffDetail & { measureType: ItemMeasureType },
        }),
      });

      effects.setActiveTakeoff$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastSetActiveTakeoff({
            itemDescription: 'test',
            estimateLineItemId: expectedTakeoffIdValue,
            measureType: ItemMeasureType.Length,
            isAssembly: false,
            mode: TakeoffMode.Add,
            isTwoStageCommit: false,
          })
        );
      });
    });

    it('should include isTwoStageCommit from takeoffContext$ in broadcast payload', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      (coreTakeoffApi.takeoffStarted$ as BehaviorSubject<ActiveTakeoff>).next({
        id: '0',
        mode: TakeoffMode.Add,
      } as ActiveTakeoff);
      (coreTakeoffApi.takeoffContext$ as BehaviorSubject<TakeoffContext>).next({
        isTwoStageCommit: true,
        isLinkedMeasureCommitted: false,
      });

      actions$ = hot('a', {
        a: TakeoffActions.CoreTakeoffAction.detailsLoaded({
          count: 1,
          length: 1,
          isLinked: true,
          details: {
            description: 'test',
            itemId: '1',
            measureType: ItemMeasureType.Length,
            isAssembly: false,
          } as TakeoffDetail & { measureType: ItemMeasureType },
        }),
      });

      effects.setActiveTakeoff$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          expect.objectContaining({
            payload: expect.objectContaining({
              isTwoStageCommit: true,
            }),
          })
        );
      });
    });

    it(`should NOT publish broadcastSetActiveTakeoff via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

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
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('finishTakeoff$', () => {
    [TakeoffActions.panelCancelled(), TakeoffActions.panelClosed()].forEach((action) => {
      it('should publish broadcast finishTakeoff via broadcastService when isWindowDrawingDetached', () => {
        (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

        actions$ = hot('a', {
          a: action,
        });

        effects.finishTakeoff$.subscribe();
        expect(actions$).toSatisfyOnFlush(() => {
          expect(broadcastService.publish).toHaveBeenCalledWith(
            SplitWindowBroadcastActions.broadcastFinishTakeoffFromSplitTakeoff()
          );
        });
      });
    });

    it(`should NOT publish broadcast finishTakeoff via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffActions.panelCancelled(),
      });

      effects.finishTakeoff$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('measureTypeChanged$', () => {
    it(`should publish broadcastChangeMeasureType via broadcastService when MeasureTakeoffAction.measureTypeSelected and have isWindowDrawingDetached`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffActions.MeasureTakeoffAction.measureTypeSelected({
          measureType: ItemMeasureType.Length,
        }),
      });

      effects.measureTypeChanged$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastChangeMeasureType({
            measureType: ItemMeasureType.Length,
          })
        );
      });
    });

    it(`should NOT publish broadcastChangeMeasureType via broadcastService when MeasureTakeoffAction.measureTypeSelected isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffActions.MeasureTakeoffAction.measureTypeSelected({
          measureType: ItemMeasureType.Length,
        }),
      });

      effects.setActiveTakeoff$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });

    it(`should publish broadcastChangeMeasureType via broadcastService when CoreTakeoffAction.measureTypeChanged
        and have isWindowDrawingDetached`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: TakeoffActions.CoreTakeoffAction.measureTypeChanged({
          measureType: ItemMeasureType.Length,
        }),
      });

      effects.measureTypeChanged$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastChangeMeasureType({
            measureType: ItemMeasureType.Length,
          })
        );
      });
    });

    it(`should NOT publish broadcastChangeMeasureType via broadcastService when CoreTakeoffAction.measureTypeChanged and isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffActions.CoreTakeoffAction.measureTypeChanged({
          measureType: ItemMeasureType.Length,
        }),
      });

      effects.setActiveTakeoff$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('lengthCleared$', () => {
    it('should publish SplitWindowBroadcastActions.broadcastLengthCleared via broadcastService when isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: TakeoffMeasureActions.MeasureTakeoffAction.lengthCleared(),
      });

      effects.lengthCleared$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(SplitWindowBroadcastActions.broadcastLengthCleared());
      });
    });

    it(`should NOT publish SplitWindowBroadcastActions.broadcastLengthCleared via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffMeasureActions.MeasureTakeoffAction.lengthCleared(),
      });
      effects.lengthCleared$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('countCleared$', () => {
    it('should publish SplitWindowBroadcastActions.broadcastCountCleared via broadcastService when isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: TakeoffMeasureActions.MeasureTakeoffAction.countCleared(),
      });

      effects.countCleared$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(SplitWindowBroadcastActions.broadcastCountCleared());
      });
    });

    it(`should NOT publish SplitWindowBroadcastActions.broadcastCountCleared via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffMeasureActions.MeasureTakeoffAction.countCleared(),
      });
      effects.countCleared$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('broadcastToggleTakeoffOnDrawingCompare$', () => {
    it("should call EstimateTakeoffActions.toggleTakeoff when SplitWindowBroadcastActions.broadcastToggleTakeoffOnDrawingCompare it's published", () => {
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastToggleTakeoffOnDrawingCompare({ toggleTakeoff: true }),
      });

      const expected = hot('a', {
        a: EstimateTakeoffActions.toggleTakeoff({ toggleTakeoff: true }),
      });

      expect(effects.broadcastToggleTakeoffOnDrawingCompare$).toSatisfyOnFlush(() => {
        expect(effects.broadcastToggleTakeoffOnDrawingCompare$).toBeObservable(expected);
      });
    });
  });

  describe('takeoffLineItemSuccess$', () => {
    it('should publish broadcastTakeoffSuccess via broadcastService when isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const selectedLineItemId = { itemDescription: 'line_item_id' } as EstimateLineItem;
      actions$ = hot('a', {
        a: EstimateTakeoffActions.createLineItemSuccess({ item: selectedLineItemId }),
      });

      effects.takeoffLineItemSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastTakeoffSuccess({ description: selectedLineItemId.itemDescription })
        );
      });
    });

    it('should publish broadcastTakeoffSuccess via broadcastService when isWindowDrawingDetached is true and createAssemblySuccess action is dispatched', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const assemblyView = {
        header: { itemDescription: 'assembly_description' },
        components: [],
      } as any;
      actions$ = hot('a', {
        a: EstimateTakeoffActions.createAssemblySuccess({ assemblyView }),
      });

      effects.takeoffLineItemSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastTakeoffSuccess({ description: assemblyView.header.itemDescription })
        );
      });
    });

    it('should not publish broadcastTakeoffSuccess via broadcastService when isWindowDrawingDetached is false', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      const selectedLineItemId = { itemDescription: 'line_item_id' } as EstimateLineItem;
      actions$ = hot('a', {
        a: EstimateTakeoffActions.createLineItemSuccess({ item: selectedLineItemId }),
      });

      effects.takeoffLineItemSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('takeoffThroughSagaSuccess$', () => {
    it('should publish broadcastTakeoffThroughSagaSuccess via broadcastService when isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const itemDescription = 'test description';
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffThroughSagaSuccess({ itemDescription }),
      });

      effects.takeoffThroughSagaSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastTakeoffThroughSagaSuccess({ itemDescription })
        );
      });
    });

    it('should not publish broadcastTakeoffThroughSagaSuccess via broadcastService when isWindowDrawingDetached is false', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      const itemDescription = 'test description';
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffThroughSagaSuccess({ itemDescription }),
      });

      effects.takeoffThroughSagaSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('takeoffThroughSagaWithAutomaticFittingsSuccess$', () => {
    it('should publish broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess via broadcastService when isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const itemDescription = 'test description';
      const numberOfFittings = 1;
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffThroughSagaWithAutomaticFittingsSuccess({
          itemDescription,
          numberOfFittings,
        }),
      });

      effects.takeoffThroughSagaWithAutomaticFittingsSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess({
            itemDescription,
            numberOfFittings,
          })
        );
      });
    });

    it('should not publish broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess via broadcastService when isWindowDrawingDetached is false', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      const itemDescription = 'test description';
      const numberOfFittings = 1;
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffThroughSagaWithAutomaticFittingsSuccess({
          itemDescription,
          numberOfFittings,
        }),
      });

      effects.takeoffThroughSagaWithAutomaticFittingsSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('takeoffCreated$', () => {
    it('should publish broadcastTakeoffCreated via broadcastService when isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const annotationGroups = [
        {
          id: 'test group',
          estimateLineItemId: 'test',
          annotations: [],
        } as TakeoffAnnotationGroup,
      ];
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffCreated({
          takeoffInformation: { estimateLineItems: [], annotationGroups: annotationGroups },
        }),
      });

      effects.takeoffCreated$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastTakeoffCreated({ annotationGroups })
        );
      });
    });

    it('should not publish syncSavedAnnotationGroups via broadcastService when isWindowDrawingDetached is false', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      const annotationGroups = [
        {
          id: 'test group',
          estimateLineItemId: 'test',
          annotations: [],
        } as AnnotationGroup,
      ];
      actions$ = hot('a', {
        a: AnnotationCommands.syncSavedAnnotationGroups(annotationGroups),
      });

      effects.takeoffCreated$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('takeoffFailure$', () => {
    it('should publish broadcastTakeoffFailure via broadcastService when isWindowDrawingDetached is true', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: CoreTakeoffAction.takeoffCommitFailure(),
      });

      effects.takeoffFailure$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(SplitWindowBroadcastActions.broadcastTakeoffFailure());
      });
    });

    it('should not publish broadcastTakeoffFailure via broadcastService when isWindowDrawingDetached is false', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      actions$ = hot('a', {
        a: CoreTakeoffAction.takeoffCommitFailure(),
      });

      effects.takeoffFailure$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });
});
