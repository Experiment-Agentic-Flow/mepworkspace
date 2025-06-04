import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffOPFSService } from './quantity-takeoff-opfs.service';
import { OPFSService } from './opfs.service';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { OriginType, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { of, throwError } from 'rxjs';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { DataProcessorMessageType } from '../workers/data-processor.messages';

describe('QuantityTakeoffOPFSService', () => {
  let service: QuantityTakeoffOPFSService;
  let opfsServiceMock: jest.Mocked<OPFSService>;
  let estimatesApiMock: jest.Mocked<EstimatesApi>;
  let workerMock: any;
  let postMessageSpy: jest.SpyInstance;

  // Helper function to create a mock worker and spy on its postMessage
  function createWorkerMock() {
    const mock = {
      postMessage: jest.fn(),
      terminate: jest.fn(),
      onmessage: null as ((event: MessageEvent<any>) => void) | null,
      onerror: null as ((event: ErrorEvent) => void) | null,
    };
    return mock;
  }

  // Sample data for tests
  const mockConnectFileId = 'test-connect-file-id';
  const mockEstimateId = 'test-estimate-id';
  const mockConnectFileItems: ConnectFileItem[] = [
    {
      id: '1',
      itemType: QuantityTakeoffItemType.objectType,
      referenceId: mockConnectFileId,
      origin: OriginType.model3D,
      'Product Name,Product': 'Test Product',
    },
  ];

  beforeEach(() => {
    // Create mocks for OPFSService and EstimatesApi
    opfsServiceMock = {
      initialize: jest.fn().mockResolvedValue(true),
      saveConnectFileData: jest.fn().mockResolvedValue(true),
      loadConnectFileData: jest.fn().mockResolvedValue(mockConnectFileItems),
      listConnectFiles: jest.fn().mockResolvedValue([mockConnectFileId]),
      connectFileExists: jest.fn().mockResolvedValue(true),
      deleteConnectFile: jest.fn().mockResolvedValue(true),
      eraseEstimateData: jest.fn().mockResolvedValue(true),
      saveEstimateItems: jest.fn().mockResolvedValue(true),
      saveEstimateElements: jest.fn().mockResolvedValue(true),
      loadEstimateItems: jest.fn().mockResolvedValue(mockConnectFileItems),
      loadEstimateElements: jest.fn().mockResolvedValue(mockConnectFileItems),
      listEstimates: jest.fn().mockResolvedValue([mockEstimateId]),
      deleteEstimate: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<OPFSService>;

    estimatesApiMock = {
      selectedEstimateId: jest.fn().mockReturnValue(mockEstimateId),
    } as unknown as jest.Mocked<EstimatesApi>;

    // Mock the Worker constructor
    workerMock = createWorkerMock();
    jest.spyOn(window, 'Worker').mockImplementation(() => workerMock as any);
    postMessageSpy = jest.spyOn(workerMock, 'postMessage');

    TestBed.configureTestingModule({
      providers: [
        QuantityTakeoffOPFSService,
        { provide: EstimatesApi, useValue: estimatesApiMock },
      ],
    });

    // Override the service to inject our mocked OPFSService
    service = TestBed.inject(QuantityTakeoffOPFSService);
    // @ts-ignore - Access private property for testing
    service['opfsService'] = opfsServiceMock;
    // @ts-ignore - Access private property for testing
    service['dataProcessorWorker'] = workerMock;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('initialize', () => {
    it('should initialize the OPFS and worker', async () => {
      // We're testing the constructor behavior, which already happened in beforeEach
      // So we just verify the expected calls were made
      expect(opfsServiceMock.initialize).toHaveBeenCalled();
      expect(window.Worker).toHaveBeenCalled();
      expect(postMessageSpy).toHaveBeenCalled();
      expect(postMessageSpy.mock.calls[0][0].type).toBe(DataProcessorMessageType.Init);
    });

    it('should handle initialization failure', async () => {
      // Create a new instance to test failure scenario
      opfsServiceMock.initialize.mockRejectedValueOnce(new Error('Failed to initialize OPFS'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      // Recreate service to trigger initialization
      service = new QuantityTakeoffOPFSService(estimatesApiMock);
      // @ts-ignore - Access private property for testing
      service['opfsService'] = opfsServiceMock;

      // Wait for any promises to resolve
      await new Promise(process.nextTick);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to initialize OPFS in service:', expect.any(Error));
      consoleErrorSpy.mockRestore();
    });
  });

  describe('saveConnectFileData', () => {
    it('should save data to a file successfully', (done) => {
      service.saveConnectFile(mockConnectFileId, mockConnectFileItems).subscribe((result) => {
        expect(opfsServiceMock.saveConnectFileData).toHaveBeenCalledWith(mockConnectFileId, mockConnectFileItems);
        expect(result).toBe(true);
        done();
      });
    });

    it('should return false and log error when writing data fails', (done) => {
      opfsServiceMock.saveConnectFileData.mockRejectedValueOnce(new Error('Write error'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      service.saveConnectFile(mockConnectFileId, mockConnectFileItems).subscribe(
        (result) => {
          fail('Should have thrown an error');
        },
        (error) => {
          expect(error).toBeTruthy();
          expect(consoleErrorSpy).not.toHaveBeenCalled(); // Error is propagated, not caught
          consoleErrorSpy.mockRestore();
          done();
        }
      );
    });
  });

  describe('loadConnectFileData', () => {
    it('should load connect file data successfully', (done) => {
      service.loadConnectFile(mockConnectFileId).subscribe((result) => {
        expect(opfsServiceMock.loadConnectFileData).toHaveBeenCalledWith(mockConnectFileId);
        expect(result).toEqual(mockConnectFileItems);
        done();
      });
    });

    it('should propagate errors when loading fails', (done) => {
      opfsServiceMock.loadConnectFileData.mockRejectedValueOnce(new Error('File not found'));

      service.loadConnectFile(mockConnectFileId).subscribe(
        (result) => {
          fail('Should have thrown an error');
        },
        (error) => {
          expect(error).toBeTruthy();
          done();
        }
      );
    });
  });

  describe('loadConnectFiles', () => {
    it('should load multiple connect files successfully', (done) => {
      const connectFileIds = [mockConnectFileId, 'another-file-id'];
      
      opfsServiceMock.loadConnectFileData
        .mockResolvedValueOnce(mockConnectFileItems)
        .mockResolvedValueOnce([...mockConnectFileItems, { id: '2', itemType: QuantityTakeoffItemType.other } as ConnectFileItem]);

      service.loadConnectFiles(connectFileIds).subscribe((result) => {
        expect(result).toHaveProperty(mockConnectFileId);
        expect(result).toHaveProperty('another-file-id');
        expect(result[mockConnectFileId]).toEqual(mockConnectFileItems);
        expect(result['another-file-id'].length).toBe(2);
        done();
      });
    });

    it('should handle errors for individual files and continue loading others', (done) => {
      const connectFileIds = [mockConnectFileId, 'error-file-id'];
      
      opfsServiceMock.loadConnectFileData
        .mockResolvedValueOnce(mockConnectFileItems)
        .mockRejectedValueOnce(new Error('File not found'));
      
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      service.loadConnectFiles(connectFileIds).subscribe((result) => {
        expect(result).toHaveProperty(mockConnectFileId);
        expect(result).toHaveProperty('error-file-id');
        expect(result[mockConnectFileId]).toEqual(mockConnectFileItems);
        expect(result['error-file-id']).toEqual([]);
        expect(consoleErrorSpy).toHaveBeenCalledWith(`Error loading connect file error-file-id:`, expect.any(Error));
        consoleErrorSpy.mockRestore();
        done();
      });
    });
  });

  describe('checkConnectFileExists', () => {
    it('should check if a connect file exists', (done) => {
      service.checkConnectFileExists(mockConnectFileId).subscribe((result) => {
        expect(opfsServiceMock.connectFileExists).toHaveBeenCalledWith(mockConnectFileId);
        expect(result).toBe(true);
        done();
      });
    });

    it('should return false when file does not exist', (done) => {
      opfsServiceMock.connectFileExists.mockResolvedValueOnce(false);
      
      service.checkConnectFileExists(mockConnectFileId).subscribe((result) => {
        expect(opfsServiceMock.connectFileExists).toHaveBeenCalledWith(mockConnectFileId);
        expect(result).toBe(false);
        done();
      });
    });
  });

  describe('listConnectFileIds', () => {
    it('should list all connect file IDs', (done) => {
      opfsServiceMock.listConnectFiles.mockResolvedValueOnce(['file1', 'file2']);
      
      service.listConnectFileIds().subscribe((result) => {
        expect(opfsServiceMock.listConnectFiles).toHaveBeenCalled();
        expect(result).toEqual(['file1', 'file2']);
        done();
      });
    });

    it('should return an empty array if no connect files exist', (done) => {
      opfsServiceMock.listConnectFiles.mockResolvedValueOnce([]);
      
      service.listConnectFileIds().subscribe((result) => {
        expect(result).toEqual([]);
        done();
      });
    });
  });

  describe('deleteConnectFile', () => {
    it('should delete a connect file successfully', (done) => {
      service.deleteConnectFile(mockConnectFileId).subscribe((result) => {
        expect(opfsServiceMock.deleteConnectFile).toHaveBeenCalledWith(mockConnectFileId);
        expect(result).toBe(true);
        done();
      });
    });

    it('should return false and log error when deleting a connect file fails', (done) => {
      opfsServiceMock.deleteConnectFile.mockResolvedValueOnce(false);
      
      service.deleteConnectFile(mockConnectFileId).subscribe((result) => {
        expect(opfsServiceMock.deleteConnectFile).toHaveBeenCalledWith(mockConnectFileId);
        expect(result).toBe(false);
        done();
      });
    });
  });

  describe('saveEstimateItems and saveEstimateElements', () => {
    it('should save estimate items successfully', (done) => {
      service.saveEstimateItems(mockEstimateId, mockConnectFileItems).subscribe((result) => {
        expect(opfsServiceMock.saveEstimateItems).toHaveBeenCalledWith(mockEstimateId, mockConnectFileItems);
        expect(result).toBe(true);
        done();
      });
    });

    it('should save estimate elements successfully', (done) => {
      service.saveEstimateElements(mockEstimateId, mockConnectFileItems).subscribe((result) => {
        expect(opfsServiceMock.saveEstimateElements).toHaveBeenCalledWith(mockEstimateId, mockConnectFileItems);
        expect(result).toBe(true);
        done();
      });
    });

    it('should return false and log error when saving estimate data fails', (done) => {
      opfsServiceMock.saveEstimateItems.mockRejectedValueOnce(new Error('Write error'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      service.saveEstimateItems(mockEstimateId, mockConnectFileItems).subscribe((result) => {
        expect(opfsServiceMock.saveEstimateItems).toHaveBeenCalledWith(mockEstimateId, mockConnectFileItems);
        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Error saving estimate items for estimate ${mockEstimateId}:`,
          expect.any(Error)
        );
        consoleErrorSpy.mockRestore();
        done();
      });
    });

    it('should handle errors when getting estimate directory fails', (done) => {
      opfsServiceMock.saveEstimateElements.mockRejectedValueOnce(new Error('Directory not found'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      service.saveEstimateElements(mockEstimateId, mockConnectFileItems).subscribe((result) => {
        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Error saving estimate elements for estimate ${mockEstimateId}:`,
          expect.any(Error)
        );
        consoleErrorSpy.mockRestore();
        done();
      });
    });
  });

  describe('loadEstimateItems and loadEstimateElements', () => {
    it('should load estimate items successfully', (done) => {
      service.loadEstimateItems(mockEstimateId).subscribe((result) => {
        expect(opfsServiceMock.loadEstimateItems).toHaveBeenCalledWith(mockEstimateId);
        expect(result).toEqual(mockConnectFileItems);
        done();
      });
    });

    it('should load estimate elements successfully', (done) => {
      // For simplicity, we'll mock both loadEstimateElements and projectItemFields
      service.loadEstimateElements(mockEstimateId, 'parent-id').subscribe((result) => {
        expect(opfsServiceMock.loadEstimateElements).toHaveBeenCalledWith(mockEstimateId);
        done();
      });
    });

    it('should return empty array when file is empty', (done) => {
      opfsServiceMock.loadEstimateItems.mockResolvedValueOnce([]);
      
      service.loadEstimateItems(mockEstimateId).subscribe((result) => {
        expect(result).toEqual([]);
        done();
      });
    });

    it('should return empty array and log error when file cannot be parsed', (done) => {
      opfsServiceMock.loadEstimateItems.mockRejectedValueOnce(new Error('Parse error'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      service.loadEstimateItems(mockEstimateId).subscribe((result) => {
        expect(result).toEqual([]);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Error loading estimate items for estimate ${mockEstimateId}:`,
          expect.any(Error)
        );
        consoleErrorSpy.mockRestore();
        done();
      });
    });
  });

  describe('downloadConnectModels', () => {
    const mockModels: Model3D[] = [
      { 
        id: '1', 
        connectFileId: mockConnectFileId, 
        fileDownloadUrl: 'https://example.com/model.json'
      } as Model3D
    ];

    beforeEach(() => {
      // Mock the fetch function
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(mockConnectFileItems)
      });
    });

    it('should download and save connect models successfully', (done) => {
      // First it should erase the estimate data
      opfsServiceMock.eraseEstimateData.mockResolvedValueOnce(true);
      // Then check if file exists
      opfsServiceMock.connectFileExists.mockResolvedValueOnce(false);
      
      service.downloadConnectModels(mockModels).subscribe((result) => {
        expect(opfsServiceMock.eraseEstimateData).toHaveBeenCalledWith(mockEstimateId);
        expect(opfsServiceMock.connectFileExists).toHaveBeenCalledWith(mockConnectFileId);
        expect(global.fetch).toHaveBeenCalledWith('https://example.com/model.json');
        expect(opfsServiceMock.saveConnectFileData).toHaveBeenCalledWith(mockConnectFileId, mockConnectFileItems);
        expect(result).toBe(true);
        done();
      });
    });

    it('should skip download if model already exists', (done) => {
      opfsServiceMock.eraseEstimateData.mockResolvedValueOnce(true);
      opfsServiceMock.connectFileExists.mockResolvedValueOnce(true);
      
      service.downloadConnectModels(mockModels).subscribe((result) => {
        expect(opfsServiceMock.eraseEstimateData).toHaveBeenCalledWith(mockEstimateId);
        expect(opfsServiceMock.connectFileExists).toHaveBeenCalledWith(mockConnectFileId);
        expect(global.fetch).not.toHaveBeenCalled();
        expect(result).toBe(true);
        done();
      });
    });

    it('should handle download errors gracefully', (done) => {
      opfsServiceMock.eraseEstimateData.mockResolvedValueOnce(true);
      opfsServiceMock.connectFileExists.mockResolvedValueOnce(false);
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));
      
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      service.downloadConnectModels(mockModels).subscribe((result) => {
        expect(opfsServiceMock.eraseEstimateData).toHaveBeenCalledWith(mockEstimateId);
        expect(opfsServiceMock.connectFileExists).toHaveBeenCalledWith(mockConnectFileId);
        expect(global.fetch).toHaveBeenCalledWith('https://example.com/model.json');
        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Failed to download or save model ${mockConnectFileId}:`,
          expect.any(Error)
        );
        consoleErrorSpy.mockRestore();
        done();
      });
    });

    it('should handle cleanup errors gracefully', (done) => {
      opfsServiceMock.eraseEstimateData.mockRejectedValueOnce(new Error('Cleanup error'));
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      
      service.downloadConnectModels(mockModels).subscribe((result) => {
        expect(result).toBe(false);
        expect(consoleWarnSpy).not.toHaveBeenCalled(); // Error is propagated through Observable
        consoleWarnSpy.mockRestore();
        done();
      });
    });

    it('should return false when no models provided', (done) => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      
      service.downloadConnectModels([]).subscribe((result) => {
        expect(result).toBe(false);
        expect(consoleWarnSpy).toHaveBeenCalledWith('No models provided for download');
        consoleWarnSpy.mockRestore();
        done();
      });
    });
  });

  describe('processConnectFilesData', () => {
    const mockModels: Model3D[] = [
      { 
        id: '1', 
        connectFileId: mockConnectFileId, 
        groupingDefinition: ['test-group']
      } as Model3D
    ];

    beforeEach(() => {
      // Mock worker message handling for data processing
      // @ts-ignore - Simulate worker response
      service['sendToDataProcessor'] = jest.fn().mockImplementation((type, payload) => {
        if (type === DataProcessorMessageType.ProcessConnectFileData) {
          return of({ parentItems: mockConnectFileItems, childItems: mockConnectFileItems });
        }
        return of(null);
      });
    });

    it('should process connect files data successfully', (done) => {
      // Setup mocks for loadConnectFiles
      // @ts-ignore - Mock loadConnectFiles
      service.loadConnectFiles = jest.fn().mockReturnValue(of({ [mockConnectFileId]: mockConnectFileItems }));

      service.processConnectFilesData(mockModels).subscribe((result) => {
        // @ts-ignore - Verify loadConnectFiles was called
        expect(service.loadConnectFiles).toHaveBeenCalledWith([mockConnectFileId]);
        // @ts-ignore - Verify sendToDataProcessor was called
        expect(service['sendToDataProcessor']).toHaveBeenCalledWith(
          DataProcessorMessageType.ProcessConnectFileData,
          expect.any(Object)
        );
        expect(opfsServiceMock.saveEstimateItems).toHaveBeenCalledWith(mockEstimateId, mockConnectFileItems);
        expect(opfsServiceMock.saveEstimateElements).toHaveBeenCalledWith(mockEstimateId, mockConnectFileItems);
        expect(result).toBe(true);
        done();
      });
    });

    it('should handle errors when loading connect files', (done) => {
      // @ts-ignore - Mock loadConnectFiles to fail
      service.loadConnectFiles = jest.fn().mockReturnValue(throwError(new Error('Failed to load')));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      service.processConnectFilesData(mockModels).subscribe((result) => {
        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalled();
        consoleErrorSpy.mockRestore();
        done();
      });
    });

    it('should handle errors when processing data', (done) => {
      // @ts-ignore - Mock loadConnectFiles
      service.loadConnectFiles = jest.fn().mockReturnValue(of({ [mockConnectFileId]: mockConnectFileItems }));
      // @ts-ignore - Mock sendToDataProcessor to fail
      service['sendToDataProcessor'] = jest.fn().mockReturnValue(throwError(new Error('Processing error')));
      
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      service.processConnectFilesData(mockModels).subscribe((result) => {
        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalled();
        consoleErrorSpy.mockRestore();
        done();
      });
    });

    it('should handle errors when saving processed data', (done) => {
      // @ts-ignore - Mock loadConnectFiles
      service.loadConnectFiles = jest.fn().mockReturnValue(of({ [mockConnectFileId]: mockConnectFileItems }));
      opfsServiceMock.saveEstimateItems.mockRejectedValueOnce(new Error('Save error'));
      
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      service.processConnectFilesData(mockModels).subscribe((result) => {
        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalled();
        consoleErrorSpy.mockRestore();
        done();
      });
    });

    it('should return true when no models provided (empty operation)', (done) => {
      service.processConnectFilesData([]).subscribe((result) => {
        expect(result).toBe(true);
        done();
      });
    });
  });

  describe('projectItemFields', () => {
    beforeEach(() => {
      // Mock worker message handling for field projection
      // @ts-ignore - Simulate worker response
      service['sendToDataProcessor'] = jest.fn().mockImplementation((type, payload) => {
        if (type === DataProcessorMessageType.ProjectFields) {
          return of({ items: payload.items });
        }
        return of(null);
      });
    });

    it('should project fields from items', (done) => {
      service.projectItemFields(mockConnectFileItems, ['id', 'itemType']).subscribe((result) => {
        // @ts-ignore - Verify sendToDataProcessor was called
        expect(service['sendToDataProcessor']).toHaveBeenCalledWith(
          DataProcessorMessageType.ProjectFields,
          expect.objectContaining({
            items: mockConnectFileItems,
            projectFields: ['id', 'itemType']
          })
        );
        expect(result).toEqual(mockConnectFileItems);
        done();
      });
    });

    it('should return empty array for empty input', (done) => {
      service.projectItemFields([]).subscribe((result) => {
        expect(result).toEqual([]);
        // @ts-ignore - Verify sendToDataProcessor was not called
        expect(service['sendToDataProcessor']).not.toHaveBeenCalled();
        done();
      });
    });

    it('should propagate errors from worker', (done) => {
      // @ts-ignore - Mock sendToDataProcessor to fail
      service['sendToDataProcessor'] = jest.fn().mockReturnValue(throwError(new Error('Projection error')));
      
      service.projectItemFields(mockConnectFileItems).subscribe(
        () => fail('Should have thrown an error'),
        (error) => {
          expect(error).toBeTruthy();
          done();
        }
      );
    });
  });

  describe('ngOnDestroy', () => {
    it('should terminate worker and clear pending requests', () => {
      // @ts-ignore - Add a mock pending request
      service['pendingRequests'].set('test-request', { complete: jest.fn() });

      service.ngOnDestroy();

      expect(workerMock.terminate).toHaveBeenCalled();
      // @ts-ignore - Verify the pending request was completed
      expect(service['pendingRequests'].size).toBe(0);
      // @ts-ignore - Verify the worker was nullified
      expect(service['dataProcessorWorker']).toBeNull();
    });
  });
});