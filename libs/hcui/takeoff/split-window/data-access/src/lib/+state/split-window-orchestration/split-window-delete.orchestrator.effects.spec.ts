import { TestBed } from '@angular/core/testing';
import * as AnnotationCommands from '@hcworkspace/shared/estimating/annotations/api';
import * as SharedGraphicalTakeoffCommands from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import * as SpliWindowDrawingBroadcastActions from '../split-window-drawing-broadcast.actions';
import * as SpliWindowDrawingActions from '../split-window-drawing.actions';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';
import { SplitWindowDeleteOrchestratorEffects } from './split-window-delete.orchestrator.effects';

describe('SplitWindowDeleteOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowDeleteOrchestratorEffects;
  let broadcastService: BroadcastService;
  let translocoServiceStub: TranslocoService;
  let mepToastServiceStub: MepToastService;
  let spliWindowDrawingFacade: SplitWindowDrawingFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    mepToastServiceStub = MockService(MepToastService);
    spyOnAllFunctions(mepToastServiceStub);

    spliWindowDrawingFacade = MockService(SplitWindowDrawingFacade);
    spliWindowDrawingFacade.isWindowDrawingDetached$ = new BehaviorSubject<boolean>(false);

    translocoServiceStub = MockService(TranslocoService);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        { provide: SplitWindowDrawingFacade, useValue: spliWindowDrawingFacade },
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
      const deleteItem = {
        estimateLineItemId: 'estimateLineItemId1',
        annotationGroupId: 'annotationGroupId1',
        estimateId: 'estimateId1',
      };

      actions$ = hot('a', {
        a: SpliWindowDrawingBroadcastActions.broadcastStartDeleteTakeoff({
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
    it('should call SharedGraphicalTakeoffCommands.restoreAnnotationGroupInCanvas', () => {
      const annotationGroupId = 'annotationGroupId1';

      actions$ = hot('a', {
        a: SpliWindowDrawingBroadcastActions.broadcastDeleteTakeoffFailed({ annotationGroupId }),
      });

      const expected = hot('a', {
        a: SharedGraphicalTakeoffCommands.restoreAnnotationGroupInCanvas({ groupId: annotationGroupId }),
      });

      expect(effects.broadcastDeleteTakeoffFailure$).toBeObservable(expected);
    });

    it('should show failure toast message on SpliWindowDrawingBroadcastActions.broadcastUnlinkAnnotationFailed action', () => {
      const message = 'failed unlink annotation message';
      const args = 'estimateTakeoff.deleteItem.failureDelete';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(message);
      actions$ = hot('-a', {
        a: SpliWindowDrawingBroadcastActions.broadcastDeleteTakeoffFailed({ annotationGroupId: 'annotationGroupId' }),
      });

      effects.broadcastDeleteTakeoffFailure$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.error).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('broadcastDeleteTakeoffSuccess$', () => {
    it('should call SpliWindowDrawingActions.deleteTakeoffCompleted', () => {
      const deletedAnnotationGroupId = 'test-id';
      actions$ = hot('a', {
        a: AnnotationCommands.broadcastDeleteTakeoffSuccess(deletedAnnotationGroupId),
      });

      const expected = hot('a', {
        a: SpliWindowDrawingActions.deleteTakeoffCompleted(),
      });

      expect(effects.broadcastDeleteTakeoffSuccess$).toBeObservable(expected);
    });
  });

  describe('deleteTakeoffSuccess$', () => {
    it('should publish AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess via broadcastService when have isWindowDrawingDetached', () => {
      (spliWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const deletedAnnotationGroupId = 'test-id';
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
          deleteInformation: { success: true, annotationGroupId: deletedAnnotationGroupId },
        }),
      });

      effects.deleteTakeoffSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledWith(
        AnnotationCommands.broadcastDeleteTakeoffSuccess(deletedAnnotationGroupId)
      );
    });

    [
      { isWindowDrawingDetached: false, deletedAnnotationGroupId: 'test-id' },
      { isWindowDrawingDetached: true, deletedAnnotationGroupId: '' },
      { isWindowDrawingDetached: true, deletedAnnotationGroupId: null },
      { isWindowDrawingDetached: true, deletedAnnotationGroupId: undefined },
    ].forEach((testCase) => {
      it(`should NOT publish AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess via broadcastService when
        and isWindowDrawingDetached is ${testCase.isWindowDrawingDetached}
        and deletedAnnotationGroupId is ${testCase.deletedAnnotationGroupId}`, () => {
        (spliWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isWindowDrawingDetached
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
    it('should publish SpliWindowDrawingBroadcastActions.broadcastDeleteTakeoffFailed via broadcastService when have isWindowDrawingDetached', () => {
      (spliWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const deleteErrorInformation = { errorMessage: 'error message', annotationGroupId: 'id' };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffFailed({
          deleteErrorInformation,
        }),
      });

      effects.deleteTakeoffFailed$.subscribe();
      getTestScheduler().flush();

      expect(broadcastService.publish).toHaveBeenCalledOnceWith(
        SpliWindowDrawingBroadcastActions.broadcastDeleteTakeoffFailed({
          annotationGroupId: deleteErrorInformation.annotationGroupId,
        })
      );
    });

    it(`should NOT publish SpliWindowDrawingBroadcastActions.broadcastDeleteTakeoffFailed via broadcastService when isWindowDrawingDetached is false`, () => {
      (spliWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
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
});
