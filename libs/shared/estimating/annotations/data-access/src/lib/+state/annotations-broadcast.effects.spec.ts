import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { BehaviorSubject, Observable } from 'rxjs';
import { AnnotationsBroadcastEffects } from './annotations-broadcast.effects';
import * as AnnotationActions from './annotations.actions';
import * as AnnotationBroadcastedActions from './annotations-broadcasted.actions';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Action } from '@ngrx/store';

describe('AnnotationsBroadcastEffects', () => {
  let actions$: Observable<Action>;
  let effects: AnnotationsBroadcastEffects;
  let mepToastServiceStub: MepToastService;
  let broadcastServiceStub: BroadcastService;

  beforeEach(() => {
    broadcastServiceStub = MockService(BroadcastService, {
      onMessage$: new BehaviorSubject<Action>(null),
    });
    spyOnAllFunctions(broadcastServiceStub);

    mepToastServiceStub = MockService(MepToastService);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AnnotationsBroadcastEffects,
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: BroadcastService, useValue: broadcastServiceStub },
        provideMockStore({}),
        provideMockActions(() => actions$),
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
    effects = TestBed.inject(AnnotationsBroadcastEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(AnnotationsBroadcastEffects);
    expect(effects).toBeTruthy();
  });

  describe('onMessage$', () => {
    [
      { action: AnnotationActions.deleteTakeoffSuccess('test-id'), type: AnnotationActions.deleteTakeoffSuccess.type },
      { action: AnnotationActions.deleteTakeoffFailure(), type: AnnotationActions.deleteTakeoffFailure.type },
    ].forEach((testCase) =>
      it(`should map ${testCase.type} to broadcasted actions`, () => {
        (broadcastServiceStub.onMessage$ as BehaviorSubject<Action>).next({
          ...testCase.action,
          type: testCase.type,
        });

        expect(effects.onMessage$).toBeObservable(
          hot('a', {
            a: {
              ...testCase.action,
              type: `[Broadcasted ${testCase.type.replace(/\[/g, '')}`,
            },
          })
        );
      })
    );
  });

  describe('Broadcast actions', () => {
    [AnnotationActions.deleteTakeoffSuccess, AnnotationActions.deleteTakeoffFailure].forEach((testCase) => {
      it('should publish delete takeoff failure action via broadcastService on deleteTakeoffFailure action', () => {
        actions$ = hot('a', {
          a: testCase,
        });

        expect(effects.broadcastActions$).toBeObservable(
          hot('a', {
            a: testCase,
          })
        );
        expect(broadcastServiceStub.publish).toHaveBeenCalledWith(testCase);
      });
    });
  });

  describe('Delete Takeoff Success', () => {
    it('should show delete success toast message on broadcastedDeleteTakeoffSuccess action', () => {
      const successMessage = 'delete success message';
      const args = 'sharedAnnotationsDataAccess.deleteTakeoff.successDelete';
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate').withArgs(args).and.returnValue(successMessage);
      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'success');
      const deletedAnnotationGroupId = 'test-id';
      actions$ = hot('a', {
        a: AnnotationBroadcastedActions.broadcastedDeleteTakeoffSuccess(deletedAnnotationGroupId),
      });

      expect(effects.broadcastedDeleteTakeoffSuccess$).toBeObservable(
        hot('a', {
          a: AnnotationBroadcastedActions.broadcastedDeleteTakeoffSuccess(deletedAnnotationGroupId),
        })
      );
      expect(toastService.success).toHaveBeenCalledOnceWith(successMessage);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('Delete Takeoff Failure', () => {
    it('should show delete failure toast message on broadcastedDeleteTakeoffFailure action', () => {
      const errorMessage = 'delete error message';
      const args = 'sharedAnnotationsDataAccess.deleteTakeoff.failureDelete';
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate').withArgs(args).and.returnValue(errorMessage);
      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');
      actions$ = hot('a', {
        a: AnnotationBroadcastedActions.broadcastedDeleteTakeoffFailure(),
      });

      expect(effects.broadcastedDeleteTakeoffFailure$).toBeObservable(
        hot('a', {
          a: AnnotationBroadcastedActions.broadcastedDeleteTakeoffFailure(),
        })
      );
      expect(toastService.error).toHaveBeenCalledOnceWith(errorMessage);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });
});
