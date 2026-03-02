import { TestBed } from '@angular/core/testing';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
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

  describe('updateTakeoffSuccess$', () => {
    it(`should publish SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess via broadcastService when isWindowDrawingDetached
      and updateTakeoffSuccess is dispatched`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const estimateLineItemIds = ['test-line-item-id'];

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
        a: TakeoffOrchestratorEvents.updateTakeoffSuccess({ annotationGroupSaveObjects, estimateLineItemIds }),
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

      const estimateLineItemIds = ['test-line-item-id'];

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
        a: TakeoffOrchestratorEvents.updateTakeoffSuccess({ annotationGroupSaveObjects, estimateLineItemIds }),
      });

      effects.updateTakeoffSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });
});
