import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { BehaviorSubject, Observable } from 'rxjs';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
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

    licenseFacadeStub = <any>{
      featureSplitPrimaryDrawing$: new BehaviorSubject<boolean>(null),
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AnnotationsBroadcastEffects,
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: BroadcastService, useValue: broadcastServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        provideMockStore({}),
        provideMockActions(() => actions$),
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
    effects = TestBed.inject(AnnotationsBroadcastEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('deleteTakeoffSuccess$', () => {
    it('should publish AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess via broadcastService when featureSplitPrimaryDrawing is true', (done) => {
      (licenseFacadeStub.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);

      const deletedAnnotationGroupId = 'test-id';
      actions$ = hot('a', {
        a: AnnotationActions.deleteTakeoffSuccess(deletedAnnotationGroupId),
      });

      const emissions = [];
      effects.deleteTakeoffSuccess$.subscribe((result) => {
        emissions.push(result);
        done();
      });
      getTestScheduler().flush();

      expect(emissions[0]).toEqual([AnnotationActions.deleteTakeoffSuccess(deletedAnnotationGroupId), true]);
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

      expect(effects.broadcastDeleteTakeoffSuccess$).toBeObservable(
        hot('a', {
          a: AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess(deletedAnnotationGroupId),
        })
      );
      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(successMessage);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('linkAnnotationSuccess$', () => {
    it('should publish AnnotationBroadcastActions.broadcastLinkAnnotationSuccess via broadcastService when featureSplitPrimaryDrawing is true', (done) => {
      (licenseFacadeStub.featureSplitPrimaryDrawing$ as BehaviorSubject<boolean>).next(true);

      const estimateLineItemId = 'test-id';
      const annotationGroupId = 'test-id';
      const itemDescription = 'test-description';
      actions$ = hot('a', {
        a: AnnotationActions.linkAnnotationSuccess(estimateLineItemId, annotationGroupId, itemDescription),
      });

      
      // expect(effects.linkAnnotationSuccess$).toBeObservable(
      //   hot('a', {
      //     a: AnnotationActions.linkAnnotationSuccess(estimateLineItemId, annotationGroupId, itemDescription),
      //   })
      // );

    
      const emissions = [];
      effects.linkAnnotationSuccess$.subscribe((result) => {
        emissions.push(result);
        done();
      });
      getTestScheduler().flush();

      expect(emissions[0]).toEqual([
        AnnotationActions.linkAnnotationSuccess(estimateLineItemId, annotationGroupId, itemDescription),
        true,
      ]);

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

      expect(effects.broadcastedLinkAnnotationSuccess$).toBeObservable(
        hot('a', {
          a: AnnotationBroadcastActions.broadcastLinkAnnotationSuccess(
            'test-estimateLineItemId',
            'test-annotationGroupId',
            'test-description'
          ),
        })
      );
      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(successMessage);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });
});
