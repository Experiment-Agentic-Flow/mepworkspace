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
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';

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

  describe('deleteLineItemsByAnnotationsSuccess$', () => {
    it(`should publish SplitWindowDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess via broadcastService when isWindowDrawingDetached and deleteLineItemsByAnnotationsSuccess is dispatched`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess({
          annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
        }),
      });

      effects.deleteLineItemsByAnnotationsSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess()
        );
      });
    });

    it(`should NOT publish SplitWindowDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess via broadcastService when
        isWindowDrawingDetached is false and deleteLineItemsByAnnotationsSuccess is dispatched`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess({
          annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
        }),
      });
      effects.deleteLineItemsByAnnotationsSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('updateAnnotationGroupSuccess$', () => {
    it(`should publish SplitWindowDrawingBroadcastActions.broadcastUpdateAnnotationGroupSuccess via broadcastService when isWindowDrawingDetached 
      and updateAnnotationGroupSuccess is dispatched`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const annotationGroup = {
        id: '1234',
      } as AnnotationGroup;
      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateAnnotationGroupSuccess({
          annotationGroup,
        }),
      });

      effects.updateAnnotationGroupSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastUpdateAnnotationGroupSuccess({ annotationGroup })
        );
      });
    });

    it(`should NOT publish SplitWindowDrawingBroadcastActions.broadcastUpdateAnnotationGroupSuccess via broadcastService when
      isWindowDrawingDetached is false and updateAnnotationGroupSuccess is dispatched`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      const annotationGroup = {
        id: '1234',
      } as AnnotationGroup;
      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateAnnotationGroupSuccess({
          annotationGroup,
        }),
      });
      effects.updateAnnotationGroupSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('updateTakeoffSuccess$', () => {
    it(`should publish SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess via broadcastService when isWindowDrawingDetached 
      and updateTakeoffSuccess is dispatched`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const annotationGroup = {
        id: 'test-group-id',
        annotations: [],
        drawingId: 'test-drawing-id',
        estimateId: 'test-estimate-id',
        estimateLineItemId: 'test-line-item-id',
        order: 1,
      } as AnnotationGroup;
      const annotationGroups = [annotationGroup];

      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [];
      annotationGroups.forEach((annotationGroup) => {
        annotationGroupSaveObjects.push({
          annotationGroup: annotationGroup,
          crudOperation: CrudOperation.save,
        } as AnnotationGroupSaveObject);
      });

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateTakeoffSuccess({ annotationGroupSaveObjects }),
      });

      effects.updateTakeoffSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess(annotationGroupSaveObjects)
        );
      });
    });

    it(`should NOT publish SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess via broadcastService when
      isWindowDrawingDetached is false and updateTakeoffSuccess is dispatched`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      const annotationGroup = {
        id: 'test-group-id',
        annotations: [],
        drawingId: 'test-drawing-id',
        estimateId: 'test-estimate-id',
        estimateLineItemId: 'test-line-item-id',
        order: 1,
      } as AnnotationGroup;
      const annotationGroups = [annotationGroup];

      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [];
      annotationGroups.forEach((annotationGroup) => {
        annotationGroupSaveObjects.push({
          annotationGroup: annotationGroup,
          crudOperation: CrudOperation.save,
        } as AnnotationGroupSaveObject);
      });

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateTakeoffSuccess({ annotationGroupSaveObjects }),
      });

      effects.updateTakeoffSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('updateLineItemByChangingAnnotationGroupFailure$', () => {
    [
      { action: EstimateTakeoffActions.estimateTakeoffError },
      { action: GraphicalTakeoffActions.updateAnnotationGroupFailure },
      { action: GraphicalTakeoffActions.updateTakeoffFailed },
    ].forEach((testCase) => {
      it(`should publish SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure via broadcastService when isWindowDrawingDetached and ${testCase.action} is dispatched`, () => {
        (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

        actions$ = hot('a', {
          a: testCase.action,
        });

        effects.updateLineItemByChangingAnnotationGroupFailure$.subscribe();
        expect(actions$).toSatisfyOnFlush(() => {
          expect(broadcastService.publish).toHaveBeenCalledWith(
            SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure()
          );
        });
      });

      it(`should NOT publish SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure via broadcastService
      when isWindowDrawingDetached is false and ${testCase.action} is dispatched`, () => {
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
  
  describe('updateTakeoffByScaleChangeSuccess$', () => {
    const mockScale = <Scale>{
      id: '123',
      name: 'Test Scale'
    };

    it('should publish broadcastUpdateTakeoffByScaleChangeSuccess when isWindowDrawingDetached is true', () => {
      const drawingId = 'test-drawing-id';
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateTakeoffByScaleChangeSuccess({ drawingId, newScale: mockScale }),
      });

      effects.updateTakeoffByScaleChangeSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffByScaleChangeSuccess({ drawingId })
        );
      });
    });

    it('should NOT publish broadcastUpdateTakeoffByScaleChangeSuccess when isWindowDrawingDetached is false', () => {
      const drawingId = 'test-drawing-id';
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: GraphicalTakeoffActions.updateTakeoffByScaleChangeSuccess({ drawingId, newScale: mockScale }),
      });

      effects.updateTakeoffByScaleChangeSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });
});
