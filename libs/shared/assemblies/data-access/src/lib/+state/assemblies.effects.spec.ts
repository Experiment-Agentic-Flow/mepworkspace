import { HttpErrorResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { AssembliesConfig } from '../config/assemblies.config';

import { AssetManagerService } from '../services/assetmanager.service';

import * as AssembliesActions from './assemblies.actions';
import { AssembliesEffects } from './assemblies.effects';
import { AssembliesService } from '../services/assemblies.service';

describe('AssembliesEffects', () => {
  let effects: AssembliesEffects;
  let actions$: Observable<any>;

  const assembliesConfig: AssembliesConfig = <any>{
    connectURI: 'https://assemblies.service',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), TranslocoTestingModule, HttpClientTestingModule],
      providers: [
        AssembliesEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: AssetManagerService, useFactory: () => MockService(AssetManagerService) },
        { provide: AssembliesService, useFactory: () => MockService(AssembliesService) },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        { provide: AssembliesConfig, useFactory: () => assembliesConfig },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
      ],
    });

    effects = TestBed.inject(AssembliesEffects);
  });

  it('should dispatch an action to setAccessManagerSuccess when an setAccessManager action is triggered', () => {
    const serviceStub = TestBed.inject(AssetManagerService);
    const subject = TestBed.inject(AssembliesEffects);

    const configureAuthResponse = cold('a', { a: true });
    spyOn(serviceStub, 'configAuth').and.returnValue(configureAuthResponse);
    actions$ = hot('-a', {
      a: AssembliesActions.setAssetManager({
        accessToken: '',
        idToken: ''
      }),
    });

    expect(subject.init$).toBeObservable(
      hot('-a', { a: AssembliesActions.setAssetManagerSuccess({ isConfigured: true }) })
    );
  });

  it('should dispatch an action to createFolderStructureSuccess when an createFolderStructure action is triggered', () => {
    const serviceStub = TestBed.inject(AssembliesService);
    const subject = TestBed.inject(AssembliesEffects);

    spyOn(serviceStub, 'createFolderStructure').and.returnValue(of({}));
    actions$ = hot('-a', {
      a: AssembliesActions.createFolderStructure()
    });

    expect(subject.createFolderStructure$).toBeObservable(
      hot('-a', { a: AssembliesActions.createFolderStructureSuccess() })
    );
  });

  describe('loadFolders$', () => {
    it('should dispatch an action to loadFoldersSuccess after success retrieving folders', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const foldersResponse = of([
        {
          id: '123',
          path: 'Folder'
        },
        {
          id: '1234',
          path: 'Folder1'
        },
      ])

      const folderServiceResponse = cold('a', { a: foldersResponse });
      const serviceSpy = spyOn(serviceStub, 'getFoldersByParentId').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.loadFolders({
          parentFolderId: '123'
        }),
      });

      expect(subject.loadFolders$).toBeObservable(
        hot('-a', { a: AssembliesActions.loadFoldersSuccess({ folders: <any>foldersResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to loadFoldersSuccess after success retrieving root level folders', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const foldersResponse = of([
        {
          id: '123',
          path: 'Folder'
        },
        {
          id: '1234',
          path: 'Folder1'
        },
      ])

      const folderServiceResponse = cold('a', { a: foldersResponse });
      const serviceSpy = spyOn(serviceStub, 'getFoldersByParentId').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.loadFolders({
          parentFolderId: null
        }),
      });

      expect(subject.loadFolders$).toBeObservable(
        hot('-a', { a: AssembliesActions.loadFoldersSuccess({ folders: <any>foldersResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to loadFoldersFailure when there has been error retrieving folders', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const folderServiceResponse = cold('#', null, errorResponse);
      spyOn(serviceStub, 'getFoldersByParentId').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.loadFolders({
          parentFolderId: '123'
        }),
      });

      expect(subject.loadFolders$).toBeObservable(
        hot('-a', { a: AssembliesActions.loadFoldersFailure({ error: errorResponse }) })
      );
    });
  });

  describe('createFolder$', () => {
    it('should dispatch an action to createFolderSuccess after success creating folder', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const foldersResponse = of({ id: '123', path: 'Folder' })

      const folderServiceResponse = cold('a', { a: foldersResponse });
      const serviceSpy = spyOn(serviceStub, 'addNewFolder').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.createFolder({
          newFolderName: 'new',
          parentFolderId: '456',
          addToState: true
        }),
      });

      expect(subject.createFolder$).toBeObservable(
        hot('-a', { a: AssembliesActions.createFolderSuccess({ newFolder: <any>foldersResponse, addToState: true }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to createFolderSuccess after success creating root level folder', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const foldersResponse = of({ id: '123', path: 'Folder' })

      const folderServiceResponse = cold('a', { a: foldersResponse });
      const serviceSpy = spyOn(serviceStub, 'addNewFolder').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.createFolder({
          newFolderName: 'new',
          parentFolderId: null,
          addToState: true
        }),
      });

      expect(subject.createFolder$).toBeObservable(
        hot('-a', { a: AssembliesActions.createFolderSuccess({ newFolder: <any>foldersResponse, addToState: true }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to createFolderFailure when there has been error creating folder', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const folderServiceResponse = cold('#', null, errorResponse);
      spyOn(serviceStub, 'addNewFolder').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.createFolder({
          newFolderName: 'new',
          parentFolderId: null,
          addToState: true
        }),
      });

      expect(subject.createFolder$).toBeObservable(
        hot('-a', { a: AssembliesActions.createFolderFailure({ error: errorResponse }) })
      );
    });
  });
  it('should dispatch an action to createFolderStructureSuccess when an createFolderStructure action is triggered', () => {
    const serviceStub = TestBed.inject(AssembliesService);
    const subject = TestBed.inject(AssembliesEffects);

    spyOn(serviceStub, 'createFolderStructure').and.returnValue(of({}));
    actions$ = hot('-a', {
      a: AssembliesActions.createFolderStructure()
    });

    expect(subject.createFolderStructure$).toBeObservable(
      hot('-a', { a: AssembliesActions.createFolderStructureSuccess() })
    );
  });

  describe('deleteFolder$', () => {
    it('should dispatch an action to deleteFolderSuccess after folder was deleted', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const deleteResponse = of(true)

      const folderServiceResponse = cold('a', { a: deleteResponse });
      const serviceSpy = spyOn(serviceStub, 'deleteAssembliesFolder').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.deleteFolder({ folderId: '456' }),
      });

      expect(subject.deleteFolder$).toBeObservable(
        hot('-a', { a: AssembliesActions.deleteFolderSuccess({ folderId: '456' }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to deleteFolderFailure on error from server', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const folderServiceResponse = cold('#', null, errorResponse);
      const serviceSpy = spyOn(serviceStub, 'deleteAssembliesFolder').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.deleteFolder({ folderId: '456' }),
      });

      expect(subject.deleteFolder$).toBeObservable(
        hot('-a', { a: AssembliesActions.deleteFolderFailure({ error: errorResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
  });
});


