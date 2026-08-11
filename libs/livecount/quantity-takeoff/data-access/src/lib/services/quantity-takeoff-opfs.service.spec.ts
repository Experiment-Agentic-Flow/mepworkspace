// Mock global Worker for Jest environment
(global as any).Worker = class {
  postMessage = jest.fn();
  terminate = jest.fn();
  onmessage = null;
  onerror = null;
};

import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffOPFSService } from './quantity-takeoff-opfs.service';
import { OPFSService } from './opfs.service';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import {
  ArchitecturalItemTypes,
  MergedPropertySourceDetail,
  MergePropertiesDetail,
  MergePropertiesSourceType,
  IMergedTakeoffItem,
  OriginType,
  PropertyDetail,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { of, throwError, Subject } from 'rxjs';
import { Model3D, PropertyType } from '@hcworkspace/livecount/models/model';
import { DataProcessorMessage, DataProcessorMessageType, RecomputedPropertyValues } from '../models/data-processor';
import * as workerUtil from '../utils/data-processor-worker.util';
import { DEFAULT_CONNECT_FILE_ITEM_FIELDS } from '../constants/connect-file.constants';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { CustomPropertiesService } from './custom-properties.service';
import { CustomPropertiesFacade } from '../+state/custom-properties/custom-properties.facade';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ElementCustomPropertyValues } from '@hcworkspace/livecount/quantity-takeoff/model';
import { MergePropertiesFacade } from '../+state/merge-properties/merge-properties.facade';

