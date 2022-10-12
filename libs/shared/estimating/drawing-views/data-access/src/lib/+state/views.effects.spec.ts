import { TestBed } from '@angular/core/testing';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { NxModule } from '@nrwl/angular';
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
        linkedViewId: null,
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
        linkedViewId: null,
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
      const viewsService = TestBed.inject(ViewsService) as jasmine.SpyObj<ViewsService>;
      const views: View[] = testViews;

      const action = ViewsActions.loadViews({ estimateJobId: 'estimate-1' });
      const outcome = ViewsActions.loadViewsSuccess({ views: views });

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: views });
      spyOn(viewsService, 'getViewsForEstimate').and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.loadViews$).toBeObservable(expected);
    });

    it('should dispatch a load views failure action when the service returns an error', () => {
      effects = TestBed.inject(ViewsEffects);
      const viewsService = TestBed.inject(ViewsService) as jasmine.SpyObj<ViewsService>;
      const action = ViewsActions.loadViews({ estimateJobId: 'estimate-1' });
      const error = 'Network communication error';
      const outcome = ViewsActions.loadViewsFailure();

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      spyOn(viewsService, 'getViewsForEstimate').and.returnValue(response);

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
      const serviceSpy = spyOn(viewsService, 'createPinnedView').and.returnValue(<any>of(mockCreatedView));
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
      const viewsService = TestBed.inject(ViewsService) as jasmine.SpyObj<ViewsService>;

      const view: View = testViews[0];
      const error = 'Network communication error';
      const action = ViewsActions.createPinnedView({ view: view });
      const outcome = ViewsActions.createPinnedViewFailure();
      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      const expected = cold('--b', { b: outcome });

      spyOn(viewsService, 'createPinnedView').and.returnValue(response);

      expect(effects.savePinnedView$).toBeObservable(expected);
    });
  });

  describe('saveLinkedView$', () => {
    it('should dispatch a save linked view success action when service returns observable of view array', () => {
      const viewsService = TestBed.inject(ViewsService);
      const openingView = testViews[0];
      const closingView = testViews[1];
      const createdLinkViews = [testViews[0], testViews[1]];
      actions$ = hot('a', { a: ViewsActions.createLinkedView({ openingLink: openingView, closingLink: closingView }) });
      const serviceSpy = spyOn(viewsService, 'createLinkedView').and.returnValue(<any>of(createdLinkViews));
      effects = TestBed.inject(ViewsEffects);

      expect(effects.saveLinkedView$).toBeObservable(
        hot('a', {
          a: ViewsActions.createLinkedViewSuccess({
            linkedViews: createdLinkViews,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(openingView, closingView);
    });

    it('should set the username, userid and companyId', () => {
      const viewsService = TestBed.inject(ViewsService);
      const openingView = testViews[0];
      const closingView = testViews[1];
      const createdLinkViews = [testViews[0], testViews[1]];
      actions$ = hot('a', { a: ViewsActions.createLinkedView({ openingLink: openingView, closingLink: closingView }) });
      const serviceSpy = spyOn(viewsService, 'createLinkedView').and.returnValue(<any>of(createdLinkViews));
      effects = TestBed.inject(ViewsEffects);

      expect(effects.saveLinkedView$).toBeObservable(
        hot('a', {
          a: ViewsActions.createLinkedViewSuccess({
            linkedViews: createdLinkViews,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(
        jasmine.objectContaining({
          userId: 'user-id',
          userName: 'user-name',
          companyId: 'customer-id',
        }),
        jasmine.objectContaining({
          userId: 'user-id',
          userName: 'user-name',
          companyId: 'customer-id',
        })
      );
    });

    it('should dispatch a save linked view failure action when service returns an error and should notify the user', () => {
      effects = TestBed.inject(ViewsEffects);
      const viewsService = TestBed.inject(ViewsService) as jasmine.SpyObj<ViewsService>;

      const openingView = testViews[0];
      const closingView = testViews[1];
      const error = 'Network communication error';
      const action = ViewsActions.createLinkedView({ openingLink: openingView, closingLink: closingView });
      const outcome = ViewsActions.createLinkedViewFailure();
      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      const expected = cold('--b', { b: outcome });

      spyOn(viewsService, 'createLinkedView').and.returnValue(response);

      expect(effects.saveLinkedView$).toBeObservable(expected);
    });
  });

  describe('deletePinnedView$', () => {
    it('should dispatch a delete pinned view success action when service returns observable of views', () => {
      const viewsService = TestBed.inject(ViewsService);
      const mockView = testViews[0];
      const mockCreatedView = testViews;
      actions$ = hot('a', { a: ViewsActions.deletePinnedView({ view: mockView }) });
      const serviceSpy = spyOn(viewsService, 'deletePinnedView').and.returnValue(of(mockCreatedView));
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
      const viewsService = TestBed.inject(ViewsService) as jasmine.SpyObj<ViewsService>;

      const view: View = <any>testViews;
      const error = 'Network communication error';
      const action = ViewsActions.deletePinnedView({ view: view });
      const outcome = ViewsActions.deletePinnedViewFailure();
      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      const expected = cold('--b', { b: outcome });

      spyOn(viewsService, 'deletePinnedView').and.returnValue(response);

      expect(effects.deletePinnedView$).toBeObservable(expected);
    });
  });
});
