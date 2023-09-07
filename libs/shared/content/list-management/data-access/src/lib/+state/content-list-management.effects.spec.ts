import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable } from 'rxjs';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ContentListManagementEffects } from './content-list-management.effects';
import { ContentListManagementService } from '../services/content-list-management.service';
import * as contentListManagementActions from './content-list-management.actions';
import { ContentListTreeItem } from '../models/content-list-tree-item';

describe('ContentListManagementEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentListManagementEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: ContentListManagementService, useFactory: () => MockService(ContentListManagementService) },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
      ],
    });
  });

  describe('categoriesUpdated$', () => {
    it('should dispatch an action to loadContentListTreeItemsSuccess after success retrieving content list tree items', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const contentListTreeItemsResponse = [
        {
          id: '1234',
          name: 'test1',
        },
        {
          id: '2345',
          name: 'test2',
        },
      ] as ContentListTreeItem[];

      const contentListManagementServiceResponse = cold('a', { a: contentListTreeItemsResponse });
      const serviceSpy = spyOn(serviceStub, 'loadContentListTreeItems').and.returnValue(
        contentListManagementServiceResponse
      );
      actions$ = hot('-a', {
        a: contentListManagementActions.categoriesUpdated({
          categories: [{ id: 'electricalId', name: 'Electrical' }],
        }),
      });

      expect(subject.categoriesUpdated$).toBeObservable(
        hot('-a', {
          a: contentListManagementActions.loadContentListTreeItemsSuccess({
            loadedContentListTreeItems: contentListTreeItemsResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to loadContentListTreeItemsFailure when there has been error retrieving content list tree items', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(ContentListManagementEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const contentListTreeItemsResponse = cold('#', {}, errorResponse);
      spyOn(serviceStub, 'loadContentListTreeItems').and.returnValue(contentListTreeItemsResponse);
      actions$ = hot('-a', {
        a: contentListManagementActions.categoriesUpdated({
          categories: [{ id: 'electricalId', name: 'Electrical' }],
        }),
      });

      expect(subject.categoriesUpdated$).toBeObservable(
        hot('-a', { a: contentListManagementActions.loadContentListTreeItemsFailure({ error: errorResponse }) })
      );
    });
  });
});
