import { TestBed } from '@angular/core/testing';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import * as SplitWindowDrawingBroadcastActions from '../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';
import { SplitWindowUpdateOrchestratorEffects } from './split-window-update.orchestrator.effect';

describe('SplitWindowUpdateOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowUpdateOrchestratorEffects;
  let broadcastService: BroadcastService;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;
  let coreTakeoffFacade: CoreTakeoffFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    splitWindowDrawingFacade = MockService(SplitWindowDrawingFacade);
    splitWindowDrawingFacade.isWindowDrawingDetached$ = new BehaviorSubject<boolean>(false);

    coreTakeoffFacade = MockService(CoreTakeoffFacade);
    coreTakeoffFacade.takeoffStarted$ = new BehaviorSubject<ActiveTakeoff>({
      id: '12354',
    } as ActiveTakeoff);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacade },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        SplitWindowUpdateOrchestratorEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowUpdateOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('updateLineItemByChangingAnnotationGroupSuccess$', () => {
    [
      { action: EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess },
      { action: GraphicalTakeoffActions.updateAnnotationGroupSuccess },
      { action: GraphicalTakeoffActions.updateTakeoffSuccess }
    ].forEach((testCase) => {
      it(`should publish SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess via broadcastService when isWindowDrawingDetached and ${testCase.action.name} is dispatched`, () => {
        (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

        const action = testCase.action === GraphicalTakeoffActions.updateTakeoffSuccess 
          ? testCase.action()
          : testCase.action({
              annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
            });

        actions$ = hot('a', { a: action });

        const expected = hot('a', { a: action });

        effects.updateLineItemByChangingAnnotationGroupSuccess$.subscribe();
        expect(actions$).toSatisfyOnFlush(() => {
          expect(broadcastService.publish).toHaveBeenCalledWith(
            SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess()
          );
          expect(actions$).toBeObservable(expected);
        });
      });

      it(`should NOT publish SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess via broadcastService when
 isWindowDrawingDetached is false and ${testCase.action.name} is dispatched`, () => {
        (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

        actions$ = hot('a', { a: testCase.action });
        effects.updateLineItemByChangingAnnotationGroupSuccess$.subscribe();
        expect(actions$).toSatisfyOnFlush(() => {
          expect(broadcastService.publish).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('updateLineItemByChangingAnnotationGroupFailure$', () => {
    [
      { action: EstimateTakeoffActions.estimateTakeoffError },
      { action: GraphicalTakeoffActions.updateAnnotationGroupFailure },
      { action: GraphicalTakeoffActions.updateTakeoffFailed }
    ].forEach((testCase) => {
      it(`should publish SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure via broadcastService when isWindowDrawingDetached and ${testCase.action.name} is dispatched`, () => {
        (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

        const action = testCase.action === GraphicalTakeoffActions.updateTakeoffFailed 
          ? testCase.action()
          : testCase.action({ message: new Error('Test error') });

        actions$ = hot('a', { a: action });

        const expected = hot('a', { a: action });

        effects.updateLineItemByChangingAnnotationGroupFailure$.subscribe();
        expect(actions$).toSatisfyOnFlush(() => {
          expect(broadcastService.publish).toHaveBeenCalledWith(
            SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure()
          );
          expect(actions$).toBeObservable(expected);
        });
      });

      it(`should NOT publish SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure via broadcastService
      when isWindowDrawingDetached is false and ${testCase.action.name} is dispatched`, () => {
        (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

        actions$ = hot('a', { a: testCase.action });

        effects.updateLineItemByChangingAnnotationGroupFailure$.subscribe();
        expect(actions$).toSatisfyOnFlush(() => {
          expect(broadcastService.publish).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('broadcastUpdateScale$', () => {
    it('should call TakeoffOrchestratorActions.updateScale when have featureSplitWindowDrawing', () => {
      actions$ = hot('a', {
        a: SplitWindowDrawingBroadcastActions.broadcastUpdateScale({ drawingId: 'test', scaleMultiplier: 1.4 }),
      });

      const expected = hot('-a', {
        a: TakeoffOrchestratorActions.updateScale({ drawingId: 'test', scaleMultiplierRatio: 1.4 }),
      });

      expect(effects.broadcastUpdateScale$).toSatisfyOnFlush(() => {
        expect(effects.broadcastUpdateScale$).toBeObservable(expected);
      });
    });
  });
});
