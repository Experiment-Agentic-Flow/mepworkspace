import { HttpErrorResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { fakeAsync, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Assembly, AssemblyItem } from '@hcworkspace/shared/assemblies/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of, throwError } from 'rxjs';

import { AssembliesConfig } from '../config/assemblies.config';
import { AssembliesService } from '../services/assemblies.service';
import { AssetManagerService } from '../services/assetmanager.service';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesEffects } from './assemblies.effects';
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
  const assetManagerServiceStub = {
    createAssembly: () => {
      return of(undefined);
    },
    saveAssembly: () => {
      return of(undefined);
    },
  };

  beforeEach(fakeAsync(() => {
    const router: Router = {
      navigate: () => {},
    } as any;

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), TranslocoTestingModule, HttpClientTestingModule],
      providers: [
        AssembliesEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: AssetManagerService, useFactory: () => MockService(AssetManagerService, assetManagerServiceStub) },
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
  }));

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

      const item = { id: '123', topazId: '123topazId', metadata };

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
                topazId: '123topazId',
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
          topazId: '122topazId',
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
        topazId: '122topazId',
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
        topazId: '122topazId',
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
    it('should call saveAssembly in assetManagerService and dispatch saveAssemblySuccess action assembly was saved', fakeAsync(() => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const serviceSpy = spyOn(serviceStub, 'saveAssembly').and.returnValue(of(true));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'success');

      actions$ = of(AssembliesActions.saveAssembly({ folderName: 'folderName' }));

      const effect = TestBed.inject(AssembliesEffects);
      const resultData = [];
      effect.saveAssembly$.subscribe((result) => {
        resultData.push(result);
      });

      // should be replace with the assembly returned by save assembly
      const assembly = {
        id: 'idAfterSave',
      } as Assembly;

      expect(resultData[0]).toEqual(AssembliesActions.saveAssemblySuccess({assembly}));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    }));

    it('should call saveAssembly in assetManagerService and dispatch saveAssemblyFailure action on error from server', () => {
      const serviceStub = TestBed.inject(AssetManagerService);

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const error = { message: '404 error', status: 404 };
      const serviceSpy = spyOn(serviceStub, 'saveAssembly').and.returnValue(throwError(error));
      actions$ = of(AssembliesActions.saveAssembly({ folderName: 'folderName' }));

      const effect = TestBed.inject(AssembliesEffects);
      const resultData = [];
      effect.saveAssembly$.subscribe((result) => {
        resultData.push(result);
      });

      expect(resultData[0]).toEqual(AssembliesActions.saveAssemblyFailure({ error }));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('createAssembly$', () => {
    it('should call createAssembly in assetManagerService and redirect to assembly-builder', (done) => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const serviceStub = TestBed.inject(AssetManagerService);
      const serviceSpy = spyOn(serviceStub, 'createAssembly').and.callThrough();

      actions$ = of(AssembliesActions.createAssembly);

      const effect = TestBed.inject(AssembliesEffects);
      effect.createAssembly$.subscribe(() => {
        done();
      });

      expect(serviceSpy).toHaveBeenCalled();
      expect(routerSpy).toHaveBeenCalledWith(['assembly-builder']);
    });
  });

  describe('deleteAssemblyItem', () => {
    it('should dispatch deleteAssemblyItemSuccess on success of delete item', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      spyOn(serviceStub, 'deleteItem').and.callFake(() => {
        return of(true);
      });
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'success');

      actions$ = hot('-a-|', { a: AssembliesActions.deleteAssemblyItem({ id: 'idToDelete' }) });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.deleteAssemblyItem$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.deleteAssemblyItemSuccess({ id: 'idToDelete' }) })
      );
      expect(createToastSpy).toHaveBeenCalledWith('en.assemblies.assemblyDetailsGrid.successDeleteItem');
    });

    it('should dispatch deleteAssemblyItemFailure on failure of delete item', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      spyOn(serviceStub, 'deleteItem').and.callFake(() => {
        return of(false);
      });
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      actions$ = hot('-a-|', { a: AssembliesActions.deleteAssemblyItem({ id: 'idToDelete' }) });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.deleteAssemblyItem$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.deleteAssemblyItemFailure({ error: 'failureDeleteItem' }) })
      );
      expect(createToastSpy).toHaveBeenCalledWith('en.assemblies.assemblyDetailsGrid.failureDeleteItem');
    });

    it('should dispatch deleteAssemblyItemFailure on error', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      spyOn(serviceStub, 'deleteItem').and.returnValue(cold('#', {}, 'error'));
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      actions$ = hot('-a-|', { a: AssembliesActions.deleteAssemblyItem({ id: 'idToDelete' }) });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.deleteAssemblyItem$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.deleteAssemblyItemFailure({ error: 'error' }) })
      );
      expect(createToastSpy).toHaveBeenCalledWith('en.assemblies.assemblyDetailsGrid.failureDeleteItem');
    });
  });
});
