import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { BehaviorSubject, Observable } from 'rxjs';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { provideMockStore } from '@ngrx/store/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { Action } from '@ngrx/store';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { AnnotationsBroadcastEffects } from './annotations-broadcast.effects';
import * as AnnotationActions from './annotations.actions';
import * as AnnotationBroadcastActions from './annotations-broadcast.actions';
import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';

describe('AnnotationsBroadcastEffects', () => {
  let actions$: Observable<Action>;
  let effects: AnnotationsBroadcastEffects;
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

    licenseFacadeStub = MockService(LicenseFacade);
    licenseFacadeStub.featureSplitPrimaryDrawing$ = new BehaviorSubject<boolean>(false);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [
        AnnotationsBroadcastEffects,
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: BroadcastService, useValue: broadcastServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        { provide: LicenseFacade, useValue: licenseFacadeStub },
        provideMockStore({}),
        provideMockActions(() => actions$),
      ],
    });
    effects = TestBed.inject(AnnotationsBroadcastEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('deleteTakeoffSuccess$', () => {
    it('should publish AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess via broadcastService when featureSplitPrimaryDrawing is true', () => {
      (licenseFacadeStub.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);

      const deletedAnnotationGroupId = 'test-id';
      actions$ = hot('a', {
        a: AnnotationActions.deleteTakeoffSuccess(deletedAnnotationGroupId),
      });

      effects.deleteTakeoffSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess(deletedAnnotationGroupId)
      );
    });

    it('should not publish AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess via broadcastService when featureSplitPrimaryDrawing is false', () => {
      (licenseFacadeStub.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(false);

      const deletedAnnotationGroupId = 'test-id';
      actions$ = hot('a', {
        a: AnnotationActions.deleteTakeoffSuccess(deletedAnnotationGroupId),
      });

      effects.deleteTakeoffSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).not.toHaveBeenCalled();
    });
  });

  describe('broadcastDeleteTakeoffSuccess$', () => {
    it('should show delete success toast message on broadcastDeleteTakeoffSuccess action', () => {
      const successMessage = 'delete success message';
      const args = 'sharedAnnotationsDataAccess.deleteTakeoff.successDelete';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(successMessage);

      const deletedAnnotationGroupId = 'test-id';
      actions$ = hot('a', {
        a: AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess(deletedAnnotationGroupId),
      });

      effects.broadcastDeleteTakeoffSuccess$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(successMessage);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('linkAnnotationSuccess$', () => {
    it('should publish AnnotationBroadcastActions.broadcastLinkAnnotationSuccess via broadcastService when featureSplitPrimaryDrawing is true', () => {
      (licenseFacadeStub.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);

      const estimateLineItemId = 'test-id';
      const annotationGroupId = 'test-id';
      const itemDescription = 'test-description';
      actions$ = hot('a', {
        a: AnnotationActions.linkAnnotationSuccess(estimateLineItemId, annotationGroupId, itemDescription),
      });
      effects.linkAnnotationSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).toHaveBeenCalledWith(
        AnnotationBroadcastActions.broadcastLinkAnnotationSuccess(
          estimateLineItemId,
          annotationGroupId,
          itemDescription
        )
      );
    });

    it('should not publish AnnotationBroadcastActions.broadcastLinkAnnotationSuccess via broadcastService when featureSplitPrimaryDrawing is false', () => {
      (licenseFacadeStub.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(false);

      const estimateLineItemId = 'test-id';
      const annotationGroupId = 'test-id';
      const itemDescription = 'test-description';
      actions$ = hot('a', {
        a: AnnotationActions.linkAnnotationSuccess(estimateLineItemId, annotationGroupId, itemDescription),
      });

      effects.linkAnnotationSuccess$.subscribe();
      getTestScheduler().flush();

      expect(broadcastServiceStub.publish).not.toHaveBeenCalled();
    });
  });

  describe('broadcastedLinkAnnotationSuccess$', () => {
    it('should show link success toast message on broadcastedLinkAnnotationSuccess action', () => {
      const successMessage = 'link success message';
      const args = 'sharedAnnotationsDataAccess.linkAnnotation.successLink';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(successMessage);

      actions$ = hot('a', {
        a: AnnotationBroadcastActions.broadcastLinkAnnotationSuccess(
          'test-estimateLineItemId',
          'test-annotationGroupId',
          'test-description'
        ),
      });

      effects.broadcastedLinkAnnotationSuccess$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(successMessage);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('broadcastedUnlinkAnnotationSuccess$', () => {
    it('should show unlink annotation success toast message on AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess action', () => {
      const successMessage = 'unlink annotation success message';
      const args = 'sharedAnnotationsDataAccess.unlinkAnnotation.successUnlink';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(successMessage);
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        { takeoffId: 'takeoff_Id1', groupId: 'group_Id1' },
        { takeoffId: 'takeoff_Id2', groupId: 'group_Id2' },
      ];
      actions$ = hot('a', {
        a: AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess(unlinkTakeoffIds),
      });

      effects.broadcastedUnlinkAnnotationSuccess$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(successMessage);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });
});
