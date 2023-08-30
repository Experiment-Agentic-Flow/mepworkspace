import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { FavoriteListsEffects } from './favorite-lists.effects';
import * as FavoriteListsActions from './favorite-lists.actions';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';
import { FavoriteListsService } from '../services/favorite-lists.service';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

describe('FavoriteListsEffects', () => {
    let actions$: Observable<any>;
    
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                FavoriteListsEffects,
                provideMockActions(() => actions$),
                provideMockStore(),
                { provide: FavoriteListsService, useFactory: () => MockService(FavoriteListsService)},
                { provide: ToastService, useFactory: () => MockService(ToastService) },
            ]
        });
    });

    describe('loadFolders$', () => {
        it('should dispatch an action to loadFoldersSuccess after success retrieving folders', () => {
          const serviceStub = TestBed.inject(FavoriteListsService);
          const subject = TestBed.inject(FavoriteListsEffects);
          const foldersResponse = of([
            {
              id: '1234',
              path: 'Folder',
            },
            {
              id: '2345',
              path: 'Folder1',
            },
          ]);
    
          const folderServiceResponse = cold('a', { a: foldersResponse });
          const serviceSpy = spyOn(serviceStub, 'loadFolders').and.returnValue(folderServiceResponse);
          actions$ = hot('-a', {
            a: FavoriteListsActions.loadFolders({
              activeIndustry: 'Mechanical',
            }),
          });
    
          expect(subject.loadFolders$).toBeObservable(
            hot('-a', { a: FavoriteListsActions.loadFoldersSuccess({ loadedFolders: <any>foldersResponse }) })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
    
        it('should dispatch an action to loadFoldersFailure when there has been error retrieving folders', () => {
          const serviceStub = TestBed.inject(FavoriteListsService);
          const subject = TestBed.inject(FavoriteListsEffects);
          const errorResponse = new HttpErrorResponse({
            error: '404 error',
            status: 404,
            statusText: 'Not Found',
          });
    
          const folderServiceResponse = cold('#', null, errorResponse);
          spyOn(serviceStub, 'loadFolders').and.returnValue(folderServiceResponse);
          actions$ = hot('-a', {
            a: FavoriteListsActions.loadFolders({
              activeIndustry: 'Mechanical',
            }),
          });
    
          expect(subject.loadFolders$).toBeObservable(
            hot('-a', { a: FavoriteListsActions.loadFoldersFailure({ error: errorResponse.message }) })
          );
        });
      });

});