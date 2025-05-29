import { HttpErrorResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  DiscoveryItem,
  DiscoveryItemResponse,
  DiscoveryReference,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';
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
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/custom-assemblies/api';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { AssembliesService } from '../services/assemblies.service';
import { ContentListManagerService } from '../services/content-list-manager.service';
import * as AssembliesOrchestratorActions from './assemblies-orchestrator.actions';
import { AssembliesEffects } from './assemblies.effects';
import { AssembliesFacade } from './assemblies.facade';
import { ItemConverterFactoryService } from '../services/item-converter-factory.service';
import { AssembliesContentSearchProviders } from '../services/assemblies-content-search-providers';
import { AssemblyCategory } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { assembliesQuery } from './assemblies.selectors';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AssembliesOrchestratorEffects, ngrxSignalr } from './assemblies-orchestrator.effects';
import { ISignalRHub } from 'ngrx-signalr-core';
import { ASSEMBLIES_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';

describe('AssembliesOrchestratorEffects', () => {
  let actions$: ReplaySubject<any>;
  let customAssembliesApi: CustomAssembliesApi;
  let assembliesFacade: AssembliesFacade;
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;
  let itemConverterFactoryService: ItemConverterFactoryService
  let assembliesContentSearchProviders: AssembliesContentSearchProviders;
  let authenticateApi: AuthenticateApi;

  const mepAuthenticateFacadeStub = <MepAuthenticateFacade>{
    sessionToken$: of({ name: 'sessionTokenName', accessToken: 'accessToken' }),
  };

  const assembliesSagaHubStub = {
      hubName: 'updateAssemblyHub',
      url: 'http://assembly.service',
    };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    itemConverterFactoryService = MockService(ItemConverterFactoryService);
    assembliesContentSearchProviders = MockService(AssembliesContentSearchProviders,
      {
        assembliesContentProviders$: EMPTY
      }
    );
    customAssembliesApi = MockService(CustomAssembliesApi);
    assembliesFacade = MockService(AssembliesFacade);

    authenticateApi = MockService(AuthenticateApi, {
      userId$: EMPTY,
    });

    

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
          },
        }),
      ],
      providers: [
        AssembliesOrchestratorEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: AssembliesService, useFactory: () => MockService(AssembliesService) },
        { provide: ContentListManagerService, useFactory: () => MockService(ContentListManagerService) },
        { provide: MepToastService, useValue: MockService(MepToastService) },
        { provide: Router, useFactory: () => router },      
        { provide: AssembliesFacade, useValue: assembliesFacade },
        {
          provide: CustomAssembliesApi,
          useValue: customAssembliesApi,
        },
        { provide: TrimbleContentExplorerApi, useValue: trimbleContentExplorerApi },
        { provide: ItemConverterFactoryService, useValue: itemConverterFactoryService },
        { provide: AssembliesContentSearchProviders, useValue: assembliesContentSearchProviders },
        { provide: AuthenticateApi, useFactory: () => authenticateApi },
        { provide: ASSEMBLIES_SAGA_HUB_HOST_URI_BASE, useFactory: () => assembliesSagaHubStub },
      ],
    });
  });

  describe('createAssemblyHub$', () => {
    it('should create the assembly hub', () => {
      const userId = 'userId';
      const assemblyId = '1234567';
      const selectedAssembly = { id: '1234567', description: 'Assembly' } as Assembly;
      assembliesFacade.selectedAssembly$ = of(selectedAssembly);
      authenticateApi.userId$ = of(userId);

      jest.spyOn(ngrxSignalr, 'createSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-createSignalRHub',
          hub: _hub,
        };
      }) as any);

      const expectedHub = {
        url: `${assembliesSagaHubStub.url}?userId=${userId}&assemblyId=${assemblyId}`,
        hubName: assembliesSagaHubStub.hubName,
        automaticReconnect: true,

      };

      actions$ = hot('a|', { a: AssembliesOrchestratorActions.startUpdateAssembly(
        { name: "Test_assembly", assemblyItems: [], assemblyType: AssemblyType.LengthAndCount, assemblyCategory: null }) }) as any;

      const subject = TestBed.inject(AssembliesOrchestratorEffects);

      expect(subject.createAssemblyHub$).toBeObservable(
        hot('a|', {
          a: { type: 'fake-createSignalRHub', hub: expectedHub },
        })
      );
    });
   
  });

 
});
