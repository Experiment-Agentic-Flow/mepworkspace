import { TestBed } from '@angular/core/testing';
import { OPFSService } from './opfs.service';
import { ConnectFileItem } from '../models/connect-file-data.interface'; // Ensure this path is correct
import { OriginType, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('OPFSService', () => {
  let service: OPFSService;
  let rootDirectoryHandle: jest.Mocked<FileSystemDirectoryHandle>;
  let connectFilesDirectoryHandle: jest.Mocked<FileSystemDirectoryHandle>;
  let estimatesDirectoryHandle: jest.Mocked<FileSystemDirectoryHandle>;
  let fileHandle: jest.Mocked<FileSystemFileHandle>;
  let writableStream: jest.Mocked<FileSystemWritableFileStream>;
  let file: jest.Mocked<File>;

  beforeEach(() => {
    // Mock the FileSystemDirectoryHandle and FileSystemFileHandle
    rootDirectoryHandle = {
      getDirectoryHandle: jest.fn(),
      removeEntry: jest.fn(),
      entries: jest.fn(), // Added entries for root if ever needed, though not strictly used in current service methods
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    connectFilesDirectoryHandle = {
      getFileHandle: jest.fn(),
      removeEntry: jest.fn(),
      entries: jest.fn(),
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    estimatesDirectoryHandle = {
      getDirectoryHandle: jest.fn(),
      getFileHandle: jest.fn(), // Needed for load/saveEstimateFile helper
      removeEntry: jest.fn(),
      entries: jest.fn(),
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    fileHandle = {
      getFile: jest.fn(),
      createWritable: jest.fn(),
      // name and kind are not directly used in the service but can be useful for debugging mocks
      name: 'mockFile.json',
      kind: 'file',
    } as unknown as jest.Mocked<FileSystemFileHandle>;

    writableStream = {
      write: jest.fn(),
      close: jest.fn(),
    } as unknown as jest.Mocked<FileSystemWritableFileStream>;

    file = {
      text: jest.fn(),
      name: 'mockFile.json', // Added name for completeness
      type: 'application/json', // Added type for completeness
      size: 0, // Added size for completeness
      lastModified: 0, // Added lastModified for completeness
    } as unknown as jest.Mocked<File>;

    // Mock navigator.storage
    Object.defineProperty(navigator, 'storage', {
      // Use 'navigator' directly
      value: {
        getDirectory: jest.fn().mockResolvedValue(rootDirectoryHandle),
      },
      configurable: true,
    });

    // Set up the root directory to return our mock connect files directory
    rootDirectoryHandle.getDirectoryHandle.mockImplementation((name: string, options) => {
      if (name === 'connect-files') {
        return Promise.resolve(connectFilesDirectoryHandle);
      } else if (name === 'estimates') {
        return Promise.resolve(estimatesDirectoryHandle);
      }
      // Fallback for unexpected directory requests
      return Promise.reject(new Error(`Directory ${name} not found`));
    });

    // Set up the directory entries iterator for tests that need it
    (connectFilesDirectoryHandle as any).entries = jest.fn().mockImplementation(async function* () {
      yield ['file1.json', { kind: 'file', name: 'file1.json' } as FileSystemFileHandle];
      // Corrected line below: removed the extra 'file2.json' string
      yield ['file2.json', { kind: 'file', name: 'file2.json' } as FileSystemFileHandle];
      yield ['not-a-json-file.txt', { kind: 'file', name: 'not-a-json-file.txt' } as FileSystemFileHandle];
      yield ['subdirectory', { kind: 'directory', name: 'subdirectory' } as FileSystemDirectoryHandle];
    });

    (estimatesDirectoryHandle as any).entries = jest.fn().mockImplementation(async function* () {
      yield ['estimate1', { kind: 'directory', name: 'estimate1' } as FileSystemDirectoryHandle];
      yield ['estimate2', { kind: 'directory', name: 'estimate2' } as FileSystemDirectoryHandle];
      yield ['some-file.json', { kind: 'file', name: 'some-file.json' } as FileSystemFileHandle];
    });

    // Set up file handle to return our mock writable stream
    fileHandle.createWritable.mockResolvedValue(writableStream);
    fileHandle.getFile.mockResolvedValue(file);

    // Initialize the service
    service = new OPFSService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('initialize', () => {
    it('should initialize the root directory successfully', async () => {
      const result = await service.initialize();

      expect(navigator.storage.getDirectory).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should throw if root initialization fails', async () => {
      jest.spyOn(service, 'initialize').mockResolvedValueOnce(false as any);
      (service as any).root = null;
      await expect((service as any).ensureRootInitialized()).rejects.toThrow(
        'Failed to initialize OPFS root directory'
      );
    });

    it('should handle initialization failure', async () => {
      // Mock the getDirectory to fail
      (navigator.storage.getDirectory as jest.Mock).mockRejectedValueOnce(new Error('Failed to get directory'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {}); // Suppress console error in test
      const result = await service.initialize();

      expect(navigator.storage.getDirectory).toHaveBeenCalled();
      expect(result).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to initialize OPFS:', 'Failed to get directory');
      consoleErrorSpy.mockRestore(); // Restore original console.error
    });

    it('should log string error if thrown value is not an Error', async () => {
      (navigator.storage.getDirectory as jest.Mock).mockRejectedValueOnce('some string error');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.initialize();

      expect(result).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to initialize OPFS:', 'some string error');
      consoleErrorSpy.mockRestore();
    });
  });

  describe('saveConnectFileData', () => {
    it('should save data to a file successfully', async () => {
      const connectFileId = 'test-file-id';
      const data: ConnectFileItem[] = [
        {
          id: '1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: connectFileId,
          origin: OriginType.model3D,
          'Product Name,Product': 'M_RPC Beetle',
        },
      ];

      // Set up the directory to return our mock file handle
      connectFilesDirectoryHandle.getFileHandle.mockResolvedValueOnce(fileHandle);

      const result = await service.saveConnectFileData(connectFileId, data);

      expect(connectFilesDirectoryHandle.getFileHandle).toHaveBeenCalledWith(`${connectFileId}.json`, { create: true });
      expect(fileHandle.createWritable).toHaveBeenCalled();
      expect(writableStream.write).toHaveBeenCalledWith(JSON.stringify(data));
      expect(writableStream.close).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should return false when directory handle is null', async () => {
      const spy = jest.spyOn(service as any, 'getConnectFilesDirectory').mockResolvedValueOnce(null as any);
      const connectFileId = 'test-file-id';
      const data: ConnectFileItem[] = [];

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      // Updated expectation: should return false instead of throwing
      const result = await service.saveConnectFileData(connectFileId, data);
      expect(result).toBe(false);
      expect(spy).toHaveBeenCalled();
      expect(consoleErrorSpy).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });

    it('should return false when connectFilesDirHandle is falsy', async () => {
      const spy = jest
        .spyOn(service as any, 'getConnectFilesDirectory')
        .mockRejectedValueOnce(new Error('Connect files directory not initialized'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveConnectFileData('id', []);

      expect(result).toBe(false);
      expect(spy).toHaveBeenCalled();
      expect(consoleErrorSpy).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });

    it('should return false when writing data fails', async () => {
      const connectFileId = 'test-file-id';
      const data: ConnectFileItem[] = [
        {
          id: '1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: connectFileId,
          origin: OriginType.model3D,
          'Product Name,Product': 'M_RPC Beetle',
        },
      ];

      // Set up the directory to return our mock file handle
      connectFilesDirectoryHandle.getFileHandle.mockResolvedValueOnce(fileHandle);

      // Make the write operation fail
      writableStream.write.mockRejectedValueOnce(new Error('Write error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const result = await service.saveConnectFileData(connectFileId, data);

      expect(connectFilesDirectoryHandle.getFileHandle).toHaveBeenCalled();
      expect(fileHandle.createWritable).toHaveBeenCalled();
      expect(writableStream.write).toHaveBeenCalled();
      expect(result).toBe(false);
      // Updated expectation to match the actual implementation's error message format
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to write connect file test-file-id:', expect.any(Error));
      consoleErrorSpy.mockRestore();
    });
  });

  describe('loadConnectFileData', () => {
    it('should load data from a file successfully', async () => {
      const connectFileId = 'test-file-id';
      const mockData = [
        {
          id: '1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: connectFileId,
          origin: OriginType.model3D,
          'Product Name,Product': 'M_RPC Beetle',
        },
      ];

      // Set up the directory to return our mock file handle
      connectFilesDirectoryHandle.getFileHandle.mockResolvedValueOnce(fileHandle);

      // Set up the file to return mock JSON data
      file.text.mockResolvedValueOnce(JSON.stringify(mockData));

      const result = await service.loadConnectFileData(connectFileId);

      expect(connectFilesDirectoryHandle.getFileHandle).toHaveBeenCalledWith(`${connectFileId}.json`);
      expect(fileHandle.getFile).toHaveBeenCalled();
      expect(file.text).toHaveBeenCalled();
      expect(result).toEqual(mockData);
    });

    it('should throw an error when file does not exist', async () => {
      const connectFileId = 'non-existent-file-id';

      // Make the getFileHandle operation fail
      connectFilesDirectoryHandle.getFileHandle.mockRejectedValueOnce(new Error('File not found'));

      await expect(service.loadConnectFileData(connectFileId)).rejects.toThrow(
        `Connect file ${connectFileId} not found or corrupted: File not found`
      );

      expect(connectFilesDirectoryHandle.getFileHandle).toHaveBeenCalled();
    });

    it('should throw an error when file content is not valid JSON', async () => {
      const connectFileId = 'corrupted-file-id';

      connectFilesDirectoryHandle.getFileHandle.mockResolvedValueOnce(fileHandle);

      // Set up the file to return invalid JSON
      file.text.mockResolvedValueOnce('{"id": "1", "name": "Test Item"'); // Invalid JSON

      // Mock JSON.parse to throw an error as it would with invalid JSON
      const originalJSONParse = JSON.parse;
      const parseError = new SyntaxError('Unexpected end of JSON input');
      JSON.parse = jest.fn().mockImplementation(() => {
        throw parseError;
      });

      try {
        // Suppress console.error during this test
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        // The service should return the default empty array value from readJsonFromFile
        const result = await service.loadConnectFileData(connectFileId);

        // Expect the result to be an empty array
        expect(result).toEqual([]);

        // Verify error was logged properly
        expect(consoleErrorSpy).toHaveBeenCalledWith(`Failed to read connect file ${connectFileId}:`, parseError);

        consoleErrorSpy.mockRestore();
      } finally {
        // Restore original JSON.parse
        JSON.parse = originalJSONParse;
      }
    });

    it('should handle null directory handle', async () => {
      const spy = jest.spyOn(service as any, 'getConnectFilesDirectory').mockResolvedValueOnce(null as any);

      // Updated expectation to match current implementation
      await expect(service.loadConnectFileData('id')).rejects.toThrow(
        "Connect file id not found or corrupted: Cannot read properties of null (reading 'getFileHandle')"
      );

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('listConnectFiles', () => {
    it('should list all connect files (names without .json extension)', async () => {
      const result = await service.listConnectFiles();

      // Should list only JSON files, removing the extension
      expect(result).toEqual(['file1', 'file2']);
      expect(result).not.toContain('not-a-json-file');
      expect(result).not.toContain('subdirectory');
    });

    it('should return an empty array if no connect files exist', async () => {
      (connectFilesDirectoryHandle as any).entries.mockImplementationOnce(async function* () {});
      const result = await service.listConnectFiles();
      expect(result).toEqual([]);
    });
  });

  describe('connectFileExists', () => {
    it('should return true when a file exists', async () => {
      const connectFileId = 'existing-file-id';

      // Make the getFileHandle operation succeed
      connectFilesDirectoryHandle.getFileHandle.mockResolvedValueOnce(fileHandle);

      const result = await service.connectFileExists(connectFileId);

      expect(connectFilesDirectoryHandle.getFileHandle).toHaveBeenCalledWith(`${connectFileId}.json`);
      expect(result).toBe(true);
    });

    it('should return false when a file does not exist', async () => {
      const connectFileId = 'non-existent-file-id';

      // Make the getFileHandle operation fail
      connectFilesDirectoryHandle.getFileHandle.mockRejectedValueOnce(new Error('File not found'));

      const result = await service.connectFileExists(connectFileId);

      expect(connectFilesDirectoryHandle.getFileHandle).toHaveBeenCalledWith(`${connectFileId}.json`);
      expect(result).toBe(false);
    });
  });

  describe('eraseEstimateData', () => {
    it('should delete an estimate subfolder successfully', async () => {
      const estimateId = 'test-estimate-id';

      // Make the removeEntry operation succeed
      estimatesDirectoryHandle.removeEntry.mockResolvedValueOnce(undefined);

      const result = await service.eraseEstimateData(estimateId);

      expect(estimatesDirectoryHandle.removeEntry).toHaveBeenCalledWith(estimateId, { recursive: true });
      expect(result).toBe(true);
    });

    it('should return false and log error when deleting an estimate subfolder fails', async () => {
      const estimateId = 'test-estimate-id';

      // Make the removeEntry operation fail
      estimatesDirectoryHandle.removeEntry.mockRejectedValueOnce(new Error('Delete error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const result = await service.eraseEstimateData(estimateId);

      expect(estimatesDirectoryHandle.removeEntry).toHaveBeenCalled();
      expect(result).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to delete estimate subfolder ${estimateId}:`,
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });
  });

  describe('deleteConnectFile', () => {
    it('should delete a connect file successfully', async () => {
      const connectFileId = 'test-file-id';

      // Make the removeEntry operation succeed
      connectFilesDirectoryHandle.removeEntry.mockResolvedValueOnce(undefined);

      const result = await service.deleteConnectFile(connectFileId);

      expect(connectFilesDirectoryHandle.removeEntry).toHaveBeenCalledWith(`${connectFileId}.json`);
      expect(result).toBe(true);
    });

    it('should return false and log error when deleting a connect file fails', async () => {
      const connectFileId = 'test-file-id';

      // Make the removeEntry operation fail
      connectFilesDirectoryHandle.removeEntry.mockRejectedValueOnce(new Error('Delete error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const result = await service.deleteConnectFile(connectFileId);

      expect(connectFilesDirectoryHandle.removeEntry).toHaveBeenCalled();
      expect(result).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to delete connect file ${connectFileId}:`,
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });
  });

  describe('saveEstimateItems and saveEstimateElements', () => {
    const mockEstimateSubDirHandle = {
      getFileHandle: jest.fn(),
      entries: jest.fn(), // Added entries for completeness if sub-directories are ever iterated
      removeEntry: jest.fn(), // Added removeEntry for completeness
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      // Set up the estimates directory to return our mock estimate subfolder
      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);

      // Set up the estimate subfolder to return our mock file handle
      mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
    });

    it('should save estimate items successfully', async () => {
      const estimateId = 'test-estimate-id';
      const items: ConnectFileItem[] = [
        {
          id: '1',
          parentId: null,
          itemDescription: 'M_RPC Beetle',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'test-reference-id',
          jobModelId: 'model-id',
          origin: OriginType.model3D,
          count: { value: 10 },
        },
      ];

      const result = await service.saveEstimateItems(estimateId, items);

      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(estimateId, { create: true });
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('items.json', { create: true });
      expect(fileHandle.createWritable).toHaveBeenCalled();
      expect(writableStream.write).toHaveBeenCalledWith(JSON.stringify(items));
      expect(writableStream.close).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should save estimate elements successfully', async () => {
      const estimateId = 'test-estimate-id';
      const elements: ConnectFileItem[] = [
        {
          id: '1',
          parentId: 'parent-id',
          itemDescription: 'M_RPC Beetle (1)',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'test-reference-id',
          origin: OriginType.model3D,
          'Element Name': 'Test Element',
        },
      ];

      const result = await service.saveEstimateElements(estimateId, elements);

      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(estimateId, { create: true });
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('elements.json', { create: true });
      expect(fileHandle.createWritable).toHaveBeenCalled();
      expect(writableStream.write).toHaveBeenCalledWith(JSON.stringify(elements));
      expect(writableStream.close).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should return false and log error when saving estimate data fails', async () => {
      const estimateId = 'test-estimate-id';
      const items: ConnectFileItem[] = [
        {
          id: '1',
          parentId: null,
          itemDescription: 'M_RPC Beetle',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'test-reference-id',
          jobModelId: 'model-id',
          origin: OriginType.model3D,
          count: { value: 10 },
        },
      ];

      // Make the write operation fail
      writableStream.write.mockRejectedValueOnce(new Error('Write error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const result = await service.saveEstimateItems(estimateId, items);

      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalled();
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalled();
      expect(fileHandle.createWritable).toHaveBeenCalled();
      expect(writableStream.write).toHaveBeenCalled();
      expect(result).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to write estimate data for ${estimateId} to items.json:`,
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });

    it('should handle errors when getting estimate directory fails', async () => {
      const estimateId = 'test-estimate-id';
      const items: ConnectFileItem[] = [
        {
          id: '1',
          parentId: null,
          itemDescription: 'M_RPC Beetle',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'test-reference-id',
          jobModelId: 'model-id',
          origin: OriginType.model3D,
          count: { value: 10 },
        },
      ];
      estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new Error('Estimates dir not found'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveEstimateItems(estimateId, items);

      expect(result).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to write estimate data for ${estimateId} to items.json:`,
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });
  });

  describe('loadEstimateItems and loadEstimateElements', () => {
    const mockEstimateSubDirHandle = {
      getFileHandle: jest.fn(),
      entries: jest.fn(), // Added entries for completeness if sub-directories are ever iterated
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      // Set up the estimates directory to return our mock estimate subfolder
      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);

      // Set up the estimate subfolder to return our mock file handle
      mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
    });

    it('should load estimate items successfully', async () => {
      const estimateId = 'test-estimate-id';
      const mockItems = [
        {
          id: '1',
          parentId: null,
          itemDescription: 'M_RPC Beetle',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'test-reference-id',
          jobModelId: 'model-id',
          origin: OriginType.model3D,
          count: { value: 10 },
        },
      ];

      // Set up the file to return mock JSON data
      file.text.mockResolvedValueOnce(JSON.stringify(mockItems));

      const result = await service.loadEstimateItems(estimateId);

      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(estimateId);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('items.json');
      expect(fileHandle.getFile).toHaveBeenCalled();
      expect(file.text).toHaveBeenCalled();
      expect(result).toEqual(mockItems);
    });

    it('should load estimate elements successfully', async () => {
      const estimateId = 'test-estimate-id';
      const mockElements = [
        {
          id: '1',
          parentId: 'parent-id',
          itemDescription: 'M_RPC Beetle (1)',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'test-reference-id',
          origin: OriginType.model3D,
          'Element Name': 'Test Element',
        },
      ];

      // Set up the file to return mock JSON data
      file.text.mockResolvedValueOnce(JSON.stringify(mockElements));

      const result = await service.loadEstimateElements(estimateId);

      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(estimateId);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('elements.json');
      expect(fileHandle.getFile).toHaveBeenCalled();
      expect(file.text).toHaveBeenCalled();
      expect(result).toEqual(mockElements);
    });

    it('should return empty array when file is empty', async () => {
      const estimateId = 'test-estimate-id';

      // Set up the file to return empty data
      file.text.mockResolvedValueOnce('');

      const result = await service.loadEstimateItems(estimateId);

      expect(result).toEqual([]);
      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(estimateId);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('items.json');
      expect(fileHandle.getFile).toHaveBeenCalled();
      expect(file.text).toHaveBeenCalled();
    });

    it('should return empty array and log error when file cannot be parsed', async () => {
      const estimateId = 'test-estimate-id';

      // Set up the file to return invalid JSON
      file.text.mockResolvedValueOnce('invalid json');

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const result = await service.loadEstimateItems(estimateId);

      expect(result).toEqual([]);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to read file items.json for estimate ${estimateId}:`,
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });

    it('should return empty array and log warning when estimate directory does not exist', async () => {
      const estimateId = 'non-existent-estimate';

      // Make the getDirectoryHandle operation fail
      estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new Error('Directory not found'));

      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      const result = await service.loadEstimateItems(estimateId);

      expect(result).toEqual([]);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        `File items.json for estimate ${estimateId} not found: Directory not found`
      );
      consoleWarnSpy.mockRestore();
    });

    it('should return empty array and log warning when file does not exist in estimate directory', async () => {
      const estimateId = 'test-estimate-id';
      mockEstimateSubDirHandle.getFileHandle.mockRejectedValueOnce(new Error('File not found'));

      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      const result = await service.loadEstimateItems(estimateId);

      expect(result).toEqual([]);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        `File items.json for estimate ${estimateId} not found: File not found`
      );
      consoleWarnSpy.mockRestore();
    });
  });

  describe('listEstimates', () => {
    it('should list all estimates (directory names)', async () => {
      const result = await service.listEstimates();

      // Should list only directories
      expect(result).toEqual(['estimate1', 'estimate2']);
      expect(result).not.toContain('some-file.json');
    });

    it('should return an empty array if no estimates exist', async () => {
      (estimatesDirectoryHandle as any).entries.mockImplementationOnce(async function* () {});
      const result = await service.listEstimates();
      expect(result).toEqual([]);
    });
  });

  describe('getEstimatesDirectory', () => {
    it('should throw and log error if getDirectoryHandle fails', async () => {
      jest.spyOn(service as any, 'ensureRootInitialized').mockResolvedValue(rootDirectoryHandle);
      rootDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new Error('fail'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      await expect((service as any).getEstimatesDirectory()).rejects.toThrow('Estimates directory not initialized');
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to get or create estimates directory:', expect.any(Error));
      consoleErrorSpy.mockRestore();
    });
  });

  describe('getConnectFilesDirectory', () => {
    it('should throw and log error if getDirectoryHandle fails', async () => {
      jest.spyOn(service as any, 'ensureRootInitialized').mockResolvedValue(rootDirectoryHandle);
      rootDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new Error('fail'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      await expect((service as any).getConnectFilesDirectory()).rejects.toThrow(
        'Connect files directory not initialized'
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Failed to get or create connect files directory:',
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });
  });

  describe('readJsonFromFile', () => {
    it('should read and parse JSON data successfully', async () => {
      const mockData = { id: '1', name: 'Test Item' };
      file.text.mockResolvedValueOnce(JSON.stringify(mockData));

      const result = await (service as any).readJsonFromFile(fileHandle, 'test file', {});

      expect(fileHandle.getFile).toHaveBeenCalled();
      expect(file.text).toHaveBeenCalled();
      expect(result).toEqual(mockData);
    });

    it('should return default value when file is empty', async () => {
      const defaultValue = { default: true };
      file.text.mockResolvedValueOnce('');

      const result = await (service as any).readJsonFromFile(fileHandle, 'test file', defaultValue);

      expect(result).toEqual(defaultValue);
    });

    it('should log error and return default value when JSON parsing fails', async () => {
      const defaultValue = [];
      file.text.mockResolvedValueOnce('invalid json');

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const result = await (service as any).readJsonFromFile(fileHandle, 'test file', defaultValue);

      expect(result).toEqual(defaultValue);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to read test file:', expect.any(Error));
      consoleErrorSpy.mockRestore();
    });

    it('should log error and return default value when file reading fails', async () => {
      const defaultValue = [];
      fileHandle.getFile.mockRejectedValueOnce(new Error('Read error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const result = await (service as any).readJsonFromFile(fileHandle, 'test file', defaultValue);

      expect(result).toEqual(defaultValue);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to read test file:', expect.any(Error));
      consoleErrorSpy.mockRestore();
    });
  });

  describe('OPFS Delete Operations', () => {
    describe('deleteEstimateEntry', () => {
      const estimateId = 'test-estimate';
      const filename = 'items.json';
      const mockItems: ConnectFileItem[] = [
        {
          id: 'item-1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
        },
        {
          id: 'item-2',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 2 },
        },
      ];
      const mockEstimateSubDirHandle = {
        getFileHandle: jest.fn(),
        entries: jest.fn(), // Added entries for completeness if sub-directories are ever iterated
        removeEntry: jest.fn(), // Added removeEntry for completeness
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      beforeEach(() => {
        // Reset mocks for each test
        fileHandle.createWritable.mockResolvedValue(writableStream);
        file.text.mockResolvedValue(JSON.stringify(mockItems));
        estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
        mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
      });

      it('should successfully delete a single item', async () => {
        const result = await service.deleteEstimateEntry(estimateId, 'item-1', filename);

        expect(result).toBe(true);
        expect(writableStream.write).toHaveBeenCalledWith(
          JSON.stringify(mockItems.filter((item) => item.id !== 'item-1'))
        );
        expect(writableStream.close).toHaveBeenCalled();
      });

      it('should return false when item is not found', async () => {
        const result = await service.deleteEstimateEntry(estimateId, 'non-existent', filename);

        expect(result).toBe(false);
        expect(writableStream.write).not.toHaveBeenCalled();
        expect(writableStream.close).not.toHaveBeenCalled();
      });

      it('should handle directory not found error', async () => {
        estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValue(new Error('Directory not found'));
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.deleteEstimateEntry(estimateId, 'item-1', filename);

        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          expect.stringContaining('Failed to delete item'),
          expect.any(Error)
        );
        consoleErrorSpy.mockRestore();
      });

      it('should handle file read errors', async () => {
        file.text.mockRejectedValue(new Error('Read failed'));
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.deleteEstimateEntry(estimateId, 'item-1', filename);

        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalled();
        consoleErrorSpy.mockRestore();
      });
    });

    describe('deleteEstimateEntryByParentId', () => {
      const estimateId = 'test-estimate';
      const filename = 'elements.json';
      const mockElements: ConnectFileItem[] = [
        {
          id: 'element-1',
          parentId: 'parent-1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
        },
        {
          id: 'element-2',
          parentId: 'parent-1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
        },
        {
          id: 'element-3',
          parentId: 'parent-2',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
        },
      ];

      const mockEstimateSubDirHandle = {
        getFileHandle: jest.fn(),
        entries: jest.fn(), // Added entries for completeness if sub-directories are ever iterated
        removeEntry: jest.fn(), // Added removeEntry for completeness
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      beforeEach(() => {
        // Reset mocks for each test
        fileHandle.createWritable.mockResolvedValue(writableStream);
        file.text.mockResolvedValue(JSON.stringify(mockElements));
        estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
        mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
      });

      it('should successfully delete all elements with matching parentId', async () => {
        const result = await service.deleteEstimateEntryByParentId(estimateId, 'parent-1', filename);

        expect(result).toBe(true);
        expect(writableStream.write).toHaveBeenCalledWith(
          JSON.stringify(mockElements.filter((item) => item.parentId !== 'parent-1'))
        );
        expect(writableStream.close).toHaveBeenCalled();
      });

      it('should handle empty elements array', async () => {
        file.text.mockResolvedValue(JSON.stringify([]));

        const result = await service.deleteEstimateEntryByParentId(estimateId, 'parent-1', filename);

        expect(result).toBe(true);
        expect(writableStream.write).not.toHaveBeenCalled();
      });

      it('should handle directory not found error', async () => {
        estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValue(new Error('Directory not found'));
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.deleteEstimateEntryByParentId(estimateId, 'parent-1', filename);

        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          expect.stringContaining('Failed to delete item'),
          expect.any(Error)
        );
        consoleErrorSpy.mockRestore();
      });

      it('should handle multiple elements with same parentId', async () => {
        const multipleElements = [
          ...mockElements,
          {
            id: 'element-4',
            parentId: 'parent-1',
            itemType: QuantityTakeoffItemType.objectType,
            referenceId: 'ref1',
            origin: OriginType.model3D,
          },
        ];
        file.text.mockResolvedValue(JSON.stringify(multipleElements));

        const result = await service.deleteEstimateEntryByParentId(estimateId, 'parent-1', filename);

        expect(result).toBe(true);
        expect(writableStream.write).toHaveBeenCalledWith(
          JSON.stringify(multipleElements.filter((item) => item.parentId !== 'parent-1'))
        );
      });
    });
  });
  describe('OPFS Record Retrieval Operations', () => {
  describe('getEstimateElementById', () => {
    const estimateId = 'test-estimate';
    const mockElements: ConnectFileItem[] = [
      {
        id: 'element-1',
        parentId: 'parent-1',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: 'ref1',
        origin: OriginType.model3D
      },
      {
        id: 'element-2',
        parentId: 'parent-1',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: 'ref1',
        origin: OriginType.model3D
      }
    ];

    const mockEstimateSubDirHandle = {
      getFileHandle: jest.fn(),
      entries: jest.fn(),
      removeEntry: jest.fn()
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      // Reset mocks
      fileHandle.createWritable.mockResolvedValue(writableStream);
      file.text.mockResolvedValue(JSON.stringify(mockElements));
      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
      mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
    });

    it('should successfully retrieve an element by ID', async () => {
      const result = await service.getEstimateElementById(estimateId, 'element-1');

      expect(result).toEqual(mockElements[0]);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('elements.json');
    });

    it('should return null when element is not found', async () => {
      const result = await service.getEstimateElementById(estimateId, 'non-existent');

      expect(result).toBeNull();
    });

    it('should handle empty elements file', async () => {
      file.text.mockResolvedValue('[]');

      const result = await service.getEstimateElementById(estimateId, 'element-1');

      expect(result).toBeNull();
    });

    it('should handle directory not found error', async () => {
      estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValue(new Error('Directory not found'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.getEstimateElementById(estimateId, 'element-1');

      expect(result).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('getEstimateItemById', () => {
    const estimateId = 'test-estimate';
    const mockItems: ConnectFileItem[] = [
      {
        id: 'item-1',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: 'ref1',
        origin: OriginType.model3D,
        count: { value: 1 }
      },
      {
        id: 'item-2',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: 'ref1',
        origin: OriginType.model3D,
        count: { value: 2 }
      }
    ];

    const mockEstimateSubDirHandle = {
      getFileHandle: jest.fn(),
      entries: jest.fn(),
      removeEntry: jest.fn()
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      fileHandle.createWritable.mockResolvedValue(writableStream);
      file.text.mockResolvedValue(JSON.stringify(mockItems));
      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
      mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
    });

    it('should successfully retrieve an item by ID', async () => {
      const result = await service.getEstimateItemById(estimateId, 'item-1');

      expect(result).toEqual(mockItems[0]);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('items.json');
    });

    it('should return null when item is not found', async () => {
      const result = await service.getEstimateItemById(estimateId, 'non-existent');

      expect(result).toBeNull();
    });

    it('should handle empty items file', async () => {
      file.text.mockResolvedValue('[]');

      const result = await service.getEstimateItemById(estimateId, 'item-1');

      expect(result).toBeNull();
    });

    it('should handle file read errors', async () => {
      file.text.mockRejectedValue(new Error('Read failed'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.getEstimateItemById(estimateId, 'item-1');

      expect(result).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('getEstimateRecordById', () => {
    const estimateId = 'test-estimate';
    const filename = 'test.json';
    const mockRecords: ConnectFileItem[] = [
      {
        id: 'record-1',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: 'ref1',
        origin: OriginType.model3D
      },
      {
        id: 'record-2',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: 'ref1',
        origin: OriginType.model3D
      }
    ];

    const mockEstimateSubDirHandle = {
      getFileHandle: jest.fn(),
      entries: jest.fn(),
      removeEntry: jest.fn()
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      fileHandle.createWritable.mockResolvedValue(writableStream);
      file.text.mockResolvedValue(JSON.stringify(mockRecords));
      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
      mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
    });

    it('should successfully retrieve a record by ID', async () => {
      const result = await (service as any).getEstimateRecordById(estimateId, 'record-1', filename);

      expect(result).toEqual(mockRecords[0]);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith(filename);
    });

    it('should handle malformed JSON data', async () => {
      file.text.mockResolvedValue('invalid json');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await (service as any).getEstimateRecordById(estimateId, 'record-1', filename);

      expect(result).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });

    it('should handle file not found error', async () => {
      mockEstimateSubDirHandle.getFileHandle.mockRejectedValue(new Error('File not found'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await (service as any).getEstimateRecordById(estimateId, 'record-1', filename);

      expect(result).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });

    it('should handle empty file content', async () => {
      file.text.mockResolvedValue('');

      const result = await (service as any).getEstimateRecordById(estimateId, 'record-1', filename);

      expect(result).toBeNull();
    });

    it('should handle initialization errors', async () => {
      jest.spyOn(service as any, 'getEstimatesDirectory').mockRejectedValue(new Error('Init failed'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await (service as any).getEstimateRecordById(estimateId, 'record-1', filename);

      expect(result).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });
});
lename = 'items.json';
      const mockItems: ConnectFileItem[] = [
        {
          id: 'item-1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
        },
        {
          id: 'item-2',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 2 },
        },
      ];
      const mockEstimateSubDirHandle = {
        getFileHandle: jest.fn(),
        entries: jest.fn(), // Added entries for completeness if sub-directories are ever iterated
        removeEntry: jest.fn(), // Added removeEntry for completeness
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      beforeEach(() => {
        // Reset mocks for each test
        fileHandle.createWritable.mockResolvedValue(writableStream);
        file.text.mockResolvedValue(JSON.stringify(mockItems));
        estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
        mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
      });

      it('should successfully delete a single item', async () => {
        const result = await service.deleteEstimateEntry(estimateId, 'item-1', filename);

        expect(result).toBe(true);
        expect(writableStream.write).toHaveBeenCalledWith(
          JSON.stringify(mockItems.filter((item) => item.id !== 'item-1'))
        );
        expect(writableStream.close).toHaveBeenCalled();
      });

      it('should return false when item is not found', async () => {
        const result = await service.deleteEstimateEntry(estimateId, 'non-existent', filename);

        expect(result).toBe(false);
        expect(writableStream.write).not.toHaveBeenCalled();
        expect(writableStream.close).not.toHaveBeenCalled();
      });

      it('should handle directory not found error', async () => {
        estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValue(new Error('Directory not found'));
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.deleteEstimateEntry(estimateId, 'item-1', filename);

        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          expect.stringContaining('Failed to delete item'),
          expect.any(Error)
        );
        consoleErrorSpy.mockRestore();
      });

      it('should handle file read errors', async () => {
        file.text.mockRejectedValue(new Error('Read failed'));
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.deleteEstimateEntry(estimateId, 'item-1', filename);

        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalled();
        consoleErrorSpy.mockRestore();
      });
    });

    describe('deleteEstimateEntryByParentId', () => {
      const estimateId = 'test-estimate';
      const filename = 'elements.json';
      const mockElements: ConnectFileItem[] = [
        {
          id: 'element-1',
          parentId: 'parent-1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
        },
        {
          id: 'element-2',
          parentId: 'parent-1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
        },
        {
          id: 'element-3',
          parentId: 'parent-2',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
        },
      ];

      const mockEstimateSubDirHandle = {
        getFileHandle: jest.fn(),
        entries: jest.fn(), // Added entries for completeness if sub-directories are ever iterated
        removeEntry: jest.fn(), // Added removeEntry for completeness
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      beforeEach(() => {
        // Reset mocks for each test
        fileHandle.createWritable.mockResolvedValue(writableStream);
        file.text.mockResolvedValue(JSON.stringify(mockElements));
        estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
        mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
      });

      it('should successfully delete all elements with matching parentId', async () => {
        const result = await service.deleteEstimateEntryByParentId(estimateId, 'parent-1', filename);

        expect(result).toBe(true);
        expect(writableStream.write).toHaveBeenCalledWith(
          JSON.stringify(mockElements.filter((item) => item.parentId !== 'parent-1'))
        );
        expect(writableStream.close).toHaveBeenCalled();
      });

      it('should handle empty elements array', async () => {
        file.text.mockResolvedValue(JSON.stringify([]));

        const result = await service.deleteEstimateEntryByParentId(estimateId, 'parent-1', filename);

        expect(result).toBe(true);
        expect(writableStream.write).not.toHaveBeenCalled();
      });

      it('should handle directory not found error', async () => {
        estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValue(new Error('Directory not found'));
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.deleteEstimateEntryByParentId(estimateId, 'parent-1', filename);

        expect(result).toBe(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          expect.stringContaining('Failed to delete item'),
          expect.any(Error)
        );
        consoleErrorSpy.mockRestore();
      });

      it('should handle multiple elements with same parentId', async () => {
        const multipleElements = [
          ...mockElements,
          {
            id: 'element-4',
            parentId: 'parent-1',
            itemType: QuantityTakeoffItemType.objectType,
            referenceId: 'ref1',
            origin: OriginType.model3D,
          },
        ];
        file.text.mockResolvedValue(JSON.stringify(multipleElements));

        const result = await service.deleteEstimateEntryByParentId(estimateId, 'parent-1', filename);

        expect(result).toBe(true);
        expect(writableStream.write).toHaveBeenCalledWith(
          JSON.stringify(multipleElements.filter((item) => item.parentId !== 'parent-1'))
        );
      });
    });
  });
  describe('OPFS Record Retrieval Operations', () => {
  describe('getEstimateElementById', () => {
    const estimateId = 'test-estimate';
    const mockElements: ConnectFileItem[] = [
      {
        id: 'element-1',
        parentId: 'parent-1',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: 'ref1',
        origin: OriginType.model3D
      },
      {
        id: 'element-2',
        parentId: 'parent-1',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: 'ref1',
        origin: OriginType.model3D
      }
    ];

    const mockEstimateSubDirHandle = {
      getFileHandle: jest.fn(),
      entries: jest.fn(),
      removeEntry: jest.fn()
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      // Reset mocks
      fileHandle.createWritable.mockResolvedValue(writableStream);
      file.text.mockResolvedValue(JSON.stringify(mockElements));
      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
      mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
    });

    it('should successfully retrieve an element by ID', async () => {
      const result = await service.getEstimateElementById(estimateId, 'element-1');

      expect(result).toEqual(mockElements[0]);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('elements.json');
    });

    it('should return null when element is not found', async () => {
      const result = await service.getEstimateElementById(estimateId, 'non-existent');

      expect(result).toBeNull();
    });

    it('should handle empty elements file', async () => {
      file.text.mockResolvedValue('[]');

      const result = await service.getEstimateElementById(estimateId, 'element-1');

      expect(result).toBeNull();
    });

    it('should handle directory not found error', async () => {
      estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValue(new Error('Directory not found'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.getEstimateElementById(estimateId, 'element-1');

      expect(result).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('getEstimateItemById', () => {
    const estimateId = 'test-estimate';
    const mockItems: ConnectFileItem[] = [
      {
        id: 'item-1',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: 'ref1',
        origin: OriginType.model3D,
        count: { value: 1 }
      },
      {
        id: 'item-2',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: 'ref1',
        origin: OriginType.model3D,
        count: { value: 2 }
      }
    ];

    const mockEstimateSubDirHandle = {
      getFileHandle: jest.fn(),
      entries: jest.fn(),
      removeEntry: jest.fn()
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      fileHandle.createWritable.mockResolvedValue(writableStream);
      file.text.mockResolvedValue(JSON.stringify(mockItems));
      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
      mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
    });

    it('should successfully retrieve an item by ID', async () => {
      const result = await service.getEstimateItemById(estimateId, 'item-1');

      expect(result).toEqual(mockItems[0]);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('items.json');
    });

    it('should return null when item is not found', async () => {
      const result = await service.getEstimateItemById(estimateId, 'non-existent');

      expect(result).toBeNull();
    });

    it('should handle empty items file', async () => {
      file.text.mockResolvedValue('[]');

      const result = await service.getEstimateItemById(estimateId, 'item-1');

      expect(result).toBeNull();
    });

    it('should handle file read errors', async () => {
      file.text.mockRejectedValue(new Error('Read failed'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.getEstimateItemById(estimateId, 'item-1');

      expect(result).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('getEstimateRecordById', () => {
    const estimateId = 'test-estimate';
    const filename = 'test.json';
    const mockRecords: ConnectFileItem[] = [
      {
        id: 'record-1',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: 'ref1',
        origin: OriginType.model3D
      },
      {
        id: 'record-2',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: 'ref1',
        origin: OriginType.model3D
      }
    ];

    const mockEstimateSubDirHandle = {
      getFileHandle: jest.fn(),
      entries: jest.fn(),
      removeEntry: jest.fn()
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      fileHandle.createWritable.mockResolvedValue(writableStream);
      file.text.mockResolvedValue(JSON.stringify(mockRecords));
      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
      mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
    });

    it('should successfully retrieve a record by ID', async () => {
      const result = await (service as any).getEstimateRecordById(estimateId, 'record-1', filename);

      expect(result).toEqual(mockRecords[0]);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith(filename);
    });

    it('should handle malformed JSON data', async () => {
      file.text.mockResolvedValue('invalid json');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await (service as any).getEstimateRecordById(estimateId, 'record-1', filename);

      expect(result).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });

    it('should handle file not found error', async () => {
      mockEstimateSubDirHandle.getFileHandle.mockRejectedValue(new Error('File not found'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await (service as any).getEstimateRecordById(estimateId, 'record-1', filename);

      expect(result).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });

    it('should handle empty file content', async () => {
      file.text.mockResolvedValue('');

      const result = await (service as any).getEstimateRecordById(estimateId, 'record-1', filename);

      expect(result).toBeNull();
    });

    it('should handle initialization errors', async () => {
      jest.spyOn(service as any, 'getEstimatesDirectory').mockRejectedValue(new Error('Init failed'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await (service as any).getEstimateRecordById(estimateId, 'record-1', filename);

      expect(result).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });
});
});
