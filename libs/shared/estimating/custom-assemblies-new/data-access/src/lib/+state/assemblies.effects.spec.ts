import { HttpErrorResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import {
  Assembly,
  AssemblyItem,
  CalculationBaseType,
  MeasureType,
  TopazItem,
  ListCategories,
  UiContentList,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, throwError } from 'rxjs';

import { StateService } from '../application-services/state.service';
import { AssembliesConfig } from '../config/assemblies.config';
import { AssembliesService } from '../services/assemblies.service';
import { AssetManagerService } from '../services/assetmanager.service';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesEffects } from './assemblies.effects';
import { AssembliesFacade } from './assemblies.facade';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { CONTENT_LIST_ITEM_RESOLVER } from '@hcworkspace/shared/content/list-management/model';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('AssembliesEffects', () => {
  let actions$: Observable<any>;
  let stateService: StateService;
  let assembliesFacade: AssembliesFacade;
  let assetManagerService: AssetManagerService;

  const assembliesConfig: AssembliesConfig = <any>{
    connectURI: 'https://assemblies.service',
  };
  const mepAuthenticateFacadeStub = <MepAuthenticateFacade>{
    sessionToken$: of({ name: 'sessionTokenName', accessToken: 'accessToken' }),
  };

  const mockCategories : ListCategories = {
    industry: DiscriminatorIndustry.Electrical,
    region: 'dummyRegion',
    rootIdentifier: 'dummyRootIdentifier',
  };

  beforeEach(() => {
    stateService = MockService(StateService);

    assembliesFacade = MockService(AssembliesFacade);

    assembliesFacade.selectedList$ = EMPTY;
    assembliesFacade.selectedAssembly$ = EMPTY;
    assembliesFacade.expandedListsKeys$ = EMPTY;

    assetManagerService = MockService(AssetManagerService);

    const router: Router = {
      navigate: () => { },
    } as any;

    const resolverMock = { scope: '', resolveItem: () => of() };

    TestBed.configureTestingModule({
      imports: [
          HttpClientTestingModule,         
          TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        AssembliesEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: AssetManagerService, useValue: assetManagerService },
        { provide: AssembliesService, useFactory: () => MockService(AssembliesService) },
        { provide: ContentListManagementService, useFactory: () => MockService(ContentListManagementService) },
        { provide: CONTENT_LIST_ITEM_RESOLVER, useFactory: () => [resolverMock] },
        { provide: MepToastService, useValue: MockService(MepToastService) },
        { provide: AssembliesConfig, useFactory: () => assembliesConfig },
        { provide: Router, useFactory: () => router },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => MockService(MepAuthenticateFacade, mepAuthenticateFacadeStub),
        },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        {
          provide: StateService,
          useValue: stateService,
        },
      ],
    });
  });

  describe('loadLists$', () => {
    it('should dispatch an action to loadListsSuccess after success retrieving lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(AssembliesEffects);
      const listsResponse = of([
        {
          id: '123',
          description: 'List',
        },
        {
          id: '1234',
          description: 'List1',
        },
      ]);

      const listServiceResponse = cold('a', { a: listsResponse });
      const serviceSpy = jest.spyOn(serviceStub, 'loadLists').mockReturnValue(listServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.loadLists({
          categories: mockCategories,
          parentListId: '123',
        }),
      });

      expect(subject.loadLists$).toSatisfyOnFlush(() => {
        expect(subject.loadLists$).toBeObservable(
          hot('-a', { a: AssembliesActions.loadListsSuccess({ lists: <any>listsResponse }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to loadListsSuccess after success retrieving root level lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(AssembliesEffects);
      const listsResponse = of([
        {
          id: '123',
          path: 'List',
        },
        {
          id: '1234',
          path: 'List1',
        },
      ]);

      const listServiceResponse = cold('a', { a: listsResponse });
      const serviceSpy = jest.spyOn(serviceStub, 'loadLists').mockReturnValue(listServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.loadLists({
          categories: mockCategories,
          parentListId: null,
        }),
      });

      expect(subject.loadLists$).toSatisfyOnFlush(() => {
        expect(subject.loadLists$).toBeObservable(
          hot('-a', { a: AssembliesActions.loadListsSuccess({ lists: <any>listsResponse }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to loadListsFailure when there has been error retrieving lists', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listServiceResponse = cold('#', null, errorResponse);
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(listServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.loadLists({
          categories: mockCategories,
          parentListId: '123',
        }),
      });

      expect(subject.loadLists$).toBeObservable(
        hot('-a', { a: AssembliesActions.loadListsFailure({ error: errorResponse }) })
      );
    });
  });

  describe('createList$', () => {
    it('should dispatch an action to createListSuccess after success creating list', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(AssembliesEffects);
      const listsResponse = of({ id: '123', path: 'List' });
      const mockContentList = { 
        description: 'List',
        parentListId: '456',
      } as any;

      const listServiceResponse = cold('a', { a: listsResponse });
      const serviceSpy = jest.spyOn(serviceStub, 'addContentList').mockReturnValue(listServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.createList( {
          categories: mockCategories, 
          contentList: mockContentList
        }),
      });

      expect(subject.createList$).toSatisfyOnFlush(() => {
        expect(subject.createList$).toBeObservable(
          hot('-a', { a: AssembliesActions.createListSuccess({ categories: mockCategories, newList: <any>listsResponse }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    // it('should dispatch an action to createListFailure when there has been error creating list', () => {
    //   const serviceStub = TestBed.inject(AssembliesService);
    //   const subject = TestBed.inject(AssembliesEffects);
    //   const errorResponse = new HttpErrorResponse({
    //     error: '404 error',
    //     status: 404,
    //     statusText: 'Not Found',
    //   });

    //   const listServiceResponse = cold('#', null, errorResponse);
    //   jest.spyOn(serviceStub, 'addNewList').mockReturnValue(listServiceResponse);
    //   actions$ = hot('-a', {
    //     a: AssembliesActions.createList({
    //       newListName: 'new',
    //       parentListId: null,
    //     }),
    //   });

    //   expect(subject.createList$).toBeObservable(
    //     hot('-a', { a: AssembliesActions.createListFailure({ error: errorResponse }) })
    //   );
    // });
  });

  // describe('createListSuccess$', () => {
  //   it(`should dispatch addExpandedListKey action when newList.parentId is not rootList`, () => {
  //     assembliesFacade.selectedRootListId$ = of('rootListId');

  //     const subject = TestBed.inject(AssembliesEffects);

  //     actions$ = hot('-a', {
  //       a: AssembliesActions.createListSuccess({
  //         newList: {
  //           id: '1',
  //           parentId: 'parentId',
  //         } as AssemblyList,
  //       }),
  //     });

  //     expect(subject.createListSuccess$).toBeObservable(
  //       cold('-b', { b: AssembliesActions.addExpandedListKey({ listKey: 'parentId' }) })
  //     );
  //   });

  //   it(`should not dispatch addExpandedListKey action when newList.parentId is rootList`, () => {
  //     assembliesFacade.selectedRootListId$ = of('rootListId');

  //     const subject = TestBed.inject(AssembliesEffects);

  //     actions$ = hot('-a', {
  //       a: AssembliesActions.createListSuccess({
  //         newList: {
  //           id: '1',
  //           parentId: 'rootListId',
  //         } as AssemblyList,
  //       }),
  //     });

  //     expect(subject.createListSuccess$).toBeObservable(cold('--'));
  //   });
  // });

  // describe('editList$', () => {
  //   it('should dispatch an action to editListSuccess when list was edited', () => {
  //     const serviceStub = TestBed.inject(AssembliesService);
  //     const subject = TestBed.inject(AssembliesEffects);
  //     const editResponse = of({ id: '123', path: 'assemblies/New', parentId: 'id' });
  //     const assemblyList = { id: '123', path: 'assemblies/List1', parentId: 'id' } as AssemblyList;

  //     const listServiceResponse = cold('a', { a: editResponse });
  //     const serviceSpy = jest.spyOn(serviceStub, 'editList').mockReturnValue(listServiceResponse);
  //     actions$ = hot('-a', {
  //       a: AssembliesActions.editList({ selectedList: assemblyList, newListName: 'New' }),
  //     });

  //     expect(subject.editList$).toSatisfyOnFlush(() => {
  //       expect(subject.editList$).toBeObservable(
  //         hot('-a', { a: AssembliesActions.editListSuccess({ editedList: <any>editResponse }) })
  //       );
  //       expect(serviceSpy).toHaveBeenCalled();
  //     });
  //   });

  //   it('should dispatch an action to editListFailure on error from server', () => {
  //     const serviceStub = TestBed.inject(AssembliesService);
  //     const subject = TestBed.inject(AssembliesEffects);
  //     const errorResponse = new HttpErrorResponse({
  //       error: '404 error',
  //       status: 404,
  //       statusText: 'Not Found',
  //     });
  //     const assemblyList = { id: '123', path: 'assemblies/List1', parentId: 'id' } as AssemblyList;

  //     const listServiceResponse = cold('#', null, errorResponse);
  //     const serviceSpy = jest.spyOn(serviceStub, 'editList').mockReturnValue(listServiceResponse);
  //     actions$ = hot('-a', {
  //       a: AssembliesActions.editList({ selectedList: assemblyList, newListName: 'New' }),
  //     });

  //     expect(subject.editList$).toSatisfyOnFlush(() => {
  //       expect(subject.editList$).toBeObservable(
  //         hot('-a', { a: AssembliesActions.editListFailure({ error: errorResponse }) })
  //       );
  //       expect(serviceSpy).toHaveBeenCalled();
  //     });
  //   });
  // });

  describe('deleteList$', () => {
    it('should dispatch an action to deleteListSuccess after list was deleted', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(AssembliesEffects);
      const deleteResponse = of(true);

      const listServiceResponse = cold('a', { a: deleteResponse });
      const serviceSpy = jest.spyOn(serviceStub, 'deleteList').mockReturnValue(listServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.deleteList({ listId: '456' }),
      });

      expect(subject.deleteList$).toSatisfyOnFlush(() => {
        expect(subject.deleteList$).toBeObservable(
          hot('-a', { a: AssembliesActions.deleteListSuccess({ listId: '456' }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to deleteListFailure on error from server', () => {
      const serviceStub = TestBed.inject(ContentListManagementService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listServiceResponse = cold('#', null, errorResponse);
      const serviceSpy = jest.spyOn(serviceStub, 'deleteList').mockReturnValue(listServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.deleteList({ listId: '456' }),
      });

      expect(subject.deleteList$).toSatisfyOnFlush(() => {
        expect(subject.deleteList$).toBeObservable(
          hot('-a', { a: AssembliesActions.deleteListFailure({ error: errorResponse }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });
  });

  describe('loadAssemblyItems$', () => {
    it('should dispatch an action to loadAssemblyItemsSuccess after load assembly items', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const subject = TestBed.inject(AssembliesEffects);

      const item: AssemblyItem = { id: '123', topazId: '123topazId', quantity: 1, base: CalculationBaseType.Count };

      const response = cold('a', { a: [item] });
      const serviceSpy = jest.spyOn(serviceStub, 'openAssembly').mockReturnValue(response);
      actions$ = hot('-a', {
        a: AssembliesActions.loadAssemblyItems({ selectedAssemblyId: 'id' }),
      });

    expect(subject.loadAssemblyItems$).toSatisfyOnFlush(() => {
        expect(subject.loadAssemblyItems$).toBeObservable(
          hot('-a', {
            a: AssembliesActions.loadAssemblyItemsSuccess(),
          })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to loadAssemblyItemsFailure on error from server', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const response = cold('#', null, errorResponse);
      const serviceSpy = jest.spyOn(serviceStub, 'openAssembly').mockReturnValue(response);
      actions$ = hot('-a', {
        a: AssembliesActions.loadAssemblyItems({ selectedAssemblyId: 'id' }),
      });

      expect(subject.loadAssemblyItems$).toSatisfyOnFlush(() => {
        expect(subject.loadAssemblyItems$).toBeObservable(
          hot('-a', { a: AssembliesActions.loadAssemblyItemsFailure({ error: errorResponse }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });
  });

  describe('loadAssemblyItemsSuccess$', () => {
    it('should redirect to assembly-builder', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      actions$ = hot('-a-|', { a: AssembliesActions.loadAssemblyItemsSuccess() });

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.loadAssemblyItemsSuccess$).toSatisfyOnFlush(() => {
        expect(effect.loadAssemblyItemsSuccess$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.loadAssemblyItemsSuccess() })
        );

        expect(routerSpy).toHaveBeenCalledWith(['assembly-builder']);
      });
    });
  });

  describe('addAssemblyItemIn3D$', () => {
    it('should dispatch an action to addAssemblyItemIn3DSuccess after added item ', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const serviceSpy = jest.spyOn(serviceStub, 'addItem').mockReturnValue(of(true));
      const item: TopazItem = {
        itemDescription: 'Item description 1',
        size: '1/2',
        id: '122',
        price: 250,
        labor: 12,
        priceUnit: 1,
        laborUnit: 10,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      };

      actions$ = hot('-a', {
        a: AssembliesActions.addAssemblyItemIn3D({ item }),
      });

      expect(subject.addAssemblyItemIn3D$).toSatisfyOnFlush(() => {
        expect(subject.addAssemblyItemIn3D$).toBeObservable(
          hot('-a', { a: AssembliesActions.addAssemblyItemIn3DSuccess() })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to addAssemblyItemIn3DFailure on error from server', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const response = cold('#', null, errorResponse);
      const serviceSpy = jest.spyOn(serviceStub, 'addItem').mockReturnValue(response);
      const item: TopazItem = {
        itemDescription: 'Item description 1',
        size: '1/2',
        id: '122',
        price: 250,
        labor: 12,
        priceUnit: 1,
        laborUnit: 10,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      };
      actions$ = hot('-a', {
        a: AssembliesActions.addAssemblyItemIn3D({ item }),
      });

      expect(subject.addAssemblyItemIn3D$).toSatisfyOnFlush(() => {
        expect(subject.addAssemblyItemIn3D$).toBeObservable(
          hot('-a', { a: AssembliesActions.addAssemblyItemIn3DFailure({ error: errorResponse }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });
  });

  describe('save', () => {
    it('should call saveAssembly in assetManagerService and dispatch saveAssemblySuccess action assembly was saved', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const serviceSpy = jest.spyOn(serviceStub, 'saveAssembly').mockReturnValue(of({ id: '1' } as Assembly));

      const toastServiceStub = TestBed.inject(MepToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'success');

      assembliesFacade.selectedList$ = of({ id: 'listId' } as UiContentList);
      assembliesFacade.selectedAssembly$ = of({ path: 'parentList/fileName' } as Assembly);

      actions$ = hot('a', { a: AssembliesActions.saveAssembly({ name: 'assemblyName' }) });

      const effect = TestBed.inject(AssembliesEffects);
      const assembly = {
        id: '1',
      } as Assembly;

      expect(effect.saveAssembly$).toSatisfyOnFlush(() => {
        expect(effect.saveAssembly$).toBeObservable(hot('a', { a: AssembliesActions.saveAssemblySuccess({ assembly }) }));

        expect(serviceSpy).toHaveBeenCalledTimes(1);
        expect(serviceSpy).toHaveBeenCalledWith(
          'assemblyName',
          'listId',
          'sessionTokenName',
          'accessToken',
          'fileName'
        );
        expect(createToastSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should call saveAssembly in assetManagerService and dispatch saveAssemblyFailure action on error from server', () => {
      const serviceStub = TestBed.inject(AssetManagerService);

      const toastServiceStub = TestBed.inject(MepToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      assembliesFacade.selectedList$ = of({ id: 'listId' } as UiContentList);
      assembliesFacade.selectedAssembly$ = of({ path: 'parentList/fileName' } as Assembly);

      const error = { message: '404 error', status: 404 };
      const serviceSpy = jest.spyOn(serviceStub, 'saveAssembly').mockReturnValue(throwError(error));
      actions$ = of(AssembliesActions.saveAssembly({ name: 'assemblyName' }));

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
    it('should dispatch createAssemblySuccess on success and call service to createAssembly', () => {
      const serviceSpy = jest.spyOn(assetManagerService, 'createAssembly').mockReturnValue(of(true));

      actions$ = hot('-a-|', { a: AssembliesActions.createAssembly });

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.createAssembly$).toSatisfyOnFlush(() => {
        expect(effect.createAssembly$).toBeObservable(hot('-a-|', { a: AssembliesActions.createAssemblySuccess() }));
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch createAssemblyFailure on error', () => {
      jest.spyOn(assetManagerService, 'createAssembly').mockReturnValue(cold('#', {}, 'error'));

      actions$ = hot('-a-|', { a: AssembliesActions.createAssembly() });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.createAssembly$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.createAssemblyFailure({ error: 'error' }) })
      );
    });
  });

  describe('createAssemblySuccess$', () => {
    it('should redirect to assembly-builder', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      actions$ = hot('-a-|', { a: AssembliesActions.createAssemblySuccess() });

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.createAssemblySuccess$).toSatisfyOnFlush(() => {
        expect(effect.createAssemblySuccess$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.createAssemblySuccess() })
        );

        expect(routerSpy).toHaveBeenCalledWith(['assembly-builder']);
      });
    });
  });

  describe('deleteAssemblyItem', () => {
    it('should dispatch deleteAssemblyItemSuccess on success of delete item', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      jest.spyOn(serviceStub, 'deleteItem').mockReturnValue(of(true));
      const toastServiceStub = TestBed.inject(MepToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'success');

      actions$ = hot('-a-|', { a: AssembliesActions.deleteAssemblyItem({ id: 'idToDelete' }) });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.deleteAssemblyItem$).toSatisfyOnFlush(() => {
        expect(effect.deleteAssemblyItem$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.deleteAssemblyItemIn3DSuccess({ id: 'idToDelete' }) })
        );
        expect(createToastSpy).toHaveBeenCalledWith('assemblies.assemblyDetailsGrid.successDeleteItem');
      });
    });

    it('should dispatch deleteAssemblyItemFailure on error', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      jest.spyOn(serviceStub, 'deleteItem').mockReturnValue(cold('#', {}, 'error'));
      const toastServiceStub = TestBed.inject(MepToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      actions$ = hot('-a-|', { a: AssembliesActions.deleteAssemblyItem({ id: 'idToDelete' }) });

      const effect = TestBed.inject(AssembliesEffects);
      
      expect(effect.deleteAssemblyItem$).toSatisfyOnFlush(() => {
        expect(effect.deleteAssemblyItem$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.deleteAssemblyItemFailure({ error: 'error' }) })
        );
        expect(createToastSpy).toHaveBeenCalledWith('assemblies.assemblyDetailsGrid.failureDeleteItem');
      });
    });
  });

  describe('searchForTopazItems', () => {
    [MeasureType.Count, MeasureType.Length].forEach(measureType => {
      it('should dispatch addTopazItem on success of Search For Topaz Items WITHOUT MATERIA 3D if NO MATERIA found in source ', () => {
        const topazItems = [
          {
            componentId: '1',
            product: {
              name: 'Stud (Wedge) Anchor - Plated Steel',
              manufacturerName: 'Powers Fasteners',
              class: 'Anchors',
              line: 'Plated Steel Anchors',
              type: 'Wedge Anchor',
            },
            componentName: '3/8-16 x 2-1/4"',
            attributes: { measureType: measureType, material: 'Steel' },
            references: { catalogNumber: '7410SD1', internalSources: ['buildingData'] } as any,
            componentGroup: 'Hardware',
            contributors: [
              { provider: 'accubid', data: { accubidLabor: 30, uomQuantity: 3 } },
              { provider: 'traser', data: {}, pricing: { list: 20.2, uomQuantity: 2, currencyCode: 'USD' } },
            ],
          },
        ] as DiscoveryItemResponse[];

        const topazItem = {
          id: '1',
          itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
          size: '3/8-16 x 2-1/4"',
          price: 20.2,
          labor: 30,
          priceUnit: 2,
          laborUnit: 3,
          measureType: measureType,
          hasMateria3DImage: false,
        } as TopazItem;

        stateService.getItemsDetails = jest.fn().mockReturnValue(of(topazItems));

        actions$ = hot('-a-|', { a: AssembliesActions.searchForTopazItems({ topazIds: ['1'] }) });

        const effect = TestBed.inject(AssembliesEffects);
        expect(effect.searchForTopazItems$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.addTopazItem({ topazItems: [topazItem] }) })
        );
      });
    });

    it('should dispatch addTopazItem on success of Search For Topaz Items WITH MATERIA 3D when materia was found in source ', () => {
      const topazItems = [
        {
          componentId: '1',
          product: {
            name: 'Stud (Wedge) Anchor - Plated Steel',
            manufacturerName: 'Powers Fasteners',
            class: 'Anchors',
            line: 'Plated Steel Anchors',
            type: 'Wedge Anchor',
          },
          componentName: '3/8-16 x 2-1/4"',
          attributes: { measureType: MeasureType.Count, material: 'Steel' },
          references: { catalogNumber: '7410SD1', internalSources: ['buildingData'] } as any,
          componentGroup: 'Hardware',
          contributors: [
            { provider: 'accubid', data: { accubidLabor: 30, uomQuantity: 3 } },
            { provider: 'traser', data: {}, pricing: { list: 20.2, uomQuantity: 2, currencyCode: 'USD' } },
            { provider: 'materia' },
          ],
        },
      ] as DiscoveryItemResponse[];

      const topazItem = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: '3/8-16 x 2-1/4"',
        price: 20.2,
        labor: 30,
        priceUnit: 2,
        laborUnit: 3,
        measureType: MeasureType.Count,
        hasMateria3DImage: true,
      } as TopazItem;

      stateService.getItemsDetails = jest.fn().mockReturnValue(of(topazItems));

      actions$ = hot('-a-|', { a: AssembliesActions.searchForTopazItems({ topazIds: ['1'] }) });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForTopazItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addTopazItem({ topazItems: [topazItem] }) })
      );
    });

    it('should dispatch addTopazItem with default values on success of Search For Topaz Items if these are missing', () => {
      const topazItems = [
        {
          componentId: '1',
          product: {
            name: 'Stud (Wedge) Anchor - Plated Steel',
            manufacturerName: 'Powers Fasteners',
            class: 'Anchors',
            line: 'Plated Steel Anchors',
            type: 'Wedge Anchor',
          },
          componentName: undefined,
          attributes: { measureType: MeasureType.Count, material: 'Steel' },
          references: { catalogNumber: '7410SD1' } as any,
          componentGroup: 'Hardware',
          contributors: [
            { provider: 'accubid', data: { uomQuantity: 3 } },
            { provider: 'traser', data: {}, pricing: { uomQuantity: 2 } },
          ],
        },
      ] as DiscoveryItemResponse[];

      const topazItem = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: 'No Size',
        price: 0,
        labor: 0,
        priceUnit: 2,
        laborUnit: 3,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      } as TopazItem;

      stateService.getItemsDetails = jest.fn().mockReturnValue(of(topazItems));

      actions$ = hot('-a-|', { a: AssembliesActions.searchForTopazItems({ topazIds: ['1'] }) });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForTopazItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addTopazItem({ topazItems: [topazItem] }) })
      );
    });

    it('should dispatch addTopazItem on success with laborUnit taken from priceQuantity if no labor and laborQuantity exist', () => {
      const topazItems = [
        {
          componentId: '1',
          product: {
            name: 'Stud (Wedge) Anchor - Plated Steel',
            manufacturerName: 'Powers Fasteners',
            class: 'Anchors',
            line: 'Plated Steel Anchors',
            type: 'Wedge Anchor',
          },
          componentName: '3/8-16 x 2-1/4"',
          attributes: { measureType: MeasureType.Count, material: 'Steel' },
          references: { catalogNumber: '7410SD1', internalSources: [] } as any,
          componentGroup: 'Hardware',
          contributors: [
            { provider: 'accubid', data: { } },
            { provider: 'traser', data: {}, pricing: { list: 20.2, uomQuantity: 2, currencyCode: 'USD' } },
          ],
        },
      ] as DiscoveryItemResponse[];

      const topazItem = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: '3/8-16 x 2-1/4"',
        price: 20.2,
        labor: 0,
        priceUnit: 2,
        laborUnit: 2,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      } as TopazItem;

      stateService.getItemsDetails = jest.fn().mockReturnValue(of(topazItems));

      actions$ = hot('-a-|', { a: AssembliesActions.searchForTopazItems({ topazIds: ['1'] }) });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForTopazItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addTopazItem({ topazItems: [topazItem] }) })
      );
    });

    it('should dispatch addTopazItem on success with priceUnit taken from the laborQuantity when no price and priceQuantity exists', () => {
      const topazItems = [
        {
          componentId: '1',
          product: {
            name: 'Stud (Wedge) Anchor - Plated Steel',
            manufacturerName: 'Powers Fasteners',
            class: 'Anchors',
            line: 'Plated Steel Anchors',
            type: 'Wedge Anchor',
          },
          componentName: '3/8-16 x 2-1/4"',
          attributes: { measureType: MeasureType.Count, material: 'Steel' },
          references: { catalogNumber: '7410SD1', internalSources: [] } as any,
          componentGroup: 'Hardware',
          contributors: [
            { provider: 'accubid', data: { accubidLabor: 30, uomQuantity: 3 } },
            {
              provider: 'traser',
              data: {},
              pricing: { currencyCode: 'USD' },
            },
          ],
        },
      ] as DiscoveryItemResponse[];

      const topazItem = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: '3/8-16 x 2-1/4"',
        price: 0,
        labor: 30,
        priceUnit: 3,
        laborUnit: 3,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      } as TopazItem;

      stateService.getItemsDetails = jest.fn().mockReturnValue(of(topazItems));

      actions$ = hot('-a-|', { a: AssembliesActions.searchForTopazItems({ topazIds: ['1'] }) });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForTopazItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addTopazItem({ topazItems: [topazItem] }) })
      );
    });

    it('should dispatch addTopazItem on success of Search For Topaz Items with priceUnit and laborUnit default to 1 if no priceQuantity and laborQuantity in source ', () => {
      const topazItems = [
        {
          componentId: '1',
          product: {
            name: 'Stud (Wedge) Anchor - Plated Steel',
            manufacturerName: 'Powers Fasteners',
            class: 'Anchors',
            line: 'Plated Steel Anchors',
            type: 'Wedge Anchor',
          },
          componentName: '3/8-16 x 2-1/4"',
          attributes: { measureType: MeasureType.Count, material: 'Steel' },
          references: { catalogNumber: '7410SD1', internalSources: [] } as any,
          componentGroup: 'Hardware',
          contributors: [
            { provider: 'accubid', data: { accubidLabor: 30, } },
            { provider: 'traser', data: {}, pricing: { list: 20.2, currencyCode: 'USD' } },
          ],
        },
      ] as DiscoveryItemResponse[];

      const topazItem = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: '3/8-16 x 2-1/4"',
        price: 20.2,
        labor: 30,
        priceUnit: 1,
        laborUnit: 1,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      } as TopazItem;

      stateService.getItemsDetails = jest.fn().mockReturnValue(of(topazItems));

      actions$ = hot('-a-|', { a: AssembliesActions.searchForTopazItems({ topazIds: ['1'] }) });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForTopazItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addTopazItem({ topazItems: [topazItem] }) })
      );
    });

    it('should dispatch addTopazItem on success of Search For Topaz Items with priceUnit and laborUnit default to 1 if no contributors ', () => {
      const topazItems = [
        {
          componentId: '1',
          product: {
            name: 'Stud (Wedge) Anchor - Plated Steel',
            manufacturerName: 'Powers Fasteners',
            class: 'Anchors',
            line: 'Plated Steel Anchors',
            type: 'Wedge Anchor',
          },
          componentName: '3/8-16 x 2-1/4"',
          attributes: { measureType: MeasureType.Count, material: 'Steel' },
          references: { catalogNumber: '7410SD1', internalSources: [] } as any,
          componentGroup: 'Hardware',
        },
      ] as DiscoveryItemResponse[];

      const topazItem = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: '3/8-16 x 2-1/4"',
        price: 0,
        labor: 0,
        priceUnit: 1,
        laborUnit: 1,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      } as TopazItem;

      stateService.getItemsDetails = jest.fn().mockReturnValue(of(topazItems));

      actions$ = hot('-a-|', { a: AssembliesActions.searchForTopazItems({ topazIds: ['1'] }) });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForTopazItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addTopazItem({ topazItems: [topazItem] }) })
      );
    });

    it('should dispatch searchForTopazItemsFailure on error', () => {
      stateService.getItemsDetails = jest.fn().mockReturnValue(cold('#', {}, 'error'));
      actions$ = hot('-a-|', { a: AssembliesActions.searchForTopazItems({ topazIds: ['1'] }) });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForTopazItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.searchForTopazItemsFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateAssemblyItemIn3D', () => {
    it('should dispatch an action to updateAssemblyItemIn3DSuccess after update item ', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const serviceSpy = jest.spyOn(serviceStub, 'updateItem').mockReturnValue(of(true));

      actions$ = hot('-a', {
        a: AssembliesActions.updateAssemblyItemIn3D({ id: '1', measureType: MeasureType.Count, quantity: 10 }),
      });

      expect(subject.updateAssemblyItemIn3D$).toSatisfyOnFlush(() => {
        expect(subject.updateAssemblyItemIn3D$).toBeObservable(
          hot('-a', { a: AssembliesActions.updateAssemblyItemIn3DSuccess() })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to addAssemblyItemIn3DFailure on error from server', () => {
      const serviceStub = TestBed.inject(AssetManagerService);
      const subject = TestBed.inject(AssembliesEffects);

      const serviceSpy = jest.spyOn(serviceStub, 'updateItem').mockReturnValue(cold('#', {}, 'error'));
      actions$ = hot('-a', {
        a: AssembliesActions.updateAssemblyItemIn3D({ id: '1', measureType: MeasureType.Count, quantity: 10 }),
      });

      expect(subject.updateAssemblyItemIn3D$).toSatisfyOnFlush(() => {
        expect(subject.updateAssemblyItemIn3D$).toBeObservable(
          hot('-a', { a: AssembliesActions.updateAssemblyItem3DFailure({ error: 'error' }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });
  });

  describe('moveAssembly', () => {
    it('should dispatch an action to moveAssemblySuccess after move assembly to other location', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const serviceSpy = jest.spyOn(serviceStub, 'moveAssembly').mockReturnValue(of(200));

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'success');

      const subject = TestBed.inject(AssembliesEffects);

      actions$ = hot('-a', {
        a: AssembliesActions.moveAssembly({
          assemblyId: 'id',
          destinationListId: 'listId',
        }),
      });

      expect(subject.moveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.moveAssembly$).toBeObservable(
          hot('-a', {
            a: AssembliesActions.moveAssemblySuccess({ assemblyId: 'id' }),
          })
        );
        expect(serviceSpy).toHaveBeenCalledWith('id', 'listId');
        expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.assemblyMovedSuccess');
      });
    });

    it('should dispatch an action to updateAssemblyLocationFailure on error from server', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const serviceSpy = jest.spyOn(serviceStub, 'moveAssembly').mockReturnValue(cold('#', {}, 'error'));

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const subject = TestBed.inject(AssembliesEffects);

      actions$ = hot('-a', {
        a: AssembliesActions.moveAssembly({
          assemblyId: 'id',
          destinationListId: 'listId',
        }),
      });

      expect(subject.moveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.moveAssembly$).toBeObservable(hot('-a', { a: AssembliesActions.moveAssemblyFailure() }));
        expect(serviceSpy).toHaveBeenCalled();
        expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.assemblyMovedFailure');
      });
    });
  });

  // describe('moveList', () => {
  //   it('should dispatch an action to moveListSuccess after list was moved to other location', () => {
  //     const serviceStub = TestBed.inject(AssembliesService);
  //     const returnedList = {
  //       id: '1',
  //       parentId: 'parentId',
  //     } as AssemblyList;
  //     const serviceSpy = jest.spyOn(serviceStub, 'moveList').mockReturnValue(of(returnedList));

  //     const toastServiceStub = TestBed.inject(MepToastService);
  //     const toastSpy = jest.spyOn(toastServiceStub, 'success');

  //     const subject = TestBed.inject(AssembliesEffects);

  //     actions$ = hot('-a', {
  //       a: AssembliesActions.moveList({
  //         listId: 'id',
  //         listName: 'name',
  //         destinationListId: 'listId',
  //       }),
  //     });

  //     expect(subject.moveList$).toSatisfyOnFlush(() => {
  //       expect(subject.moveList$).toBeObservable(
  //         hot('-a', {
  //           a: AssembliesActions.moveListSuccess({ movedList: returnedList }),
  //         })
  //       );
  //       expect(serviceSpy).toHaveBeenCalledWith('id', 'name', 'listId');
  //       expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.listMovedSuccess');
  //     });
  //   });

  //   it('should dispatch an action to moveListFailure after move list to other location has failed due to error from server', () => {
  //     const serviceStub = TestBed.inject(AssembliesService);
  //     const serviceSpy = jest.spyOn(serviceStub, 'moveList').mockReturnValue(cold('#', {}, 'error'));

  //     const toastServiceStub = TestBed.inject(MepToastService);
  //     const toastSpy = jest.spyOn(toastServiceStub, 'error');
  //     const subject = TestBed.inject(AssembliesEffects);

  //     actions$ = hot('-a', {
  //       a: AssembliesActions.moveList({
  //         listId: 'id',
  //         listName: 'name',
  //         destinationListId: 'listId',
  //       }),
  //     });

  //     expect(subject.moveList$).toSatisfyOnFlush(() => {
  //       expect(subject.moveList$).toBeObservable(hot('-a', { a: AssembliesActions.moveListFailure() }));
  //       expect(serviceSpy).toHaveBeenCalled();
  //       expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.listMovedFailure');
  //     });
  //   });
  // });

  // describe('moveListSuccess$', () => {
  //   it(`should dispatch addExpandedListKey action when movedList.parentId is not rootList and it's not in expandedListsKeys list`, () => {
  //     assembliesFacade.expandedListsKeys$ = of(['listId']);
  //     assembliesFacade.selectedRootListId$ = of('rootListId');

  //     const subject = TestBed.inject(AssembliesEffects);

  //     actions$ = hot('-a', {
  //       a: AssembliesActions.moveListSuccess({
  //         movedList: {
  //           id: '1',
  //           parentId: 'parentId',
  //         } as AssemblyList,
  //       }),
  //     });

  //     expect(subject.moveListSuccess$).toBeObservable(
  //       cold('-b', { b: AssembliesActions.addExpandedListKey({ listKey: 'parentId' }) })
  //     );
  //   });
  // });

  describe('clearInMemoryDatabase$', () => {
    it('should dispatch clearInMemoryDatabaseSuccess on success and call service to clearInMemoryDatabase', () => {
      const serviceSpy = jest.spyOn(assetManagerService, 'clearInMemoryDatabase').mockReturnValue(of(true));

      actions$ = hot('-a-|', { a: AssembliesActions.clearInMemoryDatabase });

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.clearInMemoryDatabase$).toSatisfyOnFlush(() => {
        expect(effect.clearInMemoryDatabase$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.clearInMemoryDatabaseSuccess() })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch clearInMemoryDatabaseFailure on error', () => {
      jest.spyOn(assetManagerService, 'clearInMemoryDatabase').mockReturnValue(cold('#', {}, 'error'));

      actions$ = hot('-a-|', { a: AssembliesActions.clearInMemoryDatabase() });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.clearInMemoryDatabase$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.clearInMemoryDatabaseFailure({ error: 'error' }) })
      );
    });
  });

  // describe('getRootLists$', () => {
  //   it('should dispatch getRootListsSuccess on success and call service to getRootLists', () => {
  //     const assembliesService = TestBed.inject(AssembliesService);

  //     const listsResponse = [
  //       {
  //         id: '123',
  //         path: 'List',
  //       },
  //       {
  //         id: '1234',
  //         path: 'List1',
  //       },
  //     ] as AssemblyList[];

  //     const serviceSpy = jest.spyOn(assembliesService, 'getRootLists').mockReturnValue(of(listsResponse));

  //     actions$ = hot('-a-|', { a: AssembliesActions.getRootLists() });

  //     const effect = TestBed.inject(AssembliesEffects);

  //     expect(effect.getRootLists$).toSatisfyOnFlush(() => {
  //       expect(effect.getRootLists$).toBeObservable(
  //         hot('-a-|', { a: AssembliesActions.getRootListsSuccess({ lists: listsResponse }) })
  //       );
  //       expect(serviceSpy).toHaveBeenCalled();
  //     });
  //   });

  //   it('should dispatch getRootListsSuccess on falsy service response', () => {
  //     const assembliesService = TestBed.inject(AssembliesService);
  //     jest.spyOn(assembliesService, 'getRootLists').mockReturnValue(of([]));

  //     actions$ = hot('-a-|', { a: AssembliesActions.getRootLists() });

  //     const effect = TestBed.inject(AssembliesEffects);
  //     expect(effect.getRootLists$).toBeObservable(
  //       hot('-a-|', { a: AssembliesActions.getRootListsSuccess({ lists: [] }) })
  //     );
  //   });

  //   it('should dispatch getRootListsFailure on error', () => {
  //     const toastServiceStub = TestBed.inject(MepToastService);
  //     const createToastSpy = jest.spyOn(toastServiceStub, 'error');

  //     const assembliesService = TestBed.inject(AssembliesService);
  //     jest.spyOn(assembliesService, 'getRootLists').mockReturnValue(cold('#', {}, 'error'));

  //     actions$ = hot('-a-|', { a: AssembliesActions.getRootLists() });

  //     const effect = TestBed.inject(AssembliesEffects);

  //     expect(effect.getRootLists$).toSatisfyOnFlush(() => {
  //       expect(effect.getRootLists$).toBeObservable(
  //         hot('-a-|', { a: AssembliesActions.getRootListsFailure({ error: 'error' }) })
  //       );
  //       expect(createToastSpy).toHaveBeenCalledTimes(1);
  //     });
  //   });
  // });

  describe('loadAssembly$', () => {
    it('should dispatch an action to loadAssembliesSuccess after success retrieving assemblies', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const assembliesResponse = of([
        {
          id: '854925',
          assetName: 'Asset',
          createdDate: '10.02.2023',
          createdBy: 'Anonymous',
          modifiedBy: 'Anonymous',
          path: 'Electrical/sub/path',
        },
        {
          id: '466752',
          assetName: 'Asset Creation ',
          createdDate: '09.02.2023',
          createdBy: 'The Mouse',
          modifiedDate: '09.02.2023',
          modifiedBy: 'The Mouse',
          path: 'Electrical/Dimmer/List',
        },
      ]);
      const serviceResponse = cold('a', { a: assembliesResponse });
      const serviceSpy = jest.spyOn(serviceStub, 'getAssemblies').mockReturnValue(serviceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.loadAssemblies({
          listId: null,
        }),
      });

      expect(subject.loadAssemblies$).toSatisfyOnFlush(() => {
        expect(subject.loadAssemblies$).toBeObservable(
          hot('-a', { a: AssembliesActions.loadAssembliesSuccess({ assemblies: <any>assembliesResponse }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to loadAssembliesFailure when there has been error retrieving assemblies', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const serviceResponse = cold('#', null, errorResponse);
      jest.spyOn(serviceStub, 'getAssemblies').mockReturnValue(serviceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.loadAssemblies({
          listId: null,
        }),
      });

      expect(subject.loadAssemblies$).toBeObservable(
        hot('-a', { a: AssembliesActions.loadAssembliesFailure({ error: errorResponse }) })
      );
    });
  });

  describe('deleteAssembly$', () => {
    it('should dispatch an action to deleteAssemblySuccess after assembly was deleted', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const deleteResponse = of(true);

      const serviceResponse = cold('a', { a: deleteResponse });
      const serviceSpy = jest.spyOn(serviceStub, 'deleteAssembly').mockReturnValue(serviceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.deleteAssembly({ assemblyId: '456' }),
      });

      expect(subject.deleteAssembly$).toSatisfyOnFlush(() => {
        expect(subject.deleteAssembly$).toBeObservable(
          hot('-a', { a: AssembliesActions.deleteAssemblySuccess({ assemblyId: '456' }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to deleteAssemblyFailure on error from server', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const serviceResponse = cold('#', null, errorResponse);
      const serviceSpy = jest.spyOn(serviceStub, 'deleteAssembly').mockReturnValue(serviceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.deleteAssembly({ assemblyId: '456' }),
      });

      expect(subject.deleteAssembly$).toSatisfyOnFlush(() => {
        expect(subject.deleteAssembly$).toBeObservable(hot('-a', { a: AssembliesActions.deleteAssemblyFailure() }));
        expect(serviceSpy).toHaveBeenCalled();
      });
    });
  });

  describe('duplicateAssembly$', () => {
    it('should dispatch an action to duplicateAssemblySuccess after assembly was duplicated', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const assembly = {
        id: '1',
      } as Assembly;

      const serviceResponse = cold('a', { a: assembly });
      const serviceSpy = jest.spyOn(serviceStub, 'duplicateAssembly').mockReturnValue(serviceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.duplicateAssembly({ assemblyId: '456' }),
      });

      expect(subject.duplicateAssembly$).toSatisfyOnFlush(() => {
        expect(subject.duplicateAssembly$).toBeObservable(
          hot('-a', { a: AssembliesActions.duplicateAssemblySuccess({ assembly: assembly }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to duplicateAssemblyFailure on error from server', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const serviceResponse = cold('#', null, errorResponse);
      const serviceSpy = jest.spyOn(serviceStub, 'duplicateAssembly').mockReturnValue(serviceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.duplicateAssembly({ assemblyId: '456' }),
      });

      expect(subject.duplicateAssembly$).toSatisfyOnFlush(() => {
        expect(subject.duplicateAssembly$).toBeObservable(hot('-a', { a: AssembliesActions.duplicateAssemblyFailure() }));
        expect(serviceSpy).toHaveBeenCalled();
      });
    });
  });

  // describe('addExpandedListKey$', () => {
  //   it('should dispatch an action to loadListsSuccess after success retrieving lists', () => {
  //     const serviceStub = TestBed.inject(AssembliesService);
  //     const subject = TestBed.inject(AssembliesEffects);
  //     const listsResponse = of([
  //       {
  //         id: '123',
  //         path: 'List',
  //       },
  //       {
  //         id: '1234',
  //         path: 'List1',
  //       },
  //     ] as AssemblyList[]);

  //     const listServiceResponse = cold('a', { a: listsResponse });
  //     const serviceSpy = jest.spyOn(serviceStub, 'loadLists').mockReturnValue(listServiceResponse);
  //     actions$ = hot('-a', {
  //       a: AssembliesActions.addExpandedListKey({
  //         listKey: '123',
  //       }),
  //     });

  //     expect(subject.addExpandedListKey$).toSatisfyOnFlush(() => {
  //       expect(subject.addExpandedListKey$).toBeObservable(
  //         hot('-a', { a: AssembliesActions.loadListsSuccess({ lists: <any>listsResponse }) })
  //       );
  //       expect(serviceSpy).toHaveBeenCalled();
  //     });
  //   });

  //   it('should dispatch an action to loadListsFailure when there has been error retrieving lists', () => {
  //     const serviceStub = TestBed.inject(AssembliesService);
  //     const subject = TestBed.inject(AssembliesEffects);
  //     const errorResponse = new HttpErrorResponse({
  //       error: '404 error',
  //       status: 404,
  //       statusText: 'Not Found',
  //     });

  //     const listServiceResponse = cold('#', null, errorResponse);
  //     jest.spyOn(serviceStub, 'loadLists').mockReturnValue(listServiceResponse);
  //     actions$ = hot('-a', {
  //       a: AssembliesActions.addExpandedListKey({
  //         listKey: '123',
  //       }),
  //     });

  //     expect(subject.addExpandedListKey$).toBeObservable(
  //       hot('-a', { a: AssembliesActions.loadListsFailure({ error: errorResponse }) })
  //     );
  //   });
  // });

  describe('clearInMemoryDatabaseSuccess', () => {
    it('should call reset', () => {
      const serviceSpy = jest.spyOn(assetManagerService, 'reset');

      actions$ = hot('-a-|', { a: AssembliesActions.clearInMemoryDatabaseSuccess });

      const effect = TestBed.inject(AssembliesEffects);

      effect.clearInMemoryDatabaseSuccess$.subscribe();
      
      expect(effect.addExpandedListKey$).toSatisfyOnFlush(() => {
        expect(serviceSpy).toHaveBeenCalled();
      });
    });
  });
});
