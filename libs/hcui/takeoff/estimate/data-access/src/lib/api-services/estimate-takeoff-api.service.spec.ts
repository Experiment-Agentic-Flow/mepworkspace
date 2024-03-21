import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateTakeoffApiService } from './estimate-takeoff-api.service';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import * as EstimateTakeoffActions from '../+state/estimate-takeoff.actions';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';

describe('EstimateTakeoffApiService', () => {
  let store: MockStore;
  let estimateTakeoffApiService: EstimateTakeoffApiService;
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [EstimateTakeoffApiService, provideMockStore(), provideMockActions(() => actions$)],
    });
    store = TestBed.inject(MockStore);
    estimateTakeoffApiService = TestBed.inject(EstimateTakeoffApiService);
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });
  describe('linkAnnotation$', () => {
    it('should subcribe to linkAnnotation', () => {
      const subject = TestBed.inject(EstimateTakeoffApiService);
      let emit;
      subject.linkAnnotation$.subscribe(() => (emit = {
        selectedLineItemId: 'selectedLineItemId',
        itemDescription: 'desc',
        lineItemType: AnnotationGroupType.manualCountTakeoff,
      }));

      actions$.next(EstimateTakeoffActions.linkAnnotation({
        selectedLineItemId: 'selectedLineItemId',
        itemDescription: 'desc',
        lineItemType: AnnotationGroupType.manualCountTakeoff,
      }));

      expect(emit).toEqual({
        selectedLineItemId: 'selectedLineItemId',
        itemDescription: 'desc',
        lineItemType: AnnotationGroupType.manualCountTakeoff,
      });
    });
  });

  describe('cancelLinkAnnotation$', () => {
    it('should subscribe to cancelLinkAnnotation', () => {
      const subject = TestBed.inject(EstimateTakeoffApiService);
      let emit;
      subject.cancelLinkAnnotation$.subscribe(() => (emit = true));

      actions$.next(EstimateTakeoffActions.cancelLinkAnnotation());

      expect(emit).toBeTruthy();
    });
  });

});
