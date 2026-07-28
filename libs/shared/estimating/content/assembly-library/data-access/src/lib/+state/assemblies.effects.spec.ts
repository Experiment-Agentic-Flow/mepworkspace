import { HttpErrorResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  DiscoveryItem,
  DiscoveryItemResponse,
  DiscoveryReference,
} from '@hcworkspace/shared/estimating/content/topaz/model';
import {
  Assembly,
  AssemblyItemUi,
  CalculationBaseType,
  ContentList,
  CreateAssemblyResponse,
  ItemRequest,
  ItemSourceType,
  ItemsRequest,
  ItemsResponse,
  MeasureType,
  OperationType,
  ReplaceAssemblyRequest,
  ReplaceAssemblyResponse,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';

import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import { discoveryItemMapper } from '@hcworkspace/shared/estimating/content/topaz/util';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/content/assembly-library/api';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { AssembliesService } from '../services/assemblies.service';
import { ContentListManagerService } from '../services/content-list-manager.service';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesEffects } from './assemblies.effects';
import { AssembliesFacade } from './assemblies.facade';
import { ItemConverterFactoryService } from '../services/item-converter-factory.service';
import { AssembliesContentSearchProviders } from '../services/assemblies-content-search-providers';
import { assembliesQuery } from './assemblies.selectors';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';

