import { TestBed } from '@angular/core/testing';
import { SharedGraphicalTakeoffCommands } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../../split-window-drawing.facade';
import { SplitWindowDeleteOrchestratorEffects } from './split-window-delete.orchestrator.effects';
import { AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';

describe('SplitWindowDeleteOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowDeleteOrchestratorEffects;
  let broadcastService: BroadcastService;
  let translocoService: TranslocoService;
  let mepToastService: MepToastService;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

    splitWindowDrawingFacade = MockService(SplitWindowDrawingFacade);
    splitWindowDrawingFacade.isWindowDrawingDetached$ = new BehaviorSubject<boolean>(false);

    translocoService = MockService(TranslocoService);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: MepToastService, useValue: mepToastService },
        { provide: TranslocoService, useValue: translocoService },
        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacade },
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
    it('should call TakeoffOrchestratorActions.startDeleteTakeoff when have featureSpliWindowDrawing and isWindowDrawingDetached', () => {
      const deleteItems = {
        estimateLineItemIdList: ['estimateLineItemId1'],
        annotationGroupIdList: ['annotationGroupId1'],
        estimateId: 'estimateId1',
      };

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastStartDeleteTakeoff({
          estimateLineItemIdList: ['estimateLineItemId1'],
          annotationGroupIdList: ['annotationGroupId1'],
          estimateId: 'estimateId1',
        }),
      });

      const expected = hot('a', {
        a: TakeoffOrchestratorActions.startDeleteTakeoff({ deleteItems }),
      });

      expect(effects.broadcastStartDeleteTakeoff$).toSatisfyOnFlush(() => {
        expect(effects.broadcastStartDeleteTakeoff$).toBeObservable(expected);
      });
    });
  });

  describe('broadcastDeleteTakeoffFailure$', () => {
    it('should call SharedGraphicalTakeoffCommands.restoreAnnotationGroupInCanvas', () => {
      const annotationGroupIdList = ['annotationGroupId1'];

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastDeleteTakeoffFailed({ annotationGroupIdList }),
      });

      const expected = hot('a', {
        a: SharedGraphicalTakeoffCommands.restoreAnnotationGroupInCanvas({ groupId: annotationGroupIdList[0] }),
      });

      expect(effects.broadcastDeleteTakeoffFailure$).toSatisfyOnFlush(() => {
        expect(effects.broadcastDeleteTakeoffFailure$).toBeObservable(expected);
      });
    });

    it('should show failure toast message on SplitWindowDrawingBroadcastActions.broadcastUnlinkAnnotationFailed action', () => {
      const message = 'failed unlink annotation message';
      const args = 'estimateTakeoff.deleteItem.failureDelete';
      const translateSpy = jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((args) => {})
        .mockReturnValue(message);

      actions$ = hot('-a', {
        a: SplitWindowBroadcastActions.broadcastDeleteTakeoffFailed({ annotationGroupIdList: ['annotationGroupId'] }),
      });

      effects.broadcastDeleteTakeoffFailure$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(mepToastService.error).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledWith(args);
      });
    });
  });

  describe('deleteTakeoffSuccess$', () => {
    it('should publish SplitWindowDrawingBroadcastActions.broadcastDeleteTakeoffSuccess via broadcastService when have isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const deletedAnnotationGroupIds = ['test-id'];
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
          deleteInformation: { success: true, annotationGroupIdList: deletedAnnotationGroupIds },
        }),
      });

      effects.deleteTakeoffSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastDeleteTakeoffSuccess({
            annotationGroupIdList: deletedAnnotationGroupIds,
          })
        );
      });
    });

    [
      { isWindowDrawingDetached: false, deletedAnnotationGroupIds: ['test-id'] },
      { isWindowDrawingDetached: true, deletedAnnotationGroupIds: [] },
      { isWindowDrawingDetached: true, deletedAnnotationGroupIds: null },
      { isWindowDrawingDetached: true, deletedAnnotationGroupIds: undefined },
    ].forEach((testCase) => {
      it(`should NOT publish AnnotationCommands.syncDeletedAnnotationGroups via broadcastService when
        and isWindowDrawingDetached is ${testCase.isWindowDrawingDetached}
        and deletedAnnotationGroupIds is ${testCase.deletedAnnotationGroupIds}`, () => {
        (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isWindowDrawingDetached
        );

        actions$ = hot('a', {
          a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
            deleteInformation: { success: true, annotationGroupIdList: testCase.deletedAnnotationGroupIds },
          }),
        });

        effects.deleteTakeoffSuccess$.subscribe();
        expect(actions$).toSatisfyOnFlush(() => {
          expect(broadcastService.publish).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('deleteTakeoffFailed$', () => {
    it('should publish SplitWindowDrawingBroadcastActions.broadcastDeleteTakeoffFailed via broadcastService when have isWindowDrawingDetached', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const deleteErrorInformation = { errorMessage: 'error message', annotationGroupIdList: ['id'] };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffFailed({
          deleteErrorInformation,
        }),
      });

      effects.deleteTakeoffFailed$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastDeleteTakeoffFailed({
            annotationGroupIdList: deleteErrorInformation.annotationGroupIdList,
          })
        );
      });
    });

    it(`should NOT publish SpliWindowDrawingBroadcastActions.broadcastDeleteTakeoffFailed via broadcastService when isWindowDrawingDetached is false`, () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      const deleteErrorInformation = { errorMessage: 'error message', annotationGroupId: 'id' };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffFailed({
          deleteErrorInformation,
        }),
      });

      effects.deleteTakeoffFailed$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('deleteAnnotationGroupsByItemIdsFromTypicalSuccess$', () => {
    it('should publish broadcastDeleteAnnotationGroupsByItemIdsFromTypicalSuccess via broadcastService', () => {
      const itemIds = ['item1', 'item2'];
      actions$ = hot('a', {
        a: AnnotationEvents.deleteAnnotationGroupsByItemIdsFromTypicalSuccess(itemIds),
      });

      effects.deleteAnnotationGroupsByItemIdsFromTypicalSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastDeleteAnnotationGroupsByItemIdsFromTypicalSuccess(itemIds)
        );
      });
    });
  });

  describe('editTypicalTakeoffSuccess$', () => {
    it('should publish broadcastEditTypicalSuccess via broadcastService when window drawing is detached and there are deleted annotation group IDs', () => {
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      
      const deletedAnnotationGroupIds = ['group1', 'group2'];
      const typicalHeaderId = 'typical123';
      
      actions$ = hot('a', {
        a: TakeoffOrchestratorEvents.editTypicalSuccess({
          typicalHeaderId,
          deletedAnnotationGroupIds
        }),
      });

      effects.editTypicalTakeoffSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastEditTypicalSuccess({
            annotationGroupIdList: deletedAnnotationGroupIds
          })
        );
      });
    });

    [
      { isWindowDrawingDetached: false, deletedAnnotationGroupIds: ['group1', 'group2'] },
      { isWindowDrawingDetached: true, deletedAnnotationGroupIds: [] },
      { isWindowDrawingDetached: true, deletedAnnotationGroupIds: null },
      { isWindowDrawingDetached: true, deletedAnnotationGroupIds: undefined },
    ].forEach((testCase) => {
      it(`should NOT publish broadcastEditTypicalSuccess when isWindowDrawingDetached is ${testCase.isWindowDrawingDetached} and deletedAnnotationGroupIds is ${JSON.stringify(testCase.deletedAnnotationGroupIds)}`, () => {
        (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isWindowDrawingDetached
        );

        actions$ = hot('a', {
          a: TakeoffOrchestratorEvents.editTypicalSuccess({
            typicalHeaderId: 'typical123',
            deletedAnnotationGroupIds: testCase.deletedAnnotationGroupIds
          }),
        });

        effects.editTypicalTakeoffSuccess$.subscribe();
        expect(actions$).toSatisfyOnFlush(() => {
          expect(broadcastService.publish).not.toHaveBeenCalled();
        });
      });
    });
  });
});
