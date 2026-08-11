import { TestBed } from '@angular/core/testing';
import {
  ArchitecturalItemTypes,
  IMergedTakeoffItem,
  IMergeTakeoffItemsPayload,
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
import * as MergePropertiesActions from '../merge-properties/merge-properties.actions';
import { QuantityTakeoffManagerEffects } from './quantity-takeoff-manager.effects';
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
import { DeletionType } from '../../models/delete-takeoff-entries-request';
import { QuantityTakeoffManagerFacade } from './quantity-takeoff-manager.facade';
import { CustomPropertiesService } from '../../services/custom-properties.service';
import { CustomPropertiesFacade } from '../custom-properties/custom-properties.facade';
import { MergePropertiesFacade } from '../merge-properties/merge-properties.facade';
import { ConnectFileProcessor } from '../../workers/connect-file-processor';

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
      downloadAndProcessInWorker: jest.fn(),
      loadEstimateItems: jest.fn(),
      ngOnDestroy: jest.fn(),
      addTakeoffEntries: jest.fn(),
      getModel3DIndicesAssociatedWithTakeoffItem$: jest.fn(),
      performTakeoffDeletion: jest.fn(),
      updateEstimateItem: jest.fn(),
      updateEstimateElement: jest.fn(),
      replaceEstimateItems: jest.fn(),
      deleteTakeoffEntriesFromOPFS: jest.fn(),
      resetCellDataInOPFS: jest.fn().mockResolvedValue(undefined),
      loadEstimateElementsByParentId: jest.fn(),
      saveElementsForParent: jest.fn(),
      deleteEstimateItems: jest.fn(),
      deleteElementsByParentIds: jest.fn(),
      assembleMergedItem$: jest.fn(),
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

    const quantityTakeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
      selectedRows: signal([]),
      getCurrentGridState$: of({
        columns: [],
      }),
    });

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
        { provide: QuantityTakeoffManagerFacade, useValue: quantityTakeoffManagerFacade },
        { provide: CustomPropertiesService, useValue: MockService(CustomPropertiesService) },
        {
          provide: CustomPropertiesFacade,
          useValue: MockService(CustomPropertiesFacade, { customProperties: signal([]) }),
        },
        {
          provide: MergePropertiesFacade,
          useValue: MockService(MergePropertiesFacade, { mergedProperties: signal([]) }),
        },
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
    // Drains all pending microtasks (any number of async hops) in a single await
    const flushPromises = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

    it('should dispatch clearObjects3DIdentifiers when selectedRows is empty', async () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      effect.highlightElements$.subscribe((action) => emits.push(action));

      actions$.next(QuantityTakeoffAction.rowsSelected({ items: [], parentId: null }));
      await flushPromises();

      expect(emits[0]).toEqual(QuantityTakeoffAction.clearObjects3DIdentifiers());
    });

    it('should dispatch clearObjects3DIdentifiers when only manual rows are selected', async () => {
      const manualItem = {
        id: 'manual-1',
        parentId: null,
        origin: OriginType.manual,
        connectFileId: 'ref-1',
      } as unknown as QuantityTakeoffItem;

      const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      quantityTakeoffManagerFacade.selectedRows = signal([manualItem]);

      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      effect.highlightElements$.subscribe((action) => emits.push(action));

      actions$.next(QuantityTakeoffAction.rowsSelected({ items: [manualItem], parentId: null }));
      await flushPromises();

      expect(emits[0]).toEqual(QuantityTakeoffAction.clearObjects3DIdentifiers());
    });

    it('should dispatch setObjects3DIdentifiers for a 3D parent item', async () => {
      const parentItem = {
        id: 'item-1',
        parentId: null,
        origin: OriginType.model3D,
        connectFileId: 'ref-1',
      } as unknown as QuantityTakeoffItem;

      const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      quantityTakeoffManagerFacade.selectedRows = signal([parentItem]);

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest
        .spyOn(quantityTakeoffOPFSService, 'getModel3DIndicesAssociatedWithTakeoffItem$')
        .mockReturnValue(of([1, 2, 3]));

      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      effect.highlightElements$.subscribe((action) => emits.push(action));

      actions$.next(QuantityTakeoffAction.rowsSelected({ items: [parentItem], parentId: null }));
      await flushPromises();

      expect(quantityTakeoffOPFSService.getModel3DIndicesAssociatedWithTakeoffItem$).toHaveBeenCalledWith('item-1');
      expect(emits[0]).toEqual(
        QuantityTakeoffAction.setObjects3DIdentifiers({
          identifiers: [{ connectFileId: 'ref-1', modelIndices: [1, 2, 3] }],
        })
      );
    });

    it('should dispatch setObjects3DIdentifiers for a 3D child element', async () => {
      const childElement = {
        id: 'element-1',
        parentId: 'parent-1',
        origin: OriginType.model3D,
        connectFileId: 'ref-child',
        model3DItemIdIndex: { idx: 5 },
      } as unknown as QuantityTakeoffItem;

      const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      quantityTakeoffManagerFacade.selectedRows = signal([childElement]);

      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      effect.highlightElements$.subscribe((action) => emits.push(action));

      actions$.next(QuantityTakeoffAction.rowsSelected({ items: [childElement], parentId: 'parent-1' }));
      await flushPromises();

      expect(emits[0]).toEqual(
        QuantityTakeoffAction.setObjects3DIdentifiers({
          identifiers: [{ connectFileId: 'ref-child', modelIndices: [5] }],
        })
      );
    });

    it('should merge indices for multiple items sharing the same connectFileId', async () => {
      const item1 = {
        id: 'item-1',
        parentId: null,
        origin: OriginType.model3D,
        connectFileId: 'ref-shared',
      } as unknown as QuantityTakeoffItem;
      const item2 = {
        id: 'item-2',
        parentId: null,
        origin: OriginType.model3D,
        connectFileId: 'ref-shared',
      } as unknown as QuantityTakeoffItem;

      const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      quantityTakeoffManagerFacade.selectedRows = signal([item1, item2]);

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest
        .spyOn(quantityTakeoffOPFSService, 'getModel3DIndicesAssociatedWithTakeoffItem$')
        .mockReturnValueOnce(of([1, 2]))
        .mockReturnValueOnce(of([2, 3])); // index 2 duplicated
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      effect.highlightElements$.subscribe((action) => emits.push(action));

      actions$.next(QuantityTakeoffAction.rowsSelected({ items: [item1, item2], parentId: null }));
      await flushPromises();

      expect(emits[0]).toEqual(
        QuantityTakeoffAction.setObjects3DIdentifiers({
          identifiers: [{ connectFileId: 'ref-shared', modelIndices: [1, 2, 3] }],
        })
      );
    });

    it('should dispatch setObjects3DIdentifiers with empty modelIndices when OPFS returns no indices', async () => {
      const parentItem = {
        id: 'item-1',
        parentId: null,
        origin: OriginType.model3D,
        connectFileId: 'ref-1',
      } as unknown as QuantityTakeoffItem;

      const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      quantityTakeoffManagerFacade.selectedRows = signal([parentItem]);

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'getModel3DIndicesAssociatedWithTakeoffItem$').mockReturnValue(of([]));

      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      effect.highlightElements$.subscribe((action) => emits.push(action));

      actions$.next(QuantityTakeoffAction.rowsSelected({ items: [parentItem], parentId: null }));
      await flushPromises();

      expect(emits[0]).toEqual(
        QuantityTakeoffAction.setObjects3DIdentifiers({
          identifiers: [{ connectFileId: 'ref-1', modelIndices: [] }],
        })
      );
    });
  });

  describe('resetProperty$', () => {
    const propertyResetRequest = {
      fieldName: 'count',
      takeoffData: {
        id: '1',
        estimateId: 'est1',
        parentId: null,
        count: { value: '10', originalValue: '5', isManuallyEdited: true },
      },
    } as any;

    it('should emit resetPropertySuccess after API call and OPFS reset succeed', async () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const service = TestBed.inject(QuantityTakeoffService);
      const opfsService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(service, 'updateTakeoffItem').mockReturnValue(of(true));
      jest.spyOn(opfsService, 'resetCellDataInOPFS').mockResolvedValue(undefined);

      const emits: any[] = [];
      effect.resetProperty$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.resetProperty({ propertyResetRequest }));
      await new Promise<void>((r) => setTimeout(r, 0));

      expect(emits[0]).toEqual(QuantityTakeoffAction.resetPropertySuccess());
    });

    it('should emit resetPropertyFailure when API call returns false', async () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'updateTakeoffItem').mockReturnValue(of(false));

      const emits: any[] = [];
      effect.resetProperty$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.resetProperty({ propertyResetRequest }));
      await new Promise<void>((r) => setTimeout(r, 0));

      expect(emits[0]).toEqual(QuantityTakeoffAction.resetPropertyFailure({ error: expect.any(Error) }));
    });

    it('should emit resetPropertyFailure when API call throws', async () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const service = TestBed.inject(QuantityTakeoffService);
      jest.spyOn(service, 'updateTakeoffItem').mockReturnValue(throwError(() => new Error('network error')));

      const emits: any[] = [];
      effect.resetProperty$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.resetProperty({ propertyResetRequest }));
      await new Promise<void>((r) => setTimeout(r, 0));

      expect(emits[0]).toEqual(QuantityTakeoffAction.resetPropertyFailure({ error: expect.any(Error) }));
    });
  });

  describe('drawingSelected$', () => {
    it('should set drawing selected to true when feature flag is enabled', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];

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

  describe('loadQuantityTakeoffData$', () => {
    it('should process quantity takeoff data successfully', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      const jobModelsList: Model3D[] = [{ id: 'model1' } as Model3D, { id: 'model2' } as Model3D];

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'downloadAndProcessInWorker').mockReturnValue(of(true));

      effect.loadQuantityTakeoffData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.loadQuantityTakeoffData({ jobModelsList }));

      expect(quantityTakeoffOPFSService.downloadAndProcessInWorker).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(QuantityTakeoffAction.processConnectModelsDataSuccess({ result: true }));
    });

    it('should dispatch failure when worker returns false', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      const jobModelsList: Model3D[] = [{ id: 'model1' } as Model3D];

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'downloadAndProcessInWorker').mockReturnValue(of(false));

      effect.loadQuantityTakeoffData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.loadQuantityTakeoffData({ jobModelsList }));

      expect(quantityTakeoffOPFSService.downloadAndProcessInWorker).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(
        QuantityTakeoffAction.processConnectModelsDataFailure({
          error: new Error('Connect files processing failed'),
        })
      );
    });

    it('should dispatch failure when worker throws', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      const jobModelsList: Model3D[] = [{ id: 'model1' } as Model3D];
      const error = new Error('Download failed');

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'downloadAndProcessInWorker').mockReturnValue(throwError(error));

      effect.loadQuantityTakeoffData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.loadQuantityTakeoffData({ jobModelsList }));

      expect(quantityTakeoffOPFSService.downloadAndProcessInWorker).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(QuantityTakeoffAction.processConnectModelsDataFailure({ error }));
    });
  });

  describe('processConnectModelsData$', () => {
    it('should process connect models data successfully on processModelUpdates', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      const jobModelsList: Model3D[] = [
        { id: 'model1', groupingDefinition: ['Product Name,Product'] } as Model3D,
        { id: 'model2', groupingDefinition: ['Product Name,Product'] } as Model3D,
      ];

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'downloadAndProcessInWorker').mockReturnValue(of(true));

      effect.processConnectModelsData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.processModelUpdates({ jobModelsList }));

      expect(quantityTakeoffOPFSService.downloadAndProcessInWorker).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(QuantityTakeoffAction.processConnectModelsDataSuccess({ result: true }));
    });

    it('should handle processing failure', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      const jobModelsList: Model3D[] = [{ id: 'model1', groupingDefinition: ['Product Name,Product'] } as Model3D];
      const error = new Error('Processing failed');

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'downloadAndProcessInWorker').mockReturnValue(throwError(error));

      effect.processConnectModelsData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.processModelUpdates({ jobModelsList }));

      expect(quantityTakeoffOPFSService.downloadAndProcessInWorker).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(QuantityTakeoffAction.processConnectModelsDataFailure({ error }));
    });

    it('should handle case when processing returns false', () => {
      const effect = TestBed.inject(QuantityTakeoffManagerEffects);
      const emits: any[] = [];
      const jobModelsList: Model3D[] = [{ id: 'model1', groupingDefinition: ['Product Name,Product'] } as Model3D];

      const quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(quantityTakeoffOPFSService, 'downloadAndProcessInWorker').mockReturnValue(of(false));

      effect.processConnectModelsData$.subscribe((action) => emits.push(action));
      actions$.next(QuantityTakeoffAction.processModelUpdates({ jobModelsList }));

      expect(quantityTakeoffOPFSService.downloadAndProcessInWorker).toHaveBeenCalledWith(jobModelsList);
      expect(emits[0]).toEqual(
        QuantityTakeoffAction.processConnectModelsDataFailure({
          error: new Error('Connect files processing failed'),
        })
      );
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
        connectFileId: 'ref-123',
        estimateId: 'mock-estimate-id',
      };

      const childElement = {
        id: 'mock-guid-456',
        itemDescription: 'Test Item (1)',
        itemType: 'Object',
        origin: 'Manual',
        count: { value: 2 },
        connectFileId: 'ref-123',
        parentId: 'mock-guid-123',
        estimateId: 'mock-estimate-id',
      };

      const manualTakeoffEntries = [parentItem, childElement];

      const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries });

      // Mock service calls - OPFS calls happen in parallel via persistTakeoffEntriesToOPFS
      jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
      jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(of(true));

      // Act
      actions$.next(action);

      // Assert
      effects.addTakeoffEntries$.pipe(take(1)).subscribe((resultAction) => {
        expect(resultAction).toEqual(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));
        expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
          itemsToUpsert: manualTakeoffEntries,
        });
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
          estimateId: 'mock-estimate-id',
        },
      ];

      const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries });

      // Mock API service call to return false using jest.spyOn
      jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(false));
      jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries');

      // Act
      actions$.next(action);

      // Assert
      effects.addTakeoffEntries$.pipe(take(1)).subscribe((resultAction) => {
        expect(resultAction).toEqual(
          QuantityTakeoffAction.addTakeoffEntryFailure({
            error: new Error('Failed to add takeoff Entries'),
          })
        );
        expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
          itemsToUpsert: manualTakeoffEntries,
        });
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
          estimateId: 'mock-estimate-id',
        },
      ];

      const error = new Error('OPFS service error');
      const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries });

      // Mock API success but OPFS throws error during persistTakeoffEntriesToOPFS
      jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
      jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(throwError(() => error));

      // Act
      actions$.next(action);

      // Assert
      effects.addTakeoffEntries$.pipe(take(1)).subscribe((resultAction) => {
        expect(resultAction).toEqual(QuantityTakeoffAction.addTakeoffEntryFailure({ error }));
        expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
          itemsToUpsert: manualTakeoffEntries,
        });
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
          parentId: 'parent-123', // This is an element
        },
      ];

      const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries });

      // Mock API success but OPFS returns false (failure) during persistTakeoffEntriesToOPFS
      jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
      jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(of(false));

      // Act
      actions$.next(action);

      // Assert
      effects.addTakeoffEntries$.pipe(take(1)).subscribe((resultAction) => {
        expect(resultAction).toEqual(
          QuantityTakeoffAction.addTakeoffEntryFailure({
            error: new Error('Failed to update OPFS after adding takeoff entries'),
          })
        );
        expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
          itemsToUpsert: manualTakeoffEntries,
        });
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
          connectFileId: 'ref-parent',
          estimateId: 'mock-estimate-id',
        } as ConnectFileItem;

        const childElement = {
          id: 'mock-guid-new-element',
          itemDescription: 'New Element',
          itemType: 'Object',
          origin: 'Manual',
          count: { value: 1 },
          connectFileId: 'ref-parent',
          parentId: 'parent-existing',
          estimateId: 'mock-estimate-id',
        } as ConnectFileItem;

        const manualTakeoffEntries = [childElement];

        const action = QuantityTakeoffAction.addTakeoffEntry({ manualTakeoffEntries, parentToUpdate });

        // Mock service calls - persistTakeoffEntriesToOPFS handles parent replacement
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'replaceEstimateItems').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.addTakeoffEntries$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));
          expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
            itemsToUpsert: manualTakeoffEntries,
          });
          // persistTakeoffEntriesToOPFS should call addTakeoffEntries for elements
          expect(quantityTakeoffOPFSService.addTakeoffEntries).toHaveBeenCalledWith([childElement]);
          // And replaceEstimateItem for the parent (single item, not array)
          expect(quantityTakeoffOPFSService.replaceEstimateItems).toHaveBeenCalledWith(parentToUpdate);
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
            parentId: 'parent-123',
          },
        ] as ConnectFileItem[];

        const mockAnnotationGroup = {
          id: 'annotation-123',
          annotations: [{ area: 100 }],
          drawingId: 'drawing-1',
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
        effects.addTakeoffEntries$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual({ type: 'NO_ACTION' });
          expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith(
            expect.objectContaining({
              itemsToUpsert: manualTakeoffEntries,
              annotationGroupsToSave: expect.any(Array),
              groupId: expect.any(String),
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
          estimateId: 'mock-estimate-id',
        } as ConnectFileItem;

        const manualTakeoffEntries = [
          {
            id: 'mock-guid-new-element',
            itemDescription: 'New Element with Annotation',
            itemType: 'Object',
            origin: 'Manual',
            estimateId: 'mock-estimate-id',
            parentId: 'parent-existing',
          },
        ] as ConnectFileItem[];

        const mockAnnotationGroup = {
          id: 'annotation-456',
          annotations: [{ area: 50 }],
          drawingId: 'drawing-2',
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
        effects.addTakeoffEntries$.pipe(take(1)).subscribe((resultAction) => {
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
          estimateId: 'est-1',
        },
      ] as ConnectFileItem[];
      const parentToUpdate = {
        id: 'parent-1',
        estimateId: 'est-1',
        origin: OriginType.manual,
      } as ConnectFileItem;

      // Set pending save context
      (effects as any).pendingAsyncSave = { manualTakeoffEntries, parentToUpdate };

      jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(of(true));
      jest.spyOn(quantityTakeoffOPFSService, 'replaceEstimateItems').mockResolvedValue(true);

      // Act
      actions$.next(
        QuantityTakeoffAction.saveTakeoffWithAnnotationsSignalRSuccess({ takeoffEntryIds: ['saved-entry-1'] })
      );

      // Assert
      effects.handleSaveTakeoffWithAnnotationsSignalRSuccess$.pipe(take(1)).subscribe((resultAction) => {
        expect(resultAction).toEqual(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));
        expect(quantityTakeoffOPFSService.addTakeoffEntries).toHaveBeenCalledWith(manualTakeoffEntries);
        expect(quantityTakeoffOPFSService.replaceEstimateItems).toHaveBeenCalledWith(parentToUpdate);
        // Pending context should be cleared
        expect((effects as any).pendingAsyncSave).toBeNull();
        done();
      });
    });

    it('should return failure when no pending save context exists', (done) => {
      // Arrange - no pending save context
      (effects as any).pendingAsyncSave = null;

      // Act
      actions$.next(
        QuantityTakeoffAction.saveTakeoffWithAnnotationsSignalRSuccess({ takeoffEntryIds: ['unknown-entry'] })
      );

      // Assert
      effects.handleSaveTakeoffWithAnnotationsSignalRSuccess$.pipe(take(1)).subscribe((resultAction) => {
        expect(resultAction).toEqual(
          QuantityTakeoffAction.addTakeoffEntryFailure({
            error: new Error('Save context not found for SignalR success notification'),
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
          estimateId: 'est-2',
        },
      ] as ConnectFileItem[];

      (effects as any).pendingAsyncSave = { manualTakeoffEntries };

      jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(of(false));

      // Act
      actions$.next(
        QuantityTakeoffAction.saveTakeoffWithAnnotationsSignalRSuccess({ takeoffEntryIds: ['saved-entry-2'] })
      );

      // Assert
      effects.handleSaveTakeoffWithAnnotationsSignalRSuccess$.pipe(take(1)).subscribe((resultAction) => {
        expect(resultAction).toEqual(
          QuantityTakeoffAction.addTakeoffEntryFailure({
            error: new Error('Failed to update OPFS after SignalR save confirmation'),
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
      effects.handleSaveTakeoffWithAnnotationsSignalRFailure$.pipe(take(1)).subscribe((resultAction) => {
        expect(resultAction).toEqual(
          QuantityTakeoffAction.addTakeoffEntryFailure({
            error: new Error('SignalR Save Failed: Backend save failed: Annotation conflict detected'),
          })
        );
        done();
      });
    });
  });

  describe('mergeTakeoffItems$', () => {
    let quantityTakeoffService: QuantityTakeoffService;
    let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;
    let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
    let effects: QuantityTakeoffManagerEffects;

    const sourceParentA: QuantityTakeoffItem = {
      id: 'parent-a',
      itemDescription: 'Parent A',
      itemType: 'wall',
      origin: OriginType.model3D,
      estimateId: 'test-estimate-id',
    } as QuantityTakeoffItem;

    const sourceParentB: QuantityTakeoffItem = {
      id: 'parent-b',
      itemDescription: 'Parent B',
      itemType: 'wall',
      origin: OriginType.model3D,
      estimateId: 'test-estimate-id',
    } as QuantityTakeoffItem;

    const childA: ConnectFileItem = {
      id: 'model-1_element-a',
      parentId: 'parent-a',
      itemDescription: 'Child A',
      itemType: 'wall',
      origin: OriginType.model3D,
      estimateId: 'test-estimate-id',
      jobModelId: 'model-1',
      connectFileId: 'ref-1',
      count: { value: 1 },
    } as unknown as ConnectFileItem;

    const childB: ConnectFileItem = {
      id: 'model-1_element-b',
      parentId: 'parent-b',
      itemDescription: 'Child B',
      itemType: 'wall',
      origin: OriginType.model3D,
      estimateId: 'test-estimate-id',
      jobModelId: 'model-1',
      connectFileId: 'ref-1',
      count: { value: 2 },
    } as unknown as ConnectFileItem;

    const mergedItem: IMergedTakeoffItem = {
      id: 'merged-1',
      estimateId: 'test-estimate-id',
      description: 'Merged Item',
      childDescriptionSnapshot: 'Merged Item',
      itemType: 'wall',
      claimedElements: [],
    };

    const payload: IMergeTakeoffItemsPayload = {
      description: 'Parent A',
      itemType: 'wall',
    };

    beforeEach(() => {
      quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
      quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      effects = TestBed.inject(QuantityTakeoffManagerEffects);

      quantityTakeoffManagerFacade.selectedRows = signal([sourceParentA, sourceParentB]);
      jest
        .spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId')
        .mockImplementation((parentId) => of(parentId === 'parent-a' ? [childA] : [childB]));
      jest.spyOn(quantityTakeoffService, 'mergeTakeoffItems').mockReturnValue(of(mergedItem));
      jest.spyOn(quantityTakeoffService, 'getChangeSetsForEstimate').mockReturnValue(of([]));
      jest.spyOn(quantityTakeoffOPFSService, 'addTakeoffEntries').mockReturnValue(of(true));
      jest.spyOn(quantityTakeoffOPFSService, 'saveElementsForParent').mockResolvedValue(true);
      jest.spyOn(quantityTakeoffOPFSService, 'deleteEstimateItems').mockResolvedValue(true);
      jest.spyOn(quantityTakeoffOPFSService, 'deleteElementsByParentIds').mockResolvedValue(true);
      // The worker owns the assembly; stand in for it with the real processor so the effect's
      // renamed-child detection and OPFS patch orchestration stay under test.
      const connectFileProcessor = new ConnectFileProcessor();
      jest
        .spyOn(quantityTakeoffOPFSService, 'assembleMergedItem$')
        .mockImplementation((record, claimedChildren, renamedChildIds) =>
          of(connectFileProcessor.assembleMergedItem(record, claimedChildren, new Set(renamedChildIds)))
        );
    });

    it('should load claimed elements from every source parent and call mergeTakeoffItems with stripped element IDs', (done) => {
      // Arrange
      const action = QuantityTakeoffAction.mergeTakeoffItems({ payload });

      // Act
      actions$.next(action);

      // Assert
      effects.mergeTakeoffItems$.pipe(take(1)).subscribe((resultAction) => {
        expect(resultAction).toEqual(QuantityTakeoffAction.mergeTakeoffItemsSuccess({ mergedItem }));
        expect(quantityTakeoffService.mergeTakeoffItems).toHaveBeenCalledWith({
          estimateId: 'test-estimate-id',
          description: 'Parent A',
          itemType: 'wall',
          claimedElements: [
            { elementId: 'element-a', jobModelId: 'model-1' },
            { elementId: 'element-b', jobModelId: 'model-1' },
          ],
        });
        done();
      });
    });

    it('should patch OPFS: add the merged header, save reassigned children under the merged parent, and remove source parents', (done) => {
      // Arrange
      const action = QuantityTakeoffAction.mergeTakeoffItems({ payload });

      // Act
      actions$.next(action);

      // Assert
      effects.mergeTakeoffItems$.pipe(take(1)).subscribe(() => {
        expect(quantityTakeoffOPFSService.addTakeoffEntries).toHaveBeenCalledWith([
          expect.objectContaining({
            id: 'merged-1',
            parentId: null,
            itemDescription: 'Merged Item',
            itemType: 'wall',
            estimateId: 'test-estimate-id',
          }),
        ]);
        expect(quantityTakeoffOPFSService.saveElementsForParent).toHaveBeenCalledWith('merged-1', [
          expect.objectContaining({ ...childA, parentId: 'merged-1', itemDescription: 'Merged Item (1)' }),
          expect.objectContaining({ ...childB, parentId: 'merged-1', itemDescription: 'Merged Item (2)' }),
        ]);
        expect(quantityTakeoffOPFSService.deleteEstimateItems).toHaveBeenCalledWith(['parent-a', 'parent-b']);
        expect(quantityTakeoffOPFSService.deleteElementsByParentIds).toHaveBeenCalledWith(['parent-a', 'parent-b']);
        done();
      });
    });

    it('should build the merged header with a null connectFileId', (done) => {
      // Arrange
      const action = QuantityTakeoffAction.mergeTakeoffItems({ payload });

      // Act
      actions$.next(action);

      // Assert
      effects.mergeTakeoffItems$.pipe(take(1)).subscribe(() => {
        expect(quantityTakeoffOPFSService.addTakeoffEntries).toHaveBeenCalledWith([
          expect.objectContaining({ id: 'merged-1', connectFileId: null }),
        ]);
        done();
      });
    });

    it('should preserve the description of a child that has an itemDescription changeset instead of renumbering it', (done) => {
      // Arrange — childA was manually renamed (it has an itemDescription changeset keyed by its prefixed id).
      jest.spyOn(quantityTakeoffService, 'getChangeSetsForEstimate').mockReturnValue(
        of([
          {
            id: 'model-1_element-a',
            estimateId: 'test-estimate-id',
            changesets: [{ fieldName: 'itemDescription', value: 'Renamed Child' }],
          },
        ])
      );
      const action = QuantityTakeoffAction.mergeTakeoffItems({ payload });

      // Act
      actions$.next(action);

      // Assert
      effects.mergeTakeoffItems$.pipe(take(1)).subscribe(() => {
        expect(quantityTakeoffOPFSService.saveElementsForParent).toHaveBeenCalledWith('merged-1', [
          expect.objectContaining({ ...childA, parentId: 'merged-1', itemDescription: 'Child A' }),
          expect.objectContaining({ ...childB, parentId: 'merged-1', itemDescription: 'Merged Item (2)' }),
        ]);
        done();
      });
    });

    it('should ignore deleted itemDescription changesets when detecting manual renames', (done) => {
      // Arrange — a soft-deleted changeset must not protect the child from renumbering.
      jest.spyOn(quantityTakeoffService, 'getChangeSetsForEstimate').mockReturnValue(
        of([
          {
            id: 'model-1_element-a',
            estimateId: 'test-estimate-id',
            isDeleted: true,
            changesets: [{ fieldName: 'itemDescription', value: 'Renamed Child' }],
          },
        ])
      );
      const action = QuantityTakeoffAction.mergeTakeoffItems({ payload });

      // Act
      actions$.next(action);

      // Assert
      effects.mergeTakeoffItems$.pipe(take(1)).subscribe(() => {
        expect(quantityTakeoffOPFSService.saveElementsForParent).toHaveBeenCalledWith('merged-1', [
          expect.objectContaining({ ...childA, parentId: 'merged-1', itemDescription: 'Merged Item (1)' }),
          expect.objectContaining({ ...childB, parentId: 'merged-1', itemDescription: 'Merged Item (2)' }),
        ]);
        done();
      });
    });

    it('should build the merge request from a flattened new-item payload', (done) => {
      // Arrange
      const newModePayload: IMergeTakeoffItemsPayload = {
        description: 'Brand New Item',
        itemType: 'door',
      };
      quantityTakeoffManagerFacade.selectedRows = signal([sourceParentA]);
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([childA]));
      const action = QuantityTakeoffAction.mergeTakeoffItems({ payload: newModePayload });

      // Act
      actions$.next(action);

      // Assert
      effects.mergeTakeoffItems$.pipe(take(1)).subscribe(() => {
        expect(quantityTakeoffService.mergeTakeoffItems).toHaveBeenCalledWith(
          expect.objectContaining({ description: 'Brand New Item', itemType: 'door' })
        );
        done();
      });
    });

    it('should return mergeTakeoffItemsFailure when no claimed elements are found across the source parents', (done) => {
      // Arrange
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([]));
      const action = QuantityTakeoffAction.mergeTakeoffItems({ payload });

      // Act
      actions$.next(action);

      // Assert
      effects.mergeTakeoffItems$.pipe(take(1)).subscribe((resultAction) => {
        expect(resultAction).toEqual(
          QuantityTakeoffAction.mergeTakeoffItemsFailure({
            error: new Error('No claimable 3D elements were found for the selected takeoff items.'),
          })
        );
        expect(quantityTakeoffService.mergeTakeoffItems).not.toHaveBeenCalled();
        done();
      });
    });

    it('should return mergeTakeoffItemsFailure when the merge API call fails', (done) => {
      // Arrange
      const error = new Error('merge failed');
      jest.spyOn(quantityTakeoffService, 'mergeTakeoffItems').mockReturnValue(throwError(() => error));
      const action = QuantityTakeoffAction.mergeTakeoffItems({ payload });

      // Act
      actions$.next(action);

      // Assert
      effects.mergeTakeoffItems$.pipe(take(1)).subscribe((resultAction) => {
        expect(resultAction).toEqual(QuantityTakeoffAction.mergeTakeoffItemsFailure({ error }));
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
            unit: 'ft²',
          },
        } as ConnectFileItem;
        const propertyName = 'netSurfaceArea';
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName,
          parentToUpdate: undefined,
        });

        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
          expect(quantityTakeoffService.applyTakeoffChanges).toHaveBeenCalledWith({
            itemPatches: [
              {
                id: 'manual-item-1',
                field: 'netSurfaceArea',
                updatedValue: {
                  value: 5,
                  originalValue: null,
                  isManuallyEdited: false,
                  propertyType: 1,
                  unit: 'ft²',
                },
              },
            ],
          });
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalledWith(
            'manual-item-1',
            'netSurfaceArea',
            {
              value: 5,
              originalValue: null,
              isManuallyEdited: false,
              propertyType: 1,
              unit: 'ft²',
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
            unit: 'ft²',
          },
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
              {
                id: 'parent-1',
                field: 'netSurfaceArea',
                updatedValue: {
                  value: 10,
                  originalValue: null,
                  isManuallyEdited: false,
                  propertyType: 1,
                  unit: 'ft²',
                },
              },
            ],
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
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName,
          parentToUpdate: undefined,
        });

        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalledWith({
            id: '3d-item-1',
            estimateId: 'est1',
            parentId: null,
            changeset: {
              fieldName: 'count',
              value: '7', // Numbers are stringified for 3D model API
            },
          });
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalledWith('3d-item-1', 'count', {
            value: 7,
          });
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
          length: { value: 15.5 },
        } as ConnectFileItem;
        const parentToUpdate = {
          id: '3d-parent-1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
          length: { value: 100.5 },
        } as ConnectFileItem;
        const propertyName = 'length';
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName,
          parentToUpdate,
        });

        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElement').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalledWith({
            id: '3d-element-1',
            estimateId: 'est1',
            parentId: '3d-parent-1',
            changeset: {
              fieldName: 'length',
              value: '15.5',
            },
          });
          expect(quantityTakeoffOPFSService.updateEstimateElement).toHaveBeenCalled();
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalledWith('3d-parent-1', 'length', {
            value: 100.5,
          });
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
        } as ConnectFileItem;
        const propertyName = 'itemDescription';
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName,
          parentToUpdate: undefined,
        });

        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalledWith({
            id: '3d-item-2',
            estimateId: 'est1',
            parentId: null,
            changeset: {
              fieldName: 'itemDescription',
              value: 'Updated Description', // Strings passed as-is
            },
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
          parentId: null,
        } as ConnectFileItem;
        const propertyName = 'itemDescription';
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName,
          parentToUpdate: undefined,
        });

        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalledWith({
            id: '3d-item-3',
            estimateId: 'est1',
            parentId: null,
            changeset: {
              fieldName: 'itemDescription',
              value: null, // null should remain null, not stringified to "null"
            },
          });
          done();
        });
      });
    });

    describe('itemType Updates', () => {
      it('should update parent itemType without cascading to child elements', (done) => {
        // Arrange
        const itemToUpdate = {
          id: 'parent-1',
          estimateId: 'est1',
          origin: OriginType.model3D,
          itemType: ArchitecturalItemTypes.objectType,
        } as ConnectFileItem;
        const propertyName = 'itemType';
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName,
          parentToUpdate: undefined,
        });

        // Mock service calls
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert - verify parent updated but no child cascading occurred
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
          expect(quantityTakeoffOPFSService.updateEstimateItem).toHaveBeenCalledWith(
            'parent-1',
            'itemType',
            ArchitecturalItemTypes.objectType
          );
          // Verify no child element update was attempted
          expect(quantityTakeoffOPFSService.updateEstimateElement).not.toHaveBeenCalled();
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
        } as ConnectFileItem;
        const propertyName = 'itemType';
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName,
          parentToUpdate: undefined,
        });

        // Mock service calls with failure
        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(false);

        // Act
        actions$.next(action);

        // Assert - verify failure propagation
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({
              error: new Error('Failed to update OPFS after takeoff entry update'),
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
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName,
          parentToUpdate: undefined,
        });

        // Mock service call to return false
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(false));

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({
              error: new Error('Failed to update takeoff entry'),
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
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName,
          parentToUpdate: undefined,
        });

        // Mock API success but OPFS failure
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(false);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({
              error: new Error('Failed to update OPFS after takeoff entry update'),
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
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName,
          parentToUpdate: undefined,
        });
        const error = new Error('Service error');

        // Mock service call to throw error
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(throwError(() => error));

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.updateTakeoffEntryFailure({ error }));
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
          count: { value: 3 },
        } as ConnectFileItem;
        const parentToUpdate = {
          id: 'parent-1',
          count: { value: 10 },
        } as ConnectFileItem;
        const propertyName = 'count';
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName,
          parentToUpdate,
        });

        // Mock element update success but parent update failure
        jest.spyOn(quantityTakeoffService, 'applyTakeoffChanges').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElement').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(false);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.updateTakeoffEntryFailure({
              error: new Error('Failed to update OPFS after takeoff entry update'),
            })
          );
          done();
        });
      });
    });

    describe('Custom Property Updates', () => {
      let customPropertiesService: CustomPropertiesService;
      let customPropertiesFacade: CustomPropertiesFacade;

      beforeEach(() => {
        customPropertiesService = TestBed.inject(CustomPropertiesService);
        customPropertiesFacade = TestBed.inject(CustomPropertiesFacade);
      });

      it('should call patchCustomPropertyData for 3D element with custom property', (done) => {
        // Arrange
        (customPropertiesFacade.customProperties as any) = signal([
          { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: 0 },
        ]);
        const itemToUpdate = {
          id: 'model-1_element-abc',
          estimateId: 'est1',
          origin: OriginType.model3D,
          parentId: 'model-1_parent-1',
          jobModelId: 'model-1',
          'cp-001': { value: 42 },
        } as ConnectFileItem;
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName: 'cp-001',
          parentToUpdate: undefined,
        });

        jest.spyOn(customPropertiesService, 'patchCustomPropertyData').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElement').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
          expect(customPropertiesService.patchCustomPropertyData).toHaveBeenCalledWith('element-abc', 'cp-001', 42);
          done();
        });
      });

      it('should use execute3DModelUpdate for parent row even if property is custom', (done) => {
        // Arrange
        (customPropertiesFacade.customProperties as any) = signal([
          { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: 0 },
        ]);
        const itemToUpdate = {
          id: 'model-1_parent-key',
          estimateId: 'est1',
          origin: OriginType.model3D,
          parentId: null, // Parent row — no parentId
          'cp-001': { value: 100 },
        } as ConnectFileItem;
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName: 'cp-001',
          parentToUpdate: undefined,
        });

        jest.spyOn(quantityTakeoffService, 'updateTakeoffItem').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateItem').mockResolvedValue(true);
        jest.spyOn(customPropertiesService, 'patchCustomPropertyData');

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.updateTakeoffEntrySuccess({ result: true }));
          // Should NOT call patchCustomPropertyData for parent rows
          expect(customPropertiesService.patchCustomPropertyData).not.toHaveBeenCalled();
          // Should use the 3D model changeset API instead
          expect(quantityTakeoffService.updateTakeoffItem).toHaveBeenCalled();
          done();
        });
      });

      it('should extract element ID by stripping modelId prefix', (done) => {
        // Arrange
        (customPropertiesFacade.customProperties as any) = signal([
          { id: 'cp-002', propertyName: 'Category', pSetName: '', propertyType: 5 },
        ]);
        const itemToUpdate = {
          id: 'my-model_my-element-id',
          estimateId: 'est1',
          origin: OriginType.model3D,
          parentId: 'my-model_parent',
          jobModelId: 'my-model',
          'cp-002': { value: 'Steel' },
        } as ConnectFileItem;
        const action = QuantityTakeoffAction.updateTakeoffEntry({
          itemToUpdate,
          propertyName: 'cp-002',
          parentToUpdate: undefined,
        });

        jest.spyOn(customPropertiesService, 'patchCustomPropertyData').mockReturnValue(of(true));
        jest.spyOn(quantityTakeoffOPFSService, 'updateEstimateElement').mockResolvedValue(true);

        // Act
        actions$.next(action);

        // Assert
        effects.updateTakeoffEntry$.pipe(take(1)).subscribe(() => {
          expect(customPropertiesService.patchCustomPropertyData).toHaveBeenCalledWith(
            'my-element-id',
            'cp-002',
            'Steel'
          );
          done();
        });
      });
    });

    describe('extractElementId', () => {
      it('should strip the jobModelId prefix when id starts with it', () => {
        // Arrange
        const item = { id: 'modelId_elementId', jobModelId: 'modelId' } as ConnectFileItem;

        // Act
        const result = (effects as any).extractElementId(item);

        // Assert
        expect(result).toBe('elementId');
      });

      it('should not truncate element IDs that themselves contain underscores', () => {
        // Arrange
        const item = { id: 'modelId_element_with_underscores', jobModelId: 'modelId' } as ConnectFileItem;

        // Act
        const result = (effects as any).extractElementId(item);

        // Assert
        expect(result).toBe('element_with_underscores');
      });

      it('should return id as-is when jobModelId is not set', () => {
        // Arrange
        const item = { id: 'elementId' } as ConnectFileItem;

        // Act
        const result = (effects as any).extractElementId(item);

        // Assert
        expect(result).toBe('elementId');
      });

      it('should return id as-is when id does not start with the jobModelId prefix', () => {
        // Arrange
        const item = { id: 'elementId', jobModelId: 'someOtherModel' } as ConnectFileItem;

        // Act
        const result = (effects as any).extractElementId(item);

        // Assert
        expect(result).toBe('elementId');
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
        ],
      };
      const mockItems: ConnectFileItem[] = [{ id: '1', estimateId } as ConnectFileItem];

      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
      const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      quantityTakeoffManagerFacade.getCurrentGridState$ = of(mockGridState);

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

    it('should keep merged/custom property column ids as-is when loading from OPFS', (done) => {
      const estimateId = 'estimate-columns';
      const mockGridState = {
        columns: [{ name: 'merged-property-id' }, { name: 'custom-property-id' }, { name: 'itemType' }],
      };
      const mockItems: ConnectFileItem[] = [{ id: '1', estimateId } as ConnectFileItem];

      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
      const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      quantityTakeoffManagerFacade.getCurrentGridState$ = of(mockGridState);

      const mergePropertiesFacade = TestBed.inject(MergePropertiesFacade);
      (mergePropertiesFacade.mergedProperties as any) = signal([
        { id: 'merged-property-id', name: 'Merged Property Name' },
      ]);

      const customPropertiesFacade = TestBed.inject(CustomPropertiesFacade);
      (customPropertiesFacade.customProperties as any) = signal([
        { id: 'custom-property-id', propertyName: 'Custom Property Name' },
      ]);

      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

      effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
        expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
        expect(quantityTakeoffOPFSService.loadEstimateItems).toHaveBeenCalledWith(
          ['id', 'jobModelId', 'estimateId', 'merged-property-id', 'custom-property-id', 'itemType'],
          estimateId
        );
        done();
      });

      actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));
      jest.advanceTimersByTime(30000);
    });

    it('should resolve merged/custom property keys on loaded items to their "name_id" display keys before publishing', (done) => {
      const estimateId = 'estimate-publish-names';
      const mockGridState = { columns: [] };
      const mockItems: ConnectFileItem[] = [
        {
          id: '1',
          estimateId,
          'merged-property-id': 'merged-value',
          'custom-property-id': 'custom-value',
        } as unknown as ConnectFileItem,
      ];

      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
      const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      quantityTakeoffManagerFacade.getCurrentGridState$ = of(mockGridState);

      const mergePropertiesFacade = TestBed.inject(MergePropertiesFacade);
      (mergePropertiesFacade.mergedProperties as any) = signal([
        { id: 'merged-property-id', name: 'Merged Property Name' },
      ]);

      const customPropertiesFacade = TestBed.inject(CustomPropertiesFacade);
      (customPropertiesFacade.customProperties as any) = signal([
        { id: 'custom-property-id', propertyName: 'Custom Property Name' },
      ]);

      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
      jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

      effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
        expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
        expect(quantityTakeoffService.publishTakeoffData).toHaveBeenCalledWith(
          [
            expect.objectContaining({
              id: '1',
              estimateId,
              'Merged Property Name_merged-property-id': 'merged-value',
              'Custom Property Name_custom-property-id': 'custom-value',
            }),
          ],
          estimateId
        );
        const [publishedItems] = (quantityTakeoffService.publishTakeoffData as jest.Mock).mock.calls[0];
        expect(publishedItems[0]['merged-property-id']).toBeUndefined();
        expect(publishedItems[0]['custom-property-id']).toBeUndefined();
        done();
      });

      actions$.next(QuantityTakeoffAction.addTakeoffEntrySuccess({ result: true }));
      jest.advanceTimersByTime(30000);
    });

    it('should handle publish failure and retry', (done) => {
      const estimateId = 'estimate-456';
      const mockGridState = { columns: [{ name: 'itemType' }] };
      const mockItems: ConnectFileItem[] = [{ id: '2', estimateId } as ConnectFileItem];
      const error = new Error('Publish failed');

      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
      const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      quantityTakeoffManagerFacade.getCurrentGridState$ = of(mockGridState);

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
      const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      quantityTakeoffManagerFacade.getCurrentGridState$ = of(null);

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

      actions$.next(QuantityTakeoffAction.deleteTakeoffEntriesSuccess());

      // Advance timers past debounce period
      jest.advanceTimersByTime(30000);
    });

    describe('Trigger Points', () => {
      it('should trigger auto-publish on addTakeoffEntrySuccess', (done) => {
        const estimateId = 'estimate-trigger-1';
        const mockItems: ConnectFileItem[] = [{ id: 'item1', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
        quantityTakeoffManagerFacade.getCurrentGridState$ = of({ columns: [] });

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
        const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
        quantityTakeoffManagerFacade.getCurrentGridState$ = of({ columns: [] });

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
        const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
        quantityTakeoffManagerFacade.getCurrentGridState$ = of({ columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.deleteTakeoffEntriesSuccess());
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on processConnectModelsDataSuccess', (done) => {
        const estimateId = 'estimate-trigger-4';
        const mockItems: ConnectFileItem[] = [{ id: 'item4', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
        quantityTakeoffManagerFacade.getCurrentGridState$ = of({ columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.processConnectModelsDataSuccess({ result: true }));
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on resetPropertySuccess', (done) => {
        const estimateId = 'estimate-trigger-5';
        const mockItems: ConnectFileItem[] = [{ id: 'item5', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
        quantityTakeoffManagerFacade.getCurrentGridState$ = of({ columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.resetPropertySuccess());
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on setCurrentGridState', (done) => {
        const estimateId = 'estimate-trigger-6';
        const mockItems: ConnectFileItem[] = [{ id: 'item6', estimateId } as ConnectFileItem];

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
        quantityTakeoffManagerFacade.getCurrentGridState$ = of({ columns: [{ name: 'itemType' }] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          done();
        });

        actions$.next(QuantityTakeoffAction.setCurrentGridState({ gridState: { columns: [{ name: 'itemType' }] } }));
        jest.advanceTimersByTime(30000);
      });

      it('should trigger auto-publish on saveMergedPropertySuccess', (done) => {
        const estimateId = 'estimate-trigger-7';
        const mockItems: ConnectFileItem[] = [{ id: 'item7', estimateId } as ConnectFileItem];
        const mergedProperty = {
          id: 'merged-1',
          jobId: 'job-1',
          name: 'Merged Property',
          isActive: true,
          dataType: 'string',
          activatedDate: new Date(),
          sources: [],
        };

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue(estimateId);
        const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
        quantityTakeoffManagerFacade.getCurrentGridState$ = of({ columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockItems));
        jest.spyOn(quantityTakeoffService, 'publishTakeoffData').mockReturnValue(of(true));

        effects.autoPublishTakeoffData$.pipe(take(1)).subscribe((action) => {
          expect(action).toEqual(QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId }));
          expect(quantityTakeoffService.publishTakeoffData).toHaveBeenCalledWith(mockItems, estimateId);
          done();
        });

        actions$.next(MergePropertiesActions.saveMergedPropertySuccess({ mergedProperty }));
        jest.advanceTimersByTime(30000);
      });
    });

    describe('Multi-Estimate Scenarios (groupBy + mergeMap)', () => {
      it('should independently sync multiple estimates when switched within debounce period', (done) => {
        const itemsA: ConnectFileItem[] = [{ id: 'itemA', estimateId: 'estimate-A' } as ConnectFileItem];
        const itemsB: ConnectFileItem[] = [{ id: 'itemB', estimateId: 'estimate-B' } as ConnectFileItem];

        const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
        quantityTakeoffManagerFacade.getCurrentGridState$ = of({ columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockImplementation((fields, estimateId) => {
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
        const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
        quantityTakeoffManagerFacade.getCurrentGridState$ = of({ columns: [] });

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

        const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
        quantityTakeoffManagerFacade.getCurrentGridState$ = of({ columns: [] });

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockImplementation((fields, estimateId) => {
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
            expect(results).toContainEqual(
              QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-concurrent-A' })
            );
            expect(results).toContainEqual(
              QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-concurrent-B' })
            );
            expect(results).toContainEqual(
              QuantityTakeoffAction.autoPublishTakeoffDataSuccess({ estimateId: 'estimate-concurrent-C' })
            );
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
        actions$.next(QuantityTakeoffAction.deleteTakeoffEntriesSuccess());

        // Advance to t=30s (estimate A syncs)
        jest.advanceTimersByTime(10000);

        // Advance to t=40s (estimate B syncs)
        jest.advanceTimersByTime(10000);

        // Advance to t=50s (estimate C syncs)
        jest.advanceTimersByTime(10000);
      });
    });
  });

  describe('Delete Takeoff Entries SignalR Integration', () => {
    let effects: QuantityTakeoffManagerEffects;
    let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;

    beforeEach(() => {
      effects = TestBed.inject(QuantityTakeoffManagerEffects);
      quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
    });

    describe('handleDeleteTakeoffEntriesSignalRSuccess$', () => {
      it('should perform OPFS deletion and dispatch deleteTakeoffEntriesSuccess on success', (done) => {
        // Arrange
        const transactionId = 'txn-success-1';
        const itemsToDelete = ['item-1', 'item-2'];
        const elementsToDelete = [{ id: 'elem-1', parentId: 'item-3' }];
        const updatedParents: ConnectFileItem[] = [{ id: 'item-3', estimateId: 'est-1' } as ConnectFileItem];

        (effects as any).pendingAsyncDeletions.set(transactionId, {
          itemsToDelete,
          elementsToDelete,
          updatedParents,
        });

        jest.spyOn(quantityTakeoffOPFSService, 'deleteTakeoffEntriesFromOPFS' as any).mockResolvedValue(true);

        // Act
        actions$.next(QuantityTakeoffAction.deleteTakeoffEntriesSignalRSuccess({ transactionId }));

        // Assert
        effects.handleDeleteTakeoffEntriesSignalRSuccess$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.deleteTakeoffEntriesSuccess());
          expect(quantityTakeoffOPFSService['deleteTakeoffEntriesFromOPFS']).toHaveBeenCalledWith(
            itemsToDelete,
            elementsToDelete,
            updatedParents
          );
          // Pending deletion should be removed from the map
          expect((effects as any).pendingAsyncDeletions.has(transactionId)).toBe(false);
          done();
        });
      });

      it('should dispatch deleteTakeoffEntriesFailure when OPFS deletion returns false', (done) => {
        // Arrange
        const transactionId = 'txn-opfs-fail-1';
        const itemsToDelete = ['item-1'];
        const elementsToDelete: { id: string; parentId: string }[] = [];
        const updatedParents: ConnectFileItem[] = [];

        (effects as any).pendingAsyncDeletions.set(transactionId, {
          itemsToDelete,
          elementsToDelete,
          updatedParents,
        });

        jest.spyOn(quantityTakeoffOPFSService, 'deleteTakeoffEntriesFromOPFS' as any).mockResolvedValue(false);

        // Act
        actions$.next(QuantityTakeoffAction.deleteTakeoffEntriesSignalRSuccess({ transactionId }));

        // Assert
        effects.handleDeleteTakeoffEntriesSignalRSuccess$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(
            QuantityTakeoffAction.deleteTakeoffEntriesFailure({
              error: new Error('Failed to update OPFS after SignalR delete confirmation'),
            })
          );
          done();
        });
      });

      it('should dispatch deleteTakeoffEntriesFailure when OPFS deletion throws', (done) => {
        // Arrange
        const transactionId = 'txn-opfs-throw-1';
        const error = new Error('OPFS unexpected error');

        (effects as any).pendingAsyncDeletions.set(transactionId, {
          itemsToDelete: ['item-x'],
          elementsToDelete: [],
          updatedParents: [],
        });

        jest.spyOn(quantityTakeoffOPFSService, 'deleteTakeoffEntriesFromOPFS' as any).mockRejectedValue(error);

        // Act
        actions$.next(QuantityTakeoffAction.deleteTakeoffEntriesSignalRSuccess({ transactionId }));

        // Assert
        effects.handleDeleteTakeoffEntriesSignalRSuccess$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.deleteTakeoffEntriesFailure({ error }));
          done();
        });
      });
    });

    describe('handleDeleteTakeoffEntriesSignalRFailure$', () => {
      it('should dispatch deleteTakeoffEntriesFailure with the error from SignalR', (done) => {
        // Arrange
        const error = new Error('SignalR Delete Failed: backend rejection');

        // Act
        actions$.next(QuantityTakeoffAction.deleteTakeoffEntriesSignalRFailure({ error }));

        // Assert
        effects.handleDeleteTakeoffEntriesSignalRFailure$.pipe(take(1)).subscribe((resultAction) => {
          expect(resultAction).toEqual(QuantityTakeoffAction.deleteTakeoffEntriesFailure({ error }));
          done();
        });
      });
    });
  });

  describe('deleteTakeoffEntries$', () => {
    let effects: QuantityTakeoffManagerEffects;
    let quantityTakeoffService: QuantityTakeoffService;

    beforeEach(() => {
      effects = TestBed.inject(QuantityTakeoffManagerEffects);
      quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    });

    it('should call deleteTakeoffEntries API with correct request and return NO_ACTION on success', (done) => {
      // Arrange
      const entriesToDelete: ConnectFileItem[] = [
        { id: 'item-1', estimateId: 'est-1', origin: OriginType.manual } as ConnectFileItem,
        { id: 'item-2', estimateId: 'est-1', origin: OriginType.manual } as ConnectFileItem,
      ];
      const updatedParents: ConnectFileItem[] = [
        { id: 'parent-1', estimateId: 'est-1', origin: OriginType.manual } as ConnectFileItem,
      ];

      jest.spyOn(quantityTakeoffService, 'deleteTakeoffEntries').mockReturnValue(of(true));

      // Act
      actions$.next(QuantityTakeoffAction.deleteTakeoffEntries({ entriesToDelete, updatedParents }));

      // Assert
      effects.deleteTakeoffEntries$.pipe(take(1)).subscribe((resultAction) => {
        expect(resultAction).toEqual({ type: 'NO_ACTION' });
        expect(quantityTakeoffService.deleteTakeoffEntries).toHaveBeenCalledWith(
          expect.objectContaining({
            estimateId: 'test-estimate-id',
            deletionEntries: [
              {
                deletionType: DeletionType.ManualTakeoff,
                takeoffEntryIdentifiers: [
                  { id: 'item-1', parentId: '' },
                  { id: 'item-2', parentId: '' },
                ],
              },
            ],
            updatedParents,
          })
        );
        done();
      });
    });

    it('should group mixed-origin items into separate deletionType buckets', (done) => {
      // Arrange
      const manualItem: ConnectFileItem = {
        id: 'manual-1',
        estimateId: 'est-1',
        origin: OriginType.manual,
      } as ConnectFileItem;
      const modelItem: ConnectFileItem = {
        id: 'model-1',
        estimateId: 'est-1',
        origin: OriginType.model3D,
      } as ConnectFileItem;
      const entriesToDelete = [manualItem, modelItem];

      jest.spyOn(quantityTakeoffService, 'deleteTakeoffEntries').mockReturnValue(of(true));

      // Act
      actions$.next(QuantityTakeoffAction.deleteTakeoffEntries({ entriesToDelete, updatedParents: [] }));

      // Assert
      effects.deleteTakeoffEntries$.pipe(take(1)).subscribe(() => {
        const calledWith = (quantityTakeoffService.deleteTakeoffEntries as jest.Mock).mock.calls[0][0];
        expect(calledWith.deletionEntries).toEqual(
          expect.arrayContaining([
            { deletionType: DeletionType.ManualTakeoff, takeoffEntryIdentifiers: [{ id: 'manual-1', parentId: '' }] },
            { deletionType: DeletionType.ChangeSet, takeoffEntryIdentifiers: [{ id: 'model-1', parentId: '' }] },
          ])
        );
        done();
      });
    });

    it('should only include manual-origin parents in updatedParents of the request', (done) => {
      // Arrange
      const entriesToDelete: ConnectFileItem[] = [
        { id: 'elem-1', estimateId: 'est-1', origin: OriginType.manual, parentId: 'parent-1' } as ConnectFileItem,
      ];
      const manualParent: ConnectFileItem = {
        id: 'parent-1',
        estimateId: 'est-1',
        origin: OriginType.manual,
      } as ConnectFileItem;
      const modelParent: ConnectFileItem = {
        id: 'parent-2',
        estimateId: 'est-1',
        origin: OriginType.model3D,
      } as ConnectFileItem;

      jest.spyOn(quantityTakeoffService, 'deleteTakeoffEntries').mockReturnValue(of(true));

      // Act
      actions$.next(
        QuantityTakeoffAction.deleteTakeoffEntries({ entriesToDelete, updatedParents: [manualParent, modelParent] })
      );

      // Assert
      effects.deleteTakeoffEntries$.pipe(take(1)).subscribe(() => {
        const calledWith = (quantityTakeoffService.deleteTakeoffEntries as jest.Mock).mock.calls[0][0];
        // Only manual-origin parent should be sent to the API
        expect(calledWith.updatedParents).toEqual([manualParent]);
        done();
      });
    });

    it('should register all items in pendingAsyncDeletions, separating parents from elements', (done) => {
      // Arrange
      const parentItem: ConnectFileItem = {
        id: 'parent-1',
        estimateId: 'est-1',
        origin: OriginType.manual,
      } as ConnectFileItem;
      const elementItem: ConnectFileItem = {
        id: 'elem-1',
        estimateId: 'est-1',
        origin: OriginType.manual,
        parentId: 'parent-1',
      } as ConnectFileItem;
      const updatedParents: ConnectFileItem[] = [
        { id: 'parent-2', estimateId: 'est-1', origin: OriginType.manual } as ConnectFileItem,
      ];

      jest.spyOn(quantityTakeoffService, 'deleteTakeoffEntries').mockReturnValue(of(true));

      // Act
      actions$.next(
        QuantityTakeoffAction.deleteTakeoffEntries({
          entriesToDelete: [parentItem, elementItem],
          updatedParents,
        })
      );

      // Assert
      effects.deleteTakeoffEntries$.pipe(take(1)).subscribe(() => {
        const pendingMap = (effects as any).pendingAsyncDeletions as Map<string, any>;
        expect(pendingMap.size).toBe(1);

        const [, context] = [...pendingMap.entries()][0];
        // parentItem has no parentId → goes to itemsToDelete
        expect(context.itemsToDelete).toEqual(['parent-1']);
        // elementItem has parentId → goes to elementsToDelete
        expect(context.elementsToDelete).toEqual([{ id: 'elem-1', parentId: 'parent-1' }]);
        expect(context.updatedParents).toEqual(updatedParents);
        done();
      });
    });

    it('should include the groupId and transactionId in the API request', (done) => {
      // Arrange
      const customerApi = TestBed.inject(CustomerApi);
      const authenticateApi = TestBed.inject(AuthenticateApi);
      jest.spyOn(customerApi, 'selectedCustomerId').mockReturnValue('cust-1');
      jest.spyOn(authenticateApi, 'userId').mockReturnValue('user-1');

      const entriesToDelete: ConnectFileItem[] = [
        { id: 'item-1', estimateId: 'est-1', origin: OriginType.manual } as ConnectFileItem,
      ];

      jest.spyOn(quantityTakeoffService, 'deleteTakeoffEntries').mockReturnValue(of(true));

      // Act
      actions$.next(QuantityTakeoffAction.deleteTakeoffEntries({ entriesToDelete, updatedParents: [] }));

      // Assert
      effects.deleteTakeoffEntries$.pipe(take(1)).subscribe(() => {
        const calledWith = (quantityTakeoffService.deleteTakeoffEntries as jest.Mock).mock.calls[0][0];
        expect(calledWith.groupId).toBe('cust-1_user-1_test-estimate-id');
        expect(calledWith.transactionId).toBeDefined();
        expect(typeof calledWith.transactionId).toBe('string');
        expect(calledWith.transactionId.length).toBeGreaterThan(0);
        done();
      });
    });

    it('should dispatch deleteTakeoffEntriesFailure when API call throws', (done) => {
      // Arrange
      const error = new Error('API error');
      const entriesToDelete: ConnectFileItem[] = [
        { id: 'item-1', estimateId: 'est-1', origin: OriginType.manual } as ConnectFileItem,
      ];

      jest.spyOn(quantityTakeoffService, 'deleteTakeoffEntries').mockReturnValue(throwError(() => error));

      // Act
      actions$.next(QuantityTakeoffAction.deleteTakeoffEntries({ entriesToDelete, updatedParents: [] }));

      // Assert
      effects.deleteTakeoffEntries$.pipe(take(1)).subscribe((resultAction) => {
        expect(resultAction).toEqual(QuantityTakeoffAction.deleteTakeoffEntriesFailure({ error }));
        done();
      });
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