describe('AssembliesEffects', () => {
  let actions$: ReplaySubject<any>;
  let customAssembliesApi: CustomAssembliesApi;
  let assembliesFacade: AssembliesFacade;
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;
  let itemConverterFactoryService: ItemConverterFactoryService;
  let assembliesContentSearchProviders: AssembliesContentSearchProviders;
  let contentListManagementService: ContentListManagementService;

  const mepAuthenticateFacadeStub = <MepAuthenticateFacade>{
    sessionToken$: of({ name: 'sessionTokenName', accessToken: 'accessToken' }),
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    itemConverterFactoryService = MockService(ItemConverterFactoryService);
    assembliesContentSearchProviders = MockService(AssembliesContentSearchProviders, {
      assembliesContentProviders$: EMPTY,
    });
    customAssembliesApi = MockService(CustomAssembliesApi);
    assembliesFacade = MockService(AssembliesFacade);

    assembliesFacade.selectedList$ = EMPTY;
    assembliesFacade.selectedAssembly$ = EMPTY;
    assembliesFacade.trackingAssemblyItems$ = EMPTY;

    trimbleContentExplorerApi = MockService(TrimbleContentExplorerApi, {
      updateDiscoveryItemsWithCustomProperties(discountItems, laborUnits) {
        return Promise.resolve(
          discountItems.map((item) => ({
            ...item,
          }))
        );
      },
    });

    const router: Router = {
      navigate: () => {},
    } as any;

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        AssembliesEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: AssembliesService, useFactory: () => MockService(AssembliesService) },
        { provide: ContentListManagerService, useFactory: () => MockService(ContentListManagerService) },
        { provide: ContentListManagementService, useFactory: () => MockService(ContentListManagementService) },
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
        { provide: TrimbleContentExplorerApi, useValue: trimbleContentExplorerApi },
        { provide: ItemConverterFactoryService, useValue: itemConverterFactoryService },
        { provide: AssembliesContentSearchProviders, useValue: assembliesContentSearchProviders },
      ],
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
        catalogNumber: 'catalogNumber',
        manufacturerName: 'manufacturerName',
        installationType: 'installationType',
        color: 'color',
        material: 'material',
        finish: 'finish',
      };

      const response = cold('a', { a: [item] });
      const serviceSpy = jest.spyOn(serviceStub, 'getAllItems').mockReturnValue(response);
      actions$ = hot('-a', {
        a: AssembliesActions.loadAssemblyItems({
          selectedAssemblyId: 'id',
          assemblyCategory: AssemblyCategory.Designation,
        }),
      }) as any;

      expect(subject.loadAssemblyItems$).toSatisfyOnFlush(() => {
        expect(subject.loadAssemblyItems$).toBeObservable(
          hot('-a', {
            a: AssembliesActions.loadAssemblyItemsSuccess({
              assemblyId: 'id',
              items: [item],
              assemblyCategory: AssemblyCategory.Designation,
            }),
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
        a: AssembliesActions.loadAssemblyItems({
          selectedAssemblyId: 'id',
          assemblyCategory: AssemblyCategory.Designation,
        }),
      }) as any;

      expect(subject.loadAssemblyItems$).toSatisfyOnFlush(() => {
        expect(subject.loadAssemblyItems$).toBeObservable(
          hot('-a', { a: AssembliesActions.loadAssemblyItemsFailure({ error: errorResponse }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });
  });

  describe('loadAssemblyItemsSuccess$', () => {
    it('should redirect to assembly-builder when assemblyCategory is not designation', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      actions$ = hot('-a-|', {
        a: AssembliesActions.loadAssemblyItemsSuccess({ assemblyId: 'dummy', items: [], assemblyCategory: null }),
      }) as any;

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.loadAssemblyItemsSuccess$).toSatisfyOnFlush(() => {
        expect(effect.loadAssemblyItemsSuccess$).toBeObservable(
          hot('-a-|', {
            a: AssembliesActions.loadAssemblyItemsSuccess({ assemblyId: 'dummy', items: [], assemblyCategory: null }),
          })
        );

        expect(routerSpy).toHaveBeenCalledWith(['assembly-builder']);
      });
    });

    it('should redirect to designation-builder when assemblyCategory is designation', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      actions$ = hot('-a-|', {
        a: AssembliesActions.loadAssemblyItemsSuccess({
          assemblyId: 'dummy',
          items: [],
          assemblyCategory: AssemblyCategory.Designation,
        }),
      }) as any;

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.loadAssemblyItemsSuccess$).toSatisfyOnFlush(() => {
        expect(effect.loadAssemblyItemsSuccess$).toBeObservable(
          hot('-a-|', {
            a: AssembliesActions.loadAssemblyItemsSuccess({
              assemblyId: 'dummy',
              items: [],
              assemblyCategory: AssemblyCategory.Designation,
            }),
          })
        );

        expect(routerSpy).toHaveBeenCalledWith(['designation-builder']);
      });
    });
  });

  describe('createAssembly$', () => {
    it('should redirect to assembly-builder if assemblyCategory is not a designation', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      actions$ = hot('-a-|', {
        a: AssembliesActions.createAssembly({ assemblyCategory: AssemblyCategory.Assembly }),
      }) as any;

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.createAssembly$).toSatisfyOnFlush(() => {
        expect(effect.createAssembly$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.createAssembly({ assemblyCategory: AssemblyCategory.Assembly }) })
        );

        expect(routerSpy).toHaveBeenCalledWith(['assembly-builder']);
      });
    });

    it('should redirect to designation-builder if assemblyCategory is a designation', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      actions$ = hot('-a-|', {
        a: AssembliesActions.createAssembly({ assemblyCategory: AssemblyCategory.Designation }),
      }) as any;

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.createAssembly$).toSatisfyOnFlush(() => {
        expect(effect.createAssembly$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.createAssembly({ assemblyCategory: AssemblyCategory.Designation }) })
        );

        expect(routerSpy).toHaveBeenCalledWith(['designation-builder']);
      });
    });
  });

  describe('searchForItems', () => {
    it('should dispatch addAssemblyItems action on success of Search For Items - topaz item', () => {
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
        measureType: MeasureType.Count,
      } as AssemblyItemUi;

      customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(of(topazItems));
      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of([]));
      jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockReturnValue({} as DiscoveryItem);

      actions$ = hot('-a-|', {
        a: AssembliesActions.searchForItems({
          assemblyItems: [
            {
              id: '1',
              calculationBase: CalculationBaseType.Count,
              sourceId: '1',
              source: ItemSourceType.Topaz,
            } as AssemblyItemUi,
          ],
        }),
      }) as any;
      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.searchForItems$).toSatisfyOnFlush(() => {
        expect(effect.searchForItems$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.addAssemblyItems({ assemblyItems: [assemblyItem] }) })
        );
      });
    });

    [
      { measureTypeString: 'count', measureType: MeasureType.Count },
      { measureTypeString: 'length', measureType: MeasureType.Length },
    ].forEach((measureType) => {
      it('should dispatch addAssemblyItems action on success of Search For Items - contentList item with count and length measureType', () => {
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
          measureType: measureType.measureType,
        } as AssemblyItemUi;

        const contentListItem = {
          id: '1',
          description: 'Stud (Wedge) Anchor - Plated Steel',
          itemProps: {
            size: '3/8-16 x 2-1/4"',
            priceQuantity: 0,
            laborQuantity: 0,
            measureType: measureType.measureTypeString,
            unitPrice: 1,
            laborHours: 1,
          },
          listId: '1',
          source: 'contentListManager',
          sourceIdentifier: '1',
        } as ContentListItem;

        const assemblyItemToAdd = {
          id: '1',
          calculationBase: CalculationBaseType.Count,
          sourceId: '1',
          source: ItemSourceType.ContentListManager,
        } as AssemblyItemUi;

        customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(of([]));
        customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of([contentListItem]));
        jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockReturnValue({} as DiscoveryItem);

        actions$ = hot('-a-|', { a: AssembliesActions.searchForItems({ assemblyItems: [assemblyItemToAdd] }) }) as any;

        const effect = TestBed.inject(AssembliesEffects);

        expect(effect.searchForItems$).toSatisfyOnFlush(() => {
          expect(effect.searchForItems$).toBeObservable(
            hot('-a-|', { a: AssembliesActions.addAssemblyItems({ assemblyItems: [assemblyItem] }) })
          );
        });
      });
    });

    it('should dispatch addAssemblyItems action on success of Search For Items default price and labor', () => {
      const topazItem = {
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
        source: 'topaz',
        calculationBase: CalculationBaseType.Count,
        measureType: MeasureType.Count,
      } as AssemblyItemUi;

      const contentListItem = {
        id: '1',
        description: 'Stud (Wedge) Anchor - Plated Steel',
        itemProps: {
          size: '3/8-16 x 2-1/4"',
          priceQuantity: 0,
          laborQuantity: 0,
          unitPrice: 1,
          laborHours: 1,
        },
        listId: '1',
        source: 'contentListManager',
        sourceIdentifier: '1',
      } as ContentListItem;

      const assemblyItemToAdd = {
        id: '1',
        calculationBase: CalculationBaseType.Count,
        sourceId: '1',
        source: 'topaz',
      } as AssemblyItemUi;
      const assemblyItems = new Array(200).fill({}).map(() => ({ ...assemblyItem }));
      assemblyItem;
      const assemblyItemsToAdd = new Array(200).fill({}).map(() => ({ ...assemblyItemToAdd }));
      const topazItems = new Array(100).fill({}).map(() => ({ ...topazItem }));

      customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(of(topazItems));
      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of([contentListItem]));
      jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockReturnValue({} as DiscoveryItem);

      actions$ = hot('-a-|', { a: AssembliesActions.searchForItems({ assemblyItems: assemblyItemsToAdd }) }) as any;

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.searchForItems$).toSatisfyOnFlush(() => {
        expect(effect.searchForItems$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.addAssemblyItems({ assemblyItems: [assemblyItem] }) })
        );
      });
    });

    it('should dispatch searchForItemsFailure on failed to retrieve item details from discovery service ', () => {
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
          laborHours: 1,
        },
        listId: '1',
        source: 'contentListManager',
        sourceIdentifier: '1',
      } as ContentListItem;

      const serviceErrorResponse = cold('#', null, errorResponse);
      customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(serviceErrorResponse);
      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of(contentListItem));
      jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockReturnValue({} as DiscoveryItem);

      actions$ = hot('-a-|', {
        a: AssembliesActions.searchForItems({
          assemblyItems: [
            {
              id: '1',
              calculationBase: CalculationBaseType.Count,
              sourceId: '1',
              source: ItemSourceType.Topaz,
            } as AssemblyItemUi,
            {
              id: '1',
              calculationBase: CalculationBaseType.Count,
              sourceId: '1',
              source: ItemSourceType.ContentListManager,
            } as AssemblyItemUi,
          ],
        }),
      }) as any;

      const effect = TestBed.inject(AssembliesEffects);
      expect(effect.searchForItems$).toSatisfyOnFlush(() => {
        expect(effect.searchForItems$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.searchForItemsFailure({ error: errorResponse }) })
        );
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch addAssemblyItems when there are no items', () => {
      actions$ = hot('-a-|', { a: AssembliesActions.searchForItems({ assemblyItems: [] }) }) as any;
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
          laborHours: 3,
        },
        listId: '1',
        source: 'contentListManager',
        sourceIdentifier: '1',
      } as ContentListItem;

      customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(of(topazItems));
      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of([contentListItem]));
      jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockReturnValue({} as DiscoveryItem);

      actions$ = hot('-a-|', {
        a: AssembliesActions.searchForItems({
          assemblyItems: [
            {
              id: '1',
              calculationBase: CalculationBaseType.Length,
              sourceId: '1',
              source: ItemSourceType.Topaz,
            } as AssemblyItemUi,
            {
              id: '2',
              calculationBase: CalculationBaseType.Length,
              sourceId: '1',
              source: ItemSourceType.ContentListManager,
            } as AssemblyItemUi,
          ],
        }),
      }) as any;

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.searchForItems$).toSatisfyOnFlush(() => {
        expect(effect.searchForItems$).toBeObservable(
          hot('-a-|', {
            a: AssembliesActions.addAssemblyItems({ assemblyItems: [assemblyItemTopaz, assemblyItemContent] }),
          })
        );
      });
    });

    it('should dispatch addTopazItem on success of Search For Items, no content item', () => {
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
      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of([]));
      jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockReturnValue({} as DiscoveryItem);

      actions$ = hot('-a-|', {
        a: AssembliesActions.searchForItems({
          assemblyItems: [
            {
              id: '1',
              calculationBase: CalculationBaseType.Length,
              sourceId: '1',
              source: ItemSourceType.Topaz,
            } as AssemblyItemUi,
          ],
        }),
      }) as any;

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.searchForItems$).toSatisfyOnFlush(() => {
        expect(effect.searchForItems$).toBeObservable(
          hot('-a-|', { a: AssembliesActions.addAssemblyItems({ assemblyItems: [assemblyItemTopaz] }) })
        );
      });
    });

    it('should call map to discovery item with correct parameters', () => {
      const discoveryItemsResponse = {
        componentId: '1',
        product: {
          name: 'Stud (Wedge) Anchor - Plated Steel',
          manufacturerName: 'Powers Fasteners',
          class: 'Anchors',
          line: 'Plated Steel Anchors',
          type: 'Wedge Anchor',
          installationType: 'Plated Steel',
        },
        componentName: '3/8-16 x 2-1/4"',
        attributes: { measureType: MeasureType.Length, material: 'Steel', color: 'Red', finish: 'Plated' },
        references: { catalogNumber: '7410SD1', internalSources: ['buildingData'] } as DiscoveryReference,
        componentGroup: 'Hardware',
      } as DiscoveryItemResponse;

      const discoveryItem = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        manufacturerName: 'Powers Fasteners',
        itemType: 'Wedge Anchor',
        material: 'Steel',
        measureType: 'Length',
        catalogNumber: '7410SD1',
        color: 'Red',
        size: '3/8-16 x 2-1/4"',
        finish: 'Plated',
        installationType: 'Plated Steel',
        laborHours: undefined,
        laborQuantity: undefined,
        laborValues: {},
        modelSources: [],
        priceQuantity: undefined,
        unitPrice: undefined,
      } as DiscoveryItem;

      const contentListItem = {
        id: '1',
        description: 'Stud (Wedge) Anchor - Plated Steel',
        itemProps: {
          size: '3/8-16 x 2-1/4"',
          priceQuantity: 0,
          laborQuantity: 0,
          measureType: 'length',
          unitPrice: 1,
          laborHours: 1,
        },
        listId: '1',
        source: 'contentListManager',
        sourceIdentifier: '1',
      } as ContentListItem;

      const spy = jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem');

      customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(of([discoveryItemsResponse]));
      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of([contentListItem]));
      jest
        .spyOn(trimbleContentExplorerApi, 'updateDiscoveryItemsWithCustomProperties')
        .mockResolvedValue(Promise.resolve([discoveryItem]));

      actions$ = hot('-a-|', {
        a: AssembliesActions.searchForItems({
          assemblyItems: [
            {
              id: '1',
              calculationBase: CalculationBaseType.Length,
              sourceId: '1',
              source: ItemSourceType.Topaz,
            } as AssemblyItemUi,
          ],
        }),
      }) as any;

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.searchForItems$).toSatisfyOnFlush(() => {
        expect(spy).toHaveBeenCalledWith(discoveryItemsResponse, LaborUnits.TrimbleLabor);
      });
    });

    it('should call updateDiscoveryItemsWithCustomProperties', () => {
      const discoveryItemsResponse = [
        {
          componentId: '1',
          product: {
            name: 'Stud (Wedge) Anchor - Plated Steel',
            manufacturerName: 'Powers Fasteners',
            class: 'Anchors',
            line: 'Plated Steel Anchors',
            type: 'Wedge Anchor',
            installationType: 'Plated Steel',
          },
          componentName: '3/8-16 x 2-1/4"',
          attributes: { measureType: MeasureType.Count, material: 'Steel', color: 'Red', finish: 'Plated' },
          references: { catalogNumber: '7410SD1', internalSources: ['buildingData'] } as DiscoveryReference,
          componentGroup: 'Hardware',
        },
      ] as DiscoveryItemResponse[];

      const discoveryItem = {
        id: '1',
        itemDescription: 'Stud (Wedge) Anchor - Plated Steel',
        manufacturerName: 'Powers Fasteners',
        itemType: 'Wedge Anchor',
        material: 'Steel',
        measureType: 'Count',
        catalogNumber: '7410SD1',
        color: 'Red',
        size: '3/8-16 x 2-1/4"',
        finish: 'Plated',
        installationType: 'Plated Steel',
        laborHours: undefined,
        laborQuantity: undefined,
        laborValues: {},
        modelSources: [],
        priceQuantity: undefined,
        unitPrice: undefined,
      } as DiscoveryItem;

      jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockReturnValue(discoveryItem);

      customAssembliesApi.getTopazItemsDetails = jest.fn().mockReturnValue(of(discoveryItemsResponse));
      customAssembliesApi.getContentListItemsDetails = jest.fn().mockReturnValue(of([]));
      const updateDiscoveryItemsWithCustomPropertiesSpy = jest
        .spyOn(trimbleContentExplorerApi, 'updateDiscoveryItemsWithCustomProperties')
        .mockResolvedValue(Promise.resolve([discoveryItem]));

      actions$ = hot('-a-|', {
        a: AssembliesActions.searchForItems({
          assemblyItems: [
            {
              id: '1',
              calculationBase: CalculationBaseType.Count,
              sourceId: '1',
              source: ItemSourceType.Topaz,
            } as AssemblyItemUi,
          ],
        }),
      }) as any;

      const effect = TestBed.inject(AssembliesEffects);

      expect(effect.searchForItems$).toSatisfyOnFlush(() => {
        expect(updateDiscoveryItemsWithCustomPropertiesSpy).toHaveBeenCalledWith(
          [discoveryItem],
          LaborUnits.TrimbleLabor
        );
      });
    });
  });

  describe('moveAssembly', () => {
    it('should dispatch moveAssemblySuccess action when moveAssembly got success', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      jest.spyOn(serviceStub, 'moveAssembly').mockReturnValue(of(null));

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'success');

      const subject = TestBed.inject(AssembliesEffects);
      const emits = [];
      subject.moveAssembly$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssembliesActions.moveAssembly({
          assemblyId: '1',
          lowerBoundId: '2',
          upperBoundId: '3',
          destinationListId: null,
        })
      );

      // Assert
      expect(emits[0]).toEqual(AssembliesActions.moveAssemblySuccess());
      expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.assemblyMovedSuccess');
    });

    it('should dispatch moveAssemblyToDifferentListSuccess action when moveAssembly got success and destinationListId is set', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      jest.spyOn(serviceStub, 'moveAssembly').mockReturnValue(of(null));

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'success');

      const subject = TestBed.inject(AssembliesEffects);
      const emits = [];
      subject.moveAssembly$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssembliesActions.moveAssembly({
          assemblyId: '1',
          lowerBoundId: '2',
          upperBoundId: '3',
          destinationListId: 'id',
        })
      );

      // Assert
      expect(emits[0]).toEqual(AssembliesActions.moveAssemblyToDifferentListSuccess({ assemblyId: '1' }));
      expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.assemblyMovedSuccess');
    });

    it('should dispatch failure action when moveAssembly got failed', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      jest.spyOn(serviceStub, 'moveAssembly').mockReturnValue(throwError(() => new Error('error')));

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const subject = TestBed.inject(AssembliesEffects);
      const emits = [];
      subject.moveAssembly$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssembliesActions.moveAssembly({
          assemblyId: '1',
          lowerBoundId: '2',
          upperBoundId: '3',
          destinationListId: null,
        })
      );

      // Assert
      expect(emits[0]).toEqual(AssembliesActions.moveAssemblyFailure());
      expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.assemblyMovedFailure');
    });
  });

  describe('loadAssemblies$', () => {
    it('should dispatch an action to loadAssembliesSuccess after success retrieving assemblies', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(assembliesQuery.getIsOrderedContentShown, false);
      const assembliesResponse = of([
        {
          id: '854925',
          key: 'A1',
          description: 'Asset',
          created: '10.02.2023',
          modified: '10.02.2023',
          assemblyType: AssemblyType.LengthAndCount,
        },
        {
          id: '466752',
          key: 'A2',
          description: 'Asset Creation ',
          created: '09.02.2023',
          modified: '09.02.2023',
          assemblyType: AssemblyType.Count,
        },
      ]);
      const serviceSpy = jest.spyOn(serviceStub, 'getAllAssemblies').mockReturnValue(assembliesResponse);
      actions$ = hot('-a', {
        a: AssembliesActions.loadAssemblies({
          listId: null,
        }),
      }) as any;

      expect(subject.loadAssemblies$).toSatisfyOnFlush(() => {
        expect(subject.loadAssemblies$).toBeObservable(
          hot('-a', { a: AssembliesActions.loadAssembliesSuccess({ assemblies: <any>assembliesResponse }) })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to loadAssembliesSuccess after success retrieving assemblies with ordered content', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(assembliesQuery.getIsOrderedContentShown, true);
      const assembliesResponse = of([
        {
          id: '854925',
          key: 'A1',
          description: 'Asset',
          created: '10.02.2023',
          modified: '10.02.2023',
        },
        {
          id: '466752',
          key: 'A2',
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
      }) as any;

      expect(subject.loadAssemblies$).toSatisfyOnFlush(() => {
        expect(subject.loadAssemblies$).toBeObservable(
          hot('-a', { a: AssembliesActions.loadAssembliesSuccess({ assemblies: <any>assembliesResponse }) })
        );
        expect(serviceSpy).toHaveBeenCalledWith(null, 'orderKey');
      });
    });

    it('should dispatch an action to loadAssembliesFailure when there has been error retrieving assemblies', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(assembliesQuery.getIsOrderedContentShown, false);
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
      }) as any;

      expect(subject.loadAssemblies$).toBeObservable(
        hot('-a', { a: AssembliesActions.loadAssembliesFailure({ error: errorResponse }) })
      );
    });
  });

  describe('deleteAssembly$', () => {
    [{ category: AssemblyCategory.Assembly }, { category: AssemblyCategory.Designation }].forEach(
      (assemblyCategory) => {
        it('should dispatch an action to deleteAssemblySuccess after assembly was deleted', () => {
          const serviceStub = TestBed.inject(AssembliesService);
          const subject = TestBed.inject(AssembliesEffects);
          const deleteResponse = of(true);

          const serviceResponse = cold('a', { a: deleteResponse });
          const serviceSpy = jest.spyOn(serviceStub, 'deleteAssembly').mockReturnValue(serviceResponse);
          actions$ = hot('-a', {
            a: AssembliesActions.deleteAssembly({ assemblyId: '456', assemblyCategory: assemblyCategory.category }),
          }) as any;

          expect(subject.deleteAssembly$).toSatisfyOnFlush(() => {
            expect(subject.deleteAssembly$).toBeObservable(
              hot('-a', { a: AssembliesActions.deleteAssemblySuccess({ assemblyId: '456' }) })
            );
            expect(serviceSpy).toHaveBeenCalled();
          });
        });
      }
    );

    [{ category: AssemblyCategory.Assembly }, { category: AssemblyCategory.Designation }].forEach(
      (assemblyCategory) => {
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
            a: AssembliesActions.deleteAssembly({ assemblyId: '456', assemblyCategory: assemblyCategory.category }),
          }) as any;

          expect(subject.deleteAssembly$).toSatisfyOnFlush(() => {
            expect(subject.deleteAssembly$).toBeObservable(hot('-a', { a: AssembliesActions.deleteAssemblyFailure() }));
            expect(serviceSpy).toHaveBeenCalled();
          });
        });
      }
    );
  });

  describe('duplicateAssembly$', () => {
    it('should dispatch an action to duplicateAssemblySuccess after assembly was duplicated with correct mapped properties', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AssembliesEffects);

      const createAssemblyResponse = {
        assemblyId: 'new-assembly-id',
        created: '2020-01-01T00:00:00Z',
        modified: '2020-01-01T00:00:00Z',
        assemblyCategory: AssemblyCategory.Assembly,
      };

      const createAssemblyRequest = {
        description: 'Duplicated Assembly',
        listId: 'list-123',
        assemblyId: 'original-assembly-id',
        assemblyCategory: AssemblyCategory.Assembly,
        assemblyType: AssemblyType.Count,
      };

      const serviceResponse = cold('a', { a: createAssemblyResponse });
      const serviceSpy = jest.spyOn(serviceStub, 'createAssembly').mockReturnValue(serviceResponse);

      actions$ = hot('-a', {
        a: AssembliesActions.duplicateAssembly({ createAssemblyRequest }),
      }) as any;

      expect(subject.duplicateAssembly$).toSatisfyOnFlush(() => {
        expect(subject.duplicateAssembly$).toBeObservable(
          hot('-a', {
            a: expect.objectContaining({
              type: AssembliesActions.duplicateAssemblySuccess.type,
              assembly: expect.objectContaining({
                id: createAssemblyResponse.assemblyId,
                description: createAssemblyRequest.description,
                created: expect.any(Date),
                modified: expect.any(Date),
                category: createAssemblyRequest.assemblyCategory,
                assemblyType: createAssemblyRequest.assemblyType,
              }),
            }),
          })
        );
        expect(serviceSpy).toHaveBeenCalledWith(createAssemblyRequest);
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
      };
      actions$ = hot('-a', {
        a: AssembliesActions.duplicateAssembly({ createAssemblyRequest }),
      }) as any;

      expect(subject.duplicateAssembly$).toSatisfyOnFlush(() => {
        expect(subject.duplicateAssembly$).toBeObservable(
          hot('-a', { a: AssembliesActions.duplicateAssemblyFailure() })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should dispatch an action to duplicateAssemblyFailure if the assemblyId is not specified', () => {
      const subject = TestBed.inject(AssembliesEffects);

      const createAssemblyRequest = {
        description: 'description',
        listId: 'listId',
        assemblyId: null,
      };
      actions$ = hot('-a', {
        a: AssembliesActions.duplicateAssembly({ createAssemblyRequest }),
      }) as any;

      expect(subject.duplicateAssembly$).toSatisfyOnFlush(() => {});
    });
  });

  describe('saveAssemblyEditAssembly$', () => {
    [{ assemblyCategory: AssemblyCategory.Assembly }, { assemblyCategory: AssemblyCategory.Designation }].forEach(
      (testCase) => {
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
            modified: new Date(),
          };

          const editResponse: ReplaceAssemblyResponse = {
            created: new Date().toISOString(),
            modified: new Date().toISOString(),
          };

          const serviceStub = TestBed.inject(AssembliesService);
          const serviceEditAssemblySpy = jest.spyOn(serviceStub, 'editAssembly').mockReturnValue(of(editResponse));

          const toastServiceStub = TestBed.inject(MepToastService);
          const toastSpy = jest.spyOn(toastServiceStub, 'success');

          const subject = TestBed.inject(AssembliesEffects);
          const assemblyCategory = testCase.assemblyCategory;

          actions$ = hot('-a', {
            a: AssembliesActions.saveAssemblyEditAssembly({
              replaceAssemblyRequest,
              assemblyCategory,
            }),
          }) as any;

          const expectedAction = AssembliesActions.saveAssemblyEditAssemblySucces({
            assembly: {
              id: editAssemblyResponse.assemblyId,
              description: editAssemblyResponse.description,
              created: expect.any(Date),
              modified: expect.any(Date),
            },
          });

          expect(subject.saveAssemblyEditAssembly$).toSatisfyOnFlush(() => {
            expect(subject.saveAssemblyEditAssembly$).toBeObservable(hot('-a', { a: expectedAction }));
            expect(serviceEditAssemblySpy).toHaveBeenCalledWith(selectedAssembly.id, replaceAssemblyRequest);
            expect(toastSpy).toHaveBeenCalledTimes(1);
          });
        });
      }
    );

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
      const assemblyCategory = AssemblyCategory.Assembly;

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssemblyEditAssembly({
          replaceAssemblyRequest,
          assemblyCategory,
        }),
      }) as any;

      const expectedAction = AssembliesActions.saveAssemblyFailure({
        error: errorResponse,
      });

      expect(subject.saveAssemblyEditAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssemblyEditAssembly$).toBeObservable(hot('-a', { a: expectedAction }));
        expect(serviceEditAssemblySpy).toHaveBeenCalledWith(selectedAssembly.id, replaceAssemblyRequest);
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('saveAssembly$', () => {
    const editResponse: ReplaceAssemblyResponse = {
      created: new Date().toISOString(),
      modified: new Date().toISOString(),
    };
    const createResponse: CreateAssemblyResponse = {
      assemblyId: '456',
      created: new Date().toISOString(),
      modified: new Date().toISOString(),
    };
    const createdItem = {
      index: 0,
      itemId: '345',
    };

    const saveItemsResponse: ItemsResponse = { createdItems: [createdItem] };
    const selectedList = { id: '123', description: 'List' } as ContentList;
    const selectedAssembly = { id: '456', description: 'Assembly' } as Assembly;
    const assemblyItemUi = { id: '789', itemDescription: 'Assembly', quantity: 5 } as AssemblyItemUi;
    const trackingItemUi = { id: '789', itemDescription: 'Assembly', quantity: 1 } as AssemblyItemUi;
    const trackingAssemblyItems: AssemblyItemUi[] = [trackingItemUi];

    beforeEach(() => {
      assembliesFacade.selectedList$ = of(selectedList);
      assembliesFacade.selectedAssembly$ = of(selectedAssembly);
      assembliesFacade.trackingAssemblyItems$ = of(trackingAssemblyItems);
    });

    [{ assemblyCategory: AssemblyCategory.Assembly }, { assemblyCategory: AssemblyCategory.Designation }].forEach(
      (testCase) => {
        it('should dispatch saveAssemblySuccess action when create request success', () => {
          assembliesFacade.trackingAssemblyItems$ = of([]);
          const serviceStub = TestBed.inject(AssembliesService);
          const serviceSaveAssemblyItemsSpy = jest
            .spyOn(serviceStub, 'saveAssemblyItems')
            .mockReturnValue(of(saveItemsResponse));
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
              frequency: undefined,
              sanitizedProps: undefined,
              isQuotedItem: false,
            },
          };

          const itemsRequest: ItemsRequest = {
            assemblyId: selectedAssembly.id,
            items: [itemRequest],
            assemblyCategory: testCase.assemblyCategory,
          };
          const replaceAssemblyRequest: ReplaceAssemblyRequest = {
            description: 'New Assembly',
            listId: selectedList.id,
          };
          const editAssemblyResponse = {
            assemblyId: selectedAssembly.id,
            description: 'New Assembly',
            created: new Date(),
            modified: new Date(),
          };
          const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUiCreate];
          const assemblyCategory = testCase.assemblyCategory;

          actions$ = hot('-a', {
            a: AssembliesActions.saveAssembly({
              name: 'New Assembly',
              assemblyItems: assemblyItemsUi,
              assemblyCategory: assemblyCategory,
            }),
          }) as any;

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
            expect(subject.saveAssembly$).toBeObservable(hot('-a', { a: expectedAction }));
            expect(serviceSaveAssemblyItemsSpy).toHaveBeenCalledWith(itemsRequest);
            expect(serviceEditAssemblySpy).toHaveBeenCalledWith(selectedAssembly.id, replaceAssemblyRequest);
            expect(toastSpy).toHaveBeenCalledTimes(1);
          });
        });
      }
    );

    it('should dispatch saveAssemblySuccess action when both requests succeed', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const serviceSaveAssemblyItemsSpy = jest
        .spyOn(serviceStub, 'saveAssemblyItems')
        .mockReturnValue(of(saveItemsResponse));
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
          frequency: undefined,
          sanitizedProps: undefined,
          isQuotedItem: false,
        },
      };

      const assemblyCategory = AssemblyCategory.Assembly;
      const itemsRequest: ItemsRequest = {
        assemblyId: selectedAssembly.id,
        items: [itemRequest],
        assemblyCategory: assemblyCategory,
      };

      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: selectedList.id,
        assemblyType: AssemblyType.Length,
      };

      const editAssemblyResponse = {
        assemblyId: selectedAssembly.id,
        description: 'New Assembly',
        created: new Date(),
        modified: new Date(),
      };

      const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUi];

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
          assemblyCategory: assemblyCategory,
          assemblyType: AssemblyType.Length,
        }),
      }) as any;

      const expectedAction = AssembliesActions.saveAssemblySuccess({
        assembly: {
          id: editAssemblyResponse.assemblyId,
          description: editAssemblyResponse.description,
          created: expect.any(Date),
          modified: expect.any(Date),
          assemblyType: AssemblyType.Length,
        },
        itemsResponse: saveItemsResponse,
      });

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(hot('-a', { a: expectedAction }));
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
      const assemblyCategory = AssemblyCategory.Assembly;

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
          assemblyCategory: assemblyCategory,
        }),
      }) as any;

      const expectedAction = AssembliesActions.saveAssemblyEditAssembly({
        replaceAssemblyRequest,
        assemblyCategory,
      });

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(hot('-a', { a: expectedAction }));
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
      const assemblyCategory = AssemblyCategory.Designation;

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: [assemblyItemUi],
          assemblyCategory: assemblyCategory,
        }),
      }) as any;

      const expectedAction = AssembliesActions.saveAssemblyEditAssembly({
        replaceAssemblyRequest,
        assemblyCategory,
      });

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(hot('-a', { a: expectedAction }));
      });
    });

    it('should dispatch saveAssemblyItemsSuccessEditAssemblyFailure action when only items request succeeded', () => {
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const editAssemblyResponse = cold('#', null, errorResponse);
      const saveItemsResponse: ItemsResponse = { createdItems: [createdItem] };

      const serviceStub = TestBed.inject(AssembliesService);
      const serviceSaveAssemblyItemsSpy = jest
        .spyOn(serviceStub, 'saveAssemblyItems')
        .mockReturnValue(of(saveItemsResponse));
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
          frequency: undefined,
          sanitizedProps: undefined,
          isQuotedItem: false,
        },
      };
      const itemsRequest: ItemsRequest = {
        assemblyId: selectedAssembly.id,
        items: [itemRequest],
        assemblyCategory: AssemblyCategory.Designation,
      };

      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: selectedList.id,
      };

      const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUi];
      const assemblyCategory = AssemblyCategory.Designation;

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
          assemblyCategory: assemblyCategory,
        }),
      }) as any;

      const expectedAction = AssembliesActions.saveAssemblyItemsSuccessEditAssemblyFailure({
        itemsResponse: saveItemsResponse,
      });

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(hot('-a', { a: expectedAction }));
        expect(serviceSaveAssemblyItemsSpy).toHaveBeenCalledWith(itemsRequest);
        expect(serviceEditAssemblySpy).toHaveBeenCalledWith(selectedAssembly.id, replaceAssemblyRequest);
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch saveAssemblyEditAssemblySuccessItemsFailure action when only assembly request succeeded', () => {
      const editResponse: ReplaceAssemblyResponse = {
        created: new Date().toISOString(),
        modified: new Date().toISOString(),
      };

      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const saveItemsResponse = cold('#', null, errorResponse);

      const serviceStub = TestBed.inject(AssembliesService);
      const serviceSaveAssemblyItemsSpy = jest
        .spyOn(serviceStub, 'saveAssemblyItems')
        .mockReturnValue(saveItemsResponse);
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
          frequency: undefined,
          sanitizedProps: undefined,
          isQuotedItem: false,
        },
      };
      const itemsRequest: ItemsRequest = {
        assemblyId: selectedAssembly.id,
        items: [itemRequest],
        assemblyCategory: AssemblyCategory.Designation,
      };

      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: selectedList.id,
      };

      const editAssemblyResponse = {
        assemblyId: selectedAssembly.id,
        description: 'New Assembly',
        created: new Date(),
        modified: new Date(),
      };

      const assemblyCategory = AssemblyCategory.Designation;

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
          assemblyCategory: assemblyCategory,
        }),
      }) as any;

      const expectedAction = AssembliesActions.saveAssemblyEditAssemblySuccessItemsFailure({
        assembly: {
          id: editAssemblyResponse.assemblyId,
          description: editAssemblyResponse.description,
          created: expect.any(Date),
          modified: expect.any(Date),
        },
      });

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(hot('-a', { a: expectedAction }));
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
      const serviceSaveAssemblyItemsSpy = jest
        .spyOn(serviceStub, 'saveAssemblyItems')
        .mockReturnValue(serviceErrorResponse);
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
          frequency: undefined,
          sanitizedProps: undefined,
          isQuotedItem: false,
        },
      };
      const itemsRequest: ItemsRequest = {
        assemblyId: selectedAssembly.id,
        items: [itemRequest],
        assemblyCategory: AssemblyCategory.Designation,
      };

      const replaceAssemblyRequest: ReplaceAssemblyRequest = {
        description: 'New Assembly',
        listId: selectedList.id,
      };

      const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUi];
      const assemblyCategory = AssemblyCategory.Designation;

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
          assemblyCategory: assemblyCategory,
        }),
      }) as any;
      const errorMessage = 'Error saving assembly and assembly items';
      const expectedAction = AssembliesActions.saveAssemblyFailure({ error: new Error(errorMessage) });

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(hot('-a', { a: expectedAction }));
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
      const assemblyCategory = AssemblyCategory.Designation;

      actions$ = hot('-a', {
        a: AssembliesActions.saveAssembly({
          name: 'New Assembly',
          assemblyItems: assemblyItemsUi,
          assemblyCategory: assemblyCategory,
        }),
      }) as any;

      const expectedAction = AssembliesActions.saveAssemblyEditAssembly({
        replaceAssemblyRequest,
        assemblyCategory,
      });

      expect(subject.saveAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveAssembly$).toBeObservable(hot('-a', { a: expectedAction }));
      });
    });

    [{ assemblyCategory: AssemblyCategory.Assembly }, { assemblyCategory: AssemblyCategory.Designation }].forEach(
      (testCase) => {
        it('should dispatch saveAssemblySuccess action when both requests succeed and assembly is new', () => {
          assembliesFacade.selectedAssembly$ = of(undefined);

          const createAssemblyRequest = {
            assemblyId: null,
            description: 'New Assembly',
            assemblyCategory: testCase.assemblyCategory,
            listId: selectedList.id,
          };

          const serviceStub = TestBed.inject(AssembliesService);
          const serviceCreateAssemblySpy = jest
            .spyOn(serviceStub, 'createAssembly')
            .mockReturnValue(of(createResponse));
          const serviceSaveAssemblyItemsSpy = jest
            .spyOn(serviceStub, 'saveAssemblyItems')
            .mockReturnValue(of(saveItemsResponse));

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
              frequency: undefined,
              sanitizedProps: undefined,
              isQuotedItem: false,
            },
          };
          const itemsRequest: ItemsRequest = {
            assemblyId: selectedAssembly.id,
            items: [itemRequest],
            assemblyCategory: testCase.assemblyCategory,
          };

          const createAssemblyResponse = {
            assemblyId: selectedAssembly.id,
            description: 'New Assembly',
            created: new Date(),
            modified: new Date(),
          };

          const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUi];

          actions$ = hot('-a', {
            a: AssembliesActions.saveNewAssembly({
              name: 'New Assembly',
              assemblyCategory: testCase.assemblyCategory,
              assemblyItems: assemblyItemsUi,
            }),
          }) as any;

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
            expect(subject.saveNewAssembly$).toBeObservable(hot('-a', { a: expectedAction }));
            expect(serviceSaveAssemblyItemsSpy).toHaveBeenCalledWith(itemsRequest);
            expect(serviceCreateAssemblySpy).toHaveBeenCalledWith(createAssemblyRequest);
            expect(toastSpy).toHaveBeenCalledTimes(1);
          });
        });
      }
    );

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
          assemblyCategory: AssemblyCategory.Assembly,
          assemblyItems: assemblyItemsUi,
        }),
      }) as any;

      const errorMessage = 'Error saving assembly and assembly items';
      const expectedAction = AssembliesActions.saveAssemblyFailure({ error: new Error(errorMessage) });

      const createAssemblyRequest = {
        assemblyId: null,
        description: 'New Assembly',
        assemblyCategory: AssemblyCategory.Assembly,
        listId: selectedList.id,
      };

      expect(subject.saveNewAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveNewAssembly$).toBeObservable(hot('-a', { a: expectedAction }));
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
      const serviceSaveAssemblyItemsSpy = jest
        .spyOn(serviceStub, 'saveAssemblyItems')
        .mockReturnValue(serviceErrorResponse);

      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const subject = TestBed.inject(AssembliesEffects);

      const assemblyItemsUi: AssemblyItemUi[] = [assemblyItemUi];

      actions$ = hot('-a', {
        a: AssembliesActions.saveNewAssembly({
          name: 'New Assembly',
          assemblyCategory: AssemblyCategory.Assembly,
          assemblyItems: assemblyItemsUi,
        }),
      }) as any;

      const errorMessage = 'Error saving assembly and assembly items';
      const expectedAction = AssembliesActions.saveAssemblyFailure({ error: new Error(errorMessage) });

      const itemRequest: ItemRequest = {
        itemId: assemblyItemUi.id,
        operation: OperationType.Update,
        item: {
          quantity: 5,
          sourceId: undefined,
          source: undefined,
          calculationBase: undefined,
          frequency: undefined,
          sanitizedProps: undefined,
          isQuotedItem: false,
        },
      };

      const itemsRequest: ItemsRequest = {
        assemblyId: selectedAssembly.id,
        items: [itemRequest],
        assemblyCategory: AssemblyCategory.Assembly,
      };

      const createAssemblyRequest = {
        assemblyId: null,
        description: 'New Assembly',
        assemblyCategory: AssemblyCategory.Assembly,
        listId: selectedList.id,
      };

      expect(subject.saveNewAssembly$).toSatisfyOnFlush(() => {
        expect(subject.saveNewAssembly$).toBeObservable(hot('-a', { a: expectedAction }));
        expect(serviceCreateAssemblySpy).toHaveBeenCalledWith(createAssemblyRequest);
        expect(serviceSaveAssemblyItemsSpy).toHaveBeenCalledWith(itemsRequest);
        expect(toastSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('deleteAssemblyItem', () => {
      [
        { assemblyCategory: AssemblyCategory.Assembly, tooltip: 'assemblies.assemblyDetailsGrid.successDeleteItem' },
        {
          assemblyCategory: AssemblyCategory.Designation,
          tooltip: 'assemblies.assemblyDetailsGrid.successDesignationDeleteItem',
        },
      ].forEach((testCase) => {
        it('should display a message and show a success toast when deleteAssemblyItem action is dispatched', () => {
          const toastServiceStub = TestBed.inject(MepToastService);
          const toastSpy = jest.spyOn(toastServiceStub, 'success');

          const translocoStub = TestBed.inject(TranslocoService);
          jest.spyOn(translocoStub, 'translate');

          const subject = TestBed.inject(AssembliesEffects);
          const assemblyCategory = testCase.assemblyCategory;

          actions$ = hot('-a', {
            a: AssembliesActions.deleteAssemblyItem({
              id: 'dummy',
              assemblyCategory: assemblyCategory,
            }),
          }) as any;

          expect(subject.deleteAssemblyItem$).toSatisfyOnFlush(() => {
            expect(toastSpy).toHaveBeenCalledWith(testCase.tooltip);
          });
        });
      });
    });

    describe('addSearchItem', () => {
      [
        { assemblyCategory: AssemblyCategory.Assembly, tooltip: 'assemblies.assembliesContentSearch.successAddItem' },
        {
          assemblyCategory: AssemblyCategory.Designation,
          tooltip: 'assemblies.assembliesContentSearch.successDesignationAddItem',
        },
      ].forEach((testCase) => {
        it('should convert an item to an AssemblyItemUi show a toast message and dispatch an addSearchItemSuccess', () => {
          const toastServiceStub = TestBed.inject(MepToastService);
          const toastSpy = jest.spyOn(toastServiceStub, 'success');
          const itemConverterFactoryServiceStub = TestBed.inject(ItemConverterFactoryService);
          jest.spyOn(itemConverterFactoryServiceStub, 'convertItem').mockReturnValue(assemblyItemUi);
          const translocoStub = TestBed.inject(TranslocoService);
          jest.spyOn(translocoStub, 'translate');
          const subject = TestBed.inject(AssembliesEffects);
          const expectedAction = AssembliesActions.addSearchItemSuccess({ assemblyItem: assemblyItemUi });

          const searchItem = { id: 'dummyId', description: 'dummyDescription', providerKey: 'dummyProviderKey' };
          const assemblyCategory = testCase.assemblyCategory;
          actions$ = hot('-a', {
            a: AssembliesActions.addSearchItem({
              item: searchItem,
              assemblyCategory: assemblyCategory,
            }),
          }) as any;

          expect(subject.addSearchItem$).toSatisfyOnFlush(() => {
            expect(subject.addSearchItem$).toBeObservable(hot('-a', { a: expectedAction })) as any;
            expect(itemConverterFactoryService.convertItem).toHaveBeenCalledWith('dummyProviderKey', searchItem);
            expect(toastSpy).toHaveBeenCalledWith(testCase.tooltip);
          });
        });
      });
    });

    describe('addSearchedAssemblyItems', () => {
      it(`should load additional content details from the correct provider when an assembly has been selected
        and convert the items to AssemblyItemUi items
        and dispath an addSearchedAssemblyItemsSuccess action`, () => {
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'success');
        const searchItem = { id: 'dummyId', description: 'dummyDescription', providerKey: 'dummyProviderKey' };
        const expectedProvider = {
          providerKey: 'dummyProviderKey',
          getContentDetails: jest
            .fn()
            .mockName('getContentDetails')
            .mockReturnValue(of({ children: [searchItem] })),
        };
        const itemConverterFactoryServiceStub = TestBed.inject(ItemConverterFactoryService);
        jest.spyOn(itemConverterFactoryServiceStub, 'convertItem').mockReturnValue(assemblyItemUi);
        const mockStateService = TestBed.inject(AssembliesContentSearchProviders);
        mockStateService.assembliesContentProviders$ = of(<any>[expectedProvider]);
        const subject = TestBed.inject(AssembliesEffects);
        const expectedAction = AssembliesActions.addSearchedAssemblyItemsSuccess({ assemblyItems: [assemblyItemUi] });

        // Act
        const item = { providerKey: 'dummyProviderKey', data: [{ id: '123456' }] };
        actions$ = hot('-a', {
          a: AssembliesActions.addSearchedAssemblyItems({ item: item }),
        }) as any;

        // Assert
        expect(subject.addSearchedAssemblyItems$).toSatisfyOnFlush(() => {
          expect(subject.addSearchedAssemblyItems$).toBeObservable(hot('-a', { a: expectedAction }));
          expect(expectedProvider.getContentDetails).toHaveBeenCalledWith('123456');
          expect(itemConverterFactoryService.convertItem).toHaveBeenCalledWith('dummyProviderKey', searchItem);
          expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesContentSearch.successAddAssemblyItems');
        });
      });
      it(`should dispatch a searchForItemsFailure action if an error occurs`, () => {
        const searchItem = { id: 'dummyId', description: 'dummyDescription', providerKey: 'dummyProviderKey' };
        const expectedProvider = {
          providerKey: 'dummyProviderKey',
          getContentDetails: jest.fn().mockName('getContentDetails').mockReturnValue(throwError('error')),
        };
        const itemConverterFactoryServiceStub = TestBed.inject(ItemConverterFactoryService);
        jest.spyOn(itemConverterFactoryServiceStub, 'convertItem').mockReturnValue(assemblyItemUi);
        const mockStateService = TestBed.inject(AssembliesContentSearchProviders);
        mockStateService.assembliesContentProviders$ = of(<any>[expectedProvider]);
        const subject = TestBed.inject(AssembliesEffects);
        const expectedAction = AssembliesActions.searchForItemsFailure({ error: 'error' });

        // Act
        const item = { providerKey: 'dummyProviderKey', data: [{ id: '123456' }] };
        actions$ = hot('-a', {
          a: AssembliesActions.addSearchedAssemblyItems({ item: item }),
        }) as any;

        // Assert
        expect(subject.addSearchedAssemblyItems$).toSatisfyOnFlush(() => {
          expect(subject.addSearchedAssemblyItems$).toBeObservable(hot('-a', { a: expectedAction }));
          expect(expectedProvider.getContentDetails).toHaveBeenCalledWith('123456');
          expect(itemConverterFactoryService.convertItem).not.toHaveBeenCalled();
        });
      });
    });

    describe('selectedAssembly', () => {
      it(`should check if designation is selected and is in use and dispatch a isDesignationInUseSuccess action`, () => {
        const assembliesService = TestBed.inject(AssembliesService);
        jest.spyOn(assembliesService, 'isDesignationInUse').mockReturnValue(of(true));
        const subject = TestBed.inject(AssembliesEffects);

        // Act
        const assembly = {
          id: '123456',
          category: AssemblyCategory.Designation,
        } as Assembly;
        actions$ = hot('-a', {
          a: AssembliesActions.selectAssembly({ assembly: assembly }),
        }) as any;

        // Assert
        expect(subject.selectedAssembly$).toSatisfyOnFlush(() => {
          expect(subject.selectedAssembly$).toBeObservable(
            hot('-a', {
              a: AssembliesActions.isDesignationInUseSuccess({ inUse: true }),
            })
          );
          expect(assembliesService.isDesignationInUse).toHaveBeenCalledWith('123456');
        });
      });

      it(`should not call isDesignationInUse if assembly is selected`, () => {
        const assembliesService = TestBed.inject(AssembliesService);
        jest.spyOn(assembliesService, 'isDesignationInUse').mockReturnValue(of(true));
        const subject = TestBed.inject(AssembliesEffects);

        // Act
        const assembly = {
          id: '123456',
          category: AssemblyCategory.Assembly,
        } as Assembly;
        actions$ = hot('-a', {
          a: AssembliesActions.selectAssembly({ assembly: assembly }),
        }) as any;

        // Assert
        expect(subject.selectedAssembly$).toSatisfyOnFlush(() => {
          expect(subject.selectedAssembly$).toBeObservable(hot('-|'));
          expect(assembliesService.isDesignationInUse).not.toHaveBeenCalledWith('123456');
        });
      });
    });


    describe('loadDesignations$', () => {
      it('should dispatch loadDesignationsSuccess after loading descendants and designations', () => {
        const assembliesService = TestBed.inject(AssembliesService);
        const contentListManagementService = TestBed.inject(ContentListManagementService);
        const store = TestBed.inject(MockStore);
        const subject = TestBed.inject(AssembliesEffects);

        store.overrideSelector(assembliesQuery.getIsOrderedContentShown, true);

        const descendantIds = ['child-1', 'child-2'];

        const designationsResponse = {
          designations: [
            {
              id: 'design-1',
              key: 'D1',
              description: 'Designation 1',
              created: '2026-07-20T10:00:00.000Z',
              modified: '2026-07-20T10:00:00.000Z',
              assemblyType: AssemblyType.Count,
              assemblyCategory: AssemblyCategory.Designation,
            },
          ],
          selectedListInUse: true,
        };

        jest
          .spyOn(contentListManagementService, 'getDescendantsListIds')
          .mockReturnValue(of(descendantIds));

        const getDesignationsSpy = jest
          .spyOn(assembliesService, 'getDesignations')
          .mockReturnValue(of(designationsResponse as any));

        actions$ = hot('-a', {
          a: AssembliesActions.loadDesignations({ listId: 'list-1' }),
        }) as any;

        expect(subject.loadDesignations$).toSatisfyOnFlush(() => {
          expect(subject.loadDesignations$).toBeObservable(
            hot('-a', {
              a: AssembliesActions.loadDesignationsSuccess({
                assemblies: [
                  {
                    id: 'design-1',
                    key: 'D1',
                    description: 'Designation 1',
                    created: new Date('2026-07-20T10:00:00.000Z'),
                    modified: new Date('2026-07-20T10:00:00.000Z'),
                    assemblyType: AssemblyType.Count,
                    category: AssemblyCategory.Designation,
                  } as Assembly,
                ],
                selectedListInUse: true,
              }),
            })
          );

          expect(contentListManagementService.getDescendantsListIds).toHaveBeenCalledWith('list-1');
          expect(getDesignationsSpy).toHaveBeenCalledWith('list-1', descendantIds, 'orderKey');
        });
      });

      it('should dispatch loadDesignationsSuccess with an empty collection when the API returns no designations', () => {
        const assembliesService = TestBed.inject(AssembliesService);
        const contentListManagementService = TestBed.inject(ContentListManagementService);
        const store = TestBed.inject(MockStore);
        const subject = TestBed.inject(AssembliesEffects);

        store.overrideSelector(assembliesQuery.getIsOrderedContentShown, false);

        jest
          .spyOn(contentListManagementService, 'getDescendantsListIds')
          .mockReturnValue(of([]));

        jest.spyOn(assembliesService, 'getDesignations').mockReturnValue(
          of({
            selectedListInUse: false,
          } as any)
        );

        actions$ = hot('-a', {
          a: AssembliesActions.loadDesignations({ listId: 'list-1' }),
        }) as any;

        expect(subject.loadDesignations$).toBeObservable(
          hot('-a', {
            a: AssembliesActions.loadDesignationsSuccess({
              assemblies: [],
              selectedListInUse: false,
            }),
          })
        );
      });

      it('should dispatch loadDesignationsFailure on error', () => {
        const assembliesService = TestBed.inject(AssembliesService);
        const contentListManagementService = TestBed.inject(ContentListManagementService);
        const store = TestBed.inject(MockStore);
        const subject = TestBed.inject(AssembliesEffects);

        store.overrideSelector(assembliesQuery.getIsOrderedContentShown, false);

        jest
          .spyOn(contentListManagementService, 'getDescendantsListIds')
          .mockReturnValue(of(['child-1']));

        const errorResponse = new HttpErrorResponse({
          error: '404 error',
          status: 404,
          statusText: 'Not Found',
        });

        jest.spyOn(assembliesService, 'getDesignations').mockReturnValue(cold('#', null, errorResponse));

        actions$ = hot('-a', {
          a: AssembliesActions.loadDesignations({ listId: 'list-1' }),
        }) as any;

        expect(subject.loadDesignations$).toBeObservable(
          hot('-a', {
            a: AssembliesActions.loadDesignationsFailure({ error: errorResponse }),
          })
        );
      });
    });
  });
});
