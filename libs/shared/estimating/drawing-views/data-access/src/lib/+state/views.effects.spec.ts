import { TestBed } from '@angular/core/testing';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { cold, hot } from 'jasmine-marbles';
import { Observable, of } from 'rxjs';
import { ViewsStateService } from '../application-services/views-state-service';
import { ViewsService } from '../services/views.service';

import * as ViewsActions from './views.actions';
import { ViewsEffects } from './views.effects';

describe('ViewsEffects', () => {
  let actions$: Observable<Action>;
  let effects: ViewsEffects;
  let testViews: View[];

  beforeEach(() => {
    const viewsServiceStub = {
      createPinnedView: () => of(),
      createLinkedView: () => of(),
      getViewsForEstimate: () => of(),
      deletePinnedView: () => of(),
    };

    const viewsStateServiceStub = {
      userId$: of('user-id'),
      userName$: of('user-name'),
      customerId$: of('customer-id'),
    };

    testViews = [
      {
        id: 'view-1',
        name: 'view-1',
        viewport: null,
        estimateJobId: 'estimate-1',
        companyId: 'company-1',
        creationDate: null,
        drawingId: 'drawing-1',
        userId: 'user-id',
        userName: 'user-name',
        annotationGroupId: null,
      },
      {
        id: 'view-2',
        name: 'view-2',
        viewport: null,
        estimateJobId: 'estimate-1',
        companyId: 'company-1',
        creationDate: null,
        drawingId: 'drawing-1',
        userId: 'user-id',
        userName: 'user-name',
        annotationGroupId: null,
      },
    ];

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ViewsEffects,
        provideMockActions(() => actions$),
        { provide: ViewsService, useFactory: () => viewsServiceStub },
        { provide: ViewsStateService, useFactory: () => viewsStateServiceStub },
      ],
    });

    effects = TestBed.inject(ViewsEffects);
  });

  describe('loadViews$', () => {
    it('should dispatch an action which contains a list of views as payload when the service returns an observable of views', () => {
      effects = TestBed.inject(ViewsEffects);
      const viewsService = TestBed.inject(ViewsService) as jest.Mocked<ViewsService>;
      const views: View[] = testViews;

      const action = ViewsActions.loadViews({ estimateJobId: 'estimate-1' });
      const outcome = ViewsActions.loadViewsSuccess({ views: views });

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: views });
      jest.spyOn(viewsService, 'getViewsForEstimate').mockReturnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.loadViews$).toBeObservable(expected);
    });

    it('should dispatch a load views failure action when the service returns an error', () => {
      effects = TestBed.inject(ViewsEffects);
      const viewsService = TestBed.inject(ViewsService) as jest.Mocked<ViewsService>;
      const action = ViewsActions.loadViews({ estimateJobId: 'estimate-1' });
      const error = 'Network communication error';
      const outcome = ViewsActions.loadViewsFailure();

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      jest.spyOn(viewsService, 'getViewsForEstimate').mockReturnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.loadViews$).toBeObservable(expected);
    });
  });

  describe('savePinnedView$', () => {
    it('should dispatch a save view success action when service returns observable of view', () => {
      const viewsService = TestBed.inject(ViewsService);
      const mockView = testViews[0];
      const mockCreatedView = testViews[0];
      actions$ = hot('a', { a: ViewsActions.createPinnedView({ view: mockView }) });
      const serviceSpy = jest.spyOn(viewsService, 'createPinnedView').mockReturnValue(<any>of(mockCreatedView));
      effects = TestBed.inject(ViewsEffects);

      expect(effects.savePinnedView$).toBeObservable(
        hot('a', {
          a: ViewsActions.createPinnedViewSuccess({
            view: mockCreatedView,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch a save view failure action when service returns an error and should notify the user', () => {
      effects = TestBed.inject(ViewsEffects);
      const viewsService = TestBed.inject(ViewsService) as jest.Mocked<ViewsService>;

      const view: View = testViews[0];
      const error = 'Network communication error';
      const action = ViewsActions.createPinnedView({ view: view });
      const outcome = ViewsActions.createPinnedViewFailure();
      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      const expected = cold('--b', { b: outcome });

      jest.spyOn(viewsService, 'createPinnedView').mockReturnValue(response);

      expect(effects.savePinnedView$).toBeObservable(expected);
    });
  });

  describe('deletePinnedView$', () => {
    it('should dispatch a delete pinned view success action when service returns observable of views', () => {
      const viewsService = TestBed.inject(ViewsService);
      const mockView = testViews[0];
      const mockCreatedView = testViews;
      actions$ = hot('a', { a: ViewsActions.deletePinnedView({ view: mockView }) });
      const serviceSpy = jest.spyOn(viewsService, 'deletePinnedView').mockReturnValue(of(mockCreatedView));
      effects = TestBed.inject(ViewsEffects);

      expect(effects.deletePinnedView$).toBeObservable(
        hot('a', {
          a: ViewsActions.deletePinnedViewSuccess({
            viewId: mockView.id,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch a delete pinned view failure action when service returns an error and should notify the user', () => {
      effects = TestBed.inject(ViewsEffects);
      const viewsService = TestBed.inject(ViewsService) as jest.Mocked<ViewsService>;

      const view: View = <any>testViews;
      const error = 'Network communication error';
      const action = ViewsActions.deletePinnedView({ view: view });
      const outcome = ViewsActions.deletePinnedViewFailure();
      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      const expected = cold('--b', { b: outcome });

      jest.spyOn(viewsService, 'deletePinnedView').mockReturnValue(response);

      expect(effects.deletePinnedView$).toBeObservable(expected);
    });
  });
});
