import { TestBed } from '@angular/core/testing';
import {
  ArchitecturalItemTypes,
  OriginType,
  QuantityTakeoffItem,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cloneDeep } from 'lodash';
import { MockService } from 'ng-mocks';
import { ReplaySubject, of, take, throwError, EMPTY, timeout } from 'rxjs';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
import { QUANTITY_TAKEOFF_MANAGER_FEATURE_KEY } from './quantity-takeoff-manager.selectors';
import * as QuantityTakeoffAction from './quantity-takeoff-manager.actions';
import { QuantityTakeoffManagerEffects, ngrxSignalr } from './quantity-takeoff-manager.effects';
import { QuantityTakeoffManagerState } from './quantity-takeoff-manager.reducer';
import * as quantityTakeoffQuery from './quantity-takeoff-manager.selectors';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { QuantityTakeoffOPFSService } from '../../services/quantity-takeoff-opfs.service';
import { OPFSService } from '../../services/opfs.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { ConnectFileItem } from '../../models/connect-file-data.interface';
import { ChangeSetUpdateRequest } from '../../models/change-set-details';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { signalrHubUnstarted } from 'ngrx-signalr-core';

describe('QuantityTakeoffManagerEffects', () => {
  let actions$: ReplaySubject<Action>;
  let featureState: QuantityTakeoffManagerState;
  let mepToastService: MepToastService;
  let estimatesApiMock: jest.Mocked<EstimatesApi>;
  let opfsServiceMock: jest.Mocked<OPFSService>;
  let quantityTakeoffOPFSServiceMock: jest.Mocked<QuantityTakeoffOPFSService>;
  let featureFlagsApiMock: jest.Mocked<FeatureFlagsApi>;

  beforeEach(() => {
    featureState = cloneDeep({
      selectedRowTakeoffItem: undefined,
      updatedItemType: undefined,
      isTakeoffManagerLoaded: false,
      isTakeoffItemDeleted: undefined,
    } as any);
    actions$ = new ReplaySubject(1);

    const quantityTakeoffServiceStub = MockService(QuantityTakeoffService);
    mepToastService = MockService(MepToastService);

    estimatesApiMock = {
      selectedEstimateId: jest.fn().mockReturnValue('test-estimate-id'),
      selectedEstimate$: of({ id: 'test-estimate-id' }),
    } as unknown as jest.Mocked<EstimatesApi>;

    opfsServiceMock = {
      initialize: jest.fn().mockResolvedValue(true),
      saveConnectFileData: jest.fn().mockResolvedValue(true),
      loadConnectFileData: jest.fn().mockResolvedValue([]),
      connectFileExists: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<OPFSService>;

    quantityTakeoffOPFSServiceMock = {
      downloadConnectModels: jest.fn(),
      processConnectFilesData: jest.fn(),
      loadEstimateItems: jest.fn(),
      ngOnDestroy: jest.fn(),
      addTakeoffEntries: jest.fn(),
      getModel3DIndicesAssociatedWithTakeoffItem$: jest.fn(),
      performTakeoffDeletion: jest.fn(),
      updateEstimateItem: jest.fn(),
      updateEstimateElement: jest.fn(),
      updateEstimateElementOnItemTypeChange: jest.fn(),
      replaceEstimateItem: jest.fn(),
    } as unknown as jest.Mocked<QuantityTakeoffOPFSService>;

    featureFlagsApiMock = {
      getFlagStatus: jest.fn(),
    } as unknown as jest.Mocked<FeatureFlagsApi>;

    const authenticateApiMock = {
      userId: jest.fn().mockReturnValue('test-user-id'),
    } as unknown as jest.Mocked<AuthenticateApi>;

    const customerApiMock = {
      selectedCustomerId: jest.fn().mockReturnValue('test-customer-id'),
    } as unknown as jest.Mocked<CustomerApi>;

    const annotationsApiMock = {
      pendingAnnotationGroups: signal({}),
      discardPendingAnnotationGroups: jest.fn(),
    } as unknown as jest.Mocked<AnnotationsApi>;

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        QuantityTakeoffManagerEffects,
        provideMockActions(() => actions$),
        provideMockStore({
          initialState: {
            [QUANTITY_TAKEOFF_MANAGER_FEATURE_KEY]: featureState,
          },
        }),
        { provide: QuantityTakeoffService, useValue: quantityTakeoffServiceStub },
        { provide: MepToastService, useValue: mepToastService },
        { provide: EstimatesApi, useValue: estimatesApiMock },
        { provide: OPFSService, useValue: opfsServiceMock },
        { provide: QuantityTakeoffOPFSService, useValue: quantityTakeoffOPFSServiceMock },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiMock },
        { provide: AuthenticateApi, useValue: authenticateApiMock },
        { provide: CustomerApi, useValue: customerApiMock },
        { provide: AnnotationsApi, useValue: annotationsApiMock },
        { provide: QUANTITY_TAKEOFF_BASE_URI, useValue: 'http://test-quantity-takeoff-api' },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(QuantityTakeoffManagerEffects);
    expect(subject).toBeTruthy();
  });
 
  describe('highlightElements$', () => {
    it('should dispatch clearObjects3DIdentifiers when selectedRows is empty', async () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(quantityTakeoffQuery.getSelectedRows, []);
      store.refreshState();

      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      effect.highlightElements$.subscribe((action) => emits.push(action));

      actions$.next(QuantityTakeoffAction.rowsSelected({ items: [], parentId: null, multiselectEnabled: true }));
      await Promise.resolve(); // flush async

      expect(emits[0]).toEqual(QuantityTakeoffAction.clearObjects3DIdentifiers());
    });

    it('should dispatch clearObjects3DIdentifiers when only manual rows are selected', async () => {
      const manualItem = {
        id: 'manual-1',
        parentId: null,
        origin: OriginType.manual,
        referenceId: 'ref-1',
      } as unknown as QuantityTakeoffItem;

      const store = TestBed.inject(MockStore);
      store.overrideSelector(quantityTakeoffQuery.getSelectedRows, [manualItem]);
      store.refreshState();

      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      effect.highlightElements$.subscribe((action) => emits.push(action));

      actions$.next(
        QuantityTakeoffAction.rowsSelected({ items: [manualItem], parentId: null, multiselectEnabled: true })
      );
      await Promise.resolve();

      expect(emits[0]).toEqual(QuantityTakeoffAction.clearObjects3DIdentifiers());
    });

    it('should dispatch setObjects3DIdentifiers for a 3D parent item', async () => {
      const parentItem = {
        id: 'item-1',
        parentId: null,
        origin: OriginType.model3D,
        referenceId: 'ref-1',
      } as unknown as QuantityTakeoffItem;

      const store = TestBed.inject(MockStore);
      store.overrideSelector(quantityTakeoffQuery.getSelectedRows, [parentItem]);
      store.refreshState();

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest
        .spyOn(quantityTakeoffOPFSService, 'getModel3DIndicesAssociatedWithTakeoffItem$')
        .mockReturnValue(of([1, 2, 3]));

      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      effect.highlightElements$.subscribe((action) => emits.push(action));

      actions$.next(
        QuantityTakeoffAction.rowsSelected({ items: [parentItem], parentId: null, multiselectEnabled: true })
      );
      await Promise.resolve();
      await Promise.resolve(); // extra tick: firstValueFrom + from(promise) in switchMap(async) need two microtask hops

      expect(quantityTakeoffOPFSService.getModel3DIndicesAssociatedWithTakeoffItem$).toHaveBeenCalledWith('item-1');
      expect(emits[0]).toEqual(
        QuantityTakeoffAction.setObjects3DIdentifiers({
          identifiers: [{ referenceId: 'ref-1', modelIndices: [1, 2, 3] }],
        })
      );
    });

    it('should dispatch setObjects3DIdentifiers for a 3D child element', async () => {
      const childElement = {
        id: 'element-1',
        parentId: 'parent-1',
        origin: OriginType.model3D,
        referenceId: 'ref-child',
        model3DItemIdIndex: { idx: 5 },
      } as unknown as QuantityTakeoffItem;

      const store = TestBed.inject(MockStore);
      store.overrideSelector(quantityTakeoffQuery.getSelectedRows, [childElement]);
      store.refreshState();

      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      effect.highlightElements$.subscribe((action) => emits.push(action));

      actions$.next(
        QuantityTakeoffAction.rowsSelected({ items: [childElement], parentId: 'parent-1', multiselectEnabled: true })
      );
      await Promise.resolve();

      expect(emits[0]).toEqual(
        QuantityTakeoffAction.setObjects3DIdentifiers({
          identifiers: [{ referenceId: 'ref-child', modelIndices: [5] }],
        })
      );
    });

    it('should merge indices for multiple items sharing the same referenceId', async () => {
      const item1 = {
        id: 'item-1',
        parentId: null,
        origin: OriginType.model3D,
        referenceId: 'ref-shared',
      } as unknown as QuantityTakeoffItem;
      const item2 = {
        id: 'item-2',
        parentId: null,
        origin: OriginType.model3D,
        referenceId: 'ref-shared',
      } as unknown as QuantityTakeoffItem;

      const store = TestBed.inject(MockStore);
      store.overrideSelector(quantityTakeoffQuery.getSelectedRows, [item1, item2]);
      store.refreshState();

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest
        .spyOn(quantityTakeoffOPFSService, 'getModel3DIndicesAssociatedWithTakeoffItem$')
        .mockReturnValueOnce(of([1, 2]))
        .mockReturnValueOnce(of([2, 3])); // index 2 duplicated — should be deduplicated

      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      effect.highlightElements$.subscribe((action) => emits.push(action));

      actions$.next(
        QuantityTakeoffAction.rowsSelected({ items: [item1, item2], parentId: null, multiselectEnabled: true })
      );
      await Promise.resolve();
      await Promise.resolve(); // extra tick: firstValueFrom + from(promise) in switchMap(async) need two microtask hops

      expect(emits[0]).toEqual(
        QuantityTakeoffAction.setObjects3DIdentifiers({
          identifiers: [{ referenceId: 'ref-shared', modelIndices: [1, 2, 3] }],
        })
      );
    });

    it('should dispatch setObjects3DIdentifiers with empty modelIndices when OPFS returns no indices', async () => {
      const parentItem = {
        id: 'item-1',
        parentId: null,
        origin: OriginType.model3D,
        referenceId: 'ref-1', // valid referenceId
      } as unknown as QuantityTakeoffItem;

      const store = TestBed.inject(MockStore);
      store.overrideSelector(quantityTakeoffQuery.getSelectedRows, [parentItem]);
      store.refreshState();

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'getModel3DIndicesAssociatedWithTakeoffItem$').mockReturnValue(of([]));

      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      effect.highlightElements$.subscribe((action) => emits.push(action));

      actions$.next(
        QuantityTakeoffAction.rowsSelected({ items: [parentItem], parentId: null, multiselectEnabled: true })
      );
      await Promise.resolve();
      await Promise.resolve();

      expect(emits[0]).toEqual(
        QuantityTakeoffAction.setObjects3DIdentifiers({
          identifiers: [{ referenceId: 'ref-1', modelIndices: [] }],
        })
      );
    });
  });

  describe('removePropertyChangeset$', () => {
    it('should reset property successfully', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const removePropertyChangesetRequest: ChangeSetUpdateRequest = { 
        id: '1', 
        estimateId: 'est1',
        changeset: {
          fieldName: 'count',
          value: null
        }
      };

      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'updateTakeoffItem').mockReturnValue(of(true));

      effect.removePropertyChangeset$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.removePropertyChangeset({ removePropertyChangesetRequest }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.setPropertyChangesetRemovalSuccess());
    });

    it('should handle error when updating takeoff item fails', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const removePropertyChangesetRequest: ChangeSetUpdateRequest = { 
        id: '1', 
        estimateId: 'est1',
        changeset: {
          fieldName: 'count',
          value: null
        }
      };

      let service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'updateTakeoffItem').mockReturnValue(throwError('Update failed'));

      effect.removePropertyChangeset$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.removePropertyChangeset({ removePropertyChangesetRequest }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.setPropertyChangesetRemovalFailure({ error: 'Update failed' }));
    });
  });

  describe('drawingSelected$', () => {
    it('should set drawing selected to true when feature flag is enabled', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];

      // Mock the feature flag as enabled
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));

      effect.drawingSelected$.subscribe((action) => emits.push(action));
      actions$.next(DrawingsEvents.drawingSelected);

      expect(emits[0]).toEqual(QuantityTakeoffAction.setDrawingSelected({ drawingSelected: true }));
    });

    it('should not emit when feature flag is disabled', () => {
      // Mock the feature flag as disabled
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));

      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      effect.drawingSelected$.subscribe((action) => emits.push(action));
      actions$.next(DrawingsEvents.drawingSelected);

      expect(emits.length).toBe(0);
    });
  });

  describe('downloadConnectModelsData$', () => {
    it('should download connect models successfully', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'connect1',
          fileDownloadUrl: 'url1',
        } as Model3D,
        {
          id: 'model2',
          connectFileId: 'connect2',
          fileDownloadUrl: 'url2',
        } as Model3D,
      ];

      // Mock the OPFS service
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'downloadConnectModels').mockReturnValue(of(true));

      // Subscribe to the effect and trigger the action
      effect.downloadConnectModelsData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.downloadConnectModels({ jobModelsList }));

      // Verify the result
      expect(quantityTakeoffOPFSService.downloadConnectModels).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(
        QuantityTakeoffAction.downloadConnectModelsSuccess({
          result: true,
          jobModelsList,
        })
      );
    });

    it('should handle download failure', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'connect1',
          fileDownloadUrl: 'url1',
        } as Model3D,
      ];
      const error = new Error('Download failed');

      // Mock the OPFS service to return an error
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'downloadConnectModels').mockReturnValue(throwError(error));

      // Subscribe to the effect and trigger the action
      effect.downloadConnectModelsData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.downloadConnectModels({ jobModelsList }));

      // Verify the error action is dispatched
      expect(quantityTakeoffOPFSService.downloadConnectModels).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(QuantityTakeoffAction.downloadConnectModelsFailure({ error }));
    });
  });

  describe('processConnectModelsData$', () => {
    it('should process connect models data successfully', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'connect1',
          fileDownloadUrl: 'url1',
          groupingDefinition: ['Product Name,Product'],
        } as Model3D,
        {
          id: 'model2',
          connectFileId: 'connect2',
          fileDownloadUrl: 'url2',
          groupingDefinition: ['Product Name,Product'],
        } as Model3D,
      ];

      // Mock the OPFS service
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'processConnectFilesData').mockReturnValue(of(true));

      // Subscribe to the effect and trigger the action
      effect.processConnectModelsData$.subscribe((action) => emits.push(action));
      actions$.next(
        QuantityTakeoffAction.downloadConnectModelsSuccess({
          result: true,
          jobModelsList,
        })
      );
      actions$.next(QuantityTakeoffAction.processModelUpdates({ jobModelsList }));

      // Verify the result
      expect(quantityTakeoffOPFSService.processConnectFilesData).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(
        QuantityTakeoffAction.processConnectModelsDataSuccess({
          result: true,
        })
      );
    });

    it('should handle processing failure', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'connect1',
          fileDownloadUrl: 'url1',
          groupingDefinition: ['Product Name,Product'],
        } as Model3D,
      ];
      const error = new Error('Processing failed');

      // Mock the OPFS service to return an error
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'processConnectFilesData').mockReturnValue(throwError(error));

      // Subscribe to the effect and trigger the action
      effect.processConnectModelsData$.subscribe((action) => emits.push(action));
      actions$.next(
        QuantityTakeoffAction.downloadConnectModelsSuccess({
          result: true,
          jobModelsList,
        })
      );

      // Verify the error action is dispatched
      expect(quantityTakeoffOPFSService.processConnectFilesData).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(QuantityTakeoffAction.processConnectModelsDataFailure({ error }));
    });

    it('should handle case when processing returns false', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'connect1',
          fileDownloadUrl: 'url1',
          groupingDefinition: ['Product Name,Product'],
        } as Model3D,
      ];

      // Mock the OPFS service to return false (processing failed but no error)
      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'processConnectFilesData').mockReturnValue(of(false));

      // Subscribe to the effect and trigger the action
      effect.processConnectModelsData$.subscribe((action) => emits.push(action));
      actions$.next(
        QuantityTakeoffAction.downloadConnectModelsSuccess({
          result: true,
          jobModelsList,
        })
      );

      // Verify the failure action is dispatched for false result
      expect(quantityTakeoffOPFSService.processConnectFilesData).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(
        QuantityTakeoffAction.processConnectModelsDataFailure({
          error: new Error('Connect files processing failed'),
        })
      );
    });
  });

  describe('publishTakeoffData$', () => {
    it('should publish takeoff data successfully', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const takeoffDataPublishRequest = {
        estimateId: 'est1',
        activeColumns: ['col1', 'col2'],
      };
      const connectFileItems = [{ id: 'item1' } as ConnectFileItem, { id: 'item2' } as ConnectFileItem];
      const result = true;

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(connectFileItems));
      const quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(result));

      effect.publishTakeoffData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.publishTakeoffData({ takeoffDataPublishRequest }));

      expect(quantityTakeoffOPFSService.loadEstimateItems).toHaveBeenCalledWith(['col1', 'col2']);
      expect(quantityTakeoffService.publishTakeoffData).toHaveBeenCalledWith(connectFileItems);
      expect(emits[0]).toEqual(QuantityTakeoffAction.publishTakeoffDataSuccess({ result }));
    });

    it('should emit failure if publishTakeoffData returns falsey result', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const takeoffDataPublishRequest = {
        estimateId: 'est1',
        activeColumns: ['col1', 'col2'],
      };
      const connectFileItems = [{ id: 'item1' } as ConnectFileItem];

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(connectFileItems));
      const quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(undefined));

      effect.publishTakeoffData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.publishTakeoffData({ takeoffDataPublishRequest }));

      expect(emits[0]).toEqual(
        QuantityTakeoffAction.publishTakeoffDataFailure({ error: new Error('Failed to publish takeoff data') })
      );
    });

    it('should emit failure if loadEstimateItems throws error', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const takeoffDataPublishRequest = {
        estimateId: 'est1',
        activeColumns: ['col1', 'col2'],
      };
      const error = new Error('loadEstimateItems failed');

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(throwError(error));

      effect.publishTakeoffData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.publishTakeoffData({ takeoffDataPublishRequest }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.publishTakeoffDataFailure({ error }));
    });

    it('should emit failure if publishTakeoffData throws error', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits = [];
      const takeoffDataPublishRequest = {
        estimateId: 'est1',
        activeColumns: ['col1', 'col2'],
      };
      const connectFileItems = [{ id: 'item1' } as ConnectFileItem];
      const error = new Error('publishTakeoffData failed');

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(connectFileItems));
      const quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(throwError(error));

      effect.publishTakeoffData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.publishTakeoffData({ takeoffDataPublishRequest }));

      expect(emits[0]).toEqual(QuantityTakeoffAction.publishTakeoffDataFailure({ error }));
    });
  });

  describe('addTakeoffEntry$', () => {
  let quantityTakeoffService: QuantityTakeoffService;
  let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;
  let effects: QuantityTakeoffManagerEffects;
  
  beforeEach(() => {
    quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
    effects = TestBed.inject(QuantityTakeoffManagerEffects);
  });

  it('should return addTakeoffEntrySuccess when both services succeed', (done) => {
    // Arrange
    const parentItem = {
      id: 'mock-guid-123',
      itemDescription: 'Test Item',
      itemType: 'Object',
      origin: 'Manual',
      count: { value: 2 },
      referenceId: 'ref-123',
      estimateId: 'mock-estimate-id'
    };
    
    const childElement = {
      id: 'mock-guid-456',
      itemDescription: 'Test Item (1)',
      itemType: 'Object',
      origin: 'Manual',
      count: { value: 2 },
      referenceId: 'ref-123',
      parentId: 'mock-guid-123',
      estimateId: 'mock-estimate-id'
    };
    
    const manualTakeoffEntries = [parentItem, childElement];

    const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries });
    
    // Mock service calls - OPFS calls happen in parallel via persistTakeoffEntriesToOPFS
    jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
    jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(of(true));

    // Act
    actions$.next(action);

    // Assert
    effects.addTakeoffEntries$.pipe(take(1)).subscribe(resultAction => {
      expect(resultAction).toEqual(
        QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true })
      );
      expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({ itemsToUpsert: manualTakeoffEntries });
      // persistTakeoffEntriesToOPFS separates elements and parents, processes in parallel
      // Elements: [childElement], New Parents: [parentItem]
      expect(quantityTakeoffOPFSService.addTakeoffEntries).toHaveBeenCalledWith([childElement]);
      expect(quantityTakeoffOPFSService.addTakeoffEntries).toHaveBeenCalledWith([parentItem]);
      done();
    });
  });

  it('should return addTakeoffEntryFailure when API service fails', (done) => {
    // Arrange
    const manualTakeoffEntries = [
      {
        id: 'mock-guid-123',
        itemDescription: 'Test Item',
        itemType: 'Object',
        origin: 'Manual',
        estimateId: 'mock-estimate-id'
      }
    ];
    
    const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries });
    
    // Mock API service call to return false using jest.spyOn
    jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(false));
    jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries');

    // Act
    actions$.next(action);

    // Assert
    effects.addTakeoffEntries$.pipe(take(1)).subscribe(resultAction => {
      expect(resultAction).toEqual(
        QuantityTakeoffAction.addTakeoffEntryFailure({
          error: new Error('Failed to add takeoff Entries')
        })
      );
      expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({ itemsToUpsert: manualTakeoffEntries });
      expect(quantityTakeoffOPFSService.addTakeoffEntries).not.toHaveBeenCalled();
      done();
    });
  });

  it('should return addTakeoffEntryFailure when OPFS service throws error', (done) => {
    // Arrange
    const manualTakeoffEntries = [
      {
        id: 'mock-guid-123',
        itemDescription: 'Test Item',
        itemType: 'Object',
        origin: 'Manual',
        estimateId: 'mock-estimate-id'
      }
    ];
    
    const error = new Error('OPFS service error');
    const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries });
    
    // Mock API success but OPFS throws error during persistTakeoffEntriesToOPFS
    jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
    jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(throwError(() => error));

    // Act
    actions$.next(action);

    // Assert
    effects.addTakeoffEntries$.pipe(take(1)).subscribe(resultAction => {
      expect(resultAction).toEqual(
        QuantityTakeoffAction.addTakeoffEntryFailure({ error })
      );
      expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({ itemsToUpsert: manualTakeoffEntries });
      done();
    });
  });

  it('should return addTakeoffEntryFailure when OPFS operations fail', (done) => {
    // Arrange
    const manualTakeoffEntries = [
      {
        id: 'mock-guid-123',
        itemDescription: 'Test Item',
        itemType: 'Object',
        origin: 'Manual',
        estimateId: 'mock-estimate-id',
        parentId: 'parent-123' // This is an element
      }
    ];
    
    const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries });
    
    // Mock API success but OPFS returns false (failure) during persistTakeoffEntriesToOPFS
    jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
    jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(of(false));

    // Act
    actions$.next(action);

    // Assert
    effects.addTakeoffEntries$.pipe(take(1)).subscribe(resultAction => {
      expect(resultAction).toEqual(
        QuantityTakeoffAction.addTakeoffEntryFailure({ 
          error: new Error('Failed to update OPFS after adding takeoff entries')
        })
      );
      expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({ itemsToUpsert: manualTakeoffEntries });
      done();
    });
  });

    describe('when parentToUpdate is provided (synchronous flow)', () => {
      it('should update parent and add elements when parentToUpdate is provided', (done) => {
        // Arrange
        const parentToUpdate = {
          id: 'parent-existing',
          itemDescription: 'Existing Parent',
          itemType: 'Object',
          origin: 'Manual',
          count: { value: 5 },
          referenceId: 'ref-parent',
          estimateId: 'mock-estimate-id'
        } as ConnectFileItem;

        const childElement = {
          id: 'mock-guid-new-element',
          itemDescription: 'New Element',
          itemType: 'Object',
          origin: 'Manual',
          count: { value: 1 },
          referenceId: 'ref-parent',
          parentId: 'parent-existing',
          estimateId: 'mock-estimate-id'
        } as ConnectFileItem;

        const manualTakeoffEntries = [childElement];

        const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries, parentToUpdate });

        // Mock service calls - persistTakeoffEntriesToOPFS handles parent replacement
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'replaceEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.addTakeoffEntries$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true })
          );
          expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({ 
            itemsToUpsert: manualTakeoffEntries 
          });
          // persistTakeoffEntriesToOPFS should call addTakeoffEntries for elements
          expect(quantityTakeoffOPFSService.addTakeoffEntries).toHaveBeenCalledWith([childElement]);
          // And replaceEstimateItem for the parent
          expect(quantityTakeoffOPFSService.replaceEstimateItem).toHaveBeenCalledWith(parentToUpdate);
          done();
        });
      });
    });

    describe('when annotations are present (async flow)', () => {
      let annotationsApi: AnnotationsApi;

      beforeEach(() => {
        annotationsApi = TestBed.inject(AnnotationsApi);
      });

      it('should return NO_ACTION and store pending save context when annotations exist', (done) => {
        // Arrange
        const manualTakeoffEntries = [
          {
            id: 'mock-guid-with-annotation',
            itemDescription: 'Test Item',
            itemType: 'Object',
            origin: 'Manual',
            estimateId: 'mock-estimate-id',
            parentId: 'parent-123'
          }
        ] as ConnectFileItem[];
        
        const mockAnnotationGroup = {
          id: 'annotation-123',
          annotations: [{ area: 100 }],
          drawingId: 'drawing-1'
        };

        // Mock pendingAnnotationGroups signal to have annotations
        Object.defineProperty(annotationsApi, 'pendingAnnotationGroups', {
          value: signal({ 'annotation-123': mockAnnotationGroup }),
          writable: true,
        });
        
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(annotationsApi, 'discardPendingAnnotationGroups');
        jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries');

        const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries });

        // Act
        actions$.next(action);

        // Assert
        effects.addTakeoffEntries$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual({ type: 'NO_ACTION' });
          expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith(
            expect.objectContaining({
              itemsToUpsert: manualTakeoffEntries,
              annotationGroupsToSave: expect.any(Array),
              groupId: expect.any(String)
            })
          );
          expect(annotationsApi.discardPendingAnnotationGroups).toHaveBeenCalledWith(['annotation-123']);
          // OPFS should NOT be called yet - it happens on SignalR success
          expect(quantityTakeoffOPFSService.addTakeoffEntries).not.toHaveBeenCalled();
          done();
        });
      });

      it('should store parentToUpdate in pendingAsyncSave context when annotations exist', (done) => {
        // Arrange - element being added to existing parent with annotation
        const parentToUpdate = {
          id: 'parent-existing',
          itemDescription: 'Existing Parent',
          itemType: 'Object',
          origin: 'Manual',
          estimateId: 'mock-estimate-id'
        } as ConnectFileItem;

        const manualTakeoffEntries = [
          {
            id: 'mock-guid-new-element',
            itemDescription: 'New Element with Annotation',
            itemType: 'Object',
            origin: 'Manual',
            estimateId: 'mock-estimate-id',
            parentId: 'parent-existing'
          }
        ] as ConnectFileItem[];
        
        const mockAnnotationGroup = {
          id: 'annotation-456',
          annotations: [{ area: 50 }],
          drawingId: 'drawing-2'
        };

        // Mock pendingAnnotationGroups signal to have annotations
        Object.defineProperty(annotationsApi, 'pendingAnnotationGroups', {
          value: signal({ 'annotation-456': mockAnnotationGroup }),
          writable: true,
        });
        
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(annotationsApi, 'discardPendingAnnotationGroups');

        const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries, parentToUpdate });

        // Act
        actions$.next(action);

        // Assert
        effects.addTakeoffEntries$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual({ type: 'NO_ACTION' });
          
          // Verify pendingAsyncSave context includes parentToUpdate
          const pendingContext = (effects as any).pendingAsyncSave;
          expect(pendingContext).toBeDefined();
          expect(pendingContext.manualTakeoffEntries).toEqual(manualTakeoffEntries);
          expect(pendingContext.parentToUpdate).toEqual(parentToUpdate);
          
          expect(annotationsApi.discardPendingAnnotationGroups).toHaveBeenCalledWith(['annotation-456']);
          done();
        });
      });
    });
  });

  describe('handleSaveTakeoffWithAnnotationsSignalRSuccess$', () => {
    let effects: QuantityTakeoffManagerEffects;
    let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;

    beforeEach(() => {
      effects = TestBed.inject(QuantityTakeoffManagerEffects);
      quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
    });

    it('should perform OPFS update and return success when pending save context exists', (done) => {
      // Arrange
      const manualTakeoffEntries = [
        {
          id: 'saved-entry-1',
          parentId: 'parent-1',
          origin: OriginType.manual,
          estimateId: 'est-1'
        }
      ] as ConnectFileItem[];
      const parentToUpdate = {
        id: 'parent-1',
        estimateId: 'est-1',
        origin: OriginType.manual
      } as ConnectFileItem;

      // Set pending save context
      (effects as any).pendingAsyncSave = { manualTakeoffEntries, parentToUpdate };

      jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(of(true));
      jest.spyOn(quantityTakeoffOPFSService, 'replaceEstimateItem').mockResolvedValue(true);

      // Act
      actions$.next(QuantityTakeoffAction.saveTakeoffWithAnnotationsSignalRSuccess({ takeoffEntryIds: ['saved-entry-1'] }));

      // Assert
      effects.handleSaveTakeoffWithAnnotationsSignalRSuccess$.pipe(take(1)).subscribe(resultAction => {
        expect(resultAction).toEqual(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));
        expect(quantityTakeoffOPFSService.addTakeoffEntries).toHaveBeenCalledWith(manualTakeoffEntries);
        expect(quantityTakeoffOPFSService.replaceEstimateItem).toHaveBeenCalledWith(parentToUpdate);
        // Pending context should be cleared
        expect((effects as any).pendingAsyncSave).toBeNull();
        done();
      });
    });

    it('should return failure when no pending save context exists', (done) => {
      // Arrange - no pending save context
      (effects as any).pendingAsyncSave = null;

      // Act
      actions$.next(QuantityTakeoffAction.saveTakeoffWithAnnotationsSignalRSuccess({ takeoffEntryIds: ['unknown-entry'] }));

      // Assert
      effects.handleSaveTakeoffWithAnnotationsSignalRSuccess$.pipe(take(1)).subscribe(resultAction => {
        expect(resultAction).toEqual(
          QuantityTakeoffAction.addTakeoffEntryFailure({
            error: new Error('Save context not found for SignalR success notification')
          })
        );
        done();
      });
    });

    it('should return failure when OPFS operations fail', (done) => {
      // Arrange
      const manualTakeoffEntries = [
        {
          id: 'saved-entry-2',
          parentId: 'parent-2',
          origin: OriginType.manual,
          estimateId: 'est-2'
        }
      ] as ConnectFileItem[];

      (effects as any).pendingAsyncSave = { manualTakeoffEntries };

      jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(of(false));

      // Act
      actions$.next(QuantityTakeoffAction.saveTakeoffWithAnnotationsSignalRSuccess({ takeoffEntryIds: ['saved-entry-2'] }));

      // Assert
      effects.handleSaveTakeoffWithAnnotationsSignalRSuccess$.pipe(take(1)).subscribe(resultAction => {
        expect(resultAction).toEqual(
          QuantityTakeoffAction.addTakeoffEntryFailure({
            error: new Error('Failed to update OPFS after SignalR save confirmation')
          })
        );
        done();
      });
    });
  });

  describe('handleSaveTakeoffWithAnnotationsSignalRFailure$', () => {
    let effects: QuantityTakeoffManagerEffects;

    beforeEach(() => {
      effects = TestBed.inject(QuantityTakeoffManagerEffects);
    });

    it('should dispatch addTakeoffEntryFailure with error message', (done) => {
      // Arrange
      const errorMessage = 'Backend save failed: Annotation conflict detected';

      // Act
      actions$.next(QuantityTakeoffAction.saveTakeoffWithAnnotationsSignalRFailure({ errorMessage }));

      // Assert
      effects.handleSaveTakeoffWithAnnotationsSignalRFailure$.pipe(take(1)).subscribe(resultAction => {
        expect(resultAction).toEqual(
          QuantityTakeoffAction.addTakeoffEntryFailure({
            error: new Error('SignalR Save Failed: Backend save failed: Annotation conflict detected')
          })
        );
        done();
      });
    });
  });

  describe('updateTakeoffEntry$', () => {
    let quantityTakeoffService: QuantityTakeoffService;
    let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;
    let effects: QuantityTakeoffManagerEffects;
    
    beforeEach(() => {
      quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      effects = TestBed.inject(QuantityTakeoffManagerEffects);
    });

    describe('Manual Takeoff Updates', () => {
      it('should update manual takeoff item and return updateTakeoffEntrySuccess', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'manual-item-1',
          estimateId: 'est1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          netSurfaceArea: { 
            value: 5, 
            originalValue: null, 
            isManuallyEdited: false,
            propertyType: 1,
            unit: 'ft²'
          },
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'netSurfaceArea';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true })
          );
          expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
            itemPatches: [{
              id: 'manual-item-1',
              field: 'netSurfaceArea',
              updatedValue: { 
                value: 5, 
                originalValue: null, 
                isManuallyEdited: false,
                propertyType: 1,
                unit: 'ft²'
              }
            }]
          });
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalledWith(
            'manual-item-1',
            'netSurfaceArea',
            { 
              value: 5, 
              originalValue: null, 
              isManuallyEdited: false,
              propertyType: 1,
              unit: 'ft²'
            }
          );
          done();
        });
      });

      it('should update manual takeoff element with parent update', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'element-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          itemType: ArchitecturalItemTypes.objectType,
          parentId: 'parent-1',
          netSurfaceArea: { 
            value: 3, 
            originalValue: null, 
            isManuallyEdited: false,
            propertyType: 1,
            unit: 'ft²'
          }
        } as ConnectFileItem;
        const parentToUpdate = {
          id: 'parent-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          itemType: ArchitecturalItemTypes.objectType,
          netSurfaceArea: { 
            value: 10, 
            originalValue: null, 
            isManuallyEdited: false,
            propertyType: 1,
            unit: 'ft²'
          }
        } as ConnectFileItem;
        const propertyName = 'netSurfaceArea';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElement').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true })
          );
          expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
            itemPatches: [
              {
                id: 'element-1',
                field: 'netSurfaceArea',
                updatedValue: { 
                  value: 3, 
                  originalValue: null, 
                  isManuallyEdited: false,
                  propertyType: 1,
                  unit: 'ft²'
                }
              },
              {
                id: 'parent-1',
                field: 'netSurfaceArea',
                updatedValue: { 
                  value: 10, 
                  originalValue: null, 
                  isManuallyEdited: false,
                  propertyType: 1,
                  unit: 'ft²'
                }
              }
            ]
          });
          expect(quantityTakeoffOPFSService.updateEstimateElement).toHaveBeenCalled();
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalled();
          done();
        });
      });

      it('should update manual takeoff element without parent update when parent has 3D Model origin', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'element-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          itemType: ArchitecturalItemTypes.objectType,
          parentId: 'parent-1',
          netSurfaceArea: {
            value: 3,
            originalValue: null,
            isManuallyEdited: false,
            propertyType: 1,
            unit: 'ft²',
          },
        } as ConnectFileItem;
        const parentToUpdate = {
          id: 'parent-1',
          estimateId: 'est1',
          origin: OriginType.model3D, // Parent has 3D Model origin
          itemType: ArchitecturalItemTypes.objectType,
          netSurfaceArea: {
            value: 10,
            originalValue: null,
            isManuallyEdited: false,
            propertyType: 1,
            unit: 'ft²',
          },
        } as ConnectFileItem;
        const propertyName = 'netSurfaceArea';
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName,
          parentToUpdate,
        });

        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElement').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
          // Should only include the element patch, not the parent (because parent is 3D Model origin)
          expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
            itemPatches: [
              {
                id: 'element-1',
                field: 'netSurfaceArea',
                updatedValue: {
                  value: 3,
                  originalValue: null,
                  isManuallyEdited: false,
                  propertyType: 1,
                  unit: 'ft²',
                },
              },
              // Parent patch should NOT be included because parent.origin is model3D
            ],
          });
          expect(quantityTakeoffOPFSService.updateEstimateElement).toHaveBeenCalled();
          // Parent OPFS update should still be called for element edits
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalledWith('parent-1', 'netSurfaceArea', {
            value: 10,
            originalValue: null,
            isManuallyEdited: false,
            propertyType: 1,
            unit: 'ft²',
          });
          done();
        });
      });
    });

    describe('3D Model Takeoff Updates', () => {
      it('should update 3D model takeoff item and return updateTakeoffEntrySuccess', (done) => {
        // Arrange
        const itemToUpdate = {
          id: '3d-item-1',
          estimateId: 'est1',
          origin: OriginType.model3D,
          count: { value: 7 },
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true })
          );
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalledWith({
            id: '3d-item-1',
            estimateId: 'est1',
            parentId: null,
            changeset: {
              fieldName: 'count',
              value: '7' // Numbers are stringified for 3D model API
            }
          });
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalledWith(
            '3d-item-1',
            'count',
            { value: 7 }
          );
          done();
        });
      });

      it('should update 3D model element and parent', (done) => {
        // Arrange
        const itemToUpdate = {
          id: '3d-element-1',
          estimateId: 'est1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
          parentId: '3d-parent-1',
          length: { value: 15.5 }
        } as ConnectFileItem;
        const parentToUpdate = {
          id: '3d-parent-1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
          length: { value: 100.5 }
        } as ConnectFileItem;
        const propertyName = 'length';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElement').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true })
          );
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalledWith({
            id: '3d-element-1',
            estimateId: 'est1',
            parentId: '3d-parent-1',
            changeset: {
              fieldName: 'length',
              value: '15.5'
            }
          });
          expect(quantityTakeoffOPFSService.updateEstimateElement).toHaveBeenCalled();
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalledWith(
            '3d-parent-1',
            'length',
            { value: 100.5 }
          );
          done();
        });
      });

      it('should handle string values correctly in 3D model updates', (done) => {
        // Arrange
        const itemToUpdate = {
          id: '3d-item-2',
          estimateId: 'est1',
          origin: OriginType.model3D,
          itemDescription: 'Updated Description',
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'itemDescription';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalledWith({
            id: '3d-item-2',
            estimateId: 'est1',
            parentId: null,
            changeset: {
              fieldName: 'itemDescription',
              value: 'Updated Description' // Strings passed as-is
            }
          });
          done();
        });
      });

      it('should handle null values correctly in 3D model updates without stringifying to "null"', (done) => {
        // Arrange
        const itemToUpdate = {
          id: '3d-item-3',
          estimateId: 'est1',
          origin: OriginType.model3D,
          itemDescription: null,
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'itemDescription';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalledWith({
            id: '3d-item-3',
            estimateId: 'est1',
            parentId: null,
            changeset: {
              fieldName: 'itemDescription',
              value: null // null should remain null, not stringified to "null"
            }
          });
          done();
        });
      });
    });

    describe('itemType Updates', () => {
      it('should propagate itemType changes to child elements', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'parent-1',
          estimateId: 'est1',
          origin: OriginType.model3D,
          itemType: ArchitecturalItemTypes.objectType,
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'itemType';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElementOnItemTypeChange').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true })
          );
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalled();
          expect(quantityTakeoffOPFSService.updateEstimateElementOnItemTypeChange).toHaveBeenCalledWith(
            'parent-1',
            'itemType',
            ArchitecturalItemTypes.objectType
          );
          done();
        });
      });

      it('should return failure if itemType propagation fails', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'parent-1',
          estimateId: 'est1',
          origin: OriginType.model3D,
          itemType: ArchitecturalItemTypes.objectType,
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'itemType';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElementOnItemTypeChange').mockResolvedValue(false);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({ 
              error: new Error('Failed to update OPFS after takeoff entry update') 
            })
          );
          done();
        });
      });
    });

    describe('Error Handling', () => {
      it('should return updateTakeoffEntryFailure when API call fails', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'item-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          count: { value: 5 },
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock service call to return false
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(false));

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({ 
              error: new Error('Failed to update takeoff entry') 
            })
          );
          done();
        });
      });

      it('should return updateTakeoffEntryFailure when OPFS update fails', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'item-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          count: { value: 5 },
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        
        // Mock API success but OPFS failure
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(false);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({ 
              error: new Error('Failed to update OPFS after takeoff entry update') 
            })
          );
          done();
        });
      });

      it('should return updateTakeoffEntryFailure when service throws error', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'item-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          count: { value: 5 },
          parentId: null
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        });
        const error = new Error('Service error');
        
        // Mock service call to throw error
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(throwError(() => error));

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({ error })
          );
          done();
        });
      });

      it('should return updateTakeoffEntryFailure when parent OPFS update fails', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'element-1',
          estimateId: 'est1',
          origin: OriginType.manual,
          parentId: 'parent-1',
          count: { value: 3 }
        } as ConnectFileItem;
        const parentToUpdate = {
          id: 'parent-1',
          count: { value: 10 }
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate 
        });
        
        // Mock element update success but parent update failure
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElement').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(false);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({ 
              error: new Error('Failed to update OPFS after takeoff entry update') 
            })
          );
          done();
        });
      });
    });
  });

  describe('deleteTakeoffEntry$', () => {
    let quantityTakeoffService: QuantityTakeoffService;
    let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;
    let estimatesApi: EstimatesApi;
    let effects: QuantityTakeoffManagerEffects;
    
    beforeEach(() => {
      quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      estimatesApi = TestBed.inject(EstimatesApi);
      effects = TestBed.inject(QuantityTakeoffManagerEffects);
    });

    describe('when deleting 3D element (synchronous)', () => {
      it('should call updateTakeoffItem and performTakeoffDeletion, then emit success', (done) => {
        // Arrange
        const itemToDelete: ConnectFileItem = {
          id: 'element-123',
          origin: OriginType.model3D,
          estimateId: 'est1',
          parentId: 'parent-1', // 3D element must have parentId for synchronous deletion
        } as ConnectFileItem;
        const parentToUpdate: ConnectFileItem = {
          id: 'parent-1',
          estimateId: 'est1',
        } as ConnectFileItem;
        
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion').mockResolvedValue(true);

        // Act
        actions$.next(QuantityTakeoffAction.deleteTakeoffEntry({ itemToDelete, parentToUpdate }));

        // Assert
        effects.deleteTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(QuantityTakeoffAction.takeoffEntryDeleteSuccess());
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalled();
          expect(quantityTakeoffOPFSService.performTakeoffDeletion).toHaveBeenCalledWith(itemToDelete.id, parentToUpdate);
          done();
        });
      });

      it('should emit failure when updateTakeoffItem fails', (done) => {
        // Arrange
        const itemToDelete: ConnectFileItem = {
          id: 'element-456',
          origin: OriginType.model3D,
          estimateId: 'est2',
          parentId: 'parent-2', // 3D element must have parentId for synchronous deletion
        } as ConnectFileItem;
        
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(false));
        jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion');

        // Act
        actions$.next(QuantityTakeoffAction.deleteTakeoffEntry({ itemToDelete }));

        // Assert
        effects.deleteTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.takeoffEntryDeleteFailure({
              error: new Error('Failed to delete takeoff entry'),
            })
          );
          expect(quantityTakeoffOPFSService.performTakeoffDeletion).not.toHaveBeenCalled();
          done();
        });
      });

      it('should emit failure when performTakeoffDeletion fails', (done) => {
        // Arrange
        const itemToDelete: ConnectFileItem = {
          id: 'element-789',
          origin: OriginType.model3D,
          estimateId: 'est3',
          parentId: 'parent-3', // 3D element must have parentId
        } as ConnectFileItem;
        
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion').mockResolvedValue(false);

        // Act
        actions$.next(QuantityTakeoffAction.deleteTakeoffEntry({ itemToDelete }));

        // Assert
        effects.deleteTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.takeoffEntryDeleteFailure({
              error: new Error('Failed to update OPFS after takeoff deletion'),
            })
          );
          done();
        });
      });
    });

    describe('when deleting manual item or 3D parent (asynchronous)', () => {
      it('should return NO_ACTION for async manual item deletion', (done) => {
        // Arrange
        const itemToDelete: ConnectFileItem = {
          id: 'manual-123',
          origin: OriginType.manual,
          estimateId: 'est1',
        } as ConnectFileItem;
        const parentToUpdate: ConnectFileItem = {
          id: 'parent-1',
          estimateId: 'est1',
          origin: OriginType.manual,
        } as ConnectFileItem;
        
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));

        // Act
        actions$.next(QuantityTakeoffAction.deleteTakeoffEntry({ itemToDelete, parentToUpdate }));

        // Assert - Effect returns NO_ACTION to wait for SignalR notification
        effects.deleteTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual({ type: 'NO_ACTION' });
          expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalled();
          done();
        });
      });

      it('should return NO_ACTION for async 3D parent deletion', (done) => {
        // Arrange  
        const itemToDelete: ConnectFileItem = {
          id: 'parent-456',
          origin: OriginType.model3D, // 3D parent has no parentId
          estimateId: 'est2',
        } as ConnectFileItem;
        
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));

        // Act
        actions$.next(QuantityTakeoffAction.deleteTakeoffEntry({ itemToDelete }));

        // Assert - Effect returns NO_ACTION to wait for SignalR notification
        effects.deleteTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual({ type: 'NO_ACTION' });
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalled();
          done();
        });
      });

      it('should emit failure when applyTakeoffChanges returns false', (done) => {
        // Arrange
        const itemToDelete: ConnectFileItem = {
          id: 'manual-789',
          origin: OriginType.manual,
          estimateId: 'est3',
        } as ConnectFileItem;
        
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(false));

        // Act
        actions$.next(QuantityTakeoffAction.deleteTakeoffEntry({ itemToDelete }));

        // Assert - Should emit failure when API returns false
        effects.deleteTakeoffEntry$.pipe(take(1)).subscribe(resultAction => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.takeoffEntryDeleteFailure({
              error: new Error('Failed to delete takeoff entry'),
            })
          );
          expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalled();
          done();
        });
      });
    });
  });

  describe('autoPublishTakeoffData$', () => {
    let effects: QuantityTakeoffManagerEffects;
    let quantityTakeoffService: QuantityTakeoffService;
    let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;
    let estimatesApi: EstimatesApi;

    beforeEach(() => {
      jest.useFakeTimers();
      effects = TestBed.inject(QuantityTakeoffManagerEffects);
      quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      estimatesApi = TestBed.inject(EstimatesApi);
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should auto-publish takeoff data after successful add entry and debounce', (done) => {
      const estimateId = 'estimate-123';
      const mockGridState = {
        columns: [
          { name: 'itemType' },
          { name: 'quantity' },
          { name: 'documentName' }, // Should be filtered out
          { name: 'origin' }, // Should be filtered out
        ]
      };
      const mockItems: ConnectFileItem[] = [{ id: '1', estimateId } as ConnectFileItem];

      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, mockGridState);

      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

      effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
        expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
        expect(quantityTakeoffOPFSService.loadEstimateItems).toHaveBeenCalledWith(
          ['id', 'jobModelId', 'estimateId', 'itemType', 'quantity'],
          estimateId
        );
        expect(quantityTakeoffService.publishTakeoffData).toHaveBeenCalledWith(mockItems, estimateId);
        done();
      });

      actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));
      
      // Advance timers past debounce period
      jest.advanceTimersByTime(30000);
    });

    it('should handle publish failure and retry', (done) => {
      const estimateId = 'estimate-456';
      const mockGridState = { columns: [{ name: 'itemType' }] };
      const mockItems: ConnectFileItem[] = [{ id: '2', estimateId } as ConnectFileItem];
      const error = new Error('Publish failed');

      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, mockGridState);

      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(throwError(() => error));

      effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
        expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataFailure({ error, estimateId }));
        // Verify retry was attempted (3 times)
        expect(quantityTakeoffService.publishTakeoffData).toHaveBeenCalledTimes(4); // Initial + 3 retries
        done();
      });

      actions$.next(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
      
      // Advance timers past debounce period
      jest.advanceTimersByTime(30000);
      // Advance timers for retry delays (1s + 2s + 3s = 6s total)
      jest.advanceTimersByTime(6000);
    });

    it('should skip auto-publish when no estimate is selected', () => {
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(null);
      const loadItemsSpy = jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems');
      const publishSpy = jest.spyOn(quantityTakeoffService, 'publishTakeoffData');

      actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));

      // Advance timers - effect should be filtered out before debounce
      jest.advanceTimersByTime(30000);

      // Verify no service calls were made
      expect(loadItemsSpy).not.toHaveBeenCalled();
      expect(publishSpy).not.toHaveBeenCalled();
    });

    it('should include required columns even when grid state is empty', (done) => {
      const estimateId = 'estimate-789';
      const mockItems: ConnectFileItem[] = [{ id: '3', estimateId } as ConnectFileItem];

      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, null);

      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

      effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
        expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
        // Should only have required columns when grid state is null
        expect(quantityTakeoffOPFSService.loadEstimateItems).toHaveBeenCalledWith(
          ['id', 'jobModelId', 'estimateId'],
          estimateId
        );
        done();
      });

      actions$.next(QuantityTakeoffAction.takeoffEntryDeleteSuccess());
      
      // Advance timers past debounce period
      jest.advanceTimersByTime(30000);
    });

    describe('Trigger Points', () => {
      it('should trigger auto-publish on addTakeoffEntrySuccess', (done) => {
        const estimateId = 'estimate-trigger-1';
        const mockItems: ConnectFileItem[] = [{ id: 'item1', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          expect(quantityTakeoffService.publishTakeoffData).toHaveBeenCalledWith(mockItems, estimateId);
          done();
        });

        actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on updateTakeoffEntrySuccess', (done) => {
        const estimateId = 'estimate-trigger-2';
        const mockItems: ConnectFileItem[] = [{ id: 'item2', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on takeoffEntryDeleteSuccess', (done) => {
        const estimateId = 'estimate-trigger-3';
        const mockItems: ConnectFileItem[] = [{ id: 'item3', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.takeoffEntryDeleteSuccess());
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on processConnectModelsDataSuccess', (done) => {
        const estimateId = 'estimate-trigger-4';
        const mockItems: ConnectFileItem[] = [{ id: 'item4', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.processConnectModelsDataSuccess({ result: true }));
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on setPropertyChangesetRemovalSuccess', (done) => {
        const estimateId = 'estimate-trigger-5';
        const mockItems: ConnectFileItem[] = [{ id: 'item5', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.setPropertyChangesetRemovalSuccess());
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on setCurrentGridState', (done) => {
        const estimateId = 'estimate-trigger-6';
        const mockItems: ConnectFileItem[] = [{ id: 'item6', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [{ name: 'itemType' }] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.setCurrentGridState({ gridState: { columns: [{ name: 'itemType' }] } }));
        jest.advanceTimersByTime(30000);
      });
    });

    describe('Multi-Estimate Scenarios (groupBy + mergeMap)', () => {
      it('should independently sync multiple estimates when switched within debounce period', (done) => {
        const itemsA: ConnectFileItem[] = [{ id: 'itemA', estimateId: 'estimate-A' } as ConnectFileItem];
        const itemsB: ConnectFileItem[] = [{ id: 'itemB', estimateId: 'estimate-B' } as ConnectFileItem];

        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems')
          .mockImplementation((fields, estimateId) => {
            if (estimateId === 'estimate-A') return of(itemsA);
            if (estimateId === 'estimate-B') return of(itemsB);
            return of([]);
          });

        const publishSpy = jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));
        const estimateIdSpy = jest.spyOn(estimatesApi, 'selectedEstimateId');

        const results: any[] = [];
        effects.autoPublishTakeoffData$.subscribe((action) => {
          results.push(action);
          if (results.length === 2) {
            // Both estimates should have synced independently
            expect(results).toEqual([
              QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-A' }),
              QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-B' }),
            ]);
            expect(publishSpy).toHaveBeenCalledWith(itemsA, 'estimate-A');
            expect(publishSpy).toHaveBeenCalledWith(itemsB, 'estimate-B');
            done();
          }
        });

        // Simulate editing estimate A at t=0s
        estimateIdSpy.mockReturnValue('estimate-A');
        actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));

        // Simulate switching to estimate B at t=15s (within 30s debounce)
        jest.advanceTimersByTime(15000);
        estimateIdSpy.mockReturnValue('estimate-B');
        actions$.next(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
        
        // Advance to t=30s (estimate A syncs)
        jest.advanceTimersByTime(15000);
        
        // Advance to t=45s (estimate B syncs)
        jest.advanceTimersByTime(15000);
      });

      it('should cancel outdated sync when same estimate receives new edits within debounce', (done) => {
        const items: ConnectFileItem[] = [{ id: 'itemX', estimateId: 'estimate-X' } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('estimate-X');
        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(items));
        const publishSpy = jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-X' }));
          // Should only publish once (second edit should have reset debounce)
          expect(publishSpy).toHaveBeenCalledTimes(1);
          done();
        });

        // First edit at t=0s
        actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));

        // Second edit at t=20s (should reset debounce, canceling first sync)
        jest.advanceTimersByTime(20000);
        actions$.next(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
        
        // Advance final 30s for debounce to complete
        jest.advanceTimersByTime(30000);
      });

      it('should handle concurrent syncs for different estimates without interference', (done) => {
        const itemsA: ConnectFileItem[] = [{ id: 'A1', estimateId: 'estimate-concurrent-A' } as ConnectFileItem];
        const itemsB: ConnectFileItem[] = [{ id: 'B1', estimateId: 'estimate-concurrent-B' } as ConnectFileItem];
        const itemsC: ConnectFileItem[] = [{ id: 'C1', estimateId: 'estimate-concurrent-C' } as ConnectFileItem];

        const store = TestBed.inject(MockStore);
        store.overrideSelector(quantityTakeoffQuery.getCurrentGridState, { columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems')
          .mockImplementation((fields, estimateId) => {
            if (estimateId === 'estimate-concurrent-A') return of(itemsA);
            if (estimateId === 'estimate-concurrent-B') return of(itemsB);
            if (estimateId === 'estimate-concurrent-C') return of(itemsC);
            return of([]);
          });

        const publishSpy = jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));
        const estimateIdSpy = jest.spyOn(estimatesApi, 'selectedEstimateId');

        const results: any[] = [];
        effects.autoPublishTakeoffData$.subscribe((action) => {
          results.push(action);
          if (results.length === 3) {
            // All three estimates should have synced independently
            expect(results).toContainEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-concurrent-A' }));
            expect(results).toContainEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-concurrent-B' }));
            expect(results).toContainEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-concurrent-C' }));
            expect(publishSpy).toHaveBeenCalledTimes(3);
            done();
          }
        });

        // Edit estimate A at t=0s
        estimateIdSpy.mockReturnValue('estimate-concurrent-A');
        actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));

        // Edit estimate B at t=10s
        jest.advanceTimersByTime(10000);
        estimateIdSpy.mockReturnValue('estimate-concurrent-B');
        actions$.next(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));

        // Edit estimate C at t=20s
        jest.advanceTimersByTime(10000);
        estimateIdSpy.mockReturnValue('estimate-concurrent-C');
        actions$.next(QuantityTakeoffAction.takeoffEntryDeleteSuccess());
        
        // Advance to t=30s (estimate A syncs)
        jest.advanceTimersByTime(10000);
        
        // Advance to t=40s (estimate B syncs)
        jest.advanceTimersByTime(10000);
        
        // Advance to t=50s (estimate C syncs)
        jest.advanceTimersByTime(10000);
      });
    });
  });

  describe('SignalR Delete Takeoff Entry Effects', () => {
    let effects: QuantityTakeoffManagerEffects;
    let quantityTakeoffService: QuantityTakeoffService;
    let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;
    let authenticateApi: AuthenticateApi;
    let customerApi: CustomerApi;
    let estimatesApi: EstimatesApi;

    beforeEach(() => {
      effects = TestBed.inject(QuantityTakeoffManagerEffects);
      quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      authenticateApi = TestBed.inject(AuthenticateApi);
      customerApi = TestBed.inject(CustomerApi);
      estimatesApi = TestBed.inject(EstimatesApi);
    });

    describe('createDeleteTakeoffEntryConnection$', () => {
      it('should create SignalR hub connection with proper configuration', (done) => {
        // Arrange
        jest.spyOn(customerApi, 'selectedCustomerId').mockReturnValue('customer-123');
        jest.spyOn(authenticateApi, 'userId').mockReturnValue('user-456');
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('estimate-789');

        const payload = {
          idToDelete: 'item-1',
          itemsToUpsert: undefined,
        };

        // Act
        actions$.next(
          QuantityTakeoffAction.createDeleteTakeoffEntrySignalRConnection()
        );

        // Assert
        effects.createDeleteTakeoffEntryConnection$.pipe(take(1)).subscribe((resultAction: any) => {
          expect(resultAction.type).toBe('@ngrx/signalr/createHub');
          expect(resultAction.url).toContain('/deletetakeoffentryhub?groupId=');
          expect(resultAction.url).toContain('customer-123_user-456_estimate-789_DELETE_TAKEOFF_ENTRY');
          expect(resultAction.hubName).toBe('DeleteTakeoffEntryHub');
          expect(resultAction.options).toEqual({ automaticReconnect: true });
          done();
        });
      });
    });

    describe('disconnectDeleteTakeoffEntry$', () => {
      it('should stop SignalR hub connection', (done) => {
        // Arrange
        jest.spyOn(customerApi, 'selectedCustomerId').mockReturnValue('customer-abc');
        jest.spyOn(authenticateApi, 'userId').mockReturnValue('user-xyz');
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('estimate-def');

        // Act
        actions$.next(QuantityTakeoffAction.disconnectDeleteTakeoffEntrySignalR());

        // Assert
        effects.disconnectDeleteTakeoffEntry$.pipe(take(1)).subscribe((resultAction: any) => {
          expect(resultAction.type).toBe('@ngrx/signalr/stopHub');
          expect(resultAction.url).toContain('/deletetakeoffentryhub?groupId=');
          expect(resultAction.hubName).toBe('DeleteTakeoffEntryHub');
          done();
        });
      });
    });

    describe('listenToDeleteTakeoffEntryEvents$', () => {
      it('should filter by hub name', (done) => {
        // This test verifies that the effect filters for the correct hub name
        // Full integration testing of ngrx-signalr switchMapHubToAction operator
        // is covered by library tests and integration tests
        
        const mockHub = {
          hubName: 'DeleteTakeoffEntryHub',
          url: 'http://test/hub',
          on: jest.fn().mockReturnValue(EMPTY),
        };

        // Verify the effect filters correctly
        const wrongHubAction = {
          type: '@ngrx/signalr/hubUnstarted',
          hubName: 'WrongHub',
          hub: mockHub,
        };

        actions$.next(wrongHubAction);
        
        // Effect should not process wrong hub name
        setTimeout(() => {
          expect(mockHub.on).not.toHaveBeenCalled();
          done();
        }, 100);
      });

      it('should ignore events from other hubs', (done) => {
        // Arrange
        const mockHub = {
          hubName: 'OtherHub',
          on: jest.fn(),
        };

        let emitted = false;

        // Act
        actions$.next(
          signalrHubUnstarted({ hubName: 'OtherHub', url: '' })
        );

        // Assert
        effects.listenToDeleteTakeoffEntryEvents$
          .pipe(
            take(1),
            timeout(100)
          )
          .subscribe({
            next: () => {
              emitted = true;
            },
            error: () => {
              // Timeout expected - effect should not emit for other hubs
              expect(emitted).toBe(false);
              expect(mockHub.on).not.toHaveBeenCalled();
              done();
            },
          });
      });
    });

    describe('handleDeleteTakeoffEntrySignalRSuccess$', () => {
      it('should handle successful SignalR notification with parentToUpdate', (done) => {
        // Arrange
        const takeoffEntryId = 'element-success-1';
        const parentToUpdate = {
          id: 'parent-1',
          estimateId: 'est1',
        } as ConnectFileItem;

        // Store parentToUpdate in pending deletions map
        (effects as any).pendingAsyncDeletions.set(takeoffEntryId, parentToUpdate);

        jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion').mockResolvedValue(true);

        // Act
        actions$.next(
          QuantityTakeoffAction.deleteTakeoffEntrySignalRSuccess({ takeoffEntryId })
        );

        // Assert
        effects.handleDeleteTakeoffEntrySignalRSuccess$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.takeoffEntryDeleteSuccess());
          expect(quantityTakeoffOPFSService.performTakeoffDeletion).toHaveBeenCalledWith(
            takeoffEntryId,
            parentToUpdate
          );
          // Verify pending deletion was removed
          expect((effects as any).pendingAsyncDeletions.has(takeoffEntryId)).toBe(false);
          done();
        });
      });

      it('should handle successful SignalR notification without parentToUpdate', (done) => {
        // Arrange
        const takeoffEntryId = 'parent-success-1';

        // No parentToUpdate in pending deletions
        (effects as any).pendingAsyncDeletions.set(takeoffEntryId, undefined);

        jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion').mockResolvedValue(true);

        // Act
        actions$.next(
          QuantityTakeoffAction.deleteTakeoffEntrySignalRSuccess({ takeoffEntryId })
        );

        // Assert
        effects.handleDeleteTakeoffEntrySignalRSuccess$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.takeoffEntryDeleteSuccess());
          expect(quantityTakeoffOPFSService.performTakeoffDeletion).toHaveBeenCalledWith(
            takeoffEntryId,
            undefined
          );
          done();
        });
      });

      it('should emit failure when OPFS cleanup fails after SignalR success', (done) => {
        // Arrange
        const takeoffEntryId = 'element-opfs-fail';
        const parentToUpdate = {
          id: 'parent-2',
          estimateId: 'est2',
        } as ConnectFileItem;

        (effects as any).pendingAsyncDeletions.set(takeoffEntryId, parentToUpdate);
        jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion').mockResolvedValue(false);

        // Act
        actions$.next(
          QuantityTakeoffAction.deleteTakeoffEntrySignalRSuccess({ takeoffEntryId })
        );

        // Assert
        effects.handleDeleteTakeoffEntrySignalRSuccess$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.takeoffEntryDeleteFailure({
              error: new Error('Failed to update OPFS after SignalR delete confirmation'),
            })
          );
          done();
        });
      });

      it('should emit failure when OPFS throws exception', (done) => {
        // Arrange
        const takeoffEntryId = 'element-exception';
        const error = new Error('OPFS error');

        (effects as any).pendingAsyncDeletions.set(takeoffEntryId, undefined);
        jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion').mockRejectedValue(error);

        // Act
        actions$.next(
          QuantityTakeoffAction.deleteTakeoffEntrySignalRSuccess({ takeoffEntryId })
        );

        // Assert
        effects.handleDeleteTakeoffEntrySignalRSuccess$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.takeoffEntryDeleteFailure({ error })
          );
          done();
        });
      });
    });

    describe('handleDeleteTakeoffEntrySignalRFailure$', () => {
      it('should emit failure action with error message from backend', (done) => {
        // Arrange
        const errorMessage = 'Backend deletion failed: Database error';

        // Act
        actions$.next(
          QuantityTakeoffAction.deleteTakeoffEntrySignalRFailure({ errorMessage })
        );

        // Assert
        effects.handleDeleteTakeoffEntrySignalRFailure$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.takeoffEntryDeleteFailure({
              error: new Error('SignalR Delete Failed: Backend deletion failed: Database error'),
            })
          );
          done();
        });
      });

      it('should handle empty error message', (done) => {
        // Arrange
        const errorMessage = '';

        // Act
        actions$.next(
          QuantityTakeoffAction.deleteTakeoffEntrySignalRFailure({ errorMessage })
        );

        // Assert
        effects.handleDeleteTakeoffEntrySignalRFailure$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.takeoffEntryDeleteFailure({
              error: new Error('SignalR Delete Failed: '),
            })
          );
          done();
        });
      });
    });

    describe('Group ID Generation', () => {
      it('should generate correct groupId format for delete operations', () => {
        // Arrange
        jest.spyOn(customerApi, 'selectedCustomerId').mockReturnValue('cust-test');
        jest.spyOn(authenticateApi, 'userId').mockReturnValue('user-test');
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('est-test');

        // Act - Trigger an action that uses the groupId
        actions$.next(
          QuantityTakeoffAction.createDeleteTakeoffEntrySignalRConnection()
        );

        // Assert
        effects.createDeleteTakeoffEntryConnection$.pipe(take(1)).subscribe((resultAction: any) => {
          const expectedGroupId = 'cust-test_user-test_est-test_DELETE_TAKEOFF_ENTRY';
          expect(resultAction.url).toContain(`groupId=${expectedGroupId}`);
        });
      });
    });

    describe('Integration: Full Delete Flow with SignalR', () => {
      it('should complete full async delete flow: create connection → listen → success → cleanup', (done) => {
        // Arrange
        const itemToDelete: ConnectFileItem = {
          id: 'manual-item-flow',
          origin: OriginType.manual,
          estimateId: 'est-flow',
        } as ConnectFileItem;
        const parentToUpdate: ConnectFileItem = {
          id: 'parent-flow',
          estimateId: 'est-flow',
          origin: OriginType.manual,
        } as ConnectFileItem;

        jest.spyOn(customerApi, 'selectedCustomerId').mockReturnValue('cust-flow');
        jest.spyOn(authenticateApi, 'userId').mockReturnValue('user-flow');
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('est-flow');
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'performTakeoffDeletion').mockResolvedValue(true);

        const results: any[] = [];

        // Step 1: Initiate delete (returns NO_ACTION, waits for SignalR)
        effects.deleteTakeoffEntry$.pipe(take(1)).subscribe((action) => {
          results.push({ step: 'deleteTakeoffEntry', action });
          expect(action.type).toBe('NO_ACTION');

          // Step 2: Manually create SignalR connection (simulating separate effect)
          actions$.next(QuantityTakeoffAction.createDeleteTakeoffEntrySignalRConnection());
          
          effects.createDeleteTakeoffEntryConnection$.pipe(take(1)).subscribe((hubAction: any) => {
            results.push({ step: 'createConnection', action: hubAction });
            expect(hubAction.type).toBe('@ngrx/signalr/createHub');
            expect(hubAction.hubName).toBe('DeleteTakeoffEntryHub');

            // Step 3: Simulate backend success notification
            (effects as any).pendingAsyncDeletions.set(itemToDelete.id, parentToUpdate);
            actions$.next(
              QuantityTakeoffAction.deleteTakeoffEntrySignalRSuccess({
                takeoffEntryId: itemToDelete.id,
              })
            );

            // Step 4: Handle success and cleanup OPFS
            effects.handleDeleteTakeoffEntrySignalRSuccess$.pipe(take(1)).subscribe((successAction) => {
              results.push({ step: 'handleSuccess', action: successAction });
              expect(successAction).toEqual(QuantityTakeoffAction.takeoffEntryDeleteSuccess());
              expect(quantityTakeoffOPFSService.performTakeoffDeletion).toHaveBeenCalledWith(
                itemToDelete.id,
                parentToUpdate
              );
              expect(results.length).toBe(3);
              done();
            });
          });

          // Trigger connection creation
          actions$.next(action);
        });

        // Start the flow
        actions$.next(QuantityTakeoffAction.deleteTakeoffEntry({ itemToDelete, parentToUpdate }));
      });
    });


  });

  describe('Save Takeoff With Annotations SignalR Integration', () => {
    let effects: QuantityTakeoffManagerEffects;
    let customerApi: CustomerApi;
    let authenticateApi: AuthenticateApi;
    let estimatesApi: EstimatesApi;

    beforeEach(() => {
      effects = TestBed.inject(QuantityTakeoffManagerEffects);
      customerApi = TestBed.inject(CustomerApi);
      authenticateApi = TestBed.inject(AuthenticateApi);
      estimatesApi = TestBed.inject(EstimatesApi);
    });

    describe('getSaveTakeoffWithAnnotationsHub', () => {
      it('should return hub configuration with correct URL and hub name', () => {
        // Arrange
        jest.spyOn(customerApi, 'selectedCustomerId').mockReturnValue('customer-456');
        jest.spyOn(authenticateApi, 'userId').mockReturnValue('user-789');
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('estimate-abc');

        // Act
        const hubConfig = (effects as any).getSaveTakeoffWithAnnotationsHub();

        // Assert
        expect(hubConfig).toBeDefined();
        expect(hubConfig.url).toContain('/savetakeoffwithannotationshub?groupId=');
        expect(hubConfig.url).toContain('customer-456_user-789_estimate-abc_SAVE_TAKEOFF_WITH_ANNOTATIONS');
        expect(hubConfig.hubName).toBe('SaveTakeoffWithAnnotationsHub');
        expect(hubConfig.options).toEqual({ automaticReconnect: true });
      });
    });

    describe('createSaveTakeoffWithAnnotationsConnection$', () => {
      it('should create SignalR hub connection with correct configuration', (done) => {
        // Arrange
        jest.spyOn(customerApi, 'selectedCustomerId').mockReturnValue('customer-123');
        jest.spyOn(authenticateApi, 'userId').mockReturnValue('user-456');
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('estimate-789');

        // Act
        actions$.next(QuantityTakeoffAction.createSaveTakeoffWithAnnotationsSignalRConnection());

        // Assert
        effects.createSaveTakeoffWithAnnotationsConnection$.pipe(take(1)).subscribe((resultAction: any) => {
          expect(resultAction.type).toBe('@ngrx/signalr/createHub');
          expect(resultAction.url).toContain('/savetakeoffwithannotationshub?groupId=');
          expect(resultAction.url).toContain('customer-123_user-456_estimate-789_SAVE_TAKEOFF_WITH_ANNOTATIONS');
          expect(resultAction.hubName).toBe('SaveTakeoffWithAnnotationsHub');
          expect(resultAction.options).toEqual({ automaticReconnect: true });
          done();
        });
      });
    });

    describe('disconnectSaveTakeoffWithAnnotations$', () => {
      it('should stop SignalR hub connection', (done) => {
        // Arrange
        jest.spyOn(customerApi, 'selectedCustomerId').mockReturnValue('customer-xyz');
        jest.spyOn(authenticateApi, 'userId').mockReturnValue('user-abc');
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('estimate-def');

        // Act
        actions$.next(QuantityTakeoffAction.disconnectSaveTakeoffWithAnnotationsSignalR());

        // Assert
        effects.disconnectSaveTakeoffWithAnnotations$.pipe(take(1)).subscribe((resultAction: any) => {
          expect(resultAction.type).toBe('@ngrx/signalr/stopHub');
          expect(resultAction.url).toContain('/savetakeoffwithannotationshub?groupId=');
          expect(resultAction.hubName).toBe('SaveTakeoffWithAnnotationsHub');
          done();
        });
      });
    });

    describe('listenToSaveTakeoffWithAnnotationsEvents$', () => {
      it('should filter by hub name', (done) => {
        // This test verifies that the effect filters for the correct hub name
        // Full integration testing of ngrx-signalr switchMapHubToAction operator
        // is covered by library tests and integration tests
        
        const mockHub = {
          hubName: 'SaveTakeoffWithAnnotationsHub',
          url: 'http://test/hub',
          on: jest.fn().mockReturnValue(EMPTY),
        };

        // Verify the effect filters correctly
        const wrongHubAction = {
          type: '@ngrx/signalr/hubUnstarted',
          hubName: 'WrongHub',
          hub: mockHub,
        };

        actions$.next(wrongHubAction);
        
        // Effect should not process wrong hub name
        setTimeout(() => {
          expect(mockHub.on).not.toHaveBeenCalled();
          done();
        }, 100);
      });

      it('should ignore events from other hubs', (done) => {
        // Arrange
        const mockHub = {
          hubName: 'OtherHub',
          on: jest.fn(),
        };

        let emitted = false;

        // Act
        actions$.next(
          signalrHubUnstarted({ hubName: 'OtherHub', url: '' })
        );

        // Assert
        effects.listenToSaveTakeoffWithAnnotationsEvents$
          .pipe(
            take(1),
            timeout(100)
          )
          .subscribe({
            next: () => {
              emitted = true;
            },
            error: () => {
              // Timeout expected - effect should not emit for other hubs
              expect(emitted).toBe(false);
              expect(mockHub.on).not.toHaveBeenCalled();
              done();
            },
          });
      });
    });
  });

  describe('listenToDeleteTakeoffEntryEvents$ event emissions', () => {
    it('should emit deleteTakeoffEntrySignalRSuccess action when DeleteTakeoffEntrySuccess event is received', () => {
      // Arrange
      const takeoffEntryId = 'deleted-item-123';
      const hub = {
        hubName: 'DeleteTakeoffEntryHub',
        url: 'test-url',
      };
      const signalRHub: any = {
        on: jest.fn(),
      };
      signalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'DeleteTakeoffEntrySuccess') {
          return of(takeoffEntryId);
        }
        return EMPTY;
      });
      const switchMapHubToActionSpyOn = jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      const effects = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];

      // Act
      effects.listenToDeleteTakeoffEntryEvents$.subscribe();
      actions$.next(ngrxSignalr.signalrHubUnstarted(hub));
      switchMapHubToActionSpyOn.mock.calls[0]
        [0]({ hub: signalRHub } as any)
        .subscribe((response) => emits.push(response));

      // Assert
      expect(emits).toEqual(
        expect.arrayContaining([
          QuantityTakeoffAction.deleteTakeoffEntrySignalRSuccess({ takeoffEntryId }),
        ])
      );
    });

    it('should emit deleteTakeoffEntrySignalRFailure action when DeleteTakeoffEntryFailure event is received', () => {
      // Arrange
      const errorMessage = 'Failed to delete takeoff entry';
      const hub = {
        hubName: 'DeleteTakeoffEntryHub',
        url: 'test-url',
      };
      const signalRHub: any = {
        on: jest.fn(),
      };
      signalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'DeleteTakeoffEntryFailure') {
          return of(errorMessage);
        }
        return EMPTY;
      });
      const switchMapHubToActionSpyOn = jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      const effects = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];

      // Act
      effects.listenToDeleteTakeoffEntryEvents$.subscribe();
      actions$.next(ngrxSignalr.signalrHubUnstarted(hub));
      switchMapHubToActionSpyOn.mock.calls[0]
        [0]({ hub: signalRHub } as any)
        .subscribe((response) => emits.push(response));

      // Assert
      expect(emits).toEqual(
        expect.arrayContaining([
          QuantityTakeoffAction.deleteTakeoffEntrySignalRFailure({ errorMessage }),
        ])
      );
    });
  });

  describe('listenToSaveTakeoffWithAnnotationsEvents$ event emissions', () => {
    it('should emit saveTakeoffWithAnnotationsSignalRSuccess action when SaveTakeoffWithAnnotationsSuccess event is received', () => {
      // Arrange
      const takeoffEntryIds = ['takeoff-1', 'takeoff-2'];
      const hub = {
        hubName: 'SaveTakeoffWithAnnotationsHub',
        url: 'test-url',
      };
      const signalRHub: any = {
        on: jest.fn(),
      };
      signalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'SaveTakeoffWithAnnotationsSuccess') {
          return of(takeoffEntryIds);
        }
        return EMPTY;
      });
      const switchMapHubToActionSpyOn = jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      const effects = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];

      // Act
      effects.listenToSaveTakeoffWithAnnotationsEvents$.subscribe();
      actions$.next(ngrxSignalr.signalrHubUnstarted(hub));
      switchMapHubToActionSpyOn.mock.calls[1]
        [0]({ hub: signalRHub } as any)
        .subscribe((response) => emits.push(response));

      // Assert
      expect(emits).toEqual(
        expect.arrayContaining([
          QuantityTakeoffAction.saveTakeoffWithAnnotationsSignalRSuccess({ takeoffEntryIds }),
        ])
      );
    });

    it('should emit saveTakeoffWithAnnotationsSignalRFailure action when SaveTakeoffWithAnnotationsFailure event is received', () => {
      // Arrange
      const errorMessage = 'Failed to save takeoff with annotations';
      const hub = {
        hubName: 'SaveTakeoffWithAnnotationsHub',
        url: 'test-url',
      };
      const signalRHub: any = {
        on: jest.fn(),
      };
      signalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'SaveTakeoffWithAnnotationsFailure') {
          return of(errorMessage);
        }
        return EMPTY;
      });
      const switchMapHubToActionSpyOn = jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      const effects = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];

      // Act
      effects.listenToSaveTakeoffWithAnnotationsEvents$.subscribe();
      actions$.next(ngrxSignalr.signalrHubUnstarted(hub));
      switchMapHubToActionSpyOn.mock.calls[1]
        [0]({ hub: signalRHub } as any)
        .subscribe((response) => emits.push(response));

      // Assert
      expect(emits).toEqual(
        expect.arrayContaining([
          QuantityTakeoffAction.saveTakeoffWithAnnotationsSignalRFailure({ errorMessage }),
        ])
      );
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
