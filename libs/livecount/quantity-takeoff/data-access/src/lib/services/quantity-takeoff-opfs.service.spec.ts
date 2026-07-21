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
import { ArchitecturalItemTypes, OriginType, PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { of, throwError, Subject, firstValueFrom } from 'rxjs';
import { Model3D, PropertyType } from '@hcworkspace/livecount/models/model';
import { DataProcessorMessage, DataProcessorMessageType, RecomputedPropertyValues } from '../models/data-processor';
import * as workerUtil from '../utils/data-processor-worker.util';
import { DEFAULT_CONNECT_FILE_ITEM_FIELDS } from '../constants/connect-file.constants';
import { QuantityTakeoffService } from './quantity-takeoff.service';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal, Signal } from '@angular/core';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { ProcessingMetadata } from '../models/processing-metadata.interface';
import { ChangeSetDetails } from '../models/change-set-details';
import { CustomPropertiesService } from './custom-properties.service';
import { CustomPropertiesFacade } from '../+state/custom-properties/custom-properties.facade';

describe('QuantityTakeoffOPFSService', () => {
  let quantityTakeoffOPFSService: QuantityTakeoffOPFSService;
  let opfsServiceMock: jest.Mocked<OPFSService>;
  let estimatesApiMock: jest.Mocked<EstimatesApi>;
  let quantityTakeoffService: jest.Mocked<QuantityTakeoffService>;
  let featureFlagsApiMock: jest.Mocked<FeatureFlagsApi>;
  let customPropertiesServiceMock: jest.Mocked<CustomPropertiesService>;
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
  quantityTakeoffService = {
    getPsetDefinitions: jest.fn().mockReturnValue(of([])),
    getActiveProperties: jest.fn().mockReturnValue(of([])),
    getChangeSetsForEstimate: jest.fn().mockReturnValue(of([])),
    getManualTakeoffEntries: jest.fn().mockReturnValue(of([])),
  } as unknown as jest.Mocked<QuantityTakeoffService>;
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
      listConnectFiles: jest.fn().mockResolvedValue([mockConnectFileId]),
      connectFileExists: jest.fn().mockResolvedValue(true),
      deleteConnectFile: jest.fn().mockResolvedValue(true),
      eraseEstimateData: jest.fn().mockResolvedValue(true),
      saveEstimateItems: jest.fn().mockResolvedValue(true),
      saveEstimateElementsForParent: jest.fn().mockResolvedValue(true),
      loadEstimateItems: jest.fn().mockResolvedValue(mockConnectFileItems),
      loadEstimateElements: jest.fn().mockResolvedValue(mockConnectFileItems),
      loadEstimateElementsForParent: jest.fn().mockResolvedValue(mockConnectFileItems),
      loadElementsForEstimate: jest.fn().mockReturnValue(of(mockConnectFileItems)),
      listEstimates: jest.fn().mockResolvedValue([mockEstimateId]),
      deleteEstimateItem: jest.fn().mockResolvedValue(true),
      deleteEstimateElement: jest.fn().mockResolvedValue(true),
      deleteElementsFileForParent: jest.fn().mockResolvedValue(true),
      addTakeoffItem: jest.fn().mockReturnValue(true),
      addTakeoffElement: jest.fn().mockReturnValue(true),
      addTakeoffEntry: jest.fn().mockResolvedValue(true),
      getEstimateElementById: jest.fn(),
      getEstimateElement: jest.fn().mockResolvedValue(mockConnectFileItems[0]),
      getEstimateItemById: jest.fn(),
      replaceEstimateItem: jest.fn().mockResolvedValue(true),
      savePSetDefinitions: jest.fn().mockResolvedValue(true),
      saveChangesets: jest.fn().mockResolvedValue(true),
      saveManualTakeoffData: jest.fn().mockResolvedValue(true),
      saveCustomPropertiesData: jest.fn().mockResolvedValue(true),
      loadCustomPropertiesData: jest.fn().mockResolvedValue([]),
      loadProcessingMetadata: jest.fn().mockResolvedValue(null),
      saveProcessingMetadata: jest.fn().mockResolvedValue(true),
      cleanupEstimateDirectory: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<OPFSService>;

    estimatesApiMock = {
      selectedEstimateId: jest.fn().mockReturnValue(mockEstimateId),
      selectedEstimateIndustry: signal(Industry.GeneralConstruction),
      selectedEstimate: jest
        .fn()
        .mockReturnValue(of({ id: mockEstimateId, measurementSystem: MeasurementSystem.MetricScale })),
    } as unknown as jest.Mocked<EstimatesApi>;

    // Add mock for feature flags API
    featureFlagsApiMock = {
      featureFlagData$: of({ LC_3dQuantityTakeoff: true }),
    } as unknown as jest.Mocked<FeatureFlagsApi>;

    customPropertiesServiceMock = {
    getAllCustomPropertyValuesByEstimate: jest.fn().mockReturnValue(of([])),
    } as unknown as jest.Mocked<CustomPropertiesService>;

    TestBed.configureTestingModule({
      providers: [
        QuantityTakeoffOPFSService,
        { provide: EstimatesApi, useValue: estimatesApiMock },
        { provide: OPFSService, useValue: opfsServiceMock },
        { provide: QuantityTakeoffService, useValue: quantityTakeoffService },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiMock },
        { provide: CustomPropertiesService, useValue: customPropertiesServiceMock },
        { provide: CustomPropertiesFacade, useValue: { customProperties: signal([]) } },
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
      quantityTakeoffOPFSService = new QuantityTakeoffOPFSService(
        estimatesApiMock,
        opfsServiceMock,
        quantityTakeoffService,
        featureFlagsApiMock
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
        const quantityTakeoffOPFSService = new QuantityTakeoffOPFSService(
          estimatesApiMock,
          opfsServiceMock,
          quantityTakeoffService,
          featureFlagsApiMock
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
        const quantityTakeoffOPFSService = new QuantityTakeoffOPFSService(
          estimatesApiMock,
          opfsServiceMock,
          quantityTakeoffService,
          featureFlagsApiMock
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
      const quantityTakeoffOPFSService = new QuantityTakeoffOPFSService(
        estimatesApiMock,
        opfsServiceMock,
        quantityTakeoffService,
        disabledFeatureFlagsMock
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
      const quantityTakeoffOPFSService = new QuantityTakeoffOPFSService(
        estimatesApiMock,
        opfsServiceMock,
        quantityTakeoffService,
        testFeatureFlagsMock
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

  describe('downloadConnectModels', () => {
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

    beforeEach(() => {
      // Mock fetch globally
      global.fetch = jest.fn();
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should return true when no models provided', (done) => {
      quantityTakeoffOPFSService.downloadConnectModels([]).subscribe({
        next: (result) => {
          expect(result).toBe(true);
          done();
        },
        error: done.fail,
      });
    });

    it('should skip download for existing models and return true', (done) => {
      // Arrange: both models already exist
      opfsServiceMock.connectFileExists
        .mockResolvedValueOnce(true) // model-1 exists
        .mockResolvedValueOnce(true); // model-2 exists

      // Act
      quantityTakeoffOPFSService.downloadConnectModels(mockModels).subscribe({
        next: (result) => {
          // Assert
          expect(result).toBe(true);
          expect(opfsServiceMock.connectFileExists).toHaveBeenCalledTimes(2);
          expect(opfsServiceMock.connectFileExists).toHaveBeenCalledWith('model-1', 'version-model-1');
          expect(opfsServiceMock.connectFileExists).toHaveBeenCalledWith('model-2', 'version-model-2');
          expect(global.fetch).not.toHaveBeenCalled();
          expect(opfsServiceMock.saveConnectFileData).not.toHaveBeenCalled();
          done();
        },
        error: done.fail,
      });
    });

    it('should download and save new models that do not exist', (done) => {
      // Arrange: models don't exist, need to download
      const mockModelData1 = [{ id: 'item-1', parentId: null }];
      const mockModelData2 = [{ id: 'item-2', parentId: null }];

      opfsServiceMock.connectFileExists
        .mockResolvedValueOnce(false) // model-1 doesn't exist
        .mockResolvedValueOnce(false); // model-2 doesn't exist

      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: jest.fn().mockResolvedValue(mockModelData1),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: jest.fn().mockResolvedValue(mockModelData2),
        });

      opfsServiceMock.saveConnectFileData.mockResolvedValueOnce(true).mockResolvedValueOnce(true);

      // Act
      quantityTakeoffOPFSService.downloadConnectModels(mockModels).subscribe({
        next: (result) => {
          // Assert
          expect(result).toBe(true);
          expect(opfsServiceMock.connectFileExists).toHaveBeenCalledTimes(2);
          expect(global.fetch).toHaveBeenCalledTimes(2);
          expect(global.fetch).toHaveBeenCalledWith('https://example.com/model1.json');
          expect(global.fetch).toHaveBeenCalledWith('https://example.com/model2.json');
          expect(opfsServiceMock.saveConnectFileData).toHaveBeenCalledTimes(2);
          expect(opfsServiceMock.saveConnectFileData).toHaveBeenCalledWith(
            'model-1',
            'version-model-1',
            mockModelData1
          );
          expect(opfsServiceMock.saveConnectFileData).toHaveBeenCalledWith(
            'model-2',
            'version-model-2',
            mockModelData2
          );
          done();
        },
        error: done.fail,
      });
    });

    it('should handle mixed scenario: skip existing, download new', (done) => {
      // Arrange: model-1 exists, model-2 needs download
      const mockModelData2 = [{ id: 'item-2', parentId: null }];

      opfsServiceMock.connectFileExists
        .mockResolvedValueOnce(true) // model-1 exists
        .mockResolvedValueOnce(false); // model-2 doesn't exist

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: jest.fn().mockResolvedValue(mockModelData2),
      });

      opfsServiceMock.saveConnectFileData.mockResolvedValueOnce(true);

      // Act
      quantityTakeoffOPFSService.downloadConnectModels(mockModels).subscribe({
        next: (result) => {
          // Assert
          expect(result).toBe(true);
          expect(opfsServiceMock.connectFileExists).toHaveBeenCalledTimes(2);
          expect(global.fetch).toHaveBeenCalledTimes(1);
          expect(global.fetch).toHaveBeenCalledWith('https://example.com/model2.json');
          expect(opfsServiceMock.saveConnectFileData).toHaveBeenCalledTimes(1);
          expect(opfsServiceMock.saveConnectFileData).toHaveBeenCalledWith(
            'model-2',
            'version-model-2',
            mockModelData2
          );
          done();
        },
        error: done.fail,
      });
    });

    it('should return false when JSON parsing fails', (done) => {
      // Arrange: model doesn't exist, fetch succeeds, but JSON parsing fails
      opfsServiceMock.connectFileExists.mockResolvedValueOnce(false);

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: jest.fn().mockRejectedValue(new Error('Invalid JSON')),
      });

      // Act
      quantityTakeoffOPFSService.downloadConnectModels([mockModels[0]]).subscribe({
        next: (result) => {
          // Assert
          expect(result).toBe(false);
          expect(opfsServiceMock.saveConnectFileData).not.toHaveBeenCalled();
          done();
        },
        error: done.fail,
      });
    });

    it('should return false when OPFS save operation fails', (done) => {
      // Arrange: model doesn't exist, download succeeds, but save fails
      const mockModelData = [{ id: 'item-1', parentId: null }];

      opfsServiceMock.connectFileExists.mockResolvedValueOnce(false);

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: jest.fn().mockResolvedValue(mockModelData),
      });

      opfsServiceMock.saveConnectFileData.mockResolvedValueOnce(false);

      // Act
      quantityTakeoffOPFSService.downloadConnectModels([mockModels[0]]).subscribe({
        next: (result) => {
          // Assert
          expect(result).toBe(false);
          expect(opfsServiceMock.saveConnectFileData).toHaveBeenCalledWith('model-1', 'version-model-1', mockModelData);
          done();
        },
        error: done.fail,
      });
    });

    it('should handle partial failure: return false when some models fail', (done) => {
      // Arrange: model-1 succeeds, model-2 fails
      const mockModelData1 = [{ id: 'item-1', parentId: null }];

      opfsServiceMock.connectFileExists
        .mockResolvedValueOnce(false) // model-1 doesn't exist
        .mockResolvedValueOnce(false); // model-2 doesn't exist

      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: jest.fn().mockResolvedValue(mockModelData1),
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 500,
        });

      opfsServiceMock.saveConnectFileData.mockResolvedValueOnce(true);

      // Act
      quantityTakeoffOPFSService.downloadConnectModels(mockModels).subscribe({
        next: (result) => {
          // Assert
          expect(result).toBe(false);
          expect(opfsServiceMock.saveConnectFileData).toHaveBeenCalledTimes(1);
          done();
        },
        error: done.fail,
      });
    });
  });

  describe('processConnectFilesData', () => {
    const mockModels: Model3D[] = [
      {
        id: '1',
        activeVersion: {
          connectFileId: mockConnectFileId,
          connectVersionId: 'version-test',
        },
        groupingDefinition: ['Product Name,Product'],
      } as Model3D,
    ];

    beforeEach(() => {
      // Mock worker message handling for data processing
      // @ts-ignore - Simulate worker response
      quantityTakeoffOPFSService['sendToDataProcessor'] = jest.fn().mockImplementation((type, payload) => {
        if (type === DataProcessorMessageType.ProcessConnectFileData) {
          return of({ success: true });
        }
        return of(null);
      });
    });

    it('should process connect files data successfully', (done) => {
      quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe((result) => {
        expect(quantityTakeoffService.getPsetDefinitions).toHaveBeenCalledWith([
          { connectFileId: 'test-connect-file-id', versionId: 'version-test' },
        ]);
        // @ts-ignore - Verify sendToDataProcessor was called
        expect(quantityTakeoffOPFSService['sendToDataProcessor']).toHaveBeenCalledWith(
          DataProcessorMessageType.ProcessConnectFileData,
          expect.any(Object)
        );
        expect(opfsServiceMock.savePSetDefinitions).toHaveBeenCalledWith([]);
        expect(opfsServiceMock.saveChangesets).toHaveBeenCalledWith(mockEstimateId, []);
        expect(opfsServiceMock.saveManualTakeoffData).toHaveBeenCalledWith(mockEstimateId, []);
        expect(opfsServiceMock.saveCustomPropertiesData).toHaveBeenCalledWith(mockEstimateId, []);
        expect(result).toBe(true);
        done();
      });
    });

    it('should fetch custom properties data when custom properties are defined', (done) => {
      // Set custom properties on the facade to trigger the hasCustomProperties branch
      const customPropertiesFacade = TestBed.inject(CustomPropertiesFacade);
      (customPropertiesFacade.customProperties as any) = signal([
        { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: 0 },
      ]);
      const customPropertiesService = TestBed.inject(CustomPropertiesService);
      const mockCustomData = [{ elementId: 'elem-1', propertyValues: { 'cp-001': 42 } }];
      jest.spyOn(customPropertiesService, 'getAllCustomPropertyValuesByEstimate').mockReturnValue(of(mockCustomData));

      quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe((result) => {
        expect(customPropertiesService.getAllCustomPropertyValuesByEstimate).toHaveBeenCalled();
        expect(opfsServiceMock.saveCustomPropertiesData).toHaveBeenCalledWith(mockEstimateId, mockCustomData);
        expect(result).toBe(true);
        done();
      });
    });

    it('should return empty customPropertiesData when getAllCustomPropertyValuesByEstimate fails', (done) => {
      // Arrange
      const error = new Error('Custom properties service failed');
      customPropertiesServiceMock.getAllCustomPropertyValuesByEstimate.mockReturnValue(throwError(() => error));

      jest.spyOn(quantityTakeoffService, 'getPsetDefinitions').mockReturnValue(of([]));
      jest.spyOn(quantityTakeoffService, 'getChangeSetsForEstimate').mockReturnValue(of([]));
      jest.spyOn(quantityTakeoffService, 'getManualTakeoffEntries').mockReturnValue(of([]));

      // Act & Assert
      (quantityTakeoffOPFSService as any).fetchFreshData(true, []).subscribe((result: any) => {
        expect(result.customPropertiesData).toEqual([]);
        done();
      });
    });

    it('should return true when no models provided', (done) => {
      quantityTakeoffOPFSService.processConnectFilesData([]).subscribe((result) => {
        expect(result).toBe(true);
        done();
      });
    });

    it('should successfully process and save empty data from connect files', (done) => {
      // Mock worker to return empty processed data
      // @ts-ignore - Mock sendToDataProcessor
      quantityTakeoffOPFSService['sendToDataProcessor'] = jest.fn().mockReturnValue(of({ success: true }));

      quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe((result) => {
        // Should return true when save operations succeed, even with empty data
        expect(result).toBe(true);
        done();
      });
    });

    it('should process connect files data successfully even when there is an error in loading the change set details for the estimate', (done) => {
      quantityTakeoffService.getChangeSetsForEstimate = jest
        .fn()
        .mockReturnValue(throwError(new Error('Failed to load change sets')));

      quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe((result) => {
        expect(quantityTakeoffService.getPsetDefinitions).toHaveBeenCalledWith([
          { connectFileId: 'test-connect-file-id', versionId: 'version-test' },
        ]);
        // @ts-ignore - Verify sendToDataProcessor was called
        expect(quantityTakeoffOPFSService['sendToDataProcessor']).toHaveBeenCalledWith(
          DataProcessorMessageType.ProcessConnectFileData,
          expect.any(Object)
        );
        expect(opfsServiceMock.savePSetDefinitions).toHaveBeenCalledWith([]);
        expect(opfsServiceMock.saveChangesets).toHaveBeenCalledWith(mockEstimateId, []);
        expect(opfsServiceMock.saveManualTakeoffData).toHaveBeenCalledWith(mockEstimateId, []);
        expect(result).toBe(true);
        done();
      });
    });

    it('should handle error during save and return false', (done) => {
      jest.clearAllMocks();
      opfsServiceMock.savePSetDefinitions.mockRejectedValueOnce(new Error('Failed to save pset definitions'));

      quantityTakeoffOPFSService['sendToDataProcessor'] = jest.fn().mockReturnValue(of({ success: true }));

      quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe((result) => {
        expect(quantityTakeoffService.getPsetDefinitions).toHaveBeenCalledWith([
          { connectFileId: 'test-connect-file-id', versionId: 'version-test' },
        ]);
        expect(opfsServiceMock.savePSetDefinitions).toHaveBeenCalledWith([]);
        expect(opfsServiceMock.saveChangesets).toHaveBeenCalledWith(mockEstimateId, []);
        expect(opfsServiceMock.saveManualTakeoffData).toHaveBeenCalledWith(mockEstimateId, []);
        expect(result).toBe(false);
        done();
      });
    });

    it('should return false if data worker return false', (done) => {
      jest.clearAllMocks();
      quantityTakeoffOPFSService['sendToDataProcessor'] = jest.fn().mockReturnValue(of({ success: false }));

      quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe((result) => {
        expect(quantityTakeoffService.getPsetDefinitions).toHaveBeenCalledWith([
          { connectFileId: 'test-connect-file-id', versionId: 'version-test' },
        ]);
        // @ts-ignore - Verify sendToDataProcessor was called
        expect(quantityTakeoffOPFSService['sendToDataProcessor']).toHaveBeenCalledWith(
          DataProcessorMessageType.ProcessConnectFileData,
          expect.any(Object)
        );
        expect(opfsServiceMock.savePSetDefinitions).toHaveBeenCalledWith([]);
        expect(opfsServiceMock.saveChangesets).toHaveBeenCalledWith(mockEstimateId, []);
        expect(opfsServiceMock.saveManualTakeoffData).toHaveBeenCalledWith(mockEstimateId, []);
        expect(result).toBe(false);
        done();
      });
    });

    it('should process connect files data successfully even when there is an error loading manual takeoff data', (done) => {
      // Arrange
      const mockModels: Model3D[] = [
        {
          id: '1',
          activeVersion: {
            connectFileId: mockConnectFileId,
            connectVersionId: 'version-test',
          },
          groupingDefinition: ['Product Name,Product'],
        } as Model3D,
      ];

      // Setup mocks for data loading dependencies
      quantityTakeoffService.getPsetDefinitions.mockReturnValue(of([]));
      quantityTakeoffService.getChangeSetsForEstimate.mockReturnValue(of([]));

      // Mock getManualTakeoffEntries to throw an error - this is what we're specifically testing
      quantityTakeoffService.getManualTakeoffEntries.mockReturnValue(
        throwError(() => new Error('Failed to load manual takeoff data'))
      );

      // Mock OPFS save operations to succeed
      opfsServiceMock.saveManualTakeoffData.mockResolvedValue(true);
      opfsServiceMock.savePSetDefinitions.mockResolvedValue(true);
      opfsServiceMock.saveChangesets.mockResolvedValue(true);
      opfsServiceMock.saveProcessingMetadata.mockResolvedValue(true);

      // Mock no existing metadata (triggers reprocessing)
      opfsServiceMock.loadProcessingMetadata.mockResolvedValue(null);

      // Mock cleanup to succeed
      opfsServiceMock.cleanupEstimateDirectory.mockResolvedValue(true);

      // Mock worker to return processed data
      // @ts-ignore - Mock sendToDataProcessor
      quantityTakeoffOPFSService['sendToDataProcessor'] = jest.fn().mockReturnValue(of({ success: true }));

      // Act
      quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe((result) => {
        // Assert
        expect(result).toBe(true);
        expect(quantityTakeoffService.getManualTakeoffEntries).toHaveBeenCalledWith(mockEstimateId);

        // Verify the error was handled gracefully by checking empty array was saved
        expect(opfsServiceMock.saveManualTakeoffData).toHaveBeenCalledWith(mockEstimateId, []);

        // Verify processing continued despite the error
        expect(quantityTakeoffOPFSService['sendToDataProcessor']).toHaveBeenCalledWith(
          DataProcessorMessageType.ProcessConnectFileData,
          expect.any(Object)
        );

        // Verify all other OPFS operations completed
        expect(opfsServiceMock.savePSetDefinitions).toHaveBeenCalledWith([]);
        expect(opfsServiceMock.saveChangesets).toHaveBeenCalledWith(mockEstimateId, []);
        expect(opfsServiceMock.saveProcessingMetadata).toHaveBeenCalled();

        done();
      });
    });

    it('should return empty array when getPsetDefinitions fails', (done) => {
      // Arrange: Mock getPsetDefinitions to throw an error
      quantityTakeoffService.getPsetDefinitions.mockReturnValue(throwError(() => new Error('Network error')));

      // Mock worker
      const workerSpy = jest.fn().mockReturnValue(of({ success: true }));
      // @ts-ignore
      quantityTakeoffOPFSService['sendToDataProcessor'] = workerSpy;

      // Act
      quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe({
        next: (result) => {
          // Assert: Should still succeed with empty psetDefinitions
          expect(result).toBe(true);
          expect(workerSpy).toHaveBeenCalledWith(
            DataProcessorMessageType.ProcessConnectFileData,
            expect.objectContaining({
              modelsList: mockModels,
              estimateId: mockEstimateId,
              isMetricJob: false,
            })
          );
          done();
        },
        error: done.fail,
      });
    });

    it('should return false when cleanupEstimateDirectory fails', (done) => {
      // Arrange: Mock cleanup to fail
      opfsServiceMock.cleanupEstimateDirectory.mockResolvedValue(false);

      // Act
      quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe({
        next: (result) => {
          // Assert: Should return false when cleanup fails
          expect(result).toBe(false);
          expect(opfsServiceMock.cleanupEstimateDirectory).toHaveBeenCalledWith(mockEstimateId);
          // Worker should not be called if cleanup failed
          done();
        },
        error: done.fail,
      });
    });

    it('should return false when metadata saving fails but processing succeeded', (done) => {
      // Arrange: Mock worker to succeed
      const workerSpy = jest.fn().mockReturnValue(of({ success: true }));
      // @ts-ignore
      quantityTakeoffOPFSService['sendToDataProcessor'] = workerSpy;

      // Mock metadata save to fail
      opfsServiceMock.saveProcessingMetadata.mockResolvedValue(false);

      // Spy on console.warn
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      // Act
      quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe({
        next: (result) => {
          // Assert: Should return false if metadata save failed
          expect(result).toBe(false);
          done();
        },
        error: done.fail,
      });
    });

    it('should handle and recover from loadProcessingMetadata throwing an error', (done) => {
      // Arrange: Mock loadProcessingMetadata to throw synchronous error
      opfsServiceMock.loadProcessingMetadata.mockRejectedValue(new Error('OPFS metadata file corrupted'));

      // Spy on console.error to verify error logging (optional)
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      // Act
      quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe({
        next: (result) => {
          // Assert: Should return false instead of crashing
          expect(result).toBe(false);
          expect(opfsServiceMock.loadProcessingMetadata).toHaveBeenCalledWith(mockEstimateId);

          // Clean up spy
          consoleErrorSpy.mockRestore();
          done();
        },
        error: (err) => {
          // Should not reach error handler - catchError should convert to false
          consoleErrorSpy.mockRestore();
          done.fail('Should not throw error, should return false instead');
        },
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

  describe('processDataInWorker', () => {
    it('should log error and return empty items when worker processing fails', (done) => {
      // Arrange: mock sendToDataProcessor to throw
      const error = new Error('Worker failed');
      // @ts-ignore
      quantityTakeoffOPFSService['sendToDataProcessor'] = jest.fn().mockReturnValue(throwError(error));
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      // Act
      // @ts-ignore
      quantityTakeoffOPFSService.processDataWithWorker({}, [], false).subscribe((result) => {
        // Assert
        expect(errorSpy).toHaveBeenCalledWith('Error during worker processing:', error);
        expect(result).toEqual(false);
        errorSpy.mockRestore();
        done();
      });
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

  describe('updateEstimateElementOnItemTypeChange', () => {
    beforeEach(() => {
      // Reset the mocks for each test
      jest.clearAllMocks();
      jest.spyOn(estimatesApiMock, 'selectedEstimateId').mockReturnValue(mockEstimateId);
    });

    it('should return true immediately when no child elements exist for the parent', async () => {
      // Setup test data
      const parentId = 'parent-with-no-children';
      const propertyName = 'itemType';
      const newPropertyValue = 'window';

      // Mock loadEstimateElementsByParentId to return EMPTY array (no elements for this parent)
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of([]));

      // Add spy on opfsService.saveEstimateElementsForParent to verify it's NOT called
      const saveElementsSpy = jest.spyOn(opfsServiceMock, 'saveEstimateElementsForParent');

      // Call the method under test
      const result = await quantityTakeoffOPFSService.updateEstimateElementOnItemTypeChange(
        parentId,
        propertyName,
        newPropertyValue
      );

      // Verify the result is true
      expect(result).toBe(true);

      // Verify loadEstimateElementsByParentId was called
      expect(quantityTakeoffOPFSService.loadEstimateElementsByParentId).toHaveBeenCalled();

      // Verify saveEstimateElementsForParent was NOT called (since there are no children to update)
      expect(saveElementsSpy).not.toHaveBeenCalled();
    });

    it('should update item type for all child elements with matching parentId', async () => {
      // Setup test data
      const parentId = 'parent-123';
      const propertyName = 'itemType';
      const newPropertyValue = 'window';

      // Mock elements data with some children of the parent
      const mockElements = [
        { id: 'e1', parentId, itemType: 'wall' },
        { id: 'e2', parentId, itemType: 'door' },
        { id: 'e3', parentId, itemType: newPropertyValue }, // Already has the new value
      ] as ConnectFileItem[];

      // Mock the loadEstimateElementsByParentId method to return our test data
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of(mockElements));

      // Mock the opfsService.saveEstimateElementsForParent method to indicate success
      opfsServiceMock.saveEstimateElementsForParent.mockResolvedValueOnce(true);

      // Call the method under test
      const result = await quantityTakeoffOPFSService.updateEstimateElementOnItemTypeChange(
        parentId,
        propertyName,
        newPropertyValue
      );

      // Verify the result
      expect(result).toBe(true);

      // Verify loadEstimateElementsByParentId was called
      expect(quantityTakeoffOPFSService.loadEstimateElementsByParentId).toHaveBeenCalled();

      // Verify saveEstimateElementsForParent was called with updated elements
      expect(opfsServiceMock.saveEstimateElementsForParent).toHaveBeenCalledWith(
        mockEstimateId,
        parentId,
        expect.arrayContaining([
          expect.objectContaining({ id: 'e1', itemType: newPropertyValue }),
          expect.objectContaining({ id: 'e2', itemType: newPropertyValue }),
          expect.objectContaining({ id: 'e3', itemType: newPropertyValue }),
        ])
      );
    });

    it('should return false and log error when loadEstimateElementsByParentId fails', async () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation();

      // Mock loadEstimateElementsByParentId to throw an error
      jest
        .spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId')
        .mockReturnValue(throwError(() => new Error('Failed to load elements')));

      // Call the method under test
      const result = await quantityTakeoffOPFSService.updateEstimateElementOnItemTypeChange(
        'any-parent',
        'itemType',
        'door'
      );

      // Verify the result is false
      expect(result).toBe(false);

      // Verify error was logged
      expect(errorSpy).toHaveBeenCalledWith('Error applying parent item type to child elements:', expect.any(Error));
    });

    it('should return false and log error when saveEstimateElements fails', async () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation();

      // Setup test data
      const parentId = 'parent-123';
      const propertyName = 'itemType';
      const newPropertyValue = 'window';

      // Mock elements data
      const mockElements = [{ id: 'e1', parentId, itemType: 'wall' }] as ConnectFileItem[];

      // Mock methods
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of(mockElements));

      // Mock saveEstimateElementsForParent to fail
      opfsServiceMock.saveEstimateElementsForParent.mockRejectedValueOnce(new Error('Failed to save elements'));

      // Call the method under test
      const result = await quantityTakeoffOPFSService.updateEstimateElementOnItemTypeChange(
        parentId,
        propertyName,
        newPropertyValue
      );

      // Verify the result is false
      expect(result).toBe(false);

      // Verify error was logged
      expect(errorSpy).toHaveBeenCalledWith('Error applying parent item type to child elements:', expect.any(Error));
    });

    it('should return true when all child elements already have the specified value', async () => {
      // Setup test data
      const parentId = 'parent-with-updated-children';
      const propertyName = 'itemType';
      const propertyValue = 'window'; // All children already have this value

      // Mock elements where all children already have the target value
      const mockElements = [
        { id: 'e1', parentId, itemType: propertyValue },
        { id: 'e2', parentId, itemType: propertyValue },
      ] as ConnectFileItem[];

      // Mock the loadEstimateElementsByParentId method to return our test data
      jest.spyOn(quantityTakeoffOPFSService, 'loadEstimateElementsByParentId').mockReturnValue(of(mockElements));

      // Add spy on opfsService.saveEstimateElementsForParent to verify it's NOT called
      const saveElementsSpy = jest.spyOn(opfsServiceMock, 'saveEstimateElementsForParent');

      // Call the method under test
      const result = await quantityTakeoffOPFSService.updateEstimateElementOnItemTypeChange(
        parentId,
        propertyName,
        propertyValue
      );

      // Verify the result is true
      expect(result).toBe(true);

      // Verify loadEstimateElementsByParentId was called
      expect(quantityTakeoffOPFSService.loadEstimateElementsByParentId).toHaveBeenCalled();

      // Verify saveEstimateElementsForParent was NOT called (since no elements needed updating)
      expect(saveElementsSpy).not.toHaveBeenCalled();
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
        expect(opfsServiceMock['addTakeoffItem']).not.toHaveBeenCalled();
        expect(opfsServiceMock['addTakeoffElement']).not.toHaveBeenCalled();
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

  describe('shouldReprocess', () => {
    const mockModels: Model3D[] = [
      {
        id: '1',
        activeVersion: {
          connectFileId: 'model-1',
          connectVersionId: 'version-model-1',
        },
        groupingDefinition: ['Product Name,Product'],
      } as Model3D,
    ];

    beforeEach(() => {
      jest.spyOn(console, 'log').mockImplementation();

      // ✅ REQUIRED: Mock data fetching to return consistent data
      // These are needed by calculateDataChecksums() to compute current state
      quantityTakeoffService.getPsetDefinitions.mockReturnValue(of([]));
      quantityTakeoffService.getChangeSetsForEstimate.mockReturnValue(of([]));
      quantityTakeoffService.getManualTakeoffEntries.mockReturnValue(of([]));

      // ✅ REQUIRED: Mock the cleanup step to succeed
      // Called when shouldReprocess() returns true
      opfsServiceMock.cleanupEstimateDirectory.mockResolvedValue(true);

      // ✅ REQUIRED: Mock OPFS save operations
      // These run before worker processing starts
      opfsServiceMock.saveManualTakeoffData.mockResolvedValue(true);
      opfsServiceMock.savePSetDefinitions.mockResolvedValue(true);
      opfsServiceMock.saveChangesets.mockResolvedValue(true);
      opfsServiceMock.saveProcessingMetadata.mockResolvedValue(true);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    describe('reprocessing decision logic', () => {
      it('should trigger reprocessing when no existing metadata (first-time)', (done) => {
        // Arrange: No metadata exists
        opfsServiceMock.loadProcessingMetadata.mockResolvedValueOnce(null);

        // Mock worker to track if it was called (reprocessing happened)
        const workerSpy = jest.fn().mockReturnValue(of({ success: true }));
        // @ts-ignore - Access private method for testing
        quantityTakeoffOPFSService['sendToDataProcessor'] = workerSpy;

        // Act
        quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe({
          next: (result) => {
            // Assert
            expect(result).toBe(true);
            expect(opfsServiceMock.cleanupEstimateDirectory).toHaveBeenCalled();
            expect(workerSpy).toHaveBeenCalled(); // ✅ Reprocessing triggered
            done();
          },
          error: done.fail,
        });
      });

      it('should process data and save metadata on first run', async () => {
        // Arrange: No metadata exists (first-time processing)
        opfsServiceMock.loadProcessingMetadata.mockResolvedValueOnce(null);

        const workerSpy = jest.fn().mockReturnValue(of({ success: true }));
        // @ts-ignore
        quantityTakeoffOPFSService['sendToDataProcessor'] = workerSpy;

        // Act
        const result = await firstValueFrom(quantityTakeoffOPFSService.processConnectFilesData(mockModels));

        // Assert
        expect(result).toBe(true);

        // Verify processing occurred
        expect(opfsServiceMock.cleanupEstimateDirectory).toHaveBeenCalled();
        expect(workerSpy).toHaveBeenCalled();

        // Verify metadata was saved with checksums
        expect(opfsServiceMock.saveProcessingMetadata).toHaveBeenCalled();
        const savedMetadataCall = opfsServiceMock.saveProcessingMetadata.mock.calls[0];
        const savedMetadata = savedMetadataCall[1] as ProcessingMetadata;

        expect(savedMetadata).toMatchObject({
          lastProcessedTimestamp: expect.any(Number),
          changeSetChecksum: expect.any(String),
          manualTakeoffChecksum: expect.any(String),
          modelChecksums: expect.objectContaining({
            '1': expect.any(String),
          }),
        });
      });

      it('should skip reprocessing in processConnectFilesData when checksums match', (done) => {
        // Arrange
        const mockModels: Model3D[] = [
          {
            id: '1',
            activeVersion: {
              connectFileId: mockConnectFileId,
              connectVersionId: 'version-test',
            },
            groupingDefinition: ['Product Name,Product'],
          } as Model3D,
        ];

        // Mock data-fetching to return empty data
        quantityTakeoffService.getPsetDefinitions.mockReturnValue(of([]));
        quantityTakeoffService.getChangeSetsForEstimate.mockReturnValue(of([]));
        quantityTakeoffService.getManualTakeoffEntries.mockReturnValue(of([]));

        // Spy on shouldReprocess to return false (checksums match)
        // @ts-ignore
        jest.spyOn(quantityTakeoffOPFSService as any, 'shouldReprocess').mockReturnValue(false);

        // Mock metadata exists (so it reaches the comparison)
        opfsServiceMock.loadProcessingMetadata.mockResolvedValue({
          lastProcessedTimestamp: Date.now(),
          changeSetChecksum: 'match',
          manualTakeoffChecksum: 'match',
          modelChecksums: {},
        });

        // Act
        quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe((result) => {
          // Assert - fast path taken
          expect(result).toBe(true);
          expect(opfsServiceMock.cleanupEstimateDirectory).not.toHaveBeenCalled();
          expect(opfsServiceMock.saveManualTakeoffData).not.toHaveBeenCalled();
          expect(opfsServiceMock.savePSetDefinitions).not.toHaveBeenCalled();
          expect(opfsServiceMock.saveChangesets).not.toHaveBeenCalled();
          expect(opfsServiceMock.saveProcessingMetadata).not.toHaveBeenCalled();
          done();
        });
      });

      // Direct unit tests for shouldReprocess method
      describe('shouldReprocess method', () => {
        it('should return true when existingMetadata is null', () => {
          const currentChecksums = {
            changeSetChecksum: 'abc',
            manualTakeoffChecksum: 'def',
            modelChecksums: { 'model-1': 'ghi' },
          };

          // @ts-ignore - Test private method
          const result = quantityTakeoffOPFSService['shouldReprocess'](null, currentChecksums);

          expect(result).toBe(true);
        });

        it('should return true when changeSetChecksum differs', () => {
          const existingMetadata: ProcessingMetadata = {
            lastProcessedTimestamp: Date.now(),
            changeSetChecksum: 'OLD',
            manualTakeoffChecksum: 'same',
            modelChecksums: { 'model-1': 'same' },
          };

          const currentChecksums = {
            changeSetChecksum: 'NEW', // Different!
            manualTakeoffChecksum: 'same',
            modelChecksums: { 'model-1': 'same' },
          };

          // @ts-ignore - Test private method
          const result = quantityTakeoffOPFSService['shouldReprocess'](existingMetadata, currentChecksums);

          expect(result).toBe(true);
        });

        it('should return true when manualTakeoffChecksum differs', () => {
          const existingMetadata: ProcessingMetadata = {
            lastProcessedTimestamp: Date.now(),
            changeSetChecksum: 'same',
            manualTakeoffChecksum: 'OLD',
            modelChecksums: { 'model-1': 'same' },
          };

          const currentChecksums = {
            changeSetChecksum: 'same',
            manualTakeoffChecksum: 'NEW', // Different!
            modelChecksums: { 'model-1': 'same' },
          };

          // @ts-ignore - Test private method
          const result = quantityTakeoffOPFSService['shouldReprocess'](existingMetadata, currentChecksums);

          expect(result).toBe(true);
        });

        it('should return true when modelChecksums differ', () => {
          const existingMetadata: ProcessingMetadata = {
            lastProcessedTimestamp: Date.now(),
            changeSetChecksum: 'same',
            manualTakeoffChecksum: 'same',
            modelChecksums: { 'model-1': 'OLD' },
          };

          const currentChecksums = {
            changeSetChecksum: 'same',
            manualTakeoffChecksum: 'same',
            modelChecksums: { 'model-1': 'NEW' }, // Different!
          };

          // @ts-ignore - Test private method
          const result = quantityTakeoffOPFSService['shouldReprocess'](existingMetadata, currentChecksums);

          expect(result).toBe(true);
        });

        it('should return false when all checksums match', () => {
          const existingMetadata: ProcessingMetadata = {
            lastProcessedTimestamp: Date.now(),
            changeSetChecksum: 'same',
            manualTakeoffChecksum: 'same',
            modelChecksums: { 'model-1': 'same' },
          };

          const currentChecksums = {
            changeSetChecksum: 'same',
            manualTakeoffChecksum: 'same',
            modelChecksums: { 'model-1': 'same' },
          };

          // @ts-ignore - Test private method
          const result = quantityTakeoffOPFSService['shouldReprocess'](existingMetadata, currentChecksums);

          expect(result).toBe(false);
        });

        it('should return true when customPropertiesChecksum differs', () => {
          const existingMetadata: ProcessingMetadata = {
            lastProcessedTimestamp: Date.now(),
            changeSetChecksum: 'same',
            manualTakeoffChecksum: 'same',
            modelChecksums: { 'model-1': 'same' },
            customPropertiesChecksum: 'OLD',
          };

          const currentChecksums = {
            changeSetChecksum: 'same',
            manualTakeoffChecksum: 'same',
            modelChecksums: { 'model-1': 'same' },
            customPropertiesChecksum: 'NEW', // Different!
          };

          // @ts-ignore - Test private method
          const result = quantityTakeoffOPFSService['shouldReprocess'](existingMetadata, currentChecksums);

          expect(result).toBe(true);
        });
      });

      describe('should trigger reprocessing when checksums differ', () => {
        it('should trigger reprocessing when changeset checksum differs', (done) => {
          // Arrange: Setup metadata with old changeset checksum
          const existingMetadata: ProcessingMetadata = {
            lastProcessedTimestamp: Date.now(),
            changeSetChecksum: 'OLD-CHANGESET-CHECKSUM',
            manualTakeoffChecksum: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
            modelChecksums: { 'model-1': expect.any(String) },
          };

          opfsServiceMock.loadProcessingMetadata.mockResolvedValueOnce(existingMetadata);

          // Mock to return NEW changeset data (will produce different checksum)
          jest.clearAllMocks();
          quantityTakeoffService.getPsetDefinitions.mockReturnValue(of([]));
          quantityTakeoffService.getChangeSetsForEstimate.mockReturnValue(
            of([
              {
                id: 'new-changeset',
                name: 'Test',
                estimateId: mockEstimateId, // Add required property
              } as ChangeSetDetails,
            ])
          );
          quantityTakeoffService.getManualTakeoffEntries.mockReturnValue(of([]));

          // Mock worker
          const workerSpy = jest.fn().mockReturnValue(of({ success: true }));
          // @ts-ignore
          quantityTakeoffOPFSService['sendToDataProcessor'] = workerSpy;

          // Act
          quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe({
            next: (result) => {
              // Assert
              expect(result).toBe(true);
              expect(opfsServiceMock.cleanupEstimateDirectory).toHaveBeenCalled();
              expect(workerSpy).toHaveBeenCalled();
              done();
            },
            error: done.fail,
          });
        });

        it('should trigger reprocessing when manual takeoff checksum differs', (done) => {
          // First, we need to compute what the empty changeset checksum will be
          // by calling the actual function or using a known value
          const emptyArrayChecksum = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

          // Arrange: Setup metadata where changeset matches but manual differs
          const existingMetadata: ProcessingMetadata = {
            lastProcessedTimestamp: Date.now(),
            changeSetChecksum: emptyArrayChecksum, // Will match (empty changesets)
            manualTakeoffChecksum: 'OLD-MANUAL-CHECKSUM', // Will differ
            modelChecksums: { 'model-1': expect.any(String) },
          };

          opfsServiceMock.loadProcessingMetadata.mockResolvedValueOnce(existingMetadata);

          // Mock to return empty changesets (matches stored) but NEW manual data (differs)
          jest.clearAllMocks();
          quantityTakeoffService.getPsetDefinitions.mockReturnValue(of([]));
          quantityTakeoffService.getChangeSetsForEstimate.mockReturnValue(of([])); // Empty = matches
          quantityTakeoffService.getManualTakeoffEntries.mockReturnValue(
            of([{ id: 'manual-1', itemType: 'test' } as ConnectFileItem]) // Non-empty = differs
          );

          // Mock worker
          const workerSpy = jest.fn().mockReturnValue(of({ success: true }));
          // @ts-ignore
          quantityTakeoffOPFSService['sendToDataProcessor'] = workerSpy;

          // Act
          quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe({
            next: (result) => {
              // Assert
              expect(result).toBe(true);
              expect(opfsServiceMock.cleanupEstimateDirectory).toHaveBeenCalled();
              expect(workerSpy).toHaveBeenCalled();
              done();
            },
            error: done.fail,
          });
        });

        it('should trigger reprocessing when model configuration differs', (done) => {
          const emptyArrayChecksum = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

          // Arrange: Setup metadata where both data checksums match but model config differs
          const existingMetadata: ProcessingMetadata = {
            lastProcessedTimestamp: Date.now(),
            changeSetChecksum: emptyArrayChecksum, // Will match
            manualTakeoffChecksum: emptyArrayChecksum, // Will match
            modelChecksums: {
              'model-1': 'OLD-MODEL-CONFIG-CHECKSUM', // Different model configuration
            },
          };

          opfsServiceMock.loadProcessingMetadata.mockResolvedValueOnce(existingMetadata);

          // Mock to return empty data for both (matches stored checksums)
          jest.clearAllMocks();
          quantityTakeoffService.getPsetDefinitions.mockReturnValue(of([]));
          quantityTakeoffService.getChangeSetsForEstimate.mockReturnValue(of([]));
          quantityTakeoffService.getManualTakeoffEntries.mockReturnValue(of([]));

          // The mockModels has a different configuration than what's in stored metadata
          // This will cause the model checksum to differ

          // Mock worker
          const workerSpy = jest.fn().mockReturnValue(of({ success: true }));
          // @ts-ignore
          quantityTakeoffOPFSService['sendToDataProcessor'] = workerSpy;

          // Act
          quantityTakeoffOPFSService.processConnectFilesData(mockModels).subscribe({
            next: (result) => {
              // Assert
              expect(result).toBe(true);
              expect(opfsServiceMock.cleanupEstimateDirectory).toHaveBeenCalled();
              expect(workerSpy).toHaveBeenCalled();
              done();
            },
            error: done.fail,
          });
        });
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
});
// Helper to create a mock Signal that satisfies Angular's interface requirements
function createMockSignal<T>(value: T): Signal<T> {
  // Create a function that returns the value
  const signal = () => value;

  // Add the SIGNAL symbol property that Angular checks for
  Object.defineProperty(signal, Symbol.for('SIGNAL'), {
    value: {},
    enumerable: false,
  });

  // Cast to Signal<T> to satisfy TypeScript
  return signal as Signal<T>;
}