describe('QuantityTakeoffOPFSService', () => {
  let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;
  let opfsServiceMock: jest.Mocked<OPFSService>;
  let estimatesApiMock: jest.Mocked<EstimatesApi>;
  let featureFlagsApiMock: jest.Mocked<FeatureFlagsApi>;
  let customPropertiesServiceMock: jest.Mocked<CustomPropertiesService>;
  let authenticateApiMock: jest.Mocked<AuthenticateApi>;
  let customPropertiesFacadeMock: { customProperties: ReturnType<typeof signal<unknown[]>> };
  let mergePropertiesFacadeMock: { mergedProperties: ReturnType<typeof signal<unknown[]>> };
  const quantityTakeoffBaseUri = 'http://test-quantity-takeoff-api';
  let originalConsoleError: typeof console.error;
  let originalConsoleWarn: typeof console.warn;
  let originalConsoleInfo: typeof console.info;

  // Add a fail function since it's not globally available in the test environment
  const fail = (message: string) => {
    throw new Error(message);
  };

  // Sample data for tests
  const mockConnectFileId = 'test-connect-file-id';
  const mockEstimateId = 'test-estimate-id';
  const mockConnectFileItems: ConnectFileItem[] = [
    {
      id: '1',
      itemType: ArchitecturalItemTypes.objectType,
      connectFileId: mockConnectFileId,
      origin: OriginType.model3D,
      'Product Name,Product': 'M_RPC Beetle',
    },
    {
      id: '2',
      itemType: ArchitecturalItemTypes.objectType,
      connectFileId: mockConnectFileId,
      origin: OriginType.model3D,
      'Product Name,Product': 'YinYin',
      parentId: 'parent-id -1',
    },
  ];
  // Mock console methods globally before all tests
  beforeAll(() => {
    originalConsoleError = console.error;
    originalConsoleWarn = console.warn;
    originalConsoleInfo = console.info;

    // Suppress console output during tests
    console.error = jest.fn();
    console.warn = jest.fn();
    console.info = jest.fn();
  });

  // Restore console methods after all tests
  afterAll(() => {
    console.error = originalConsoleError;
    console.warn = originalConsoleWarn;
    console.info = originalConsoleInfo;
  });

  beforeEach(() => {
    // Clear console mocks between tests
    jest.clearAllMocks();

    opfsServiceMock = {
      initialize: jest.fn().mockResolvedValue(true),
      saveConnectFileData: jest.fn().mockResolvedValue(true),
      loadConnectFileData: jest.fn().mockResolvedValue(mockConnectFileItems),
      connectFileExists: jest.fn().mockResolvedValue(true),
      eraseEstimateData: jest.fn().mockResolvedValue(true),
      saveEstimateItems: jest.fn().mockResolvedValue(true),
      saveEstimateElementsForParent: jest.fn().mockResolvedValue(true),
      loadEstimateItems: jest.fn().mockResolvedValue(mockConnectFileItems),
      loadEstimateElementsForParent: jest.fn().mockResolvedValue(mockConnectFileItems),
      deleteEstimateItem: jest.fn().mockResolvedValue(true),
      deleteElementsFileForParent: jest.fn().mockResolvedValue(true),
      addTakeoffEntry: jest.fn().mockResolvedValue(true),
      getEstimateElementById: jest.fn(),
      getEstimateElement: jest.fn().mockResolvedValue(mockConnectFileItems[0]),
      getEstimateItemById: jest.fn(),
      replaceEstimateItem: jest.fn().mockResolvedValue(true),
      replaceEstimateItems: jest.fn().mockResolvedValue(true),
      loadProcessingMetadata: jest.fn().mockResolvedValue(null),
      saveProcessingMetadata: jest.fn().mockResolvedValue(true),
      cleanupEstimateDirectory: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<OPFSService>;

    estimatesApiMock = {
      selectedEstimateId: jest.fn().mockReturnValue(mockEstimateId),
      selectedEstimateIndustry: signal(Industry.GeneralConstruction),
      selectedEstimate: jest
        .fn()
        .mockReturnValue({ id: mockEstimateId, measurementSystem: MeasurementSystem.MetricScale }),
    } as unknown as jest.Mocked<EstimatesApi>;

    // Add mock for feature flags API
    featureFlagsApiMock = {
      featureFlagData$: of({ LC_3dQuantityTakeoff: true }),
    } as unknown as jest.Mocked<FeatureFlagsApi>;

    customPropertiesServiceMock = {
      getAllCustomPropertyValuesByEstimate: jest.fn().mockReturnValue(of([])),
    } as unknown as jest.Mocked<CustomPropertiesService>;

    authenticateApiMock = {
      accessToken$: of('test-access-token'),
    } as unknown as jest.Mocked<AuthenticateApi>;

    customPropertiesFacadeMock = { customProperties: signal([]) };
    mergePropertiesFacadeMock = { mergedProperties: signal([]) };

    TestBed.configureTestingModule({
      providers: [
        QuantityTakeoffOPFSService,
        { provide: EstimatesApi, useValue: estimatesApiMock },
        { provide: OPFSService, useValue: opfsServiceMock },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiMock },
        { provide: QUANTITY_TAKEOFF_BASE_URI, useValue: quantityTakeoffBaseUri },
        { provide: AuthenticateApi, useValue: authenticateApiMock },
        { provide: CustomPropertiesService, useValue: customPropertiesServiceMock },
        { provide: CustomPropertiesFacade, useValue: customPropertiesFacadeMock },
        { provide: MergePropertiesFacade, useValue: mergePropertiesFacadeMock },
      ],
    });

    quantityTakeoffOPFSService = TestBed.inject(QuantityTakeoffOPFSService);
    // @ts-ignore - Access private property for testing
    quantityTakeoffOPFSService['dataProcessorWorker'] = { postMessage: jest.fn(), terminate: jest.fn() };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(quantityTakeoffOPFSService).toBeTruthy();
  });

  describe('initialize', () => {
    it('should initialize the OPFS and worker', async () => {
      // We're testing the constructor behavior, which already happened in beforeEach
      // So we just verify the expected calls were made
      expect(opfsServiceMock.initialize).toHaveBeenCalled();
    });
    it('should handle initialization failure', async () => {
      opfsServiceMock.initialize.mockRejectedValueOnce(new Error('Failed to initialize OPFS'));

      // Recreate quantityTakeoffOPFSService to trigger initialization with both mocks
      quantityTakeoffOPFSService = TestBed.runInInjectionContext(
        () =>
          new QuantityTakeoffOPFSService(
            estimatesApiMock,
            opfsServiceMock,
            featureFlagsApiMock,
            quantityTakeoffBaseUri,
            authenticateApiMock,
            customPropertiesServiceMock,
            customPropertiesFacadeMock as unknown as CustomPropertiesFacade,
            mergePropertiesFacadeMock as unknown as MergePropertiesFacade
          )
      );

      // Wait for any promises to resolve
      await new Promise(process.nextTick);

      // With global console.error mock, we can just check it was called
      expect(console.error).toHaveBeenCalledWith('Error initializing OPFS:', expect.any(Error));
    });
    it('should handle environment without Web Worker support', async () => {
      // Save original Worker
      const originalWorker = global.Worker;

      try {
        // Make Worker undefined to trigger the condition
        (global as any).Worker = undefined;

        // Create a new instance to trigger initialization with Worker undefined
        const quantityTakeoffOPFSService = TestBed.runInInjectionContext(
          () =>
            new QuantityTakeoffOPFSService(
              estimatesApiMock,
              opfsServiceMock,
              featureFlagsApiMock,
              quantityTakeoffBaseUri,
              authenticateApiMock,
              customPropertiesServiceMock,
              customPropertiesFacadeMock as unknown as CustomPropertiesFacade,
              mergePropertiesFacadeMock as unknown as MergePropertiesFacade
            )
        );

        // Wait for any promises to resolve
        await new Promise(process.nextTick);

        // Verify console.error was called with the expected message
        expect(console.error).toHaveBeenCalledWith('Web workers are not supported in this environment');

        // The quantityTakeoffOPFSService should still be created, just without the worker
        expect(quantityTakeoffOPFSService).toBeTruthy();
        // @ts-ignore - Access private property for testing
        expect(quantityTakeoffOPFSService['dataProcessorWorker']).toBeNull();

        // Verify that the quantityTakeoffOPFSService functions still work without a worker
        // @ts-ignore - Mock loadConnectFiles for testing
        quantityTakeoffOPFSService.loadConnectFiles = jest
          .fn()
          .mockReturnValue(of({ [mockConnectFileId]: mockConnectFileItems }));

        // Call a method that would use the worker
        quantityTakeoffOPFSService[`projectItemFields`](
          mockConnectFileItems,
          DEFAULT_CONNECT_FILE_ITEM_FIELDS
        ).subscribe({
          next: (result) => {
            // Should return an empty array when worker is not available
            expect(result).toEqual([]);
          },
        });
        // Restore the original Worker
      } finally {
        (global as any).Worker = originalWorker;
      }
    });
    it('should handle worker creation failure', async () => {
      // Spy on the createDataProcessorWorker function and make it return null
      const createWorkerSpy = jest.spyOn(workerUtil, 'createDataProcessorWorker').mockReturnValue(null);

      try {
        // Create a new instance to trigger initialization with the mocked function
        const quantityTakeoffOPFSService = TestBed.runInInjectionContext(
          () =>
            new QuantityTakeoffOPFSService(
              estimatesApiMock,
              opfsServiceMock,
              featureFlagsApiMock,
              quantityTakeoffBaseUri,
              authenticateApiMock,
              customPropertiesServiceMock,
              customPropertiesFacadeMock as unknown as CustomPropertiesFacade,
              mergePropertiesFacadeMock as unknown as MergePropertiesFacade
            )
        );

        // Wait for any promises to resolve
        await new Promise(process.nextTick);

        // Verify the spy was called
        expect(createWorkerSpy).toHaveBeenCalled();

        // Verify console.error was called with the expected message
        expect(console.error).toHaveBeenCalledWith('Failed to create data processor worker');

        // The quantityTakeoffOPFSService should still be created, just without the worker
        expect(quantityTakeoffOPFSService).toBeTruthy();
        // @ts-ignore - Access private property for testing
        expect(quantityTakeoffOPFSService['dataProcessorWorker']).toBeNull();

        // Test that sendToDataProcessor handles the null worker case correctly
        // @ts-ignore - Testing private method
        quantityTakeoffOPFSService['sendToDataProcessor'](DataProcessorMessageType.Init).subscribe({
          error: (error) => {
            expect(error.message).toBe('Data processor worker not initialized');
          },
        });
      } finally {
        // Restore the original function
        createWorkerSpy.mockRestore();
      }
    });
    it('should not initialize OPFS and worker when feature flag is disabled', () => {
      // Clear any previous calls to initialize
      jest.clearAllMocks();

      // First create a new mock with the disabled flag
      const disabledFeatureFlagsMock = {
        featureFlagData$: of({ LC_3dQuantityTakeoff: false }),
      } as unknown as jest.Mocked<FeatureFlagsApi>;

      // Then create a new instance with the disabled feature flag mock
      const quantityTakeoffOPFSService = TestBed.runInInjectionContext(
        () =>
          new QuantityTakeoffOPFSService(
            estimatesApiMock,
            opfsServiceMock,
            disabledFeatureFlagsMock,
            quantityTakeoffBaseUri,
            authenticateApiMock,
            customPropertiesServiceMock,
            customPropertiesFacadeMock as unknown as CustomPropertiesFacade,
            mergePropertiesFacadeMock as unknown as MergePropertiesFacade
          )
      );

      // Verify initialization was not called
      expect(opfsServiceMock.initialize).not.toHaveBeenCalled();
    });
    it('should not initialize OPFS and worker when feature flag data is unavailable', () => {
      // Clear any previous calls to initialize
      jest.clearAllMocks();

      // First create a new mock with the disabled flag
      const testFeatureFlagsMock = {
        featureFlagData$: of({ TestFlag: true }),
      } as unknown as jest.Mocked<FeatureFlagsApi>;

      // Then create a new instance with the disabled feature flag mock
      const quantityTakeoffOPFSService = TestBed.runInInjectionContext(
        () =>
          new QuantityTakeoffOPFSService(
            estimatesApiMock,
            opfsServiceMock,
            testFeatureFlagsMock,
            quantityTakeoffBaseUri,
            authenticateApiMock,
            customPropertiesServiceMock,
            customPropertiesFacadeMock as unknown as CustomPropertiesFacade,
            mergePropertiesFacadeMock as unknown as MergePropertiesFacade
          )
      );

      // Verify initialization was not called
      expect(opfsServiceMock.initialize).not.toHaveBeenCalled();
    });
  });

  describe('saveConnectFile', () => {
    it('should save data to a file successfully', (done) => {
      quantityTakeoffOPFSService
        .saveConnectFile(mockConnectFileId, 'version-test', mockConnectFileItems)
        .subscribe((result) => {
          expect(opfsServiceMock.saveConnectFileData).toHaveBeenCalledWith(
            mockConnectFileId,
            'version-test',
            mockConnectFileItems
          );
          expect(result).toBe(true);
          done();
        });
    });

    it('should propagate errors when writing data fails', (done) => {
      opfsServiceMock.saveConnectFileData.mockRejectedValueOnce(new Error('Write error'));

      quantityTakeoffOPFSService.saveConnectFile(mockConnectFileId, 'version-test', mockConnectFileItems).subscribe(
        () => {
          fail('Should have thrown an error');
          done();
        },
        (error) => {
          expect(error).toBeTruthy();
          expect(error.message).toBe('Write error');
          done();
        }
      );
    });
  });

  describe('checkConnectFileExists', () => {
    it('should check if a connect file exists', (done) => {
      quantityTakeoffOPFSService.checkConnectFileExists(mockConnectFileId, 'version-test').subscribe((result) => {
        expect(opfsServiceMock.connectFileExists).toHaveBeenCalledWith(mockConnectFileId, 'version-test');
        expect(result).toBe(true);
        done();
      });
    });

    it('should return false when file does not exist', (done) => {
      opfsServiceMock.connectFileExists.mockResolvedValueOnce(false);

      quantityTakeoffOPFSService.checkConnectFileExists(mockConnectFileId, 'version-test').subscribe((result) => {
        expect(opfsServiceMock.connectFileExists).toHaveBeenCalledWith(mockConnectFileId, 'version-test');
        expect(result).toBe(false);
        done();
      });
    });
  });

  describe('deleteEstimateSubDirectory', () => {
    it('should delete an estimate directory successfully', (done) => {
      quantityTakeoffOPFSService.deleteEstimateSubDirectory().subscribe((result) => {
        expect(opfsServiceMock.eraseEstimateData).toHaveBeenCalledWith(mockEstimateId);
        expect(result).toBe(true);
        done();
      });
    });

    it('should return false when deleting an estimate directory fails', (done) => {
      opfsServiceMock.eraseEstimateData.mockResolvedValueOnce(false);

      quantityTakeoffOPFSService.deleteEstimateSubDirectory().subscribe((result) => {
        expect(opfsServiceMock.eraseEstimateData).toHaveBeenCalledWith(mockEstimateId);
        expect(result).toBe(false);
        done();
      });
    });
  });

  describe('saveEstimateItems', () => {
    it('should save estimate items successfully', (done) => {
      quantityTakeoffOPFSService.saveEstimateItems(mockEstimateId, mockConnectFileItems).subscribe((result) => {
        expect(opfsServiceMock.saveEstimateItems).toHaveBeenCalledWith(mockEstimateId, mockConnectFileItems);
        expect(result).toBe(true);
        done();
      });
    });

    it('should propagate errors when saveEstimateItems fails', (done) => {
      opfsServiceMock.saveEstimateItems.mockRejectedValueOnce(new Error('Write error'));

      quantityTakeoffOPFSService.saveEstimateItems(mockEstimateId, mockConnectFileItems).subscribe(
        () => {
          fail('Should have thrown an error');
          done();
        },
        (error) => {
          expect(error).toBeTruthy();
          expect(error.message).toBe('Write error');
          done();
        }
      );
    });
  });

  describe('loadEstimateItems', () => {
    it('should load estimate items with optional projection fields', (done) => {
      const customFields: (keyof ConnectFileItem)[] = ['id', 'itemType'];
      const projectedItems = mockConnectFileItems.map((item) => ({
        id: item.id,
        itemType: item.itemType,
      })) as ConnectFileItem[];

      // Mock projectItemFields to return projected items
      // @ts-ignore - Mock private method
      quantityTakeoffOPFSService['projectItemFields'] = jest.fn().mockReturnValue(of(projectedItems));

      quantityTakeoffOPFSService.loadEstimateItems(customFields).subscribe((result) => {
        expect(opfsServiceMock.loadEstimateItems).toHaveBeenCalledWith(mockEstimateId);
        // Verify projectItemFields was called with custom fields
        // @ts-ignore - Verify private method call
        expect(quantityTakeoffOPFSService['projectItemFields']).toHaveBeenCalledWith(
          mockConnectFileItems,
          customFields
        );
        expect(result).toEqual(projectedItems);
        done();
      });
    });

    it('should return items directly when no projection fields are provided', (done) => {
      // Add a spy on the projectItemFields method
      const projectItemFieldsSpy = jest.spyOn(quantityTakeoffOPFSService as any, 'projectItemFields');

      quantityTakeoffOPFSService.loadEstimateItems([]).subscribe((result) => {
        expect(opfsServiceMock.loadEstimateItems).toHaveBeenCalledWith(mockEstimateId);
        // Verify projectItemFields was NOT called
        expect(projectItemFieldsSpy).not.toHaveBeenCalled();
        expect(result).toEqual(mockConnectFileItems);
        done();
      });
    });

    it('should return empty array when items are empty, without calling projection', (done) => {
      // Mock empty items response
      opfsServiceMock.loadEstimateItems.mockResolvedValueOnce([]);
      // Add a spy on the projectItemFields method
      const projectItemFieldsSpy = jest.spyOn(quantityTakeoffOPFSService as any, 'projectItemFields');

      quantityTakeoffOPFSService.loadEstimateItems().subscribe((result) => {
        expect(opfsServiceMock.loadEstimateItems).toHaveBeenCalledWith(mockEstimateId);
        // Verify projectItemFields was NOT called for empty items
        expect(projectItemFieldsSpy).not.toHaveBeenCalled();
        expect(result).toEqual([]);
        done();
      });
    });

    it('should propagate errors when loadEstimateItems fails', (done) => {
      opfsServiceMock.loadEstimateItems.mockRejectedValueOnce(new Error('Parse error'));

      quantityTakeoffOPFSService.loadEstimateItems().subscribe(
        () => {
          fail('Should have thrown an error');
          done();
        },
        (error) => {
          expect(error).toBeTruthy();
          expect(error.message).toBe('Parse error');
          done();
        }
      );
    });
  });

  describe('loadEstimateElementsByParentId', () => {
    it('should load estimate elements successfully with parentId', (done) => {
      // For simplicity, we'll mock loadEstimateElementsForParent
      opfsServiceMock.loadEstimateElementsForParent.mockResolvedValueOnce(mockConnectFileItems);

      quantityTakeoffOPFSService.loadEstimateElementsByParentId('parent-id').subscribe((result) => {
        expect(opfsServiceMock.loadEstimateElementsForParent).toHaveBeenCalledWith(mockEstimateId, 'parent-id');
        expect(result).toEqual(mockConnectFileItems);
        done();
      });
    });

    it('should return empty array when parentId is null', (done) => {
      // Test with null parentId, which should now return empty array
      quantityTakeoffOPFSService.loadEstimateElementsByParentId(null).subscribe((result) => {
        expect(result).toEqual([]); // Should return empty array
        expect(opfsServiceMock.loadEstimateElementsForParent).not.toHaveBeenCalled();
        done();
      });
    });

    it('should load estimate elements with projected fields successfully', (done) => {
      var projectFields = ['id', 'itemType', 'connectFileId', 'origin'];
      // Setup mock response for parent-specific elements
      opfsServiceMock.loadEstimateElementsForParent.mockResolvedValueOnce([mockConnectFileItems[1]]);

      // Spy on projectItemFields to verify call
      const projectSpy = jest
        .spyOn(quantityTakeoffOPFSService as any, 'projectItemFields')
        .mockReturnValue(of([mockConnectFileItems[1]]));

      quantityTakeoffOPFSService.loadEstimateElementsByParentId('parent-id-1', projectFields).subscribe((result) => {
        expect(opfsServiceMock.loadEstimateElementsForParent).toHaveBeenCalledWith(mockEstimateId, 'parent-id-1');
        expect(projectSpy).toHaveBeenCalledWith([mockConnectFileItems[1]], projectFields);
        done();
      });
    });

    it('should propagate errors when loadEstimateElementsForParent fails', (done) => {
      opfsServiceMock.loadEstimateElementsForParent.mockRejectedValueOnce(new Error('Load elements error'));

      quantityTakeoffOPFSService.loadEstimateElementsByParentId('parent-id').subscribe(
        () => {
          fail('Should have thrown an error');
          done();
        },
        (error) => {
          expect(error).toBeTruthy();
          expect(error.message).toBe('Load elements error');
          done();
        }
      );
    });
  });

  describe('downloadAndProcessInWorker', () => {
    const mockModels: Model3D[] = [
      {
        activeVersion: {
          connectFileId: 'model-1',
          connectVersionId: 'version-model-1',
          fileDownloadUrl: 'https://example.com/model1.json',
        },
        groupingDefinition: [] as string[],
        selectedItemTypes: [] as string[],
      } as Model3D,
      {
        activeVersion: {
          connectFileId: 'model-2',
          connectVersionId: 'version-model-2',
          fileDownloadUrl: 'https://example.com/model2.json',
        },
        groupingDefinition: [] as string[],
        selectedItemTypes: [] as string[],
      } as Model3D,
    ];

    let sendToDataProcessorSpy: jest.SpyInstance;

    beforeEach(() => {
      sendToDataProcessorSpy = jest
        .spyOn(quantityTakeoffOPFSService as any, 'sendToDataProcessor')
        .mockReturnValue(of({ success: true }));
    });

    it('should download and process successfully for a metric job with no custom properties', (done) => {
      quantityTakeoffOPFSService.downloadAndProcessInWorker(mockModels).subscribe((result) => {
        expect(result).toBe(true);
        expect(customPropertiesServiceMock.getAllCustomPropertyValuesByEstimate).not.toHaveBeenCalled();
        expect(sendToDataProcessorSpy).toHaveBeenCalledWith(
          DataProcessorMessageType.DownloadAndProcessConnectFileData,
          expect.objectContaining({
            modelsList: mockModels,
            estimateId: mockEstimateId,
            estimateIndustry: Industry.GeneralConstruction,
            isMetricJob: true,
            customPropertyDefinitions: [],
            customPropertiesData: [],
            baseUrl: quantityTakeoffBaseUri,
            accessToken: 'test-access-token',
          })
        );
        done();
      });
    });

    it('should fetch and include custom property values when custom properties are defined and models are provided', (done) => {
      const customPropertyDefinitions = [
        { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: 0 },
      ];
      customPropertiesFacadeMock.customProperties = signal(customPropertyDefinitions) as any;
      const mockCustomData: ElementCustomPropertyValues[] = [{ elementId: 'elem-1', propertyValues: { 'cp-001': 42 } }];
      customPropertiesServiceMock.getAllCustomPropertyValuesByEstimate.mockReturnValue(of(mockCustomData));

      quantityTakeoffOPFSService.downloadAndProcessInWorker(mockModels).subscribe((result) => {
        expect(result).toBe(true);
        expect(customPropertiesServiceMock.getAllCustomPropertyValuesByEstimate).toHaveBeenCalled();
        expect(sendToDataProcessorSpy).toHaveBeenCalledWith(
          DataProcessorMessageType.DownloadAndProcessConnectFileData,
          expect.objectContaining({
            customPropertyDefinitions,
            customPropertiesData: mockCustomData,
          })
        );
        done();
      });
    });

    it('should fall back to an empty array when the custom properties service errors', (done) => {
      const customPropertyDefinitions = [
        { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: 0 },
      ];
      customPropertiesFacadeMock.customProperties = signal(customPropertyDefinitions) as any;
      customPropertiesServiceMock.getAllCustomPropertyValuesByEstimate.mockReturnValue(
        throwError(() => new Error('Custom properties service failed'))
      );

      quantityTakeoffOPFSService.downloadAndProcessInWorker(mockModels).subscribe((result) => {
        expect(result).toBe(true);
        expect(sendToDataProcessorSpy).toHaveBeenCalledWith(
          DataProcessorMessageType.DownloadAndProcessConnectFileData,
          expect.objectContaining({ customPropertiesData: [] })
        );
        done();
      });
    });

    it('should compute isMetricJob as false for an imperial job', (done) => {
      estimatesApiMock.selectedEstimate.mockReturnValue({
        id: mockEstimateId,
        measurementSystem: MeasurementSystem.UsScale,
      } as any);

      quantityTakeoffOPFSService.downloadAndProcessInWorker(mockModels).subscribe((result) => {
        expect(result).toBe(true);
        expect(sendToDataProcessorSpy).toHaveBeenCalledWith(
          DataProcessorMessageType.DownloadAndProcessConnectFileData,
          expect.objectContaining({ isMetricJob: false })
        );
        done();
      });
    });

    it('should not fetch custom property values when jobModelsList is empty', (done) => {
      customPropertiesFacadeMock.customProperties = signal([
        { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: 0 },
      ]) as any;

      quantityTakeoffOPFSService.downloadAndProcessInWorker([]).subscribe((result) => {
        expect(result).toBe(true);
        expect(customPropertiesServiceMock.getAllCustomPropertyValuesByEstimate).not.toHaveBeenCalled();
        expect(sendToDataProcessorSpy).toHaveBeenCalledWith(
          DataProcessorMessageType.DownloadAndProcessConnectFileData,
          expect.objectContaining({ modelsList: [], customPropertiesData: [] })
        );
        done();
      });
    });

    it('should return false when the worker responds with success: false', (done) => {
      sendToDataProcessorSpy.mockReturnValue(of({ success: false }));

      quantityTakeoffOPFSService.downloadAndProcessInWorker(mockModels).subscribe((result) => {
        expect(result).toBe(false);
        done();
      });
    });

    it('should catch worker errors, log them, and return false', (done) => {
      const workerError = new Error('Worker failed');
      sendToDataProcessorSpy.mockReturnValue(throwError(() => workerError));

      quantityTakeoffOPFSService.downloadAndProcessInWorker(mockModels).subscribe((result) => {
        expect(result).toBe(false);
        expect(console.error).toHaveBeenCalledWith('Error during worker download-and-process:', workerError);
        done();
      });
    });

    it('should catch access token errors, log them, and return false', (done) => {
      const tokenError = new Error('Token error');
      (authenticateApiMock as any).accessToken$ = throwError(() => tokenError);

      quantityTakeoffOPFSService.downloadAndProcessInWorker(mockModels).subscribe((result) => {
        expect(result).toBe(false);
        expect(console.error).toHaveBeenCalledWith('Failed to get access token for worker:', tokenError);
        done();
      });
    });
  });

  describe('projectItemFields', () => {
    beforeEach(() => {
      // Mock worker message handling for field projection
      // @ts-ignore - Simulate worker response
      quantityTakeoffOPFSService['sendToDataProcessor'] = jest.fn().mockImplementation((type, payload) => {
        if (type === DataProcessorMessageType.ProjectFields) {
          // Actually perform the projection
          const projectedItems = payload.items.map((item) => {
            const result = {};
            payload.projectFields.forEach((field) => {
              if (item[field] !== undefined) {
                result[field] = item[field];
              }
            });
            return result;
          });
          return of({ items: projectedItems });
        }
        return of(null);
      });
    });

    it('should project fields from items', (done) => {
      // @ts-ignore - Access private method for testing
      quantityTakeoffOPFSService['projectItemFields'](mockConnectFileItems, ['id', 'itemType']).subscribe((result) => {
        // Verify sendToDataProcessor was called with correct parameters
        // @ts-ignore - Verify sendToDataProcessor was called
        expect(quantityTakeoffOPFSService['sendToDataProcessor']).toHaveBeenCalledWith(
          DataProcessorMessageType.ProjectFields,
          expect.objectContaining({
            items: mockConnectFileItems,
            projectFields: ['id', 'itemType'],
          })
        );

        // Verify each result item only has the projected fields
        expect(result.length).toBe(mockConnectFileItems.length);
        result.forEach((item, index) => {
          expect(Object.keys(item).sort()).toEqual(['id', 'itemType'].sort());
          expect(item.id).toBe(mockConnectFileItems[index].id);
          expect(item.itemType).toBe(mockConnectFileItems[index].itemType);
          expect(item['Product Name,Product']).toBeUndefined();
        });

        done();
      });
    });

    it('should return empty array for empty input', (done) => {
      // @ts-ignore - Access private method for testing
      quantityTakeoffOPFSService['projectItemFields']([]).subscribe((result) => {
        expect(result).toEqual([]);
        // @ts-ignore - Verify sendToDataProcessor was not called
        expect(quantityTakeoffOPFSService['sendToDataProcessor']).not.toHaveBeenCalled();
        done();
      });
    });

    it('should handle worker errors gracefully', (done) => {
      // Test that errors are caught and handled properly
      const mockError = new Error('Projection error');
      // @ts-ignore - Mock sendToDataProcessor to throw an error
      quantityTakeoffOPFSService['sendToDataProcessor'] = jest.fn().mockImplementation(() => {
        return throwError(() => mockError);
      });

      // Call the method and verify error handling
      // @ts-ignore - Access private method for testing
      quantityTakeoffOPFSService['projectItemFields'](mockConnectFileItems).subscribe(
        (result) => {
          // Should return empty array when there's an error
          expect(result).toEqual([]);
          expect(console.error).toHaveBeenCalledWith('Error projecting item fields:', mockError);
          done();
        },
        () => {
          // Should not reach here as errors are caught and handled
          fail('Error should have been caught');
          done();
        }
      );
    });
  });

  describe('ngOnDestroy', () => {
    it('should terminate worker and clear pending requests', () => {
      // Setup a worker and a pending request
      // @ts-ignore - Add a mock pending request
      quantityTakeoffOPFSService['pendingRequests'].set('test-request', { complete: jest.fn() });

      // Ensure dataProcessorWorker is properly initialized
      // @ts-ignore - Access private property for testing
      expect(quantityTakeoffOPFSService['dataProcessorWorker']).not.toBeNull();

      quantityTakeoffOPFSService.ngOnDestroy();

      // @ts-ignore - Verify the worker was terminated
      expect(quantityTakeoffOPFSService['dataProcessorWorker']).toBeNull();
      // @ts-ignore - Verify the pending request was completed
      expect(quantityTakeoffOPFSService['pendingRequests'].size).toBe(0);
    });
  });
  describe('worker message handling', () => {
    let mockSubject: Subject<unknown>;
    let mockRequestId: string;

    beforeEach(() => {
      // Create a mock subject to represent a pending request
      mockSubject = new Subject<unknown>();

      // Create a mock request ID
      mockRequestId = 'test-request-id';

      // Add the mock subject to the pendingRequests map
      // @ts-ignore - Access private property for testing
      quantityTakeoffOPFSService['pendingRequests'].set(mockRequestId, mockSubject);

      // Create a proper worker mock with message handler implementation
      // @ts-ignore - Access private property for testing and explicitly recreate the onmessage handler
      quantityTakeoffOPFSService['dataProcessorWorker'] = {
        postMessage: jest.fn(),
        terminate: jest.fn(),
        onmessage: function ({ data }: MessageEvent<DataProcessorMessage>) {
          if (data.requestId && quantityTakeoffOPFSService['pendingRequests'].has(data.requestId)) {
            const subject = quantityTakeoffOPFSService['pendingRequests'].get(data.requestId)! as Subject<unknown>;

            if (data.type === DataProcessorMessageType.Error) {
              subject.error(data.payload);
            } else {
              subject.next(data.payload);
              subject.complete();
            }

            quantityTakeoffOPFSService['pendingRequests'].delete(data.requestId);
          }
        },
        onerror: function (error: ErrorEvent) {
          console.error('Data processor worker error:', error);
        },
      };
    });

    it('should handle successful messages from worker', () => {
      const nextSpy = jest.spyOn(mockSubject, 'next');
      const completeSpy = jest.spyOn(mockSubject, 'complete');

      // Create a mock message event data
      const mockMessageData: DataProcessorMessage = {
        type: DataProcessorMessageType.Success,
        payload: { result: 'test-result' },
        requestId: mockRequestId,
      };

      quantityTakeoffOPFSService['pendingRequests'].set(mockRequestId, mockSubject);

      // Trigger the message handler
      // @ts-ignore - Access private property for testing
      quantityTakeoffOPFSService['dataProcessorWorker'].onmessage({
        data: mockMessageData,
      } as MessageEvent<DataProcessorMessage>);

      // Verify that the subject's next and complete methods were called
      expect(nextSpy).toHaveBeenCalledWith(mockMessageData.payload);
      expect(completeSpy).toHaveBeenCalled();

      // Verify that the request was removed from the pending requests map
      // @ts-ignore - Access private property for testing
      expect(quantityTakeoffOPFSService['pendingRequests'].has(mockRequestId)).toBe(false);
    });

    it('should handle error messages from worker', () => {
      const errorSpy = jest.spyOn(mockSubject, 'error');

      // Create a mock error message event data
      const mockErrorData: DataProcessorMessage = {
        type: DataProcessorMessageType.Error,
        payload: { message: 'test-error' },
        requestId: mockRequestId,
      };

      // Trigger the message handler
      // @ts-ignore - Access private property for testing
      quantityTakeoffOPFSService['dataProcessorWorker'].onmessage({
        data: mockErrorData,
      } as MessageEvent<DataProcessorMessage>);

      // Verify that the subject's error method was called
      expect(errorSpy).toHaveBeenCalledWith(mockErrorData.payload);

      // Verify that the request was removed from the pending requests map
      // @ts-ignore - Access private property for testing
      expect(quantityTakeoffOPFSService['pendingRequests'].has(mockRequestId)).toBe(false);
    });

    it('should handle messages with missing requestId', () => {
      // Create a mock message without a requestId
      const mockMessageData: DataProcessorMessage = {
        type: DataProcessorMessageType.Success,
        payload: { result: 'test-result' },
        // No requestId
      };

      // Trigger the message handler
      // @ts-ignore - Access private property for testing
      quantityTakeoffOPFSService['dataProcessorWorker'].onmessage({
        data: mockMessageData,
      } as MessageEvent<DataProcessorMessage>);

      // Verify that the pendingRequests map is unchanged
      // @ts-ignore - Access private property for testing
      expect(quantityTakeoffOPFSService['pendingRequests'].has(mockRequestId)).toBe(true);
    });
  });
  describe('worker error handling', () => {
    it('should properly handle worker onerror events', () => {
      // Create error event
      const errorEvent = new ErrorEvent('error', {
        message: 'Worker error',
        lineno: 10,
        filename: 'data-processor.worker.ts',
      });

      // Setup console.error spy
      const consoleErrorSpy = jest.spyOn(console, 'error');

      // Create worker with onerror handler
      // @ts-ignore - Access private property for testing
      quantityTakeoffOPFSService['dataProcessorWorker'] = {
        postMessage: jest.fn(),
        terminate: jest.fn(),
        onmessage: null,
        onerror: function (error: ErrorEvent) {
          console.error('Data processor worker error:', error);
        },
      };

      // Trigger onerror handler
      // @ts-ignore - Access private property for testing
      quantityTakeoffOPFSService['dataProcessorWorker'].onerror(errorEvent);

      // Verify console.error was called
      expect(consoleErrorSpy).toHaveBeenCalledWith('Data processor worker error:', errorEvent);
    });
  });
  describe('worker and initialization errors', () => {
    it('should log error when dataProcessorWorker.onerror is called', () => {
      // @ts-ignore
      quantityTakeoffOPFSService['dataProcessorWorker'] = { onerror: null };
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      // Re-initialize worker to assign the onerror handler
      // @ts-ignore
      quantityTakeoffOPFSService['initializeWorker']();
      // Simulate an error event
      const errorEvent = { message: 'Worker crashed' };
      // @ts-ignore
      quantityTakeoffOPFSService['dataProcessorWorker'].onerror(errorEvent);
      expect(errorSpy).toHaveBeenCalledWith('Data processor worker error:', errorEvent);
      errorSpy.mockRestore();
    });
  });

  describe('deleteEstimateSubDirectory', () => {
    it('should call opfsServiceMock.eraseEstimateData and return true on success', (done) => {
      opfsServiceMock.eraseEstimateData.mockResolvedValueOnce(true);
      quantityTakeoffOPFSService.deleteEstimateSubDirectory().subscribe((result) => {
        expect(opfsServiceMock.eraseEstimateData).toHaveBeenCalledWith(mockEstimateId);
        expect(result).toBe(true);
        done();
      });
    });
    it('should call opfsServiceMock.eraseEstimateData and return false on failure', (done) => {
      opfsServiceMock.eraseEstimateData.mockResolvedValueOnce(false);

      quantityTakeoffOPFSService.deleteEstimateSubDirectory().subscribe((result) => {
        expect(opfsServiceMock.eraseEstimateData).toHaveBeenCalledWith(mockEstimateId);
        expect(result).toBe(false);
        done();
      });
    });
  });

  describe('worker message handler coverage', () => {
    let mockSubject: Subject<unknown>;
    let mockRequestId: string;

    beforeEach(() => {
      mockSubject = new Subject<unknown>();
      mockRequestId = 'test-request-id';
      // @ts-ignore
      quantityTakeoffOPFSService['pendingRequests'].set(mockRequestId, mockSubject);
      // @ts-ignore
      quantityTakeoffOPFSService['dataProcessorWorker'] = {
        postMessage: jest.fn(),
        terminate: jest.fn(),
        onmessage: null,
        onerror: null,
      };
      // Re-assign the real handler from the quantityTakeoffOPFSService
      // @ts-ignore
      quantityTakeoffOPFSService['initializeWorker']();
    });

    it('should call subject.error and remove request for Error type', () => {
      const errorSpy = jest.spyOn(mockSubject, 'error');
      const data: any = {
        type: DataProcessorMessageType.Error,
        payload: { msg: 'fail' },
        requestId: mockRequestId,
      };
      // @ts-ignore
      quantityTakeoffOPFSService['dataProcessorWorker'].onmessage({ data });
      expect(errorSpy).toHaveBeenCalledWith(data.payload);
      // @ts-ignore
      expect(quantityTakeoffOPFSService['pendingRequests'].has(mockRequestId)).toBe(false);
    });

    it('should call subject.next, complete and remove request for non-Error type', () => {
      const nextSpy = jest.spyOn(mockSubject, 'next');
      const completeSpy = jest.spyOn(mockSubject, 'complete');
      const data: any = {
        type: DataProcessorMessageType.Success,
        payload: { msg: 'ok' },
        requestId: mockRequestId,
      };
      // @ts-ignore
      quantityTakeoffOPFSService['dataProcessorWorker'].onmessage({ data });
      expect(nextSpy).toHaveBeenCalledWith(data.payload);
      expect(completeSpy).toHaveBeenCalled();
      expect(quantityTakeoffOPFSService['pendingRequests'].has(mockRequestId)).toBe(false);
    });

    // Helper for asserting no subject calls and pendingRequests unchanged
    function expectNoSubjectCallsAndPendingUnchanged() {
      const nextSpy = jest.spyOn(mockSubject, 'next');
      const errorSpy = jest.spyOn(mockSubject, 'error');
      const completeSpy = jest.spyOn(mockSubject, 'complete');
      expect(nextSpy).not.toHaveBeenCalled();
      expect(errorSpy).not.toHaveBeenCalled();
      expect(completeSpy).not.toHaveBeenCalled();
      // @ts-ignore
      expect(quantityTakeoffOPFSService['pendingRequests'].has(mockRequestId)).toBe(true);
    }

    it('should do nothing if requestId is missing', () => {
      const data: any = {
        type: DataProcessorMessageType.Success,
        payload: { msg: 'noid' },
        // no requestId
      };
      // @ts-ignore
      quantityTakeoffOPFSService['dataProcessorWorker'].onmessage({ data });
      expectNoSubjectCallsAndPendingUnchanged();
    });

    it('should do nothing if requestId is not in pendingRequests', () => {
      const data: any = {
        type: DataProcessorMessageType.Success,
        payload: { msg: 'unknown' },
        requestId: 'not-in-map',
      };
      // @ts-ignore
      quantityTakeoffOPFSService['dataProcessorWorker'].onmessage({ data });
      expectNoSubjectCallsAndPendingUnchanged();
    });
  });

  describe('QuantityTakeoffOPFSService initialization', () => {
    it('should log result when data processor initializes successfully', (done) => {
      // Arrange
      const mockResult = { status: 'ok' };
      const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
      // @ts-ignore
      quantityTakeoffOPFSService['sendToDataProcessor'] = jest.fn().mockReturnValue(of(mockResult));
      // Act
      // @ts-ignore
      quantityTakeoffOPFSService['destroy$'] = new Subject();
      // @ts-ignore
      quantityTakeoffOPFSService['initializeWorker']();
      // Wait for observable to emit
      setTimeout(() => {
        expect(logSpy).toHaveBeenCalledWith('Data processor initialized:', mockResult);
        logSpy.mockRestore();
        done();
      }, 0);
    });

    it('should log error when data processor initialization fails', (done) => {
      // Arrange
      const error = new Error('init failed');
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      // @ts-ignore
      quantityTakeoffOPFSService['sendToDataProcessor'] = jest.fn().mockReturnValue(throwError(error));
      // Act
      // @ts-ignore
      quantityTakeoffOPFSService['destroy$'] = new Subject();
      // @ts-ignore
      quantityTakeoffOPFSService['initializeWorker']();
      // Wait for observable to emit
      setTimeout(() => {
        expect(errorSpy).toHaveBeenCalledWith('Failed to initialize data processor:', error);
        errorSpy.mockRestore();
        done();
      }, 0);
    });
  });

  describe('updateEstimateItem', () => {
    it('should update an estimate item successfully', async () => {
      opfsServiceMock.saveEstimateItems.mockResolvedValueOnce(true);
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockConnectFileItems));

      const item = {
        id: '1',
        itemType: ArchitecturalItemTypes.door,
        connectFileId: mockConnectFileId,
        origin: OriginType.model3D,
        'Product Name,Product': 'M_RPC Beetle',
      };
      const result = await quantityTakeoffOPFSService.updateEstimateItem(item.id, 'itemType', item.itemType);
      expect(opfsServiceMock.saveEstimateItems).toHaveBeenCalledWith(mockEstimateId, [item, mockConnectFileItems[1]]);
      expect(result).toBe(true);
    });
    it('should return false if saveEstimateItems fails', async () => {
      opfsServiceMock.saveEstimateItems.mockResolvedValueOnce(false);
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockConnectFileItems));

      const item = {
        id: '1',
        itemType: ArchitecturalItemTypes.door,
        connectFileId: mockConnectFileId,
        origin: OriginType.model3D,
        'Product Name,Product': 'M_RPC Beetle',
      };
      const result = await quantityTakeoffOPFSService.updateEstimateItem(item.id, 'itemType', item.itemType);
      expect(opfsServiceMock.saveEstimateItems).toHaveBeenCalledWith(mockEstimateId, [item, mockConnectFileItems[1]]);
      expect(result).toBe(false);
    });

    it('should propagate errors from saveEstimateItems', async () => {
      opfsServiceMock.saveEstimateItems.mockRejectedValueOnce(new Error('Update error'));
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockConnectFileItems));

      const item = {
        id: '1',
        itemType: ArchitecturalItemTypes.door,
        connectFileId: mockConnectFileId,
        origin: OriginType.model3D,
        'Product Name,Product': 'M_RPC Beetle',
      };

      await expect(quantityTakeoffOPFSService.updateEstimateItem(item.id, 'itemType', item.itemType)).rejects.toThrow(
        'Update error'
      );
    });

    it('should propagate errors if item is not found', async () => {
      opfsServiceMock.saveEstimateItems.mockRejectedValueOnce(true);
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of(mockConnectFileItems));

      const item = {
        id: '3',
        itemType: ArchitecturalItemTypes.door,
        connectFileId: mockConnectFileId,
        origin: OriginType.model3D,
        'Product Name,Product': 'M_RPC Beetle',
      };

      await expect(quantityTakeoffOPFSService.updateEstimateItem(item.id, 'itemType', item.itemType)).rejects.toThrow(
        'Item not found'
      );
    });
  });

  describe('updateEstimateElement', () => {
    it('should update an estimate element successfully', async () => {
      const parentId = 'parent-id -1'; // Match the parentId in mockConnectFileItems
      opfsServiceMock.saveEstimateElementsForParent.mockResolvedValueOnce(true);
      jest
        .spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId')
        .mockReturnValue(of(mockConnectFileItems));

      const element = {
        id: '2',
        itemType: ArchitecturalItemTypes.beam,
        connectFileId: mockConnectFileId,
        origin: OriginType.model3D,
        'Product Name,Product': 'YinYin',
        parentId: parentId,
      };

      const result = await quantityTakeoffOPFSService.updateEstimateElement(
        element.id,
        parentId,
        'itemType',
        element.itemType
      );
      expect(opfsServiceMock.saveEstimateElementsForParent).toHaveBeenCalledWith(mockEstimateId, parentId, [
        mockConnectFileItems[0],
        element,
      ]);
      expect(result).toBe(true);
    });

    it('should return false if saveEstimateElementsForParent fails', async () => {
      const parentId = 'parent-id -1'; // Match the parentId in mockConnectFileItems
      opfsServiceMock.saveEstimateElementsForParent.mockResolvedValueOnce(false);
      jest
        .spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId')
        .mockReturnValue(of(mockConnectFileItems));

      const element = {
        id: '2',
        itemType: ArchitecturalItemTypes.beam,
        connectFileId: mockConnectFileId,
        origin: OriginType.model3D,
        'Product Name,Product': 'YinYin',
        parentId: parentId,
      };

      const result = await quantityTakeoffOPFSService.updateEstimateElement(
        element.id,
        parentId,
        'itemType',
        element.itemType
      );
      expect(opfsServiceMock.saveEstimateElementsForParent).toHaveBeenCalledWith(mockEstimateId, parentId, [
        mockConnectFileItems[0],
        element,
      ]);
      expect(result).toBe(false);
    });

    it('should propagate errors from saveEstimateElementsForParent', async () => {
      const parentId = 'parent-id-1';
      opfsServiceMock.saveEstimateElementsForParent.mockRejectedValueOnce(new Error('Update error'));
      jest
        .spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId')
        .mockReturnValue(of(mockConnectFileItems));
      const element = {
        id: '2',
        itemType: ArchitecturalItemTypes.beam,
        connectFileId: mockConnectFileId,
        origin: OriginType.model3D,
        'Product Name,Product': 'YinYin',
        parentId: parentId,
      };

      const result = await quantityTakeoffOPFSService.updateEstimateElement(
        element.id,
        parentId,
        'itemType',
        element.itemType
      );
      expect(result).toBe(false);
    });

    it('should propagate error if element is not found', async () => {
      const parentId = 'parent-id-1';
      jest
        .spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId')
        .mockReturnValue(of(mockConnectFileItems));
      const element = {
        id: '4', // Non-existent ID
        itemType: ArchitecturalItemTypes.beam,
        connectFileId: mockConnectFileId,
        origin: OriginType.model3D,
        'Product Name,Product': 'YinYin',
        parentId: parentId,
      };

      const result = await quantityTakeoffOPFSService.updateEstimateElement(
        element.id,
        parentId,
        'itemType',
        element.itemType
      );
      expect(result).toBe(false);
    });
  });

  describe('recomputeItemProperties', () => {
    it('should recompute item properties from elements', (done) => {
      // Mock elements
      const elements: ConnectFileItem[] = [
        {
          id: 'element-1',
          parentId: 'parent-1',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: {
            value: 5,
          } as PropertyDetail,
          length: {
            value: 10,
            propertyType: PropertyType.LengthMeasure,
          } as PropertyDetail,
          area: {
            value: 20,
            propertyType: PropertyType.AreaMeasure,
          } as PropertyDetail,
          volume: {
            value: 30,
            propertyType: PropertyType.VolumeMeasure,
          } as PropertyDetail,
          familyName: {
            value: 'Family A',
            propertyType: PropertyType.StringValue,
          } as PropertyDetail,
          level: {
            value: 'Level 1',
            propertyType: PropertyType.StringValue,
          } as PropertyDetail,
          description: 'Test element 1',
        },
        {
          id: 'element-2',
          parentId: 'parent-1',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'ref1',
          origin: OriginType.manual,
          count: {
            value: 10,
          } as PropertyDetail,
          length: {
            value: 15,
            propertyType: PropertyType.LengthMeasure,
          } as PropertyDetail,
          area: {
            value: 30,
            propertyType: PropertyType.AreaMeasure,
          } as PropertyDetail,
          volume: {
            value: 50,
            propertyType: PropertyType.VolumeMeasure,
          } as PropertyDetail,
          familyName: {
            value: 'Family A',
            propertyType: PropertyType.StringValue,
          } as PropertyDetail,
          level: {
            value: 'Level 2',
            propertyType: PropertyType.StringValue,
          } as PropertyDetail,
          description: 'Test element 2',
        },
      ];

      // Mock expected output - sum of count values
      const expectedResult: RecomputedPropertyValues = {
        propertyValues: {
          origin: OriginType.varies,
          count: 15, // 5 + 10
          length: 25, // 10 + 15
          area: 50, // 20 + 30
          volume: 80, // 30 + 50
          familyName: 'Family A', // Same across elements
          level: 'varies', // Different across elements
        },
      };

      // Mock the service's sendToDataProcessor method to return our expected result
      // @ts-ignore - Mock private method
      jest.spyOn(quantityTakeoffOPFSService, 'sendToDataProcessor').mockReturnValue(
        of({
          recomputedValues: expectedResult,
        })
      );

      // Test
      quantityTakeoffOPFSService.recomputeItemProperties(elements).subscribe((result) => {
        expect(result).toEqual(expectedResult);
        done();
      });
    });

    it('should handle empty elements array', (done) => {
      // Mock empty result
      const emptyResult = {
        propertyValues: {},
      };

      // Mock the service's sendToDataProcessor method for empty array
      // @ts-ignore - Mock private method
      jest.spyOn(quantityTakeoffOPFSService, 'sendToDataProcessor').mockReturnValue(
        of({
          recomputedValues: emptyResult,
        })
      );

      // Test with empty array
      quantityTakeoffOPFSService.recomputeItemProperties([]).subscribe((result) => {
        expect(result).toEqual(emptyResult);
        done();
      });
    });

    it('should handle missing data processor worker', (done) => {
      // Create a simple test element
      const elements: ConnectFileItem[] = [
        {
          id: 'test-element',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
        },
      ];

      // Mock missing data processor worker
      // @ts-ignore - Directly modify private property for testing
      quantityTakeoffOPFSService['dataProcessorWorker'] = null;

      // No need to spy on console.error as it's not called in this case
      // The method just returns a default object when worker is missing

      // Test
      quantityTakeoffOPFSService.recomputeItemProperties(elements).subscribe({
        next: (result) => {
          // Verify we get the default empty result
          expect(result).toEqual({ propertyValues: {} });
          done();
        },
        error: (err) => {
          // This should not be called
          fail('Should not have thrown an error: ' + err);
          done();
        },
      });
    });

    it('should handle worker error during property recomputation', (done) => {
      // Create test elements
      const elements: ConnectFileItem[] = [
        {
          id: 'test-element',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
        },
      ];

      const testError = new Error('Test worker error');

      // Mock sendToDataProcessor to throw an error
      // @ts-ignore - Mock private method
      jest.spyOn(quantityTakeoffOPFSService, 'sendToDataProcessor').mockReturnValue(throwError(() => testError));

      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      // Test
      quantityTakeoffOPFSService.recomputeItemProperties(elements).subscribe({
        next: (result) => {
          expect(result).toEqual({ propertyValues: {} });
          // Check that the error is logged with the correct message
          expect(errorSpy).toHaveBeenCalledWith('Error recomputing item properties:', testError);
          done();
        },
        error: (err) => {
          // This should not be called since the error is caught and handled
          fail('Should not have thrown an error: ' + err);
          done();
        },
      });
    });
  });

  describe('assembleMergedItem$', () => {
    const record = {
      id: 'merged-1',
      estimateId: 'est-1',
      description: 'Merged Item',
      childDescriptionSnapshot: 'Merged Item',
      itemType: 'wall',
      claimedElements: [],
    } as unknown as IMergedTakeoffItem;

    const claimedChildren: ConnectFileItem[] = [
      { id: 'model-1_element-a', parentId: 'parent-a', jobModelId: 'model-1' } as unknown as ConnectFileItem,
    ];

    it('should send an AssembleMergedItem message with the renamed child IDs as an array', (done) => {
      // Arrange
      const response = { header: { id: 'merged-1' }, children: claimedChildren };
      // @ts-ignore - Mock private method
      const sendSpy = jest.spyOn(quantityTakeoffOPFSService, 'sendToDataProcessor').mockReturnValue(of(response));

      // Act
      quantityTakeoffOPFSService
        .assembleMergedItem$(record, claimedChildren, new Set(['model-1_element-a']))
        .subscribe((result) => {
          // Assert
          expect(sendSpy).toHaveBeenCalledWith(DataProcessorMessageType.AssembleMergedItem, {
            record,
            claimedChildren,
            renamedChildIds: ['model-1_element-a'],
          });
          expect(result).toEqual(response);
          done();
        });
    });
  });

  describe('getEstimateElementById', () => {
    const mockEstimateId = 'test-estimate-id';
    const mockElement: ConnectFileItem = {
      id: 'element-1',
      parentId: 'parent-1',
      itemType: ArchitecturalItemTypes.objectType,
      origin: OriginType.model3D,
      connectFileId: 'ref1',
    };

    it('should successfully retrieve an element', () => {
      opfsServiceMock.getEstimateElement.mockResolvedValue(mockElement);

      return quantityTakeoffOPFSService.getEstimateElementById('element-1', 'parent-1').then((result) => {
        expect(result).toEqual(mockElement);
        expect(opfsServiceMock.getEstimateElement).toHaveBeenCalledWith(mockEstimateId, 'element-1', 'parent-1');
      });
    });

    it('should return null when element is not found', () => {
      opfsServiceMock.getEstimateElement.mockResolvedValue(null);

      return quantityTakeoffOPFSService.getEstimateElementById('non-existent', 'parent-1').then((result) => {
        expect(result).toBeNull();
      });
    });
  });

  describe('getEstimateItemById', () => {
    const mockEstimateId = 'test-estimate-id';
    const mockItem: ConnectFileItem = {
      id: 'item-1',
      itemType: ArchitecturalItemTypes.objectType,
      origin: OriginType.model3D,
      connectFileId: 'ref1',
    };
    it('should successfully retrieve an item', () => {
      jest.spyOn(opfsServiceMock, 'getEstimateItemById').mockResolvedValue(mockItem);

      return quantityTakeoffOPFSService.getEstimateItemById('item-1').then((result) => {
        expect(result).toEqual(mockItem);
        expect(opfsServiceMock.getEstimateItemById).toHaveBeenCalledWith(mockEstimateId, 'item-1');
      });
    });

    it('should return null when item is not found', () => {
      jest.spyOn(opfsServiceMock, 'getEstimateItemById').mockResolvedValue(null);

      return quantityTakeoffOPFSService.getEstimateItemById('non-existent').then((result) => {
        expect(result).toBeNull();
      });
    });
  });

  describe('addTakeoffEntries', () => {
    // Common test data
    let manualTakeoffData: ConnectFileItem[];

    // Common setup before each test
    beforeEach(() => {
      // Reset mocks
      jest.spyOn(console, 'error').mockImplementation();

      // Create common test data
      manualTakeoffData = [
        {
          id: 'item-123',
          itemDescription: 'Test Takeoff Item',
          itemType: 'Object',
          origin: 'Manual',
          estimateId: mockEstimateId,
        },
        {
          id: 'element-456',
          parentId: 'item-123',
          itemDescription: 'Test Takeoff Element',
          itemType: 'Object',
          origin: 'Manual',
          estimateId: mockEstimateId,
        },
      ];
    });

    it('should successfully create takeoff item and element when both operations succeed', (done) => {
      // Arrange
      opfsServiceMock.addTakeoffEntry.mockResolvedValue(true);

      // Act & Assert
      quantityTakeoffOPFSService.addTakeoffEntries(manualTakeoffData).subscribe((result) => {
        expect(result).toBe(true);
        expect(opfsServiceMock.addTakeoffEntry).toHaveBeenCalledTimes(2);
        expect(opfsServiceMock.addTakeoffEntry).toHaveBeenCalledWith(mockEstimateId, manualTakeoffData[0]);
        expect(opfsServiceMock.addTakeoffEntry).toHaveBeenCalledWith(mockEstimateId, manualTakeoffData[1]);
        done();
      });
    });

    it('should return false when takeoff item creation fails', (done) => {
      // Arrange - First call fails, second succeeds
      opfsServiceMock.addTakeoffEntry.mockResolvedValueOnce(false).mockResolvedValueOnce(true);

      // Act & Assert
      quantityTakeoffOPFSService.addTakeoffEntries(manualTakeoffData).subscribe((result) => {
        expect(result).toBe(false);
        expect(opfsServiceMock.addTakeoffEntry).toHaveBeenCalledTimes(2);
        done();
      });
    });

    it('should return false when takeoff element creation fails', (done) => {
      // Arrange - First call succeeds, second fails
      opfsServiceMock.addTakeoffEntry.mockResolvedValueOnce(true).mockResolvedValueOnce(false);

      // Act & Assert
      quantityTakeoffOPFSService.addTakeoffEntries(manualTakeoffData).subscribe((result) => {
        expect(result).toBe(false);
        expect(opfsServiceMock.addTakeoffEntry).toHaveBeenCalledTimes(2);
        done();
      });
    });

    it('should handle errors and return false when an exception occurs', (done) => {
      // Arrange
      const testError = new Error('Test error');
      opfsServiceMock.addTakeoffEntry.mockRejectedValueOnce(testError);

      // Act & Assert
      quantityTakeoffOPFSService.addTakeoffEntries(manualTakeoffData).subscribe((result) => {
        expect(result).toBe(false);
        expect(console.error).toHaveBeenCalledWith('Error creating takeoff entries:', testError);
        done();
      });
    });

    it('should return false, if the parameter is empty', (done) => {
      // Act & Assert
      quantityTakeoffOPFSService.addTakeoffEntries([]).subscribe((result) => {
        expect(result).toBe(false);
        expect(opfsServiceMock.addTakeoffEntry).not.toHaveBeenCalled();
        done();
      });
    });
  });

  describe('getModel3DIndicesAssociatedWithTakeoffItem$', () => {
    it('should return numeric indices for the given parentID', (done) => {
      const elements: any[] = [
        { id: 'e1', model3DItemIdIndex: { idx: 1 } },
        { id: 'e2', model3DItemIdIndex: { idx: 3 } },
      ];

      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of(elements));

      quantityTakeoffOPFSService.getModel3DIndicesAssociatedWithTakeoffItem$('parent-1').subscribe((result) => {
        expect(result).toEqual([1, 3]);
        done();
      });
    });

    it('should return an empty array when loadEstimateElementsByParentId returns empty', (done) => {
      // Arrange
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([]));

      // Act
      quantityTakeoffOPFSService.getModel3DIndicesAssociatedWithTakeoffItem$('parent-1').subscribe((result) => {
        // Assert
        expect(result).toEqual([]);
        done();
      });
    });
  });

  // ---------------------------------------------------------------------------
  // replaceEstimateItems
  // ---------------------------------------------------------------------------
  describe('replaceEstimateItems', () => {
    beforeEach(() => {
      (opfsServiceMock as any).replaceEstimateItems = jest.fn().mockResolvedValue(true);
    });

    it('should delegate to opfsService.replaceEstimateItems with current estimateId', async () => {
      const updatedItem = { ...mockConnectFileItems[0], origin: OriginType.manual };

      const result = await quantityTakeoffOPFSService.replaceEstimateItems(updatedItem);

      expect((opfsServiceMock as any).replaceEstimateItems).toHaveBeenCalledWith(mockEstimateId, updatedItem);
      expect(result).toBe(true);
    });

    it('should pass an array of items through to opfsService', async () => {
      const updatedItems = [mockConnectFileItems[0], mockConnectFileItems[1]];

      await quantityTakeoffOPFSService.replaceEstimateItems(updatedItems);

      expect((opfsServiceMock as any).replaceEstimateItems).toHaveBeenCalledWith(mockEstimateId, updatedItems);
    });

    it('should return false when opfsService returns false', async () => {
      (opfsServiceMock as any).replaceEstimateItems.mockResolvedValueOnce(false);

      const result = await quantityTakeoffOPFSService.replaceEstimateItems(mockConnectFileItems[0]);

      expect(result).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  // deleteEstimateItems
  // ---------------------------------------------------------------------------
  describe('deleteEstimateItems', () => {
    beforeEach(() => {
      (opfsServiceMock as any).deleteEstimateItems = jest.fn().mockResolvedValue(true);
    });

    it('should delegate to opfsService.deleteEstimateItems with current estimateId and single id', async () => {
      const result = await quantityTakeoffOPFSService.deleteEstimateItems('item-1');

      expect((opfsServiceMock as any).deleteEstimateItems).toHaveBeenCalledWith(mockEstimateId, 'item-1');
      expect(result).toBe(true);
    });

    it('should delegate to opfsService.deleteEstimateItems with an array of ids', async () => {
      const result = await quantityTakeoffOPFSService.deleteEstimateItems(['item-1', 'item-2']);

      expect((opfsServiceMock as any).deleteEstimateItems).toHaveBeenCalledWith(mockEstimateId, ['item-1', 'item-2']);
      expect(result).toBe(true);
    });

    it('should return false when opfsService returns false', async () => {
      (opfsServiceMock as any).deleteEstimateItems.mockResolvedValueOnce(false);

      const result = await quantityTakeoffOPFSService.deleteEstimateItems('missing-id');

      expect(result).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  // deleteEstimateElements
  // ---------------------------------------------------------------------------
  describe('deleteEstimateElements', () => {
    const parentId = 'parent-1';
    const elements: ConnectFileItem[] = [
      { id: 'elem-1', parentId, connectFileId: mockConnectFileId, origin: OriginType.model3D },
      { id: 'elem-2', parentId, connectFileId: mockConnectFileId, origin: OriginType.model3D },
      { id: 'elem-3', parentId, connectFileId: mockConnectFileId, origin: OriginType.model3D },
    ];

    beforeEach(() => {
      opfsServiceMock.loadEstimateElementsForParent.mockResolvedValue(elements);
    });

    it('should filter out matching elements and save the remainder', async () => {
      const map = new Map([['parent-1', ['elem-1', 'elem-3']]]);

      const result = await quantityTakeoffOPFSService.deleteEstimateElements(map);

      expect(result).toBe(true);
      expect(opfsServiceMock.saveEstimateElementsForParent).toHaveBeenCalledWith(
        mockEstimateId,
        parentId,
        [elements[1]] // only elem-2 remains
      );
    });

    it('should return true and continue when no elements matched for a parent', async () => {
      opfsServiceMock.loadEstimateElementsForParent.mockResolvedValue(elements);
      const map = new Map([['parent-1', ['non-existent-id']]]);

      const result = await quantityTakeoffOPFSService.deleteEstimateElements(map);

      expect(result).toBe(true);
      // saveEstimateElementsForParent should NOT be called because nothing was removed
      expect(opfsServiceMock.saveEstimateElementsForParent).not.toHaveBeenCalled();
    });

    it('should return false when save fails for a parent', async () => {
      opfsServiceMock.saveEstimateElementsForParent.mockResolvedValueOnce(false);
      const map = new Map([['parent-1', ['elem-1']]]);

      const result = await quantityTakeoffOPFSService.deleteEstimateElements(map);

      expect(result).toBe(false);
    });

    it('should process multiple parents and return true when all succeed', async () => {
      const parent2Elements: ConnectFileItem[] = [
        { id: 'elem-a', parentId: 'parent-2', connectFileId: mockConnectFileId, origin: OriginType.model3D },
        { id: 'elem-b', parentId: 'parent-2', connectFileId: mockConnectFileId, origin: OriginType.model3D },
      ];
      opfsServiceMock.loadEstimateElementsForParent
        .mockResolvedValueOnce(elements)
        .mockResolvedValueOnce(parent2Elements);

      const map = new Map([
        ['parent-1', ['elem-1']],
        ['parent-2', ['elem-a']],
      ]);

      const result = await quantityTakeoffOPFSService.deleteEstimateElements(map);

      expect(result).toBe(true);
      expect(opfsServiceMock.saveEstimateElementsForParent).toHaveBeenCalledTimes(2);
    });
  });

  // ---------------------------------------------------------------------------
  // ---------------------------------------------------------------------------
  // saveElementsForParent
  // ---------------------------------------------------------------------------
  describe('saveElementsForParent', () => {
    it('should delegate to opfsService.saveEstimateElementsForParent with current estimateId, parentId, and elements', async () => {
      const parentId = 'merged-1';
      const elements = [{ id: 'element-a', parentId } as any];

      const result = await quantityTakeoffOPFSService.saveElementsForParent(parentId, elements);

      expect(opfsServiceMock.saveEstimateElementsForParent).toHaveBeenCalledWith(mockEstimateId, parentId, elements);
      expect(result).toBe(true);
    });

    it('should return false when opfsService returns false', async () => {
      opfsServiceMock.saveEstimateElementsForParent.mockResolvedValueOnce(false);

      const result = await quantityTakeoffOPFSService.saveElementsForParent('merged-1', []);

      expect(result).toBe(false);
    });
  });

  // deleteElementsByParentIds
  // ---------------------------------------------------------------------------
  describe('deleteElementsByParentIds', () => {
    beforeEach(() => {
      (opfsServiceMock as any).deleteElementsFilesForParents = jest.fn().mockResolvedValue(true);
    });

    it('should delegate to opfsService.deleteElementsFilesForParents with current estimateId and single id', async () => {
      const result = await quantityTakeoffOPFSService.deleteElementsByParentIds('parent-1');

      expect((opfsServiceMock as any).deleteElementsFilesForParents).toHaveBeenCalledWith(mockEstimateId, 'parent-1');
      expect(result).toBe(true);
    });

    it('should delegate with an array of parent ids', async () => {
      const result = await quantityTakeoffOPFSService.deleteElementsByParentIds(['parent-1', 'parent-2']);

      expect((opfsServiceMock as any).deleteElementsFilesForParents).toHaveBeenCalledWith(mockEstimateId, [
        'parent-1',
        'parent-2',
      ]);
      expect(result).toBe(true);
    });

    it('should return false when opfsService returns false', async () => {
      (opfsServiceMock as any).deleteElementsFilesForParents.mockResolvedValueOnce(false);

      const result = await quantityTakeoffOPFSService.deleteElementsByParentIds('parent-1');

      expect(result).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  // deleteTakeoffEntriesFromOPFS
  // ---------------------------------------------------------------------------
  describe('deleteTakeoffEntriesFromOPFS', () => {
    let deleteEstimateItemsSpy: jest.SpyInstance;
    let deleteElementsByParentIdsSpy: jest.SpyInstance;
    let deleteEstimateElementsSpy: jest.SpyInstance;
    let replaceEstimateItemsSpy: jest.SpyInstance;

    const mockUpdatedParents: ConnectFileItem[] = [
      { id: 'parent-1', connectFileId: mockConnectFileId, origin: OriginType.model3D },
    ];

    beforeEach(() => {
      deleteEstimateItemsSpy = jest.spyOn(quantityTakeoffOPFSService, 'deleteEstimateItems').mockResolvedValue(true);
      deleteElementsByParentIdsSpy = jest
        .spyOn(quantityTakeoffOPFSService, 'deleteElementsByParentIds')
        .mockResolvedValue(true);
      deleteEstimateElementsSpy = jest
        .spyOn(quantityTakeoffOPFSService, 'deleteEstimateElements')
        .mockResolvedValue(true);
      replaceEstimateItemsSpy = jest.spyOn(quantityTakeoffOPFSService, 'replaceEstimateItems').mockResolvedValue(true);
    });

    it('should run all three steps and return true on full success', async () => {
      const itemsToDelete = ['item-1', 'item-2'];
      const elementsToDelete = [{ id: 'elem-1', parentId: 'parent-1' }];

      const result = await quantityTakeoffOPFSService.deleteTakeoffEntriesFromOPFS(
        itemsToDelete,
        elementsToDelete,
        mockUpdatedParents
      );

      expect(result).toBe(true);
      expect(deleteEstimateItemsSpy).toHaveBeenCalledWith(itemsToDelete);
      expect(deleteElementsByParentIdsSpy).toHaveBeenCalledWith(itemsToDelete);
      expect(deleteEstimateElementsSpy).toHaveBeenCalled();
      expect(replaceEstimateItemsSpy).toHaveBeenCalledWith(mockUpdatedParents);
    });

    it('should skip step 1 when itemsToDelete is empty', async () => {
      await quantityTakeoffOPFSService.deleteTakeoffEntriesFromOPFS([], [], []);

      expect(deleteEstimateItemsSpy).not.toHaveBeenCalled();
      expect(deleteElementsByParentIdsSpy).not.toHaveBeenCalled();
    });

    it('should skip step 2 when elementsToDelete is empty', async () => {
      await quantityTakeoffOPFSService.deleteTakeoffEntriesFromOPFS(['item-1'], [], []);

      expect(deleteEstimateElementsSpy).not.toHaveBeenCalled();
    });

    it('should skip step 3 when updatedParents is empty', async () => {
      await quantityTakeoffOPFSService.deleteTakeoffEntriesFromOPFS([], [], []);

      expect(replaceEstimateItemsSpy).not.toHaveBeenCalled();
    });

    it('should return false when deleteEstimateItems fails', async () => {
      deleteEstimateItemsSpy.mockResolvedValueOnce(false);

      const result = await quantityTakeoffOPFSService.deleteTakeoffEntriesFromOPFS(['item-1'], [], []);

      expect(result).toBe(false);
    });

    it('should return false when deleteElementsByParentIds fails', async () => {
      deleteElementsByParentIdsSpy.mockResolvedValueOnce(false);

      const result = await quantityTakeoffOPFSService.deleteTakeoffEntriesFromOPFS(['item-1'], [], []);

      expect(result).toBe(false);
    });

    it('should return false when deleteEstimateElements fails', async () => {
      deleteEstimateElementsSpy.mockResolvedValueOnce(false);

      const result = await quantityTakeoffOPFSService.deleteTakeoffEntriesFromOPFS(
        [],
        [{ id: 'elem-1', parentId: 'parent-1' }],
        []
      );

      expect(result).toBe(false);
    });

    it('should return false when replaceEstimateItems fails', async () => {
      replaceEstimateItemsSpy.mockResolvedValueOnce(false);

      const result = await quantityTakeoffOPFSService.deleteTakeoffEntriesFromOPFS([], [], mockUpdatedParents);

      expect(result).toBe(false);
    });

    it('should correctly group elementsToDelete by parentId before calling deleteEstimateElements', async () => {
      const elementsToDelete = [
        { id: 'elem-1', parentId: 'parent-a' },
        { id: 'elem-2', parentId: 'parent-b' },
        { id: 'elem-3', parentId: 'parent-a' },
      ];

      await quantityTakeoffOPFSService.deleteTakeoffEntriesFromOPFS([], elementsToDelete, []);

      const calledMap: Map<string, string[]> = deleteEstimateElementsSpy.mock.calls[0][0];
      expect(calledMap.get('parent-a')).toEqual(['elem-1', 'elem-3']);
      expect(calledMap.get('parent-b')).toEqual(['elem-2']);
    });

    it('should return false and log an error when an unexpected exception is thrown', async () => {
      deleteEstimateItemsSpy.mockRejectedValueOnce(new Error('Unexpected failure'));

      const result = await quantityTakeoffOPFSService.deleteTakeoffEntriesFromOPFS(['item-1'], [], []);

      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalledWith('Error performing takeoff deletion in OPFS:', expect.any(Error));
    });
  });

  // ---------------------------------------------------------------------------
  // resetCellDataInOPFS and its private helpers
  // ---------------------------------------------------------------------------
  describe('resetCellDataInOPFS', () => {
    const parentItemId = 'parent-123';
    const elementId = 'element-456';
    const quantField = 'length';
    const descField = 'material';

    const makeQuantDetail = (value: number, originalValue: number, isManuallyEdited = true): PropertyDetail => ({
      value,
      originalValue,
      isManuallyEdited,
      propertyType: PropertyType.LengthMeasure,
      unit: 'm',
    });

    const makeDescDetail = (value: string, originalValue: string, isManuallyEdited = true): PropertyDetail => ({
      value,
      originalValue,
      isManuallyEdited,
      propertyType: PropertyType.StringValue,
    });

    describe('when resetting a parent item (no parentId) with quantitative property', () => {
      it('should restore originalValue and persist to OPFS', async () => {
        // Arrange
        const takeoffEntry: ConnectFileItem = {
          id: parentItemId,
          origin: OriginType.model3D,
          [quantField]: makeQuantDetail(50, 30),
        };
        const request = { fieldName: quantField, takeoffData: takeoffEntry };

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of([takeoffEntry]));
        opfsServiceMock.saveEstimateItems.mockResolvedValueOnce(true);

        // Act
        await quantityTakeoffOPFSService.resetCellDataInOPFS(request);

        // Assert — persisted field should equal the originalValue (30), isManuallyEdited cleared
        expect(opfsServiceMock.saveEstimateItems).toHaveBeenCalledWith(mockEstimateId, [
          expect.objectContaining({
            id: parentItemId,
            [quantField]: expect.objectContaining({ value: 30, originalValue: null, isManuallyEdited: false }),
          }),
        ]);
      });
    });

    describe('when resetting a parent item with descriptive property', () => {
      it('should recompute value from children (single common value)', async () => {
        // Arrange
        const parentItem: ConnectFileItem = {
          id: parentItemId,
          origin: OriginType.model3D,
          [descField]: makeDescDetail('Varies', 'Steel'),
        };
        const childA: ConnectFileItem = {
          id: 'c1',
          parentId: parentItemId,
          origin: OriginType.model3D,
          [descField]: { value: 'Steel' },
        };
        const childB: ConnectFileItem = {
          id: 'c2',
          parentId: parentItemId,
          origin: OriginType.model3D,
          [descField]: { value: 'Steel' },
        };

        const request = { fieldName: descField, takeoffData: parentItem };

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of([parentItem]));
        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([childA, childB]));
        opfsServiceMock.saveEstimateItems.mockResolvedValueOnce(true);

        // Act
        await quantityTakeoffOPFSService.resetCellDataInOPFS(request);

        // Assert — value should be computed as 'Steel' (same for all children)
        expect(opfsServiceMock.saveEstimateItems).toHaveBeenCalledWith(mockEstimateId, [
          expect.objectContaining({
            [descField]: expect.objectContaining({ value: 'Steel', originalValue: null, isManuallyEdited: false }),
          }),
        ]);
      });

      it('should recompute value as Varies when children have different values', async () => {
        // Arrange
        const parentItem: ConnectFileItem = {
          id: parentItemId,
          origin: OriginType.model3D,
          [descField]: makeDescDetail('Steel', 'Aluminum'),
        };
        const childA: ConnectFileItem = {
          id: 'c1',
          parentId: parentItemId,
          origin: OriginType.model3D,
          [descField]: { value: 'Steel' },
        };
        const childB: ConnectFileItem = {
          id: 'c2',
          parentId: parentItemId,
          origin: OriginType.model3D,
          [descField]: { value: 'Aluminum' },
        };

        const request = { fieldName: descField, takeoffData: parentItem };

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of([parentItem]));
        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([childA, childB]));
        opfsServiceMock.saveEstimateItems.mockResolvedValueOnce(true);

        // Act
        await quantityTakeoffOPFSService.resetCellDataInOPFS(request);

        // Assert — value should be 'Varies'
        expect(opfsServiceMock.saveEstimateItems).toHaveBeenCalledWith(mockEstimateId, [
          expect.objectContaining({
            [descField]: expect.objectContaining({ value: 'Varies', originalValue: null, isManuallyEdited: false }),
          }),
        ]);
      });

      it('should recompute value as null when all children have no value for the property', async () => {
        // Arrange
        const parentItem: ConnectFileItem = {
          id: parentItemId,
          origin: OriginType.model3D,
          [descField]: makeDescDetail('Steel', 'Aluminum'),
        };
        const childA: ConnectFileItem = { id: 'c1', parentId: parentItemId, origin: OriginType.model3D };
        const childB: ConnectFileItem = { id: 'c2', parentId: parentItemId, origin: OriginType.model3D };

        const request = { fieldName: descField, takeoffData: parentItem };

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of([parentItem]));
        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([childA, childB]));
        opfsServiceMock.saveEstimateItems.mockResolvedValueOnce(true);

        // Act
        await quantityTakeoffOPFSService.resetCellDataInOPFS(request);

        // Assert — no children have prop so value → null
        expect(opfsServiceMock.saveEstimateItems).toHaveBeenCalledWith(mockEstimateId, [
          expect.objectContaining({
            [descField]: expect.objectContaining({ value: null, originalValue: null, isManuallyEdited: false }),
          }),
        ]);
      });
    });

    describe('when resetting an element (parentId present)', () => {
      it('should restore originalValue for quantitative element and update parent', async () => {
        // Arrange
        const element: ConnectFileItem = {
          id: elementId,
          parentId: parentItemId,
          origin: OriginType.model3D,
          [quantField]: makeQuantDetail(50, 30),
        };
        const parentItem: ConnectFileItem = {
          id: parentItemId,
          origin: OriginType.model3D,
          [quantField]: {
            value: 50,
            originalValue: null,
            isManuallyEdited: false,
            propertyType: PropertyType.LengthMeasure,
          },
        };
        const request = { fieldName: quantField, takeoffData: element };

        // stub updateEstimateElement
        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([element]));
        opfsServiceMock.saveEstimateElementsForParent.mockResolvedValue(true);

        opfsServiceMock.getEstimateItemById.mockResolvedValueOnce(parentItem);
        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of([parentItem]));
        opfsServiceMock.saveEstimateItems.mockResolvedValue(true);

        // Act
        await quantityTakeoffOPFSService.resetCellDataInOPFS(request);

        // Assert — element persisted with restored value
        expect(opfsServiceMock.saveEstimateElementsForParent).toHaveBeenCalledWith(mockEstimateId, parentItemId, [
          expect.objectContaining({
            [quantField]: expect.objectContaining({ value: 30, originalValue: null, isManuallyEdited: false }),
          }),
        ]);
      });

      it('should restore originalValue for descriptive element', async () => {
        // Arrange
        const element: ConnectFileItem = {
          id: elementId,
          parentId: parentItemId,
          origin: OriginType.model3D,
          [descField]: makeDescDetail('Copper', 'Steel'),
        };
        const parentItem: ConnectFileItem = {
          id: parentItemId,
          origin: OriginType.model3D,
          [descField]: {
            value: 'Copper',
            originalValue: null,
            isManuallyEdited: false,
            propertyType: PropertyType.StringValue,
          },
        };
        const request = { fieldName: descField, takeoffData: element };

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([element]));
        opfsServiceMock.saveEstimateElementsForParent.mockResolvedValue(true);
        opfsServiceMock.getEstimateItemById.mockResolvedValueOnce(parentItem);
        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of([parentItem]));
        opfsServiceMock.saveEstimateItems.mockResolvedValue(true);

        // Act
        await quantityTakeoffOPFSService.resetCellDataInOPFS(request);

        // Assert — element persisted with originalValue ('Steel')
        expect(opfsServiceMock.saveEstimateElementsForParent).toHaveBeenCalledWith(mockEstimateId, parentItemId, [
          expect.objectContaining({
            [descField]: expect.objectContaining({ value: 'Steel', originalValue: null, isManuallyEdited: false }),
          }),
        ]);
      });
    });

    describe('OPFS write failures', () => {
      it('should log error and return early when parent item OPFS write fails', async () => {
        // Arrange
        const takeoffEntry: ConnectFileItem = {
          id: parentItemId,
          origin: OriginType.model3D,
          [quantField]: makeQuantDetail(50, 30),
        };
        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of([takeoffEntry]));
        opfsServiceMock.saveEstimateItems.mockResolvedValueOnce(false);

        const getItemSpy = jest.spyOn(quantityTakeoffOPFSService, 'getEstimateItemById');

        // Act
        await quantityTakeoffOPFSService.resetCellDataInOPFS({ fieldName: quantField, takeoffData: takeoffEntry });

        // Assert — error logged, no parent-update called
        expect(console.error).toHaveBeenCalledWith(expect.stringContaining('Failed to reset the data for item field:'));
        expect(getItemSpy).not.toHaveBeenCalled();
      });

      it('should log error and return early when element OPFS write fails', async () => {
        // Arrange
        const element: ConnectFileItem = {
          id: elementId,
          parentId: parentItemId,
          origin: OriginType.model3D,
          [quantField]: makeQuantDetail(50, 30),
        };
        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([element]));
        opfsServiceMock.saveEstimateElementsForParent.mockResolvedValueOnce(false);

        const getItemSpy = jest.spyOn(quantityTakeoffOPFSService, 'getEstimateItemById');

        // Act
        await quantityTakeoffOPFSService.resetCellDataInOPFS({ fieldName: quantField, takeoffData: element });

        // Assert
        expect(console.error).toHaveBeenCalledWith(
          expect.stringContaining('Failed to reset the data for element field:')
        );
        expect(getItemSpy).not.toHaveBeenCalled();
      });
    });

    describe('updateItemAfterElementReset (via resetCellDataInOPFS) — parent-not-found edge case', () => {
      it('should warn and skip parent update when parent item is not found in OPFS', async () => {
        // Arrange
        const element: ConnectFileItem = {
          id: elementId,
          parentId: parentItemId,
          origin: OriginType.model3D,
          [quantField]: makeQuantDetail(50, 30),
        };
        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([element]));
        opfsServiceMock.saveEstimateElementsForParent.mockResolvedValue(true);
        opfsServiceMock.getEstimateItemById.mockResolvedValueOnce(null); // parent not found

        // Act
        await quantityTakeoffOPFSService.resetCellDataInOPFS({ fieldName: quantField, takeoffData: element });

        // Assert — warns, does not throw, does not try to persist parent
        expect(console.warn).toHaveBeenCalledWith(expect.stringContaining(`Parent item ${parentItemId} not found`));
        // saveEstimateItems should NOT be called for parent update
        expect(opfsServiceMock.saveEstimateItems).not.toHaveBeenCalled();
      });
    });

    describe('updateParentItemOnElementUpdate (via resetCellDataInOPFS)', () => {
      it('should apply delta to non-manually-edited quantitative parent property', async () => {
        // element was changed from 30 → 50, so reset takes it back to 30
        // parent had value 80 (sum of 50 + 30 other element)
        // After element reset from 50 → 30 (original): parent delta = newValue - prevValue = 30 - 50 = -20
        // So parent value should become 80 + (30 - 50) = 60
        const element: ConnectFileItem = {
          id: elementId,
          parentId: parentItemId,
          origin: OriginType.model3D,
          [quantField]: makeQuantDetail(50, 30), // current 50, original 30
        };
        const parentItem: ConnectFileItem = {
          id: parentItemId,
          origin: OriginType.model3D,
          [quantField]: {
            value: 80,
            originalValue: null,
            isManuallyEdited: false,
            propertyType: PropertyType.LengthMeasure,
          },
        };

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([element]));
        opfsServiceMock.saveEstimateElementsForParent.mockResolvedValue(true);
        opfsServiceMock.getEstimateItemById.mockResolvedValueOnce(parentItem);
        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of([parentItem]));
        opfsServiceMock.saveEstimateItems.mockResolvedValue(true);

        // Act
        await quantityTakeoffOPFSService.resetCellDataInOPFS({ fieldName: quantField, takeoffData: element });

        // Assert — parent value updated to 80 + (30 - 50) = 60
        expect(opfsServiceMock.saveEstimateItems).toHaveBeenCalledWith(mockEstimateId, [
          expect.objectContaining({
            [quantField]: expect.objectContaining({ value: 60 }),
          }),
        ]);
      });

      it('should update originalValue on manually-edited quantitative parent property', async () => {
        const element: ConnectFileItem = {
          id: elementId,
          parentId: parentItemId,
          origin: OriginType.model3D,
          [quantField]: makeQuantDetail(50, 30),
        };
        const parentItem: ConnectFileItem = {
          id: parentItemId,
          origin: OriginType.model3D,
          [quantField]: {
            value: 100,
            originalValue: 80,
            isManuallyEdited: true,
            propertyType: PropertyType.LengthMeasure,
          },
        };

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([element]));
        opfsServiceMock.saveEstimateElementsForParent.mockResolvedValue(true);
        opfsServiceMock.getEstimateItemById.mockResolvedValueOnce(parentItem);
        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of([parentItem]));
        opfsServiceMock.saveEstimateItems.mockResolvedValue(true);

        // Act
        await quantityTakeoffOPFSService.resetCellDataInOPFS({ fieldName: quantField, takeoffData: element });

        // Assert — originalValue updated to 80 + (30 - 50) = 60, value unchanged
        expect(opfsServiceMock.saveEstimateItems).toHaveBeenCalledWith(mockEstimateId, [
          expect.objectContaining({
            [quantField]: expect.objectContaining({ value: 100, originalValue: 60 }),
          }),
        ]);
      });

      it('should recompute descriptive parent from children when not manually edited', async () => {
        const element: ConnectFileItem = {
          id: elementId,
          parentId: parentItemId,
          origin: OriginType.model3D,
          [descField]: makeDescDetail('Copper', 'Steel'),
        };
        const parentItem: ConnectFileItem = {
          id: parentItemId,
          origin: OriginType.model3D,
          [descField]: {
            value: 'Copper',
            originalValue: null,
            isManuallyEdited: false,
            propertyType: PropertyType.StringValue,
          },
        };
        // After element reset: element.material = 'Steel'
        const resetElement: ConnectFileItem = { ...element, [descField]: { value: 'Steel' } };
        const otherChild: ConnectFileItem = {
          id: 'other',
          parentId: parentItemId,
          origin: OriginType.model3D,
          [descField]: { value: 'Steel' },
        };

        jest
          .spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId')
          .mockReturnValueOnce(of([element])) // for updateEstimateElement (load)
          .mockReturnValueOnce(of([resetElement, otherChild])); // for resolveDescriptiveParent
        opfsServiceMock.saveEstimateElementsForParent.mockResolvedValue(true);
        opfsServiceMock.getEstimateItemById.mockResolvedValueOnce(parentItem);
        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of([parentItem]));
        opfsServiceMock.saveEstimateItems.mockResolvedValue(true);

        // Act
        await quantityTakeoffOPFSService.resetCellDataInOPFS({ fieldName: descField, takeoffData: element });

        // Assert — parent value updated to 'Steel' (all children same)
        expect(opfsServiceMock.saveEstimateItems).toHaveBeenCalledWith(mockEstimateId, [
          expect.objectContaining({
            [descField]: expect.objectContaining({ value: 'Steel' }),
          }),
        ]);
      });

      it('should warn when parent property does not exist and skip update', async () => {
        const element: ConnectFileItem = {
          id: elementId,
          parentId: parentItemId,
          origin: OriginType.model3D,
          [quantField]: makeQuantDetail(50, 30),
        };
        const parentItem: ConnectFileItem = {
          id: parentItemId,
          origin: OriginType.model3D,
          // no quantField on parent
        };

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([element]));
        opfsServiceMock.saveEstimateElementsForParent.mockResolvedValue(true);
        opfsServiceMock.getEstimateItemById.mockResolvedValueOnce(parentItem);
        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateItems').mockReturnValue(of([parentItem]));
        opfsServiceMock.saveEstimateItems.mockResolvedValue(true);

        // Act
        await quantityTakeoffOPFSService.resetCellDataInOPFS({ fieldName: quantField, takeoffData: element });

        // Assert — warn about missing property, parent still persisted (via updateEstimateItem)
        expect(console.warn).toHaveBeenCalledWith(
          expect.stringContaining(`property "${quantField}" does not exist on parent`)
        );
      });
    });

    describe('error handling in updateItemAfterElementReset', () => {
      it('should log and swallow errors thrown inside updateItemAfterElementReset', async () => {
        const element: ConnectFileItem = {
          id: elementId,
          parentId: parentItemId,
          origin: OriginType.model3D,
          [quantField]: makeQuantDetail(50, 30),
        };

        jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([element]));
        opfsServiceMock.saveEstimateElementsForParent.mockResolvedValue(true);
        opfsServiceMock.getEstimateItemById.mockRejectedValueOnce(new Error('OPFS error'));

        // Act — should not throw
        await expect(
          quantityTakeoffOPFSService.resetCellDataInOPFS({ fieldName: quantField, takeoffData: element })
        ).resolves.toBeUndefined();

        expect(console.error).toHaveBeenCalledWith(
          expect.stringContaining(`Error updating parent item ${parentItemId}`),
          expect.any(Error)
        );
      });
    });
  });

  describe('checkMergePropertyConflicts', () => {
    const mockSources: MergedPropertySourceDetail[] = [
      { propName: 'propA', sourceType: MergePropertiesSourceType.Default, order: 0 },
      { propName: 'propB', sourceType: MergePropertiesSourceType.Default, order: 1 },
    ];

    it('should send estimateId and sources to the worker and return true when a conflict is found', (done) => {
      const sendToDataProcessorSpy = jest
        .spyOn(quantityTakeoffOPFSService as any, 'sendToDataProcessor')
        .mockReturnValue(of({ hasConflict: true }));

      quantityTakeoffOPFSService.checkMergePropertyConflicts(mockSources).subscribe((result) => {
        expect(result).toBe(true);
        expect(sendToDataProcessorSpy).toHaveBeenCalledWith(DataProcessorMessageType.CheckMergePropertyConflicts, {
          estimateId: mockEstimateId,
          sources: mockSources,
        });
        done();
      });
    });

    it('should return false when the worker reports no conflict', (done) => {
      jest.spyOn(quantityTakeoffOPFSService as any, 'sendToDataProcessor').mockReturnValue(of({ hasConflict: false }));

      quantityTakeoffOPFSService.checkMergePropertyConflicts(mockSources).subscribe((result) => {
        expect(result).toBe(false);
        done();
      });
    });

    it('should propagate errors from the worker without swallowing them', (done) => {
      const workerError = new Error('Worker failed');
      jest
        .spyOn(quantityTakeoffOPFSService as any, 'sendToDataProcessor')
        .mockReturnValue(throwError(() => workerError));

      quantityTakeoffOPFSService.checkMergePropertyConflicts(mockSources).subscribe({
        next: () => fail('Expected an error to be thrown'),
        error: (error) => {
          expect(error).toBe(workerError);
          done();
        },
      });
    });
  });

  describe('applyMergePropertyToExistingItems', () => {
    const mergedProperty: MergePropertiesDetail = {
      id: 'mp1',
      jobId: 'job-1',
      name: 'Merged Property',
      isActive: true,
      dataType: 'StringValue',
      activatedDate: new Date(),
      sources: [{ propName: 'propA', sourceType: MergePropertiesSourceType.Default, order: 0 }],
    };

    it('should send estimateId and mergeProperty to the worker and return the reported success', (done) => {
      const sendToDataProcessorSpy = jest
        .spyOn(quantityTakeoffOPFSService as any, 'sendToDataProcessor')
        .mockReturnValue(of({ success: true }));

      quantityTakeoffOPFSService.applyMergePropertyToExistingItems(mergedProperty).subscribe((result) => {
        expect(result).toBe(true);
        expect(sendToDataProcessorSpy).toHaveBeenCalledWith(
          DataProcessorMessageType.ApplyMergePropertyToExistingItems,
          { estimateId: mockEstimateId, mergeProperty: mergedProperty }
        );
        done();
      });
    });

    it('should return false when the worker reports failure', (done) => {
      jest.spyOn(quantityTakeoffOPFSService as any, 'sendToDataProcessor').mockReturnValue(of({ success: false }));

      quantityTakeoffOPFSService.applyMergePropertyToExistingItems(mergedProperty).subscribe((result) => {
        expect(result).toBe(false);
        done();
      });
    });

    it('should catch errors, log them, and return false', (done) => {
      const workerError = new Error('Worker failed');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      jest
        .spyOn(quantityTakeoffOPFSService as any, 'sendToDataProcessor')
        .mockReturnValue(throwError(() => workerError));

      quantityTakeoffOPFSService.applyMergePropertyToExistingItems(mergedProperty).subscribe((result) => {
        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith('Error applying merge property to existing items:', workerError);
        consoleErrorSpy.mockRestore();
        done();
      });
    });
  });
});
