import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { SplitPrimaryDrawingApiService } from './split-primary-drawing-api.service';
import * as SplitPrimaryDrawingBroadcastActions from '../+state/split-primary-drawing-broadcast.actions';

describe('SplitPrimaryDrawingApiService', () => {
  let store: MockStore;
  let splitPrimaryDrawingApiService: SplitPrimaryDrawingApiService;
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [SplitPrimaryDrawingApiService, provideMockStore(), provideMockActions(() => actions$)],
    });
    store = TestBed.inject(MockStore);
    splitPrimaryDrawingApiService = TestBed.inject(SplitPrimaryDrawingApiService);
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('linkAnnotationFinished$', () => {
    it('should subscribe to broadcastLinkLineItemAnnotation', () => {
      const subject = TestBed.inject(SplitPrimaryDrawingApiService);
      let emit;
      subject.linkAnnotationFinished$.subscribe(() => (emit = true));

      const linkItem = {
        annotationGroupId: 'annotationGroupId1',
        count: 3,
        estimateId: 'estId1',
        estimateLineItemId: 'estimateLineItemId1',
        length: 0,
        itemDescription: 'itemDescription',
        annotationSourceName: 'recepticle',
      };

      actions$.next(SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotation({
        linkItem
      }));

      expect(emit).toBeTruthy();
    });
  });

});
