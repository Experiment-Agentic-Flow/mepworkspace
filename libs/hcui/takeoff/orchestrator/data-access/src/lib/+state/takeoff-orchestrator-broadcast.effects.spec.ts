import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { BehaviorSubject, Observable } from 'rxjs';
import { TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import * as SharedGraphicalActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TakeoffOrchestratorBroadcastEffects } from './takeoff-orchestrator-broadcast.effects';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import * as TakeoffOrchestratorBroadcastActions from './takeoff-orchestrator-broadcast.actions';

describe('TakeoffOrchestratorBroadcastEffects', () => {
  let actions$: Observable<any>;
  let effects: TakeoffOrchestratorBroadcastEffects;
  let mepToastServiceStub: MepToastService;
  let broadcastServiceStub: BroadcastService;
  let translocoServiceStub: TranslocoService;
  let licenseFacadeStub: LicenseFacade;

  beforeEach(() => {
    broadcastServiceStub = MockService(BroadcastService);
    spyOnAllFunctions(broadcastServiceStub);

    mepToastServiceStub = MockService(MepToastService);
    spyOnAllFunctions(mepToastServiceStub);

    translocoServiceStub = MockService(TranslocoService);

    licenseFacadeStub = <any>{
      featureSplitPrimaryDrawing$: new BehaviorSubject<boolean>(null),
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffOrchestratorBroadcastEffects,
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: BroadcastService, useValue: broadcastServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        provideMockActions(() => actions$),
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });

    effects = TestBed.inject(TakeoffOrchestratorBroadcastEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('deleteTakeoffFailed$', () => {
    it('should publish TakeoffOrchestratorBroadcastActions.broadcastDeleteTakeoffFailed via broadcastService when featureSplitPrimaryDrawing is true', (done) => {
      (licenseFacadeStub.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);

      const deletedAnnotationGroupId = 'test-id';
      const deleteErrorInformation = {
        deleteErrorInformation: { errorMessage: 'Server error', annotationGroupId: deletedAnnotationGroupId },
      };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffFailed(deleteErrorInformation),
      });

      const emissions = [];
      effects.deleteTakeoffFailed$.subscribe((result) => {
        emissions.push(result);
        done();
      });
      getTestScheduler().flush();

      expect(emissions[0]).toEqual([
        TakeoffOrchestratorActions.deleteTakeoffFailed({
          deleteErrorInformation: { errorMessage: 'Server error', annotationGroupId: deletedAnnotationGroupId },
        }),
        true,
      ]);
      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        TakeoffOrchestratorBroadcastActions.broadcastDeleteTakeoffFailed(deleteErrorInformation)
      );
    });

    it('should not publish AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess via broadcastService when featureSplitPrimaryDrawing is false', () => {
      (licenseFacadeStub.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(false);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffFailed({
          deleteErrorInformation: { errorMessage: 'Server error', annotationGroupId: 'test-id' },
        }),
      });

      effects.deleteTakeoffFailed$.subscribe();

      expect(broadcastServiceStub.publish).not.toHaveBeenCalled();
    });
  });

  describe('broadcastDeleteTakeoffFailure$', () => {
    it('should show delete failure toast message on broadcastDeleteTakeoffFailed action', () => {
      const message = 'delete failure message';
      const args = 'estimateTakeoffFeature.deleteItem.failureDelete';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(message);

      const deletedAnnotationGroupId = 'test-id';
      const deleteErrorInformation = {
        deleteErrorInformation: { errorMessage: 'Server error', annotationGroupId: deletedAnnotationGroupId },
      };
      actions$ = hot('a', {
        a: TakeoffOrchestratorBroadcastActions.broadcastDeleteTakeoffFailed(deleteErrorInformation),
      });

      expect(effects.broadcastDeleteTakeoffFailure$).toBeObservable(
        hot('a', {
          a: SharedGraphicalActions.restoreAnnotationGroupInCanvas({ groupId: deletedAnnotationGroupId }),
        })
      );
      expect(mepToastServiceStub.error).toHaveBeenCalledOnceWith(message);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });
});
