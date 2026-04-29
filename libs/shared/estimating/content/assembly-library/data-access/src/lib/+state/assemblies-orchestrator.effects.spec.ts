import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Assembly, AssemblyItemUi, ContentList } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/content/assembly-library/api';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { AssembliesService } from '../services/assemblies.service';
import * as AssembliesOrchestratorActions from './assemblies-orchestrator.actions';
import { AssembliesFacade } from './assemblies.facade';
import { ItemConverterFactoryService } from '../services/item-converter-factory.service';
import { AssembliesContentSearchProviders } from '../services/assemblies-content-search-providers';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AssembliesOrchestratorEffects, ngrxSignalr } from './assemblies-orchestrator.effects';
import { ISignalRHub, signalrConnected, signalrHubUnstarted } from 'ngrx-signalr-core';
import { ASSEMBLIES_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';
import { Guid } from 'guid-typescript';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { UpdateAssemblyHelperService } from '../services/update-assembly-helper.service';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { UpdateAssemblyRequest } from '../models/update-assembly-request';

describe('AssembliesOrchestratorEffects', () => {
  let actions$;
  let assembliesFacade: AssembliesFacade;
  let itemConverterFactoryService: ItemConverterFactoryService;
  let assembliesContentSearchProviders: AssembliesContentSearchProviders;
  let authenticateApi: AuthenticateApi;
  let assembliesService: AssembliesService;
  let toastService: MepToastService;

  const assembliesSagaHubStub = {
    hubName: 'updateAssemblyHub',
    url: 'http://assembly.service',
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    itemConverterFactoryService = MockService(ItemConverterFactoryService);
    assembliesContentSearchProviders = MockService(AssembliesContentSearchProviders, {
      assembliesContentProviders$: EMPTY,
    });
    assembliesFacade = MockService(AssembliesFacade, {
      selectedList$: EMPTY,
      selectedAssembly$: EMPTY,
      trackingAssemblyItems$: EMPTY,
      assemblyItems$: EMPTY,
      assemblyOrchestrationRequest$: EMPTY,
    });

    toastService = MockService(MepToastService);

    const translocoServiceStub: TranslocoService = <any>{
      translate(value) {
        return value;
      },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    assembliesService = MockService(AssembliesService);

    authenticateApi = MockService(AuthenticateApi, {
      userId$: EMPTY,
    });

    const estimatesApi = MockService(EstimatesApi);
    const updateAssemblyHelperService = MockService(UpdateAssemblyHelperService);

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
        { provide: AssembliesService, useValue: assembliesService },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepToastService, useValue: toastService },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        { provide: AuthenticateApi, useFactory: () => authenticateApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: UpdateAssemblyHelperService, useFactory: () => updateAssemblyHelperService },
        { provide: ASSEMBLIES_SAGA_HUB_HOST_URI_BASE, useFactory: () => assembliesSagaHubStub },
      ],
    });
  });

  describe('createAssemblyHub$', () => {
    [AssembliesOrchestratorActions.startUpdateAssembly, AssembliesOrchestratorActions.startCreateAssembly].forEach(
      (action) => {
        it('should create the assembly hub', () => {
          const userId = 'userId';
          const assemblyId = '1234567';
          const transactionId = '1098765';
          authenticateApi.userId$ = of(userId);

          jest.spyOn(ngrxSignalr, 'createSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
            return {
              type: 'fake-createSignalRHub',
              hub: _hub,
            };
          }) as any);

          const expectedHub = {
            url: `${assembliesSagaHubStub.url}?userId=${userId}&transactionId=${transactionId}`,
            hubName: assembliesSagaHubStub.hubName,
            automaticReconnect: true,
          };

          actions$ = hot('a|', {
            a: action({
              assemblyRequest: <any>{
                assemblyId: assemblyId,
                transactionId: transactionId,
              },
            }),
          }) as any;

          const subject = TestBed.inject(AssembliesOrchestratorEffects);

          expect(subject.createAssemblyHub$).toBeObservable(
            hot('a|', {
              a: { type: 'fake-createSignalRHub', hub: expectedHub },
            })
          );
        });
      }
    );
  });

  describe('onHubConnected$', () => {
    it('should start the uppdate orchestration if to create is false once the hub is connected', () => {
      const userId = 'userId';
      const assemblyId = '1234567';
      const assemblyRequest = <any>{
        transactionId: '1098765',
        assemblyId: '1234567',
        name: 'Test 1234',
        assemblyCategory: AssemblyCategory.Designation,
        assemblyType: AssemblyType.LengthAndCount,
      };

      assembliesFacade.assemblyOrchestrationRequest$ = of(assemblyRequest);
      authenticateApi.userId$ = of(userId);

      actions$ = hot('a', {
        a: signalrConnected({
          hubName: assembliesSagaHubStub.hubName,
          url: `${assembliesSagaHubStub.url}?userId=${userId}&assemblyId=${assemblyId}`,
          connectionId: 'connectionId',
        }),
      }) as any;

      const subject = TestBed.inject(AssembliesOrchestratorEffects);

      expect(subject.onHubConnected$).toBeObservable(
        cold('a', {
          a: AssembliesOrchestratorActions.orchestrateUpdateAssembly({ assemblyRequest: assemblyRequest }),
        })
      );
    });

    it('should start the create orchestration if to create is true once the hub is connected', () => {
      const userId = 'userId';
      const assemblyId = '1234567';
      const assemblyRequest = <any>{
        transactionId: '1098765',
        assemblyId: '1234567',
        name: 'Test 1234',
        assemblyCategory: AssemblyCategory.Designation,
        assemblyType: AssemblyType.LengthAndCount,
        toCreate: true,
      };

      assembliesFacade.assemblyOrchestrationRequest$ = of(assemblyRequest);
      authenticateApi.userId$ = of(userId);

      actions$ = hot('a', {
        a: signalrConnected({
          hubName: assembliesSagaHubStub.hubName,
          url: `${assembliesSagaHubStub.url}?userId=${userId}&assemblyId=${assemblyId}`,
          connectionId: 'connectionId',
        }),
      }) as any;

      const subject = TestBed.inject(AssembliesOrchestratorEffects);

      expect(subject.onHubConnected$).toBeObservable(
        cold('a', {
          a: AssembliesOrchestratorActions.orchestrateCreateAssembly({ assemblyRequest: assemblyRequest }),
        })
      );
    });
  });

  describe('orchestrateUpdateAssembly$', () => {
    const selectedList = { id: '123', description: 'List' } as ContentList;
    const assemblyItemUi = { id: '789', itemDescription: 'Item 456', quantity: 5, sourceId: '' } as AssemblyItemUi;
    const trackingItemUi = { id: '789', itemDescription: 'Item 456', quantity: 1 } as AssemblyItemUi;
    const assemblyRequest = <any>{
      transactionId: '1098765',
      assemblyId: '1234567',
      name: 'Test 1234',
      assemblyCategory: AssemblyCategory.Designation,
      assemblyType: AssemblyType.LengthAndCount,
      assemblyItems: <any>[assemblyItemUi],
    };

    beforeEach(() => {
      assembliesFacade.selectedList$ = of(selectedList);
      assembliesFacade.assemblyOrchestrationRequest$ = of(assemblyRequest);
      assembliesFacade.trackingAssemblyItems$ = of([trackingItemUi]);
    });

    it('should call the orchestrator service with the values to update', async () => {
      const serviceSpy = jest.spyOn(assembliesService, 'orchestrateUpdateAssembly').mockReturnValue(of({}));
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.laborUnits$ = of(LaborUnits.TrimbleLabor);
      estimatesApi.selectedEstimateId$ = of('estimateId123');
      const updateAssemblyHelperService = TestBed.inject(UpdateAssemblyHelperService);
      const updateAssemblyRequest = {
        assemblyId: '1234567',
        description: 'Test 1234',
        listId: '123',
        assemblyCategory: AssemblyCategory.Designation,
        items: [
          {
            operation: 'Update',
            itemId: '789',
            item: {
              calculationBase: undefined,
              frequency: undefined,
              isQuotedItem: false,
              quantity: 5,
              sanitizedProps: undefined,
              source: undefined,
              sourceId: '',
            },
          },
        ],
      } as UpdateAssemblyRequest;
      jest.spyOn(updateAssemblyHelperService, 'setupUpdateAssemblyRequest').mockReturnValue(of(updateAssemblyRequest));
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);

      const action = AssembliesOrchestratorActions.orchestrateUpdateAssembly({ assemblyRequest: assemblyRequest });
      actions$ = of(action);

      const subject = TestBed.inject(AssembliesOrchestratorEffects);
      const emits = [];
      subject.orchestrateUpdateAssembly$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([AssembliesOrchestratorActions.updateAssemblyStarted()]);
      expect(updateAssemblyHelperService.setupUpdateAssemblyRequest).toHaveBeenCalledWith(
        assemblyRequest,
        selectedList,
        [trackingItemUi],
        LaborUnits.TrimbleLabor,
        'estimateId123'
      );
      expect(serviceSpy).toHaveBeenCalledWith(updateAssemblyRequest);
    });

    it('should return a failed action if calling the service fails', async () => {
      jest.spyOn(assembliesService, 'orchestrateUpdateAssembly').mockImplementation(() =>
        throwError(() => {
          return new Error('Test Error');
        })
      );
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.laborUnits$ = of(LaborUnits.TrimbleLabor);
      estimatesApi.selectedEstimateId$ = of('estimateId123');
      const updateAssemblyRequest = {} as UpdateAssemblyRequest;
      const updateAssemblyHelperService = TestBed.inject(UpdateAssemblyHelperService);
      jest.spyOn(updateAssemblyHelperService, 'setupUpdateAssemblyRequest').mockReturnValue(of(updateAssemblyRequest));

      const action = AssembliesOrchestratorActions.orchestrateUpdateAssembly({ assemblyRequest: assemblyRequest });
      actions$ = of(action);

      const subject = TestBed.inject(AssembliesOrchestratorEffects);
      const emits = [];
      subject.orchestrateUpdateAssembly$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AssembliesOrchestratorActions.updateAssemblyFailed({ errorMessage: 'Test Error', transactionId: '1098765' }),
      ]);
    });
  });

  describe('orchestrateCreateAssembly$', () => {
    const selectedList = { id: '123', description: 'List' } as ContentList;
    const assemblyItemUi = { id: '789', itemDescription: 'Item 456', quantity: 5, sourceId: '' } as AssemblyItemUi;
    const trackingItemUi = { id: '789', itemDescription: 'Item 456', quantity: 1 } as AssemblyItemUi;
    const assemblyRequest = <any>{
      transactionId: '1098765',
      assemblyId: '1234567',
      name: 'Test 1234',
      key: 'testKey',
      assemblyCategory: AssemblyCategory.Designation,
      assemblyType: AssemblyType.LengthAndCount,
      assemblyItems: <any>[assemblyItemUi],
    };

    beforeEach(() => {
      assembliesFacade.selectedList$ = of(selectedList);
      assembliesFacade.assemblyOrchestrationRequest$ = of(assemblyRequest);
      assembliesFacade.trackingAssemblyItems$ = of([trackingItemUi]);
    });

    it('should call the orchestrator service with the values to create', async () => {
      const serviceSpy = jest.spyOn(assembliesService, 'orchestrateCreateAssembly').mockReturnValue(of({}));
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);

      const action = AssembliesOrchestratorActions.orchestrateCreateAssembly({ assemblyRequest: assemblyRequest });
      actions$ = of(action);

      const subject = TestBed.inject(AssembliesOrchestratorEffects);
      const emits = [];
      subject.orchestrateCreateAssembly$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([AssembliesOrchestratorActions.createAssemblyStarted()]);
      expect(serviceSpy).toHaveBeenCalledWith({
        transactionId: '1098765',
        description: 'Test 1234',
        key: 'testKey',
        listId: '123',
        assemblyCategory: AssemblyCategory.Designation,
        items: [
          {
            operation: 'Update',
            itemId: '789',
            item: {
              calculationBase: undefined,
              frequency: undefined,
              isQuotedItem: false,
              quantity: 5,
              sanitizedProps: undefined,
              source: undefined,
              sourceId: '',
            },
          },
        ],
        assemblyId: '1234567',
        correlationId: guid.toString(),
        assemblyType: AssemblyType.LengthAndCount,
      });
    });

    it('should return a failed action if calling the service fails', async () => {
      const serviceSpy = jest
        .spyOn(assembliesService, 'orchestrateCreateAssembly')
        .mockImplementation(() => throwError({ message: 'Test Error' }));
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);

      const action = AssembliesOrchestratorActions.orchestrateCreateAssembly({ assemblyRequest: assemblyRequest });
      actions$ = of(action);

      const subject = TestBed.inject(AssembliesOrchestratorEffects);
      const emits = [];
      subject.orchestrateCreateAssembly$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AssembliesOrchestratorActions.createAssemblyFailed({ errorMessage: 'Test Error', transactionId: '1098765' }),
      ]);
      expect(serviceSpy).toHaveBeenCalledWith({
        transactionId: '1098765',
        description: 'Test 1234',
        key: 'testKey',
        listId: '123',
        assemblyCategory: AssemblyCategory.Designation,
        items: [
          {
            operation: 'Update',
            itemId: '789',
            item: {
              calculationBase: undefined,
              frequency: undefined,
              isQuotedItem: false,
              quantity: 5,
              sanitizedProps: undefined,
              source: undefined,
              sourceId: '',
            },
          },
        ],
        assemblyId: '1234567',
        correlationId: guid.toString(),
        assemblyType: AssemblyType.LengthAndCount,
      });
    });
  });

  describe('listenToUpdateAssemblyEvents$', () => {
    it('should filter the hub', () => {
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      jest.spyOn(ngrxSignalr, 'startSignalRHub');

      actions$ = hot('a|', {
        a: signalrHubUnstarted({ hubName: 'testHub', url: 'http://test.service' }),
      });

      const subject = TestBed.inject(AssembliesOrchestratorEffects);
      let result = [];

      subject.listenToAssemblyEvents$.subscribe((e) => result.push(e));
      expect(result[0]).toBeUndefined();
    });

    it(`should start hub, handle "UpdateAssemblyAndTakeoffStateSuccess" event and dispatch updateAssemblySuccess action
      and display a Designation saved successfully message if a designation`, () => {
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'success');
      const userId = 'userId';
      const assemblyId = '1234567';
      const assemblyCategory = 'Designation';
      const description = 'Test Designation';
      const key = 'designationKey';
      const createdDate = new Date();
      const modifiedDate = new Date();
      const correlationId = Guid.create().toString();
      const assemblyType = AssemblyType.LengthAndCount;
      const transactionId = '1098765';
      const itemsResponse = {
        createdItems: [{ id: 'item1', description: 'Item 1' }],
      };

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'UpdateAssemblyAndTakeoffStateSuccess') {
            return of({
              correlationId,
              assemblyId,
              assemblyCategory,
              description,
              key,
              createdDate,
              modifiedDate,
              assemblyType,
              itemsResponse,
              transactionId,
            });
          } else {
            return EMPTY;
          }
        }),
      };

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'signalrHubUnstarted').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      const action = signalrHubUnstarted({
        hubName: assembliesSagaHubStub.hubName,
        url: `${assembliesSagaHubStub.url}?userId=${userId}&assemblyId=${assemblyId}`,
      });

      actions$ = of(action);

      const subject = TestBed.inject(AssembliesOrchestratorEffects);
      const emits = [];

      subject.listenToAssemblyEvents$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AssembliesOrchestratorActions.updateAssemblySuccess({
          assembly: {
            id: assemblyId,
            description,
            key,
            assemblyType,
            category: assemblyCategory,
            created: createdDate,
            modified: modifiedDate,
          },
          itemsResponse: <any>itemsResponse,
          transactionId: transactionId,
        }),
        expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
      ]);

      expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.successSaveDesignation');
    });

    it(`should start hub, handle "UpdateAssemblyAndTakeoffStateSuccess" event and dispatch updateAssemblySuccess action
      and display an Assembly saved successfully message if an assembly`, () => {
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'success');
      const userId = 'userId';
      const assemblyId = '1234567';
      const assemblyCategory = AssemblyCategory.Assembly;
      const description = 'Test Assembly';
      const key = 'assemblyKey';
      const createdDate = new Date();
      const modifiedDate = new Date();
      const correlationId = Guid.create().toString();
      const assemblyType = AssemblyType.LengthAndCount;
      const transactionId = '1098765';
      const itemsResponse = {
        createdItems: [{ id: 'item1', description: 'Item 1' }],
      };

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'UpdateAssemblyAndTakeoffStateSuccess') {
            return of({
              correlationId,
              assemblyId,
              assemblyCategory,
              description,
              key,
              createdDate,
              modifiedDate,
              assemblyType,
              itemsResponse,
              transactionId,
            });
          } else {
            return EMPTY;
          }
        }),
      };

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'signalrHubUnstarted').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      const action = signalrHubUnstarted({
        hubName: assembliesSagaHubStub.hubName,
        url: `${assembliesSagaHubStub.url}?userId=${userId}&assemblyId=${assemblyId}`,
      });

      actions$ = of(action);

      const subject = TestBed.inject(AssembliesOrchestratorEffects);
      const emits = [];

      subject.listenToAssemblyEvents$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AssembliesOrchestratorActions.updateAssemblySuccess({
          assembly: {
            id: assemblyId,
            description,
            key,
            assemblyType,
            category: assemblyCategory,
            created: createdDate,
            modified: modifiedDate,
          },
          itemsResponse: <any>itemsResponse,
          transactionId: transactionId,
        }),
        expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
      ]);

      expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.successSaveAssembly');
    });

    it(`should start hub, handle "CreateAssemblyAndTakeoffStateSuccess" event and dispatch createAssemblySuccess action
      and display a Designation saved successfully message if a designation`, () => {
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'success');
      const userId = 'userId';
      const assemblyId = '1234567';
      const assemblyCategory = 'Designation';
      const description = 'Test Designation';
      const key = 'designationKey';
      const createdDate = new Date();
      const modifiedDate = new Date();
      const correlationId = Guid.create().toString();
      const assemblyType = AssemblyType.LengthAndCount;
      const transactionId = '1098765';
      const itemsResponse = {
        createdItems: [{ id: 'item1', description: 'Item 1' }],
      };

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'CreateAssemblyAndItemsStateSuccess') {
            return of({
              correlationId,
              assemblyId,
              assemblyCategory,
              description,
              key,
              createdDate,
              modifiedDate,
              assemblyType,
              itemsResponse,
              transactionId,
            });
          } else {
            return EMPTY;
          }
        }),
      };

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'signalrHubUnstarted').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      const action = signalrHubUnstarted({
        hubName: assembliesSagaHubStub.hubName,
        url: `${assembliesSagaHubStub.url}?userId=${userId}&assemblyId=${assemblyId}`,
      });

      actions$ = of(action);

      const subject = TestBed.inject(AssembliesOrchestratorEffects);
      const emits = [];

      subject.listenToAssemblyEvents$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AssembliesOrchestratorActions.createAssemblySuccess({
          assembly: {
            id: assemblyId,
            description,
            key,
            assemblyType,
            category: assemblyCategory,
            created: createdDate,
            modified: modifiedDate,
          },
          itemsResponse: <any>itemsResponse,
          transactionId: transactionId,
        }),
        expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
      ]);

      expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.successSaveDesignation');
    });

    it(`should start hub, handle "CreateAssemblyAndItemsStateSuccess" event and dispatch createAssemblySuccess action
      and display an Assembly saved successfully message if an assembly`, () => {
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'success');
      const userId = 'userId';
      const assemblyId = '1234567';
      const assemblyCategory = AssemblyCategory.Assembly;
      const description = 'Test Assembly';
      const key = 'assemblyKey';
      const createdDate = new Date();
      const modifiedDate = new Date();
      const correlationId = Guid.create().toString();
      const assemblyType = AssemblyType.LengthAndCount;
      const transactionId = '1098765';
      const itemsResponse = {
        createdItems: [{ id: 'item1', description: 'Item 1' }],
      };

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'CreateAssemblyAndItemsStateSuccess') {
            return of({
              correlationId,
              assemblyId,
              assemblyCategory,
              description,
              key,
              createdDate,
              modifiedDate,
              assemblyType,
              itemsResponse,
              transactionId,
            });
          } else {
            return EMPTY;
          }
        }),
      };

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'signalrHubUnstarted').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      const action = signalrHubUnstarted({
        hubName: assembliesSagaHubStub.hubName,
        url: `${assembliesSagaHubStub.url}?userId=${userId}&assemblyId=${assemblyId}`,
      });

      actions$ = of(action);

      const subject = TestBed.inject(AssembliesOrchestratorEffects);
      const emits = [];

      subject.listenToAssemblyEvents$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AssembliesOrchestratorActions.createAssemblySuccess({
          assembly: {
            id: assemblyId,
            description,
            key,
            assemblyType,
            category: assemblyCategory,
            created: createdDate,
            modified: modifiedDate,
          },
          itemsResponse: <any>itemsResponse,
          transactionId: transactionId,
        }),
        expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
      ]);

      expect(toastSpy).toHaveBeenCalledWith('assemblies.assembliesGrid.successSaveAssembly');
    });

    it('should start hub, handle "UpdateAssemblyAndTakeoffError" event and dispatch updateAssemblyFailed action', () => {
      const userId = 'userId';
      const assemblyId = '1234567';
      const transactionId = '1098765';
      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'UpdateAssemblyAndTakeoffError') {
            return of({
              transactionId,
              errorMessage: 'Error test',
            });
          } else {
            return EMPTY;
          }
        }),
      };

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'signalrHubUnstarted').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted({
          hubName: assembliesSagaHubStub.hubName,
          url: `${assembliesSagaHubStub.url}?userId=${userId}&transactionId=${transactionId}`,
        }),
      });

      const subject = TestBed.inject(AssembliesOrchestratorEffects);

      expect(subject.listenToAssemblyEvents$).toBeObservable(
        hot('(ab|)', {
          a: AssembliesOrchestratorActions.updateAssemblyFailed({
            errorMessage: 'Error test',
            transactionId: transactionId,
          }),
          b: expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
        })
      );
    });

    it('should start hub, handle "CreateAssemblyAndItemsError" event and dispatch createAssemblyFailed action', () => {
      const userId = 'userId';
      const assemblyId = '1234567';
      const transactionId = '1098765';
      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'CreateAssemblyAndItemsError') {
            return of({
              transactionId,
              errorMessage: 'Error test',
            });
          } else {
            return EMPTY;
          }
        }),
      };

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'signalrHubUnstarted').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted({
          hubName: assembliesSagaHubStub.hubName,
          url: `${assembliesSagaHubStub.url}?userId=${userId}&transactionId=${transactionId}`,
        }),
      });

      const subject = TestBed.inject(AssembliesOrchestratorEffects);

      expect(subject.listenToAssemblyEvents$).toBeObservable(
        hot('(ab|)', {
          a: AssembliesOrchestratorActions.createAssemblyFailed({
            errorMessage: 'Error test',
            transactionId: transactionId,
          }),
          b: expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
        })
      );
    });
  });

  describe('updateAssemblySuccess$', () => {
    it('should stop the signalR hub', () => {
      const userId = 'userId';
      const assemblyId = '1234567';
      const transactionId = '1098765';
      const selectedAssembly = { id: '1234567', description: 'Assembly' } as Assembly;
      assembliesFacade.selectedAssembly$ = of(selectedAssembly);
      authenticateApi.userId$ = of(userId);

      const expectedHub = {
        url: `${assembliesSagaHubStub.url}?userId=${userId}&transactionId=${transactionId}`,
        hubName: assembliesSagaHubStub.hubName,
        automaticReconnect: true,
      };

      actions$ = hot('a|', {
        a: AssembliesOrchestratorActions.updateAssemblySuccess({
          assembly: selectedAssembly,
          itemsResponse: { createdItems: [] },
          transactionId: '1098765',
        }),
      });

      const subject = TestBed.inject(AssembliesOrchestratorEffects);

      expect(subject.updateAssemblySuccess$).toBeObservable(
        hot('a|', {
          a: ngrxSignalr.stopSignalRHub(expectedHub),
        })
      );
    });
  });

  describe('createAssemblySuccess$', () => {
    it('should stop the signalR hub', () => {
      const userId = 'userId';
      const assemblyId = '1234567';
      const transactionId = '1098765';
      const selectedAssembly = { id: '1234567', description: 'Assembly' } as Assembly;
      assembliesFacade.selectedAssembly$ = of(selectedAssembly);
      authenticateApi.userId$ = of(userId);

      const expectedHub = {
        url: `${assembliesSagaHubStub.url}?userId=${userId}&transactionId=${transactionId}`,
        hubName: assembliesSagaHubStub.hubName,
        automaticReconnect: true,
      };

      actions$ = hot('a|', {
        a: AssembliesOrchestratorActions.createAssemblySuccess({
          assembly: selectedAssembly,
          itemsResponse: { createdItems: [] },
          transactionId: '1098765',
        }),
      });

      const subject = TestBed.inject(AssembliesOrchestratorEffects);

      expect(subject.createAssemblySuccess$).toBeObservable(
        hot('a|', {
          a: ngrxSignalr.stopSignalRHub(expectedHub),
        })
      );
    });
  });

  describe('updateAssemblyFailed$', () => {
    it('should stop the signalR hub and display a toast error message', () => {
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');
      const userId = 'userId';
      const assemblyId = '1234567';
      const transactionId = '1098765';
      const selectedAssembly = { id: '1234567', description: 'Assembly' } as Assembly;
      assembliesFacade.selectedAssembly$ = of(selectedAssembly);
      authenticateApi.userId$ = of(userId);

      const expectedHub = {
        url: `${assembliesSagaHubStub.url}?userId=${userId}&transactionId=${transactionId}`,
        hubName: assembliesSagaHubStub.hubName,
        automaticReconnect: true,
      };

      const action = AssembliesOrchestratorActions.updateAssemblyFailed({
        errorMessage: 'Assembly invalid',
        transactionId: '1098765',
      });
      actions$ = of(action);

      const subject = TestBed.inject(AssembliesOrchestratorEffects);
      const emits = [];
      subject.updateAssemblyFailed$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([ngrxSignalr.stopSignalRHub(expectedHub)]);
      expect(toastSpy).toHaveBeenCalledWith('Failed to update assembly: Assembly invalid');
    });
  });

  describe('createAssemblyFailed$', () => {
    it('should stop the signalR hub and display a toast error message', () => {
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');
      const userId = 'userId';
      const assemblyId = '1234567';
      const transactionId = '1098765';
      const selectedAssembly = { id: '1234567', description: 'Assembly' } as Assembly;
      assembliesFacade.selectedAssembly$ = of(selectedAssembly);
      authenticateApi.userId$ = of(userId);

      const expectedHub = {
        url: `${assembliesSagaHubStub.url}?userId=${userId}&transactionId=${transactionId}`,
        hubName: assembliesSagaHubStub.hubName,
        automaticReconnect: true,
      };

      const action = AssembliesOrchestratorActions.createAssemblyFailed({
        errorMessage: 'Assembly invalid',
        transactionId: '1098765',
      });
      actions$ = of(action);

      const subject = TestBed.inject(AssembliesOrchestratorEffects);
      const emits = [];
      subject.createAssemblyFailed$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([ngrxSignalr.stopSignalRHub(expectedHub)]);
      expect(toastSpy).toHaveBeenCalledWith('Failed to update assembly: Assembly invalid');
    });
  });
});
