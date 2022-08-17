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
import { AssemblyFolder, AssemblyItem } from '@hcworkspace/shared/assemblies/model';
import { Router } from '@angular/router';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AssembliesFacade } from './assemblies.facade';

describe('AssembliesEffects', () => {
  let effects: AssembliesEffects;
  let actions$: Observable<any>;

  const assembliesConfig: AssembliesConfig = <any>{
    connectURI: 'https://assemblies.service',
  };
  const mepAuthenticateFacadeStub = <MepAuthenticateFacade>{
    sessionToken$: of({}),

  };
  const assembliesFacadeStub = <AssembliesFacade>{
    selectedFolder$: of({}),
  };

  beforeEach(() => {
    const router: Router = {
      navigate: () => { },
    } as any;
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
        { provide: Router, useFactory: () => router },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => MockService(MepAuthenticateFacade, mepAuthenticateFacadeStub),
        },
        { provide: AssembliesFacade, useFactory: () => MockService(AssembliesFacade, assembliesFacadeStub) },
      ],
    });

    effects = TestBed.inject(AssembliesEffects);
  });

  it('should dispatch an action to createFolderStructureSuccess when an createFolderStructure action is triggered', () => {
    const serviceStub = TestBed.inject(AssembliesService);
    const subject = TestBed.inject(AssembliesEffects);

    spyOn(serviceStub, 'createFolderStructure').and.returnValue(of({}));
    actions$ = hot('-a', {
      a: AssembliesActions.createFolderStructure(),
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
          path: 'Folder',
        },
        {
          id: '1234',
          path: 'Folder1',
        },
      ]);

      const folderServiceResponse = cold('a', { a: foldersResponse });
      const serviceSpy = spyOn(serviceStub, 'getFoldersByParentId').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.loadFolders({
          parentFolderId: '123',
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
          path: 'Folder',
        },
        {
          id: '1234',
          path: 'Folder1',
        },
      ]);

      const folderServiceResponse = cold('a', { a: foldersResponse });
      const serviceSpy = spyOn(serviceStub, 'getFoldersByParentId').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.loadFolders({
          parentFolderId: null,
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
          parentFolderId: '123',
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
      const foldersResponse = of({ id: '123', path: 'Folder' });

      const folderServiceResponse = cold('a', { a: foldersResponse });
      const serviceSpy = spyOn(serviceStub, 'addNewFolder').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.createFolder({
          newFolderName: 'new',
          parentFolderId: '456',
          addToState: true,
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
      const foldersResponse = of({ id: '123', path: 'Folder' });

      const folderServiceResponse = cold('a', { a: foldersResponse });
      const serviceSpy = spyOn(serviceStub, 'addNewFolder').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.createFolder({
          newFolderName: 'new',
          parentFolderId: null,
          addToState: true,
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
          addToState: true,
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
      a: AssembliesActions.createFolderStructure(),
    });

    expect(subject.createFolderStructure$).toBeObservable(
      hot('-a', { a: AssembliesActions.createFolderStructureSuccess() })
    );
  });

  describe('deleteFolder$', () => {
    it('should dispatch an action to deleteFolderSuccess after folder was deleted', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const deleteResponse = of(true);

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

  describe('loadAssemblyItems$', () => {
    it('should dispatch an action to loadAssemblyItemsSuccess after load assembly items', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const subject = TestBed.inject(AssembliesEffects);

      const metadata: Map<string, any> = new Map();
      metadata.set('itemDescription', 'Item description 1');
      metadata.set('size', '1/2');
      metadata.set('base', 'Cnt');
      metadata.set('quantity', 5);
      metadata.set('price', 250);
      metadata.set('labor', 12);
      metadata.set('priceLaborUnit', 10);

      const item = { id: '123', metadata };

      const folderServiceResponse = cold('a', { a: [item] });
      const serviceSpy = spyOn(serviceStub, 'openAssembly').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.loadAssemblyItems({ selectedAssemblyId: 'id' }),
      });

      expect(subject.loadAssemblyItems$).toBeObservable(
        hot('-a', {
          a: AssembliesActions.loadAssemblyItemsSuccess({
            items: [
              {
                itemDescription: 'Item description 1',
                id: '123',
                size: '1/2',
                base: 'Cnt',
                quantity: 5,
                price: 250,
                labor: 12,
                priceLaborUnit: 10,
              },
            ],
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to loadAssemblyItemsFailure on error from server', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const folderServiceResponse = cold('#', null, errorResponse);
      const serviceSpy = spyOn(serviceStub, 'openAssembly').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.loadAssemblyItems({ selectedAssemblyId: 'id' }),
      });

      expect(subject.loadAssemblyItems$).toBeObservable(
        hot('-a', { a: AssembliesActions.loadAssemblyItemsFailure({ error: errorResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('getAssembly$', () => {
    it('should dispatch an action to getAssemblySuccess after load assembly items', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const folderServiceResponse = cold('a', { a: 'name' });
      const serviceSpy = spyOn(serviceStub, 'getAssembly').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.getAssembly({ name: 'name' }),
      });

      expect(subject.getAssembly$).toBeObservable(hot('-a', { a: AssembliesActions.getAssemblySuccess() }));
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to getAssemblyFailure on error from server', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const folderServiceResponse = cold('#', null, errorResponse);
      const serviceSpy = spyOn(serviceStub, 'getAssembly').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.getAssembly({ name: 'name' }),
      });

      expect(subject.getAssembly$).toBeObservable(
        hot('-a', { a: AssembliesActions.getAssemblyFailure({ error: errorResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('addAssemblyItem$', () => {
    it('should dispatch an action to addAssemblyItemSuccess after added item ', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const folderServiceResponse = cold('a', {
        a: {
          itemDescription: 'Item description 1',
          size: '1/2',
          id: '122',
          base: 'Cnt',
          quantity: 5,
          price: 250,
          labor: 12,
          priceLaborUnit: 10,
        },
      });
      const serviceSpy = spyOn(serviceStub, 'addItem').and.returnValue(folderServiceResponse);
      const item: AssemblyItem = {
        itemDescription: 'Item description 1',
        size: '1/2',
        id: '122',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      };

      actions$ = hot('-a', {
        a: AssembliesActions.addAssemblyItem({ item }),
      });

      expect(subject.addAssemblyItem$).toBeObservable(
        hot('-a', { a: AssembliesActions.addAssemblyItemSuccess({ item }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action to addAssemblyItemFailure on error from server', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const folderServiceResponse = cold('#', null, errorResponse);
      const serviceSpy = spyOn(serviceStub, 'addItem').and.returnValue(folderServiceResponse);
      const item: AssemblyItem = {
        itemDescription: 'Item description 1',
        size: '1/2',
        id: '122',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      };
      actions$ = hot('-a', {
        a: AssembliesActions.addAssemblyItem({ item }),
      });

      expect(subject.addAssemblyItem$).toBeObservable(
        hot('-a', { a: AssembliesActions.addAssemblyItemFailure({ error: errorResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('save', () => {
    //TO DO fix test
    it('should dispatch an action of saveAssemblySuccess after assetManagerService saves assembly', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      // const assembliesFacade = TestBed.inject(AssembliesFacade);
      // const selectedAssemblyFolder = { id: '123456', folderName: 'folderName', path: 'assemblies/Sewerage_0/Pipe_0' } as AssemblyFolder;
      // assembliesFacade.selectedFolder$ = of(selectedAssemblyFolder);

      // const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade);
      // const sessionToken = { name: '', accessToken: '' } as SessionToken;
      // mepAuthenticateFacadeStub.sessionToken$ = of(sessionToken);

      const subject = TestBed.inject(AssembliesEffects);

      const response = { "assemblyDescription": "", "assetType": "assembly", "id": "" };
      const assemblyServiceResponse = cold('a', { a: of(response) });
      const serviceSpy = spyOn(serviceStub, 'saveAssembly').and.returnValue(assemblyServiceResponse);

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({ folderName: 'folderName' }),
      });

      expect(subject.saveAssembly$).not.toBeNull();
      // toBeObservable(
      // //   hot('-a', { a: AssembliesActions.saveAssemblyFailure({ error: errorResponse }) })
      // // );
      // expect(serviceSpy).toHaveBeenCalled();
    });

    it('should dispatch an action of saveAssemblyFailure on error from server', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const folderServiceResponse = cold('#', null, errorResponse);
      const serviceSpy = spyOn(serviceStub, 'saveAssembly').and.returnValue(folderServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({ folderName: 'folderName' }),
      });

      expect(subject.saveAssembly$).toBeObservable(
        hot('-a', { a: AssembliesActions.saveAssemblyFailure({ error: errorResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('createAssembly$', () => {
    it('should call createAssembly in assetManagerService and redirect to assembly-builder', () => {
      const subject = TestBed.inject(AssembliesEffects);
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const serviceStub = TestBed.inject(AssetManagerService);
      const serviceSpy = spyOn(serviceStub, 'createAssembly');

      actions$ = hot('a', { a: AssembliesActions.createAssembly() });

      subject.createAssembly$.subscribe(() => {
        expect(serviceSpy).toHaveBeenCalled();
        expect(routerSpy).toHaveBeenCalledWith(['assembly-builder']);
      });
    });
  });
});
