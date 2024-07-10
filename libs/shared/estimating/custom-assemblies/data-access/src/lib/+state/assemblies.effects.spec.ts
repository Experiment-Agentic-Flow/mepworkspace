import { HttpErrorResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import {
  Assembly,
  AssemblyItemUi,
  CalculationBaseType,
  ContentList,
  ListCategories,
  ReplaceAssemblyRequest,
  AssemblyResponse,
  ItemsRequest,
  ItemsResponse,
  ReplaceAssemblyResponse,
  ItemRequest,
  MeasureType,
  CreateAssemblyResponse,
  OperationType,
  ItemSourceType
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';

import { AssembliesService } from '../services/assemblies.service';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesEffects } from './assemblies.effects';
import { AssembliesFacade } from './assemblies.facade';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { ContentListManagerService } from '../services/content-list-manager.service';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/custom-assemblies/api';
import { StateService } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: (options) => {
      return options;
    },
  };
});

describe('AssembliesEffects', () => {
  let actions$: Observable<any>;
  let customAssembliesApi: CustomAssembliesApi;
  let stateService: StateService;
  let assembliesFacade: AssembliesFacade;

  const mepAuthenticateFacadeStub = <MepAuthenticateFacade>{
    sessionToken$: of({ name: 'sessionTokenName', accessToken: 'accessToken' }),
  };

  const mockCategories: ListCategories = {
    rootIdentifier: 'dummyRootIdentifier',
  };

  beforeEach(() => {
    customAssembliesApi = MockService(CustomAssembliesApi);
    stateService = MockService(StateService, {
      assemblyItemsEnhancements$: of(false)
    });
    assembliesFacade = MockService(AssembliesFacade);

    assembliesFacade.selectedList$ = EMPTY;
    assembliesFacade.selectedAssembly$ = EMPTY;
    assembliesFacade.expandedListsKeys$ = EMPTY;
    assembliesFacade.trackingAssemblyItems$ = EMPTY;

    const router: Router = {
      navigate: () => { },
    } as any;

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
        { provide: AssembliesService, useFactory: () => MockService(AssembliesService) },
        { provide: ContentListManagerService, useFactory: () => MockService(ContentListManagerService) },
        { provide: MepToastService, useValue: MockService(MepToastService) },
        { provide: Router, useFactory: () => router },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => MockService(MepAuthenticateFacade, mepAuthenticateFacadeStub),
        },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        {
          provide: CustomAssembliesApi,
          useValue: customAssembliesApi,
        },
        {
          provide: StateService,
          useValue: stateService,
        },
      ],
    });
  });

  describe('loadLists$', () => {
    it('should dispatch an action to loadListsSuccess after success retrieving lists', () => {
      const serviceStub = TestBed.inject(ContentListManagerService);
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
      const serviceStub = TestBed.inject(ContentListManagerService);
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
      const serviceStub = TestBed.inject(ContentListManagerService);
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

  describe('tryCreateList$', () => {
    it('should dispatch an action to createList if the list does not exist', () => {
      const serviceStub = TestBed.inject(ContentListManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const mockContentList = {
        description: 'List',
        parentListId: '456',
      } as any;

      const serviceSpy = jest.spyOn(serviceStub, 'checkListExists').mockReturnValue(of(false));
      actions$ = hot('-a', {
        a: AssembliesActions.tryCreateList({
          categories: mockCategories,
          contentList: mockContentList
        }),
      });

      expect(subject.tryCreateList$).toSatisfyOnFlush(() => {
        expect(subject.tryCreateList$).toBeObservable(
          hot('-a', { a: AssembliesActions.createList({ categories: mockCategories, contentList: mockContentList }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to createListFailure if the list service call throws an error', () => {
      const serviceStub = TestBed.inject(ContentListManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const mockContentList = { id: '123456', description: 'List1' } as ContentList;

      const listServiceResponse = cold('#', null, errorResponse);
      jest.spyOn(serviceStub, 'checkListExists').mockReturnValue(listServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.tryCreateList({
          categories: mockCategories,
          contentList: mockContentList
        }),
      });

      expect(subject.tryCreateList$).toBeObservable(
        hot('-a', { a: AssembliesActions.createListFailure({ error: errorResponse }) })
      );
    });

    it('should dispatch an action to createListFailure if the list service call returns false', () => {
      const serviceStub = TestBed.inject(ContentListManagerService);
      const subject = TestBed.inject(AssembliesEffects);

      const contentList = { id: '123456', description: 'List1' } as ContentList;

      jest.spyOn(serviceStub, 'checkListExists').mockReturnValue(of(true));
      actions$ = hot('-a', {
        a: AssembliesActions.tryCreateList({
          categories: mockCategories,
          contentList
        }),
      });

      expect(subject.tryCreateList$).toBeObservable(
        hot('-a', { a: AssembliesActions.createListFailure({ error: 'uniqueListNameRequired' }) })
      );
    });
  });

  describe('createList$', () => {
    it('should dispatch an action to createListSuccess after success creating list', () => {
      const serviceStub = TestBed.inject(ContentListManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const listsResponse = of({ id: '123', path: 'List' });
      const mockContentList = {
        description: 'List',
        parentListId: '456',
      } as any;

      const listServiceResponse = cold('a', { a: listsResponse });
      const serviceSpy = jest.spyOn(serviceStub, 'addContentList').mockReturnValue(listServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.createList({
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

    it('should dispatch an action to createListFailure when there has been error creating list', () => {
      const serviceStub = TestBed.inject(ContentListManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const contentList = { id: '123456', description: 'List1' } as ContentList;

      const listServiceResponse = cold('#', null, errorResponse);
      jest.spyOn(serviceStub, 'addContentList').mockReturnValue(listServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.createList({
          categories: mockCategories,
          contentList
        }),
      });

      expect(subject.createList$).toBeObservable(
        hot('-a', { a: AssembliesActions.createListFailure({ error: errorResponse }) })
      );
    });
  });

  describe('createListSuccess$', () => {
    it(`should dispatch addExpandedListKey action`, () => {
      const subject = TestBed.inject(AssembliesEffects);
      const contentList = { id: '123456', description: 'List1', parentId: 'parentId' } as ContentList;

      actions$ = hot('-a', {
        a: AssembliesActions.createListSuccess({
          categories: mockCategories,
          newList: contentList,
        }),
      });

      expect(subject.createListSuccess$).toBeObservable(
        cold('-b', { b: AssembliesActions.addExpandedListKey({ categories: mockCategories, listKey: 'parentId' }) })
      );
    });
  });

  describe('renameList$', () => {
    it('should dispatch an action to renameListSuccess when list was edited', () => {
      const serviceStub = TestBed.inject(ContentListManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const editResponse = of({ id: '123', description: 'New', parentId: 'id' });
      const ContentList = { id: '123', description: 'List1', parentId: 'id' } as ContentList;

      const listServiceResponse = cold('a', { a: editResponse });
      const serviceSpy = jest.spyOn(serviceStub, 'renameList').mockReturnValue(listServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.renameList({ selectedList: ContentList, newListDescription: 'New' }),
      });

      expect(subject.renameList$).toSatisfyOnFlush(() => {
        expect(subject.renameList$).toBeObservable(
          hot('-a', { a: AssembliesActions.renameListSuccess({ editedListId: '123', newListDescription: 'New' }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to renameListFailure on error from server', () => {
      const serviceStub = TestBed.inject(ContentListManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const ContentList = { id: '123', description: 'List1', parentId: 'id' } as ContentList;

      const listServiceResponse = cold('#', null, errorResponse);
      const serviceSpy = jest.spyOn(serviceStub, 'renameList').mockReturnValue(listServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.renameList({ selectedList: ContentList, newListDescription: 'New' }),
      });

      expect(subject.renameList$).toSatisfyOnFlush(() => {
        expect(subject.renameList$).toBeObservable(
          hot('-a', { a: AssembliesActions.renameListFailure({ error: errorResponse }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });
  });

  describe('deleteList$', () => {
    it('should dispatch an action to deleteListSuccess after list was deleted', () => {
      const serviceStub = TestBed.inject(ContentListManagerService);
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
      const serviceStub = TestBed.inject(ContentListManagerService);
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
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);

      const item: AssemblyItemUi = {
        id: '123',
        quantity: 1,
        calculationBase: CalculationBaseType.Count,
        measureType: MeasureType.Count,
        sourceId: '1',
        source: ItemSourceType.Topaz,
        frequency: 0,
        itemDescription: 'description',
        size: '1',
        price: 0,
        labor: 0,
        priceUnit: 0,
        laborUnit: 0,
      };

      const response = cold('a', { a: [item] });
      const serviceSpy = jest.spyOn(serviceStub, 'getAllItems').mockReturnValue(response);
      actions$ = hot('-a', {
        a: AssembliesActions.loadAssemblyItems({ selectedAssemblyId: 'id' }),
      });

      expect(subject.loadAssemblyItems$).toSatisfyOnFlush(() => {
        expect(subject.loadAssemblyItems$).toBeObservable(
          hot('-a', {
            a: AssembliesActions.loadAssemblyItemsSuccess({ assemblyId: 'id', items: [item] }),
          })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to loadAssemblyItemsFailure on error from server', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const response = cold('#', null, errorResponse);
      const serviceSpy = jest.spyOn(serviceStub, 'getAllItems').mockReturnValue(response);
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

      actions$ = hot('-a-|', { a: AssembliesActions.loadAssemblyItemsSuccess({ assemblyId: 'dummy', items: [] }) });

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.loadAssemblyItemsSuccess$).toSatisfyOnFlush(() => {
        expect(effect.loadAssemblyItemsSuccess$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.loadAssemblyItemsSuccess({ assemblyId: 'dummy', items: [] }) })
        );

        expect(routerSpy).toHaveBeenCalledWith(['assembly-builder']);
      });
    });
  });

  describe('createAssembly$', () => {
    it('should redirect to assembly-builder', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      actions$ = hot('-a-|', { a: AssembliesActions.createAssembly() });

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.createAssembly$).toSatisfyOnFlush(() => {
        expect(effect.createAssembly$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.createAssembly() })
        );

        expect(routerSpy).toHaveBeenCalledWith(['assembly-builder']);
      });
    });
  });

  describe('searchForItems', () => {
    it('should dispatch addTopazItem on success of Search For Items - topaz item', () => {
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
          ],
        },
      ] as DiscoveryItemResponse[];

      const assemblyItem = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: '3/8-16 x 2-1/4"',
        price: 20.2,
        labor: 30,
        priceUnit: 2,
        sourceId: '1',
        source: ItemSourceType.Topaz,
        laborUnit: 3,
        calculationBase: CalculationBaseType.Count,
        measureType: MeasureType.Count
      } as AssemblyItemUi;

      customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(of(topazItems));
      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of([]));

      actions$ = hot('-a-|', {
        a: AssembliesActions.searchForItems(
          {
            assemblyItems:
              [{ id: '1', calculationBase: CalculationBaseType.Count, sourceId: '1', source: ItemSourceType.Topaz } as AssemblyItemUi
              ]
          })
      });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addAssemblyItems({ assemblyItems: [assemblyItem] }) })
      );
    });

    it('should dispatch addTopazItem on success of Search For Items - contentList item', () => {
      const assemblyItem = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: '3/8-16 x 2-1/4"',
        price: 1,
        labor: 1,
        priceUnit: 0,
        sourceId: '1',
        laborUnit: 0,
        source: ItemSourceType.ContentListManager,
        calculationBase: CalculationBaseType.Count,
        measureType: MeasureType.Count
      } as AssemblyItemUi;

      const contentListItem = {
        id: '1',
        description: 'Stud (Wedge) Anchor - Plated Steel',
        itemProps: {
          size: '3/8-16 x 2-1/4"',
          priceQuantity: 0,
          laborQuantity: 0,
          measureType: 'count',
          unitPrice: 1,
          laborHours: 1
        },
        listId: '1',
        source: "contentListManager",
        sourceIdentifier: "1"
      } as ContentListItem;

      const assemblyItemToAdd = { id: '1', calculationBase: CalculationBaseType.Count, sourceId: '1', source: ItemSourceType.ContentListManager, } as AssemblyItemUi;


      customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(of([]));
      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of({ items: [contentListItem], requestedCount: 1, missingCount: 1, itemCount: 1 }));

      actions$ = hot('-a-|', { a: AssembliesActions.searchForItems({ assemblyItems: [assemblyItemToAdd] }) });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addAssemblyItems({ assemblyItems: [assemblyItem] }) })
      );
    });


    it('should dispatch addTopazItem on success of Search For Items default price and labor', () => {
      const topazItem =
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
        } as DiscoveryItemResponse;

      const assemblyItem = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: '3/8-16 x 2-1/4"',
        price: 0,
        labor: 0,
        priceUnit: 1,
        sourceId: '1',
        laborUnit: 1,
        source: "topaz",
        calculationBase: CalculationBaseType.Count,
        measureType: MeasureType.Count
      } as AssemblyItemUi;

      const contentListItem = {
        id: '1',
        description: 'Stud (Wedge) Anchor - Plated Steel',
        itemProps: {
          size: '3/8-16 x 2-1/4"',
          priceQuantity: 0,
          laborQuantity: 0,
          unitPrice: 1,
          laborHours: 1
        },
        listId: '1',
        source: "contentListManager",
        sourceIdentifier: "1"
      } as ContentListItem;

      const assemblyItemToAdd = { id: '1', calculationBase: CalculationBaseType.Count, sourceId: '1', source: "topaz" } as AssemblyItemUi;
      const assemblyItems = new Array(200).fill({}).map(() => ({ ...assemblyItem }));
      assemblyItem
      const assemblyItemsToAdd = new Array(200).fill({}).map(() => ({ ...assemblyItemToAdd }));
      const topazItems = new Array(100).fill({}).map(() => ({ ...topazItem }));

      customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(of(topazItems));
      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of([contentListItem]));

      actions$ = hot('-a-|', { a: AssembliesActions.searchForItems({ assemblyItems: assemblyItemsToAdd }) });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addAssemblyItems({ assemblyItems: assemblyItems }) })
      );
    });

    it('should dispatch searchForItemsFailure on failed to retrive item details from discovery service ', () => {
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const errorResponse = new HttpErrorResponse({
        error: '400 error',
        status: 400,
        statusText: 'Validation Error',
      });
      const contentListItem = {
        id: '1',
        description: 'Stud (Wedge) Anchor - Plated Steel',
        itemProps: {
          size: '3/8-16 x 2-1/4"',
          priceQuantity: 0,
          laborQuantity: 0,
          unitPrice: 1,
          laborHours: 1
        },
        listId: '1',
        source: "contentListManager",
        sourceIdentifier: "1"
      } as ContentListItem;

      const serviceErrorResponse = cold('#', null, errorResponse);
      customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(serviceErrorResponse);

      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of(contentListItem));

      actions$ = hot('-a-|', {
        a: AssembliesActions.searchForItems({
          assemblyItems: [{ id: '1', calculationBase: CalculationBaseType.Count, sourceId: '1', source: ItemSourceType.Topaz } as AssemblyItemUi,
          { id: '1', calculationBase: CalculationBaseType.Count, sourceId: '1', source: ItemSourceType.ContentListManager } as AssemblyItemUi

          ]
        })
      });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForItems$).toSatisfyOnFlush(() => {
        expect(effect.searchForItems$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.searchForItemsFailure({ error: errorResponse }) }));
        expect(toastSpy).toBeCalledTimes(1);
      });
    });

    it('should dispatch addAssemblyItems when there are no items', () => {
      actions$ = hot('-a-|', { a: AssembliesActions.searchForItems({ assemblyItems: [] }) });
      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addAssemblyItems({ assemblyItems: [] }) })
      );
    });

    it('should dispatch addTopazItem on success of Search For Items', () => {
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

      const assemblyItemTopaz = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: '3/8-16 x 2-1/4"',
        price: 20.2,
        labor: 30,
        priceUnit: 2,
        sourceId: '1',
        laborUnit: 3,
        calculationBase: CalculationBaseType.Count,
        measureType: MeasureType.Count,
        source: ItemSourceType.Topaz,
      } as AssemblyItemUi;

      const assemblyItemContent = {
        id: '2',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: '3/8-16 x 2-1/4"',
        price: 2,
        labor: 3,
        priceUnit: 20.2,
        sourceId: '1',
        laborUnit: 30,
        calculationBase: CalculationBaseType.Count,
        measureType: MeasureType.Count,
        source: ItemSourceType.ContentListManager,
      } as AssemblyItemUi;

      const contentListItem = {
        id: '1',
        description: 'Stud (Wedge) Anchor - Plated Steel',
        itemProps: {
          size: '3/8-16 x 2-1/4"',
          measureType: 'count',
          priceQuantity: 20.2,
          laborQuantity: 30,
          unitPrice: 2,
          laborHours: 3
        },
        listId: '1',
        source: "contentListManager",
        sourceIdentifier: "1"
      } as ContentListItem;

      customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(of(topazItems));
      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of({ items: [contentListItem], requestedCount: 1, missingCount: 1, itemCount: 1 }));

      actions$ = hot('-a-|', {
        a: AssembliesActions.searchForItems({
          assemblyItems: [
            { id: '1', calculationBase: CalculationBaseType.Count, sourceId: '1', source: ItemSourceType.Topaz } as AssemblyItemUi,
            { id: '2', calculationBase: CalculationBaseType.Count, sourceId: '1', source: ItemSourceType.ContentListManager } as AssemblyItemUi
          ]
        })
      });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addAssemblyItems({ assemblyItems: [assemblyItemTopaz, assemblyItemContent] }) })
      );
    });

    it('should dispatch addTopazItem on success of Search For Items - assemblyItemsEnhancements is true', () => {
      stateService.assemblyItemsEnhancements$ = of(true);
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
          attributes: { measureType: MeasureType.Length, material: 'Steel' },
          references: { catalogNumber: '7410SD1', internalSources: ['buildingData'] } as any,
          componentGroup: 'Hardware',
          contributors: [
            { provider: 'accubid', data: { accubidLabor: 30, uomQuantity: 3 } },
            { provider: 'traser', data: {}, pricing: { list: 20.2, uomQuantity: 2, currencyCode: 'USD' } },
            { provider: 'materia' },
          ],
        },
      ] as DiscoveryItemResponse[];

      const assemblyItemTopaz = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: '3/8-16 x 2-1/4"',
        price: 20.2,
        labor: 30,
        priceUnit: 2,
        sourceId: '1',
        laborUnit: 3,
        calculationBase: CalculationBaseType.Length,
        measureType: MeasureType.Length,
        source: ItemSourceType.Topaz,
      } as AssemblyItemUi;

      const assemblyItemContent = {
        id: '2',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: '3/8-16 x 2-1/4"',
        price: 2,
        labor: 3,
        priceUnit: 20.2,
        sourceId: '1',
        laborUnit: 30,
        calculationBase: CalculationBaseType.Length,
        measureType: MeasureType.Length,
        source: ItemSourceType.ContentListManager,
      } as AssemblyItemUi;

      const contentListItem = {
        id: '1',
        description: 'Stud (Wedge) Anchor - Plated Steel',
        itemProps: {
          size: '3/8-16 x 2-1/4"',
          measureType: 'length',
          priceQuantity: 20.2,
          laborQuantity: 30,
          unitPrice: 2,
          laborHours: 3
        },
        listId: '1',
        source: "contentListManager",
        sourceIdentifier: "1"
      } as ContentListItem;

      customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(of(topazItems));
      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of({ items: [contentListItem], requestedCount: 1, missingCount: 1, itemCount: 1 }));

      actions$ = hot('-a-|', {
        a: AssembliesActions.searchForItems({
          assemblyItems: [
            { id: '1', calculationBase: CalculationBaseType.Length, sourceId: '1', source: ItemSourceType.Topaz } as AssemblyItemUi,
            { id: '2', calculationBase: CalculationBaseType.Length, sourceId: '1', source: ItemSourceType.ContentListManager } as AssemblyItemUi
          ]
        })
      });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addAssemblyItems({ assemblyItems: [assemblyItemTopaz, assemblyItemContent] }) })
      );
    });

    it('should dispatch addTopazItem on success of Search For Items, no content item - assemblyItemsEnhancements is true', () => {
      stateService.assemblyItemsEnhancements$ = of(true);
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
          attributes: { measureType: MeasureType.Length, material: 'Steel' },
          references: { catalogNumber: '7410SD1', internalSources: ['buildingData'] } as any,
          componentGroup: 'Hardware',
          contributors: [
            { provider: 'accubid', data: { accubidLabor: 30, uomQuantity: 3 } },
            { provider: 'traser', data: {}, pricing: { list: 20.2, uomQuantity: 2, currencyCode: 'USD' } },
            { provider: 'materia' },
          ],
        },
      ] as DiscoveryItemResponse[];

      const assemblyItemTopaz = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        size: '3/8-16 x 2-1/4"',
        price: 20.2,
        labor: 30,
        priceUnit: 2,
        sourceId: '1',
        laborUnit: 3,
        calculationBase: CalculationBaseType.Length,
        measureType: MeasureType.Length,
        source: ItemSourceType.Topaz,
      } as AssemblyItemUi;

      customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(of(topazItems));
      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of({ items: [], requestedCount: 0, missingCount: 0, itemCount: 0 }));

      actions$ = hot('-a-|', {
        a: AssembliesActions.searchForItems({
          assemblyItems: [
            { id: '1', calculationBase: CalculationBaseType.Length, sourceId: '1', source: ItemSourceType.Topaz } as AssemblyItemUi
          ]
        })
      });

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForItems$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addAssemblyItems({ assemblyItems: [assemblyItemTopaz] }) })
      );
    });
  });

  describe('moveAssembly', () => {
    it('should dispatch an action to moveAssemblySuccess after move assembly to other location', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'description',
        listId: 'listId'
      };
      const expectedAssembly = {
        id: 'dummyId',
        description: 'dummyDescription',
      } as AssemblyResponse;
      const serviceSpy = jest.spyOn(serviceStub, 'editAssembly').mockReturnValue(of(expectedAssembly));

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'success');

      const subject = TestBed.inject(AssembliesEffects);

      actions$ = hot('-a', {
        a: AssembliesActions.moveAssembly({
          assemblyId: 'id',
          moveRequest: replaceAssemblyRequest
        }),
      });

      expect(subject.moveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.moveAssembly$).toBeObservable(
          hot('-a', {
            a: AssembliesActions.moveAssemblySuccess({ assemblyId: 'id' }),
          })
        );
        expect(serviceSpy).toHaveBeenCalledWith('id', replaceAssemblyRequest);
        expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.assemblyMovedSuccess');
      });
    });

    it('should dispatch an action to updateAssemblyLocationFailure on error from server', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const serviceSpy = jest.spyOn(serviceStub, 'editAssembly').mockReturnValue(cold('#', {}, 'error'));
      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'description',
        listId: 'listId'
      };

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const subject = TestBed.inject(AssembliesEffects);

      actions$ = hot('-a', {
        a: AssembliesActions.moveAssembly({
          assemblyId: 'id',
          moveRequest: replaceAssemblyRequest,
        }),
      });

      expect(subject.moveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.moveAssembly$).toBeObservable(hot('-a', { a: AssembliesActions.moveAssemblyFailure() }));
        expect(serviceSpy).toHaveBeenCalled();
        expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.assemblyMovedFailure');
      });
    });
  });

  describe('moveList', () => {
    it('should dispatch an action to moveListSuccess after list was moved to other location', () => {
      const serviceStub = TestBed.inject(ContentListManagerService);
      const returnedList = {
        id: '1',
        parentId: 'parentId',
      } as ContentList;
      const serviceSpy = jest.spyOn(serviceStub, 'moveList').mockReturnValue(of(undefined));

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'success');

      const subject = TestBed.inject(AssembliesEffects);

      actions$ = hot('-a', {
        a: AssembliesActions.moveList({
          categories: mockCategories,
          listId: 'id',
          destinationListId: 'listId',
        }),
      });

      expect(subject.moveList$).toSatisfyOnFlush(() => {
        expect(subject.moveList$).toBeObservable(
          hot('-a', {
            a: AssembliesActions.moveListSuccess({ categories: mockCategories, listId: returnedList.id, newParentId: returnedList.parentId }),
          })
        );
        expect(serviceSpy).toHaveBeenCalledWith('id', 'listId');
        expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.listMovedSuccess');
      });
    });

    it('should dispatch an action to moveListFailure after move list to other location has failed due to error from server', () => {
      const serviceStub = TestBed.inject(ContentListManagerService);
      const serviceSpy = jest.spyOn(serviceStub, 'moveList').mockReturnValue(cold('#', {}, 'error'));

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');
      const subject = TestBed.inject(AssembliesEffects);

      actions$ = hot('-a', {
        a: AssembliesActions.moveList({
          categories: mockCategories,
          listId: 'id',
          destinationListId: 'listId',
        }),
      });

      expect(subject.moveList$).toSatisfyOnFlush(() => {
        expect(subject.moveList$).toBeObservable(hot('-a', { a: AssembliesActions.moveListFailure() }));
        expect(serviceSpy).toHaveBeenCalled();
        expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.listMovedFailure');
      });
    });
  });

  describe('moveListSuccess$', () => {
    it(`should dispatch addExpandedListKey action when movedList.parentId is not rootList and it's not in expandedListsKeys list`, () => {
      assembliesFacade.expandedListsKeys$ = of(['listId']);

      const subject = TestBed.inject(AssembliesEffects);

      actions$ = hot('-a', {
        a: AssembliesActions.moveListSuccess({
          categories: mockCategories,
          listId: '1',
          newParentId: 'parentId',
        }),
      });

      expect(subject.moveListSuccess$).toBeObservable(
        cold('-b', { b: AssembliesActions.addExpandedListKey({ categories: mockCategories, listKey: 'parentId' }) })
      );
    });
  });

  describe('loadAssembly$', () => {
    it('should dispatch an action to loadAssembliesSuccess after success retrieving assemblies', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const assembliesResponse = of([
        {
          id: '854925',
          description: 'Asset',
          created: '10.02.2023',
          modified: '10.02.2023',
        },
        {
          id: '466752',
          description: 'Asset Creation ',
          created: '09.02.2023',
          modified: '09.02.2023',
        },
      ]);
      const serviceSpy = jest.spyOn(serviceStub, 'getAllAssemblies').mockReturnValue(assembliesResponse);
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
      jest.spyOn(serviceStub, 'getAllAssemblies').mockReturnValue(serviceResponse);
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
      const serviceSpy = jest.spyOn(serviceStub, 'createAssembly').mockReturnValue(serviceResponse);
      const createAssemblyRequest = {
        description: 'description',
        listId: 'listId',
        assemblyId: 'assemblyId',
      }
      actions$ = hot('-a', {
        a: AssembliesActions.duplicateAssembly({ createAssemblyRequest }),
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
      const serviceSpy = jest.spyOn(serviceStub, 'createAssembly').mockReturnValue(serviceResponse);
      const createAssemblyRequest = {
        description: 'description',
        listId: 'listId',
        assemblyId: 'assemblyId',
      }
      actions$ = hot('-a', {
        a: AssembliesActions.duplicateAssembly({ createAssemblyRequest }),
      });

      expect(subject.duplicateAssembly$).toSatisfyOnFlush(() => {
        expect(subject.duplicateAssembly$).toBeObservable(hot('-a', { a: AssembliesActions.duplicateAssemblyFailure() }));
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to duplicateAssemblyFailure if the assemblyId is not specified', () => {
      const subject = TestBed.inject(AssembliesEffects);

      const createAssemblyRequest = {
        description: 'description',
        listId: 'listId',
        assemblyId: null,
      }
      actions$ = hot('-a', {
        a: AssembliesActions.duplicateAssembly({ createAssemblyRequest }),
      });

      expect(subject.duplicateAssembly$).toSatisfyOnFlush(() => {
      });
    });
  });

  describe('addExpandedListKey$', () => {
    it('should dispatch an action to loadListsSuccess after success retrieving lists', () => {
      const serviceStub = TestBed.inject(ContentListManagerService);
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
      ] as ContentList[]);

      const listServiceResponse = cold('a', { a: listsResponse });
      const serviceSpy = jest.spyOn(serviceStub, 'loadLists').mockReturnValue(listServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.addExpandedListKey({
          categories: mockCategories,
          listKey: '123',
        }),
      });

      expect(subject.addExpandedListKey$).toSatisfyOnFlush(() => {
        expect(subject.addExpandedListKey$).toBeObservable(
          hot('-a', { a: AssembliesActions.loadListsSuccess({ lists: <any>listsResponse }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to loadListsFailure when there has been error retrieving lists', () => {
      const serviceStub = TestBed.inject(ContentListManagerService);
      const subject = TestBed.inject(AssembliesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const listServiceResponse = cold('#', null, errorResponse);
      jest.spyOn(serviceStub, 'loadLists').mockReturnValue(listServiceResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.addExpandedListKey({
          categories: mockCategories,
          listKey: '123',
        }),
      });

      expect(subject.addExpandedListKey$).toBeObservable(
        hot('-a', { a: AssembliesActions.loadListsFailure({ error: errorResponse }) })
      );
    });
  });

  describe('saveAssemblyEditAssembly$', () => {
    it('should dispatch saveAssemblyEditAssemblySucces after succesfully editing the assembly', () => {
      const selectedAssembly = { id: '456', description: 'Assembly' } as Assembly;
      assembliesFacade.selectedAssembly$ = of(selectedAssembly);

      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: '123',
      };

      const editAssemblyResponse = {
        assemblyId: selectedAssembly.id,
        description: 'New Assembly',
        created: new Date(),
        modified: new Date()
      };

      const editResponse: ReplaceAssemblyResponse = {
        created: new Date().toISOString(),
        modified: new Date().toISOString()
      };

      const serviceStub = TestBed.inject(AssembliesService);
      const serviceEditAssemblySpy = jest.spyOn(serviceStub, 'editAssembly').mockReturnValue(of(editResponse));

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'success');

      const subject = TestBed.inject(AssembliesEffects);

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssemblyEditAssembly({
          replaceAssemblyRequest
        }),
      });

      const expectedAction = AssembliesActions.saveAssemblyEditAssemblySucces({
        assembly: {
          id: editAssemblyResponse.assemblyId,
          description: editAssemblyResponse.description,
          created: expect.any(Date),
          modified: expect.any(Date),
        }
      });

      expect(subject.saveAssemblyEditAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssemblyEditAssembly$).toBeObservable(
          hot('-a', { a: expectedAction })
        );
        expect(serviceEditAssemblySpy).toHaveBeenCalledWith(selectedAssembly.id, replaceAssemblyRequest);
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch saveAssemblyFailure after failing to edit the assembly', () => {
      const selectedAssembly = { id: '456', description: 'Assembly' } as Assembly;
      assembliesFacade.selectedAssembly$ = of(selectedAssembly);

      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: '123',
      };

      const errorResponse = new HttpErrorResponse({
        error: '400 error',
        status: 400,
        statusText: 'Validation Error',
      });
      const serviceErrorResponse = cold('#', null, errorResponse);

      const serviceStub = TestBed.inject(AssembliesService);
      const serviceEditAssemblySpy = jest.spyOn(serviceStub, 'editAssembly').mockReturnValue(serviceErrorResponse);

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const subject = TestBed.inject(AssembliesEffects);

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssemblyEditAssembly({
          replaceAssemblyRequest
        }),
      });

      const expectedAction = AssembliesActions.saveAssemblyFailure({
        error: errorResponse
      });

      expect(subject.saveAssemblyEditAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssemblyEditAssembly$).toBeObservable(
          hot('-a', { a: expectedAction })
        );
        expect(serviceEditAssemblySpy).toHaveBeenCalledWith(selectedAssembly.id, replaceAssemblyRequest);
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('saveAssembly$', () => {
    const editResponse: ReplaceAssemblyResponse = {
      created: new Date().toISOString(),
      modified: new Date().toISOString()
    };
    const createResponse: CreateAssemblyResponse = {
      assemblyId: '456',
      created: new Date().toISOString(),
      modified: new Date().toISOString(),
    };
    const createdItem = {
      index: 0,
      itemId: '345'
    };

    const saveItemsResponse: ItemsResponse = { createdItems: [createdItem] }
    const selectedList = { id: '123', description: 'List' } as ContentList
    const selectedAssembly = { id: '456', description: 'Assembly' } as Assembly;
    const assemblyItemUi = { id: '789', itemDescription: 'Assembly', quantity: 5 } as AssemblyItemUi;
    const trackingItemUi = { id: '789', itemDescription: 'Assembly', quantity: 1 } as AssemblyItemUi;
    const trackingAssemblyItems: AssemblyItemUi[] = [trackingItemUi];

    beforeEach(() => {
      assembliesFacade.selectedList$ = of(selectedList);
      assembliesFacade.selectedAssembly$ = of(selectedAssembly);
      assembliesFacade.trackingAssemblyItems$ = of(trackingAssemblyItems);
    });

    it('should dispatch saveAssemblySuccess action when create request success', () => {
      assembliesFacade.trackingAssemblyItems$ = of([]);
      const serviceStub = TestBed.inject(AssembliesService);
      const serviceSaveAssemblyItemsSpy = jest.spyOn(serviceStub, 'saveAssemblyItems').mockReturnValue(of(saveItemsResponse));
      const serviceEditAssemblySpy = jest.spyOn(serviceStub, 'editAssembly').mockReturnValue(of(editResponse));
      const assemblyItemUiCreate = { id: '121', itemDescription: 'Assembly', quantity: 5 } as AssemblyItemUi;
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'success');
      const subject = TestBed.inject(AssembliesEffects);
      const itemRequest: ItemRequest = {
        itemId: null,
        operation: OperationType.Create,
        item: {
          quantity: 5,
          sourceId: undefined,
          source: undefined,
          calculationBase: undefined,
          frequency: undefined
        }
      }

      const itemsRequest: ItemsRequest = { assemblyId: selectedAssembly.id, items: [itemRequest] };
      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: selectedList.id,
      };
      const editAssemblyResponse = {
        assemblyId: selectedAssembly.id,
        description: 'New Assembly',
        created: new Date(),
        modified: new Date()
      };
      const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUiCreate];

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
        }),
      });

      const expectedAction = AssembliesActions.saveAssemblySuccess({
        assembly: {
          id: editAssemblyResponse.assemblyId,
          description: editAssemblyResponse.description,
          created: expect.any(Date),
          modified: expect.any(Date),
        },
        itemsResponse: saveItemsResponse,
      });

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(
          hot('-a', { a: expectedAction })
        );
        expect(serviceSaveAssemblyItemsSpy).toHaveBeenCalledWith(itemsRequest);
        expect(serviceEditAssemblySpy).toHaveBeenCalledWith(selectedAssembly.id, replaceAssemblyRequest);
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch saveAssemblySuccess action when both requests succeed', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const serviceSaveAssemblyItemsSpy = jest.spyOn(serviceStub, 'saveAssemblyItems').mockReturnValue(of(saveItemsResponse));
      const serviceEditAssemblySpy = jest.spyOn(serviceStub, 'editAssembly').mockReturnValue(of(editResponse));

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'success');

      const subject = TestBed.inject(AssembliesEffects);

      const itemRequest: ItemRequest = {
        itemId: assemblyItemUi.id,
        operation: OperationType.Update,
        item: {
          quantity: 5,
          sourceId: undefined,
          source: undefined,
          calculationBase: undefined,
          frequency: undefined
        }
      }
      const itemsRequest: ItemsRequest = { assemblyId: selectedAssembly.id, items: [itemRequest] };

      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: selectedList.id,
      };

      const editAssemblyResponse = {
        assemblyId: selectedAssembly.id,
        description: 'New Assembly',
        created: new Date(),
        modified: new Date()
      };

      const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUi];

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
        }),
      });

      const expectedAction = AssembliesActions.saveAssemblySuccess({
        assembly: {
          id: editAssemblyResponse.assemblyId,
          description: editAssemblyResponse.description,
          created: expect.any(Date),
          modified: expect.any(Date),
        },
        itemsResponse: saveItemsResponse,
      });

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(
          hot('-a', { a: expectedAction })
        );
        expect(serviceSaveAssemblyItemsSpy).toHaveBeenCalledWith(itemsRequest);
        expect(serviceEditAssemblySpy).toHaveBeenCalledWith(selectedAssembly.id, replaceAssemblyRequest);
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch saveAssemblyEditAssembly action when there are no item changes', () => {
      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: selectedList.id,
      };
      const assemblyItemsUi: AssemblyItemUi[] = [];

      assembliesFacade.trackingAssemblyItems$ = of(assemblyItemsUi);

      const subject = TestBed.inject(AssembliesEffects);

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
        }),
      });

      const expectedAction = AssembliesActions.saveAssemblyEditAssembly({
        replaceAssemblyRequest
      });

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(
          hot('-a', { a: expectedAction })
        );
      });
    });


    // save assembly 
    it('save asssembly when have new created items', () => {
      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: selectedList.id,
      };

      const assemblyItemUi = { id: '7', itemDescription: 'Assembly', quantity: 5 } as AssemblyItemUi;
      const trackingItemUi = { id: '789', itemDescription: 'AssemblyTest', quantity: 1 } as AssemblyItemUi;


      assembliesFacade.trackingAssemblyItems$ = of([trackingItemUi]);

      const subject = TestBed.inject(AssembliesEffects);

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: [assemblyItemUi],
        }),
      });

      const expectedAction = AssembliesActions.saveAssemblyEditAssembly({
        replaceAssemblyRequest
      });

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(
          hot('-a', { a: expectedAction })
        );
      });
    });

    it('should dispatch saveAssemblyItemsSuccessEditAssemblyFailure action when only items request succeeded', () => {
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const editAssemblyResponse = cold('#', null, errorResponse);
      const saveItemsResponse: ItemsResponse = { createdItems: [createdItem] }

      const serviceStub = TestBed.inject(AssembliesService);
      const serviceSaveAssemblyItemsSpy = jest.spyOn(serviceStub, 'saveAssemblyItems').mockReturnValue(of(saveItemsResponse));
      const serviceEditAssemblySpy = jest.spyOn(serviceStub, 'editAssembly').mockReturnValue(editAssemblyResponse);

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const subject = TestBed.inject(AssembliesEffects);

      const itemRequest: ItemRequest = {
        itemId: assemblyItemUi.id,
        operation: OperationType.Update,
        item: {
          quantity: 5,
          sourceId: undefined,
          source: undefined,
          calculationBase: undefined,
          frequency: undefined
        }
      }
      const itemsRequest: ItemsRequest = { assemblyId: selectedAssembly.id, items: [itemRequest] };

      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: selectedList.id,
      };

      const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUi];

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
        }),
      });

      const expectedAction = AssembliesActions.saveAssemblyItemsSuccessEditAssemblyFailure({
        itemsResponse: saveItemsResponse
      });

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(
          hot('-a', { a: expectedAction })
        );
        expect(serviceSaveAssemblyItemsSpy).toHaveBeenCalledWith(itemsRequest);
        expect(serviceEditAssemblySpy).toHaveBeenCalledWith(selectedAssembly.id, replaceAssemblyRequest);
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch saveAssemblyEditAssemblySuccessItemsFailure action when only assembly request succeeded', () => {
      const editResponse: ReplaceAssemblyResponse = {
        created: new Date().toISOString(),
        modified: new Date().toISOString()
      };

      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const saveItemsResponse = cold('#', null, errorResponse);

      const serviceStub = TestBed.inject(AssembliesService);
      const serviceSaveAssemblyItemsSpy = jest.spyOn(serviceStub, 'saveAssemblyItems').mockReturnValue(saveItemsResponse);
      const serviceEditAssemblySpy = jest.spyOn(serviceStub, 'editAssembly').mockReturnValue(of(editResponse));

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const subject = TestBed.inject(AssembliesEffects);
      const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUi];

      const itemRequest: ItemRequest = {
        itemId: assemblyItemUi.id,
        operation: OperationType.Update,
        item: {
          quantity: 5,
          sourceId: undefined,
          source: undefined,
          calculationBase: undefined,
          frequency: undefined
        }
      }
      const itemsRequest: ItemsRequest = { assemblyId: selectedAssembly.id, items: [itemRequest] };

      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: selectedList.id,
      };

      const editAssemblyResponse = {
        assemblyId: selectedAssembly.id,
        description: 'New Assembly',
        created: new Date(),
        modified: new Date()
      };

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
        }),
      });

      const expectedAction = AssembliesActions.saveAssemblyEditAssemblySuccessItemsFailure(
        {
          assembly:
          {
            id: editAssemblyResponse.assemblyId,
            description: editAssemblyResponse.description,
            created: expect.any(Date),
            modified: expect.any(Date),
          }
        },
      );

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(
          hot('-a', { a: expectedAction })
        );
        expect(serviceSaveAssemblyItemsSpy).toHaveBeenCalledWith(itemsRequest);
        expect(serviceEditAssemblySpy).toHaveBeenCalledWith(selectedAssembly.id, replaceAssemblyRequest);
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch saveAssemblyFailure action when both requests fail', () => {
      const errorResponse = new HttpErrorResponse({
        error: '400 error',
        status: 400,
        statusText: 'Validation Error',
      });

      const serviceErrorResponse = cold('#', null, errorResponse);

      const serviceStub = TestBed.inject(AssembliesService);
      const serviceSaveAssemblyItemsSpy = jest.spyOn(serviceStub, 'saveAssemblyItems').mockReturnValue(serviceErrorResponse);
      const serviceEditAssemblySpy = jest.spyOn(serviceStub, 'editAssembly').mockReturnValue(serviceErrorResponse);

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const subject = TestBed.inject(AssembliesEffects);

      const itemRequest: ItemRequest = {
        itemId: assemblyItemUi.id,
        operation: OperationType.Update,
        item: {
          quantity: 5,
          sourceId: undefined,
          source: undefined,
          calculationBase: undefined,
          frequency: undefined
        }
      }
      const itemsRequest: ItemsRequest = { assemblyId: selectedAssembly.id, items: [itemRequest] };

      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: selectedList.id,
      };

      const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUi];

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
        }),
      });
      const errorMessage = 'Error saving assembly and assembly items';
      const expectedAction = AssembliesActions.saveAssemblyFailure(
        { error: new Error(errorMessage) }
      );

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(
          hot('-a', { a: expectedAction })
        );
        expect(serviceSaveAssemblyItemsSpy).toHaveBeenCalledWith(itemsRequest);
        expect(serviceEditAssemblySpy).toHaveBeenCalledWith(selectedAssembly.id, replaceAssemblyRequest);
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch saveAssemblyEditAssembly when there are no item changes', () => {
      const subject = TestBed.inject(AssembliesEffects);
      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: selectedList.id,
      };

      const assemblyItemsUi: AssemblyItemUi[] = [];

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
        }),
      });

      const expectedAction = AssembliesActions.saveAssemblyEditAssembly({
        replaceAssemblyRequest
      });

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(
          hot('-a', { a: expectedAction })
        );
      });
    });

    it('should dispatch saveAssemblySuccess action when both requests succeed and assembly is new', () => {
      assembliesFacade.selectedAssembly$ = of(undefined);

      const createAssemblyRequest = {
        assemblyId: null,
        description: 'New Assembly',
        listId: selectedList.id,
      };

      const serviceStub = TestBed.inject(AssembliesService);
      const serviceCreateAssemblySpy = jest.spyOn(serviceStub, 'createAssembly').mockReturnValue(of(createResponse));
      const serviceSaveAssemblyItemsSpy = jest.spyOn(serviceStub, 'saveAssemblyItems').mockReturnValue(of(saveItemsResponse));

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'success');

      const subject = TestBed.inject(AssembliesEffects);

      const itemRequest: ItemRequest = {
        itemId: assemblyItemUi.id,
        operation: OperationType.Update,
        item: {
          quantity: 5,
          sourceId: undefined,
          source: undefined,
          calculationBase: undefined,
          frequency: undefined
        }
      }
      const itemsRequest: ItemsRequest = { assemblyId: selectedAssembly.id, items: [itemRequest] };

      const createAssemblyResponse = {
        assemblyId: selectedAssembly.id,
        description: 'New Assembly',
        created: new Date(),
        modified: new Date()
      };

      const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUi];

      actions$ = hot('-a', {
        a: AssembliesActions.saveNewAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
        }),
      });

      const expectedAction = AssembliesActions.saveAssemblySuccess({
        assembly: {
          id: createAssemblyResponse.assemblyId,
          description: createAssemblyResponse.description,
          created: expect.any(Date),
          modified: expect.any(Date),
        },
        itemsResponse: saveItemsResponse,
      });

      expect(subject.saveNewAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveNewAssembly$).toBeObservable(
          hot('-a', { a: expectedAction })
        );
        expect(serviceSaveAssemblyItemsSpy).toHaveBeenCalledWith(itemsRequest);
        expect(serviceCreateAssemblySpy).toHaveBeenCalledWith(createAssemblyRequest);
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch saveAssemblyFailure action when create assembly fails', () => {
      assembliesFacade.selectedAssembly$ = of(undefined);

      const errorResponse = new HttpErrorResponse({
        error: '400 error',
        status: 400,
        statusText: 'Validation Error',
      });
      const serviceErrorResponse = cold('#', null, errorResponse);

      const serviceStub = TestBed.inject(AssembliesService);
      const serviceCreateAssemblySpy = jest.spyOn(serviceStub, 'createAssembly').mockReturnValue(serviceErrorResponse);

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const subject = TestBed.inject(AssembliesEffects);

      const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUi];

      actions$ = hot('-a', {
        a: AssembliesActions.saveNewAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
        }),
      });

      const errorMessage = 'Error saving assembly and assembly items';
      const expectedAction = AssembliesActions.saveAssemblyFailure(
        { error: new Error(errorMessage) }
      );

      const createAssemblyRequest = {
        assemblyId: null,
        description: 'New Assembly',
        listId: selectedList.id,
      };

      expect(subject.saveNewAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveNewAssembly$).toBeObservable(
          hot('-a', { a: expectedAction })
        );
        expect(serviceCreateAssemblySpy).toHaveBeenCalledWith(createAssemblyRequest);
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch saveAssemblyFailure action when adding items fails', () => {
      assembliesFacade.selectedAssembly$ = of(undefined);

      const errorResponse = new HttpErrorResponse({
        error: '400 error',
        status: 400,
        statusText: 'Validation Error',
      });
      const serviceErrorResponse = cold('#', null, errorResponse);

      const serviceStub = TestBed.inject(AssembliesService);
      const serviceCreateAssemblySpy = jest.spyOn(serviceStub, 'createAssembly').mockReturnValue(of(createResponse));
      const serviceSaveAssemblyItemsSpy = jest.spyOn(serviceStub, 'saveAssemblyItems').mockReturnValue(serviceErrorResponse);

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const subject = TestBed.inject(AssembliesEffects);

      const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUi];

      actions$ = hot('-a', {
        a: AssembliesActions.saveNewAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
        }),
      });

      const errorMessage = 'Error saving assembly and assembly items';
      const expectedAction = AssembliesActions.saveAssemblyFailure(
        { error: new Error(errorMessage) }
      );

      const itemRequest: ItemRequest = {
        itemId: assemblyItemUi.id,
        operation: OperationType.Update,
        item: {
          quantity: 5,
          sourceId: undefined,
          source: undefined,
          calculationBase: undefined,
          frequency: undefined
        }
      }
      const itemsRequest: ItemsRequest = { assemblyId: selectedAssembly.id, items: [itemRequest] };

      const createAssemblyRequest = {
        assemblyId: null,
        description: 'New Assembly',
        listId: selectedList.id,
      };

      expect(subject.saveNewAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveNewAssembly$).toBeObservable(
          hot('-a', { a: expectedAction })
        );
        expect(serviceCreateAssemblySpy).toHaveBeenCalledWith(createAssemblyRequest);
        expect(serviceSaveAssemblyItemsSpy).toHaveBeenCalledWith(itemsRequest);
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('deleteAssemblyItem', () => {
      it('should display a message and show a success toast when deleteAssemblyItem action is dispatched', () => {
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'success');

        const translocoStub = TestBed.inject(TranslocoService);
        jest.spyOn(translocoStub, 'translate');

        const subject = TestBed.inject(AssembliesEffects);

        actions$ = hot('-a', {
          a: AssembliesActions.deleteAssemblyItem({
            id: 'dummy'
          }),
        });

        expect(subject.deleteAssemblyItem$).toSatisfyOnFlush(() => {
          expect(toastSpy).toHaveBeenCalledWith('assemblies.assemblyDetailsGrid.successDeleteItem');
        });
      });
    });

    describe('addAssemblyItem', () => {
      it('should display a message and show a success toast when deleteAssemblyItem action is dispatched', () => {
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'success');

        const translocoStub = TestBed.inject(TranslocoService);
        jest.spyOn(translocoStub, 'translate');

        const subject = TestBed.inject(AssembliesEffects);

        actions$ = hot('-a', {
          a: AssembliesActions.addAssemblyItem({
            assemblyItem: undefined
          }),
        });

        expect(subject.addAssemblyItem$).toSatisfyOnFlush(() => {
          expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesContentSearch.successAddItem');
        });
      });
    });
  });
});
