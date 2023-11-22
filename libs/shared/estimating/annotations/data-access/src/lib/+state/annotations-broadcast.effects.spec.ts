import { TestBed, fakeAsync, flush, inject } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, ReplaySubject, of } from 'rxjs';
import { AnnotationsBroadcastEffects } from './annotations-broadcast.effects';
import * as AnnotationActions from './annotations.actions';
import * as AnnotationBroadcastedActions from './annotations-broadcasted.actions';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';

describe('AnnotationsBroadcastEffects', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const mepToastServiceStub = MockService(MepToastService);
    const broadcastServiceStub = MockService(BroadcastService, {
      publish() {},
      onMessage$: EMPTY,
      //onMessage$: of(AnnotationActions.deleteTakeoffSuccess('test-id'))
    });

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
  });

  it('should be created', () => {
    const effects = TestBed.inject(AnnotationsBroadcastEffects);
    expect(effects).toBeTruthy();
  });

  describe('Delete Takeoff Success', () => {
    it('should publish delete takeoff success action via broadcastService on deleteTakeoffSuccess action', () => {
      const effects = TestBed.inject(AnnotationsBroadcastEffects);
      const broadcastService = TestBed.inject(BroadcastService);
      const serviceSpy = spyOn(broadcastService, 'publish');
      const deletedAnnotationGroupId = 'test-id';
      actions$ = hot('a', {
        a: AnnotationActions.deleteTakeoffSuccess(deletedAnnotationGroupId),
      });

      effects.deleteTakeoffSuccess$.subscribe(() => {
        expect(serviceSpy).toHaveBeenCalledWith(AnnotationActions.deleteTakeoffSuccess(deletedAnnotationGroupId));
      });
    });

    it('should show delete success toast message on broadcastedDeleteTakeoffSuccess action', () => {
      const effects = TestBed.inject(AnnotationsBroadcastEffects);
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

      effects.broadcastedDeleteTakeoffSuccess$.subscribe(() => {
        expect(toastService.success).toHaveBeenCalledOnceWith(successMessage);
        expect(translateSpy).toHaveBeenCalledOnceWith(args);
      });
    });
  });

  describe('Delete Takeoff Failure', () => {
    it('should publish delete takeoff failure action via broadcastService on deleteTakeoffFailure action', () => {
      const effects = TestBed.inject(AnnotationsBroadcastEffects);
      const broadcastService = TestBed.inject(BroadcastService);
      const serviceSpy = spyOn(broadcastService, 'publish');
      actions$ = hot('a', {
        a: AnnotationActions.deleteTakeoffFailure(),
      });

      effects.deleteTakeoffFailure$.subscribe(() => {
        expect(serviceSpy).toHaveBeenCalledWith(AnnotationActions.deleteTakeoffFailure());
      });
    });

    it('should show delete failure toast message on broadcastedDeleteTakeoffFailure action', () => {
      const effects = TestBed.inject(AnnotationsBroadcastEffects);
      const errorMessage = 'delete error message';
      const args = 'sharedAnnotationsDataAccess.deleteTakeoff.failureDelete';
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate').withArgs(args).and.returnValue(errorMessage);
      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');
      actions$ = hot('a', {
        a: AnnotationBroadcastedActions.broadcastedDeleteTakeoffFailure(),
      });

      effects.broadcastedDeleteTakeoffFailure$.subscribe(() => {
        expect(toastService.error).toHaveBeenCalledOnceWith(errorMessage);
        expect(translateSpy).toHaveBeenCalledOnceWith(args);
      });
    });
  });
});
