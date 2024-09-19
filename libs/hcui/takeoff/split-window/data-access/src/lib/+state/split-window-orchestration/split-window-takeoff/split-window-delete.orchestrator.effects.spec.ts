import { TestBed } from '@angular/core/testing';
import { SharedGraphicalTakeoffCommands } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../../split-window-drawing.facade';
import { SplitWindowDeleteOrchestratorEffects } from './split-window-delete.orchestrator.effects';

describe('SplitWindowDeleteOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowDeleteOrchestratorEffects;
  let broadcastService: BroadcastService;
  let translocoService: TranslocoService;
  let mepToastService: MepToastService;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);

    mepToastService = MockService(MepToastService);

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
      const deleteItem = {
        estimateLineItemId: 'estimateLineItemId1',
        annotationGroupId: 'annotationGroupId1',
        estimateId: 'estimateId1',
      };

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastStartDeleteTakeoff({
          estimateLineItemId: 'estimateLineItemId1',
          annotationGroupId: 'annotationGroupId1',
          estimateId: 'estimateId1',
        }),
      });

      const expected = hot('a', {
        a: TakeoffOrchestratorActions.startDeleteTakeoff({ deleteItem }),
      });

      expect(effects.broadcastStartDeleteTakeoff$).toSatisfyOnFlush(() => {
        expect(effects.broadcastStartDeleteTakeoff$).toBeObservable(expected);
      });
    });
  });

  describe('broadcastDeleteTakeoffFailure$', () => {
    it('should call SharedGraphicalTakeoffCommands.restoreAnnotationGroupInCanvas', () => {
      const annotationGroupId = 'annotationGroupId1';

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastDeleteTakeoffFailed({ annotationGroupId }),
      });

      const expected = hot('a', {
        a: SharedGraphicalTakeoffCommands.restoreAnnotationGroupInCanvas({ groupId: annotationGroupId }),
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
      jest.spyOn(mepToastService, 'error');

      actions$ = hot('-a', {
        a: SplitWindowBroadcastActions.broadcastDeleteTakeoffFailed({ annotationGroupId: 'annotationGroupId' }),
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
      jest.spyOn(broadcastService, 'publish');
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);

      const deletedAnnotationGroupId = 'test-id';
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
          deleteInformation: { success: true, annotationGroupId: deletedAnnotationGroupId },
        }),
      });

      effects.deleteTakeoffSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastDeleteTakeoffSuccess({
            annotationGroupId: deletedAnnotationGroupId,
          })
        );
      });
    });

    [
      { isWindowDrawingDetached: false, deletedAnnotationGroupId: 'test-id' },
      { isWindowDrawingDetached: true, deletedAnnotationGroupId: '' },
      { isWindowDrawingDetached: true, deletedAnnotationGroupId: null },
      { isWindowDrawingDetached: true, deletedAnnotationGroupId: undefined },
    ].forEach((testCase) => {
      it(`should NOT publish AnnotationCommands.syncDeletedAnnotationGroup via broadcastService when
        and isWindowDrawingDetached is ${testCase.isWindowDrawingDetached}
        and deletedAnnotationGroupId is ${testCase.deletedAnnotationGroupId}`, () => {
        jest.spyOn(broadcastService, 'publish');
        (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(
          testCase.isWindowDrawingDetached
        );

        actions$ = hot('a', {
          a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
            deleteInformation: { success: true, annotationGroupId: testCase.deletedAnnotationGroupId },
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
      jest.spyOn(broadcastService, 'publish');
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      const deleteErrorInformation = { errorMessage: 'error message', annotationGroupId: 'id' };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffFailed({
          deleteErrorInformation,
        }),
      });

      effects.deleteTakeoffFailed$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowBroadcastActions.broadcastDeleteTakeoffFailed({
            annotationGroupId: deleteErrorInformation.annotationGroupId,
          })
        );
      });
    });

    it(`should NOT publish SpliWindowDrawingBroadcastActions.broadcastDeleteTakeoffFailed via broadcastService when isWindowDrawingDetached is false`, () => {
      jest.spyOn(broadcastService, 'publish');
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
});
