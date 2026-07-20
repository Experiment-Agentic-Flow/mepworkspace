import { OPFSService } from './opfs.service';
import { ConnectFileItem } from '../models/connect-file-data.interface'; // Ensure this path is correct
import { ArchitecturalItemTypes, OriginType, PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { ProcessingMetadata } from '../models/processing-metadata.interface';

// Mock web streams API
// These mocks need to be added before the test runs
class MockReadableStream {
  constructor(source?: any) {
    this.source = source;
  }
  source: any;
  pipeThrough(transform: any) {
    // Just return the mock stream to allow chaining
    return new MockReadableStream();
  }
  getReader() {
    return {
      read: jest.fn().mockResolvedValue({ done: true, value: undefined }),
      releaseLock: jest.fn(),
    };
  }
}

class MockCompressionStream {
  constructor(format: string) {
    this.format = format;
  }
  format: string;
  writable = {};
  readable = new MockReadableStream();
}

class MockDecompressionStream {
  constructor(format: string) {
    this.format = format;
  }
  format: string;
  writable = {};
  readable = new MockReadableStream();
}

// Mock Response for stream handling
class MockResponse {
  constructor(body?: any) {
    this.body = body;
  }
  body: any;
  // Mock returning a sample array buffer
  arrayBuffer() {
    return Promise.resolve(new ArrayBuffer(10));
  }
}

describe('OPFSService', () => {
  let service: OPFSService;
  let rootDirectoryHandle: jest.Mocked<FileSystemDirectoryHandle>;
  let connectFilesDirectoryHandle: jest.Mocked<FileSystemDirectoryHandle>;
  let estimatesDirectoryHandle: jest.Mocked<FileSystemDirectoryHandle>;
  let fileHandle: jest.Mocked<FileSystemFileHandle>;
  let writableStream: jest.Mocked<FileSystemWritableFileStream>;
  let file: jest.Mocked<File>;
  let psetDefinitionFile: jest.Mocked<File>;
  // Mock data
  const mockConnectFileId = 'test-connect-file-id';
  const mockVersionId = 'test-version-id';
  const mockPsetDefinitions: PsetDefinition[] = [
    { propertyName: 'Property1', pSetName: 'PSet1', propertyType: PropertyType.StringValue, id: 'pset1' },
    { propertyName: 'Property2', pSetName: 'PSet2', propertyType: PropertyType.IntValue, id: 'pset2' },
  ];

  beforeEach(() => {
    // Add the mock streams to the global scope
    global.ReadableStream = MockReadableStream as any;
    global.CompressionStream = MockCompressionStream as any;
    global.DecompressionStream = MockDecompressionStream as any;
    global.Response = MockResponse as any;

    // Create reusable mock instance of a writable stream
    writableStream = {
      write: jest.fn().mockResolvedValue(undefined),
      close: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<FileSystemWritableFileStream>;

    // Create reusable mock instance of a file handle
    fileHandle = {
      getFile: jest.fn().mockImplementation((fileName) => {
        if (fileName === 'pSetDef.json') {
          return psetDefinitionFile;
        } else {
          return file;
        }
      }),
      createWritable: jest.fn().mockResolvedValue(writableStream),
      name: 'mockFile.json',
      kind: 'file',
    } as unknown as jest.Mocked<FileSystemFileHandle>;

    // Create mock file with text method that returns JSON and slice for handling compressed data
    file = {
      text: jest.fn().mockResolvedValue(
        JSON.stringify({
          id: 'mockData',
          data: 'mock file content',
        })
      ),
      slice: jest.fn().mockImplementation((start, end) => {
        // Create a new mock file representing the slice
        const slicedMock = {
          arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(end - start || 10)),
          text: jest.fn().mockResolvedValue(start === 0 && end === 10 ? 'COMPRESSED' : 'regular content'),
        };
        return slicedMock;
      }),
      arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(10)),
      name: 'mockFile.json',
      type: 'application/json',
      size: 123,
      lastModified: Date.now(),
    } as unknown as jest.Mocked<File>;

    psetDefinitionFile = {
      text: jest.fn().mockResolvedValue(JSON.stringify(mockPsetDefinitions)),
      name: 'pSetDef.json',
      type: 'application/json',
      size: 123,
      lastModified: Date.now(),
    } as unknown as jest.Mocked<File>;

    // Set up directory handles with proper mocking
    const mockDirectoryFactory = (name: string): jest.Mocked<FileSystemDirectoryHandle> => {
      return {
        getDirectoryHandle: jest.fn().mockImplementation((dirName, options) => {
          // This simulates creating/getting a subdirectory
          return Promise.resolve(mockDirectoryFactory(`${name}/${dirName}`));
        }),
        getFileHandle: jest.fn().mockResolvedValue(fileHandle),
        removeEntry: jest.fn().mockResolvedValue(undefined),
        entries: jest.fn(),
        name,
        kind: 'directory',
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;
    };

    rootDirectoryHandle = mockDirectoryFactory('root');
    connectFilesDirectoryHandle = mockDirectoryFactory('connect-files');
    estimatesDirectoryHandle = mockDirectoryFactory('estimates');

    // Set up the root directory to return our mock connect files and estimates directories
    rootDirectoryHandle.getDirectoryHandle.mockImplementation((name: string, options) => {
      if (name === 'connect-files') {
        return Promise.resolve(connectFilesDirectoryHandle);
      } else if (name === 'estimates') {
        return Promise.resolve(estimatesDirectoryHandle);
      }
      return Promise.reject(new Error(`Directory ${name} not found`));
    });

    // Mock navigator.storage
    Object.defineProperty(navigator, 'storage', {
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

    const mockDigest = jest.fn().mockResolvedValue(new ArrayBuffer(32));
    Object.defineProperty(global, 'crypto', {
      value: {
        subtle: {
          digest: mockDigest,
        },
      },
      writable: true,
      configurable: true,
    });

    // Initialize the service
    service = new OPFSService();
  });

  afterEach(() => {
    jest.clearAllMocks();
    // Clean up global mocks
    delete global.ReadableStream;
    delete global.CompressionStream;
    delete global.DecompressionStream;
    delete global.Response;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('initialize', () => {
    it('should initialize the root directory successfully', async () => {
      const result = await service.initialize();

      expect(navigator.storage.getDirectory).toHaveBeenCalled();
      expect(result).toEqual(true);
    });

    it('should throw if root initialization fails', async () => {
      jest.spyOn(service, 'initialize').mockResolvedValueOnce(false as any);
      (service as any).root = undefined;
      // Simulate uninitialized state
      (navigator.storage.getDirectory as jest.Mock).mockRejectedValueOnce(new Error('Failed to get directory'));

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
      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to initialize OPFS:', 'Failed to get directory');
      consoleErrorSpy.mockRestore(); // Restore original console.error
    });

    it('should log string error if thrown value is not an Error', async () => {
      (navigator.storage.getDirectory as jest.Mock).mockRejectedValueOnce('some string error');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.initialize();

      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to initialize OPFS:', 'some string error');
      consoleErrorSpy.mockRestore();
    });
  });

  describe('PSet Definition Operations', () => {
    describe('savePSetDefinition', () => {
      it('should save PSet definition successfully', async () => {
        const writeJsonSpy = jest.spyOn(service as any, 'writeJsonToFile');

        const result = await service.savePSetDefinition(mockConnectFileId, mockVersionId, mockPsetDefinitions);

        expect(result).toEqual(true);
        expect(writeJsonSpy).toHaveBeenCalledWith(
          expect.anything(),
          mockPsetDefinitions,
          expect.stringContaining(mockConnectFileId)
        );
      });

      it('should handle errors when saving PSet definition', async () => {
        // Force writeJsonToFile to fail
        const writeJsonSpy = jest.spyOn(service as any, 'writeJsonToFile').mockImplementationOnce(() => {
          throw new Error('Write error');
        });
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.savePSetDefinition(mockConnectFileId, mockVersionId, mockPsetDefinitions);

        expect(result).toEqual(false);
        expect(consoleErrorSpy).toHaveBeenCalled();
        consoleErrorSpy.mockRestore();
      });
    });

    describe('loadPSetDefinition', () => {
      it('should load PSet definition successfully', async () => {
        const readJsonSpy = jest.spyOn(service as any, 'readJsonFromFile');
        jest.spyOn(service as any, 'readJsonFromFile').mockImplementation((fileHandle, errorContext, defaultValue) => {
          if (typeof errorContext === 'string' && errorContext.includes('pSetDef')) {
            return Promise.resolve(mockPsetDefinitions);
          }
          // Return default value for other cases
          return Promise.resolve(defaultValue || { data: 'Mock JSON data' });
        });

        const result = await service.loadPSetDefinition(mockConnectFileId, mockVersionId);

        expect(result).toEqual(mockPsetDefinitions);
        expect(readJsonSpy).toHaveBeenCalledWith(expect.anything(), expect.stringContaining(mockConnectFileId), null);
      });

      it('should return null when loading fails', async () => {
        const readJsonSpy = jest
          .spyOn(service as any, 'readJsonFromFile')
          .mockRejectedValueOnce(new Error('Test error'));
        const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

        const result = await service.loadPSetDefinition(mockConnectFileId, mockVersionId);

        expect(result).toBeNull();
        expect(consoleWarnSpy).toHaveBeenCalled();
        consoleWarnSpy.mockRestore();
      });
    });
  });
  describe('saveConnectFileData - Versioned Path (with versionId)', () => {
    it('should save data to a file successfully', async () => {
      const connectFileId = 'test-file-id';
      const data: ConnectFileItem[] = [
        {
          id: '1',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: connectFileId,
          origin: OriginType.model3D,
          'Product Name,Product': 'M_RPC Beetle',
        },
      ];

      // Create a mock version directory handle
      const mockVersionDirHandle = {
        getFileHandle: jest.fn().mockResolvedValue(fileHandle),
        name: mockVersionId,
        kind: 'directory',
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      // Create a mock directory for the specific connect file
      const mockSubDirHandle = {
        getDirectoryHandle: jest.fn().mockResolvedValue(mockVersionDirHandle),
        removeEntry: jest.fn(),
        entries: jest.fn(),
        name: connectFileId,
        kind: 'directory',
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      // Set up the connect files directory to return our mock subdirectory
      connectFilesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockSubDirHandle);

      const result = await service.saveConnectFileData(connectFileId, mockVersionId, data);

      expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: true });
      expect(mockVersionDirHandle.getFileHandle).toHaveBeenCalledWith('data.json', { create: true });
      expect(fileHandle.createWritable).toHaveBeenCalled();

      // Updated assertions for compressed data format
      expect(writableStream.write).toHaveBeenNthCalledWith(1, 'COMPRESSED');
      expect(writableStream.write).toHaveBeenCalledTimes(2); // Once for marker, once for data

      expect(writableStream.close).toHaveBeenCalled();
      expect(result).toEqual(true);
    });

    it('should return false when directory handle is null', async () => {
      const spy = jest.spyOn(service as any, 'getConnectFilesDirectory').mockResolvedValueOnce(null as any);
      const connectFileId = 'test-file-id';
      const data: ConnectFileItem[] = [];

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      // Updated expectation: should return false instead of throwing
      const result = await service.saveConnectFileData(connectFileId, mockVersionId, data);
      expect(result).toEqual(false);
      expect(spy).toHaveBeenCalled();
      expect(consoleErrorSpy).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });

    it('should return false when connectFilesDirHandle is falsy', async () => {
      const spy = jest
        .spyOn(service as any, 'getConnectFilesDirectory')
        .mockRejectedValueOnce(new Error('Connect files directory not initialized'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveConnectFileData('id', mockVersionId, []);

      expect(result).toEqual(false);
      expect(spy).toHaveBeenCalled();
      expect(consoleErrorSpy).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });

    it('should return false when writing data fails', async () => {
      const data: ConnectFileItem[] = [
        {
          id: '1',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: mockConnectFileId,
          origin: OriginType.model3D,
          'Product Name,Product': 'M_RPC Beetle',
        },
      ];
      // Make the write operation fail
      writableStream.write.mockRejectedValueOnce(new Error('Write error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const result = await service.saveConnectFileData(mockConnectFileId, mockVersionId, data);

      expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalled();
      expect(fileHandle.createWritable).toHaveBeenCalled();
      expect(writableStream.write).toHaveBeenCalled();
      expect(result).toEqual(false);
      // Updated expectation to match the actual implementation's error message format
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Error saving connect file test-connect-file-id/${mockVersionId}:`,
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });
  });

  describe('saveConnectFileData - Legacy Path (versionId = null)', () => {
    it('should save data to legacy flat structure successfully when versionId is null', async () => {
      const connectFileId = 'legacy-file-id';
      const data: ConnectFileItem[] = [
        {
          id: '1',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: connectFileId,
          origin: OriginType.model3D,
          'Product Name,Product': 'Legacy Item',
        },
      ];

      // Mock the legacy flat structure: connect-files/{connectFileId}/data.json
      const mockConnectFileSubDirHandle = {
        getFileHandle: jest.fn().mockResolvedValue(fileHandle),
        name: connectFileId,
        kind: 'directory',
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      // Set up the connect files directory to return the subdirectory
      connectFilesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockConnectFileSubDirHandle);

      const result = await service.saveConnectFileData(connectFileId, null, data);

      // Verify it uses the flat structure (no versionId subdirectory)
      expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: true });
      expect(mockConnectFileSubDirHandle.getFileHandle).toHaveBeenCalledWith('data.json', { create: true });
      expect(fileHandle.createWritable).toHaveBeenCalled();

      // Verify compressed data format
      expect(writableStream.write).toHaveBeenNthCalledWith(1, 'COMPRESSED');
      expect(writableStream.write).toHaveBeenCalledTimes(2); // Marker + data

      expect(writableStream.close).toHaveBeenCalled();
      expect(result).toEqual(true);
    });

    it('should return false when legacy directory creation fails (versionId = null)', async () => {
      const connectFileId = 'failed-legacy-id';
      const data: ConnectFileItem[] = [
        {
          id: '1',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: connectFileId,
          origin: OriginType.model3D,
          'Product Name,Product': 'Item',
        },
      ];

      // Make getDirectoryHandle fail for legacy structure
      connectFilesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new Error('Failed to create directory'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveConnectFileData(connectFileId, null, data);

      expect(result).toEqual(false);
      expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: true });
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to save connect file data for ${connectFileId}:`,
        expect.any(Error)
      );

      consoleErrorSpy.mockRestore();
    });

    it('should return false when legacy file handle creation fails (versionId = null)', async () => {
      const connectFileId = 'file-error-legacy-id';
      const data: ConnectFileItem[] = [
        {
          id: '1',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: connectFileId,
          origin: OriginType.model3D,
          'Product Name,Product': 'Item',
        },
      ];

      const mockConnectFileSubDirHandle = {
        getFileHandle: jest.fn().mockRejectedValue(new Error('Failed to get file handle')),
        name: connectFileId,
        kind: 'directory',
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      connectFilesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockConnectFileSubDirHandle);

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveConnectFileData(connectFileId, null, data);

      expect(result).toEqual(false);
      expect(mockConnectFileSubDirHandle.getFileHandle).toHaveBeenCalledWith('data.json', { create: true });
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to save connect file data for ${connectFileId}:`,
        expect.any(Error)
      );

      consoleErrorSpy.mockRestore();
    });
  });

  describe('loadConnectFileData  - Versioned Path (with versionId)', () => {
    it('should load data from a file successfully', async () => {
      const connectFileId = 'test-file-id';
      const mockData = [
        {
          id: '1',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: mockConnectFileId,
          origin: OriginType.model3D,
          'Product Name,Product': 'M_RPC Beetle',
        },
      ];

      // Set up the file to return mock JSON data
      file.text.mockResolvedValueOnce(JSON.stringify(mockData));

      const result = await service.loadConnectFileData(mockConnectFileId, mockVersionId);

      expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(mockConnectFileId, { create: false });
      expect(fileHandle.getFile).toHaveBeenCalled();
      expect(file.text).toHaveBeenCalled();
      expect(result).toEqual(mockData);
    });

    it('should throw an error when Directory does not exist', async () => {
      const connectFileId = 'non-existent-file-id';

      // Make the getFileHandle operation fail
      connectFilesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(
        new Error(`Directory ${connectFileId} not found`)
      );

      await expect(service.loadConnectFileData(connectFileId, mockVersionId)).rejects.toThrow(
        `Connect file ${connectFileId}/${mockVersionId} not found or corrupted: Directory ${connectFileId} not found`
      );

      expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalled();
    });

    it('should throw an error when file content is not valid JSON', async () => {
      const connectFileId = 'corrupted-file-id';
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
        const result = await service.loadConnectFileData(connectFileId, mockVersionId);

        // Expect the result to be an empty array
        expect(result).toEqual([]);

        // Verify error was logged properly
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Failed to read connect file ${connectFileId}/${mockVersionId}:`,
          parseError
        );

        consoleErrorSpy.mockRestore();
      } finally {
        // Restore original JSON.parse
        JSON.parse = originalJSONParse;
      }
    });

    it('should handle null directory handle', async () => {
      const spy = jest.spyOn(service as any, 'getConnectFilesDirectory').mockResolvedValueOnce(null as any);

      // Updated expectation to match current implementation
      await expect(service.loadConnectFileData('id', mockVersionId)).rejects.toThrow(
        `Connect file id/${mockVersionId} not found or corrupted: Cannot read properties of null (reading 'getDirectoryHandle')`
      );

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('loadConnectFileData - Legacy Path (versionId = null)', () => {
    it('should load data from legacy flat structure successfully when versionId is null', async () => {
      const connectFileId = 'legacy-file-id';
      const mockData = [
        {
          id: '1',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: connectFileId,
          origin: OriginType.model3D,
          'Product Name,Product': 'Legacy Item',
        },
      ];

      // Mock the legacy flat structure: connect-files/{connectFileId}/data.json
      const connectFileSubDirHandle = {
        getFileHandle: jest.fn().mockResolvedValue(fileHandle),
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      connectFilesDirectoryHandle.getDirectoryHandle.mockResolvedValueOnce(connectFileSubDirHandle);
      file.text.mockResolvedValueOnce(JSON.stringify(mockData));

      const result = await service.loadConnectFileData(connectFileId, null);

      // Verify it uses the flat structure (no versionId subdirectory)
      expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: false });
      expect(connectFileSubDirHandle.getFileHandle).toHaveBeenCalledWith('data.json', { create: false });
      expect(fileHandle.getFile).toHaveBeenCalled();
      expect(file.text).toHaveBeenCalled();
      expect(result).toEqual(mockData);
    });

    it('should throw an error when legacy directory does not exist (versionId = null)', async () => {
      const connectFileId = 'non-existent-legacy-id';

      // Make the getDirectoryHandle operation fail for legacy structure
      connectFilesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(
        new Error(`Directory ${connectFileId} not found`)
      );

      await expect(service.loadConnectFileData(connectFileId, null)).rejects.toThrow(
        `Connect file ${connectFileId} not found or corrupted: Directory ${connectFileId} not found`
      );

      expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: false });
    });

    it('should throw an error when legacy file does not exist (versionId = null)', async () => {
      const connectFileId = 'missing-file-legacy-id';

      const connectFileSubDirHandle = {
        getFileHandle: jest.fn().mockRejectedValue(new Error('File not found')),
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      connectFilesDirectoryHandle.getDirectoryHandle.mockResolvedValueOnce(connectFileSubDirHandle);

      await expect(service.loadConnectFileData(connectFileId, null)).rejects.toThrow(
        `Connect file ${connectFileId} not found or corrupted: File not found`
      );

      expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: false });
      expect(connectFileSubDirHandle.getFileHandle).toHaveBeenCalledWith('data.json', { create: false });
    });
  });

  describe('connectFileExists - Versioned Path (with versionId)', () => {
    it('should return true when a file exists', async () => {
      const connectFileId = 'existing-file-id';
      const mockVersionDirHandle = {
        getFileHandle: jest.fn().mockResolvedValue(fileHandle),
        name: mockVersionId,
        kind: 'directory',
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;
      const mockConnectFileSubDirHandle = {
        getDirectoryHandle: jest.fn().mockResolvedValue(mockVersionDirHandle),
        entries: jest.fn(),
        removeEntry: jest.fn(),
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      connectFilesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockConnectFileSubDirHandle);
      const result = await service.connectFileExists(connectFileId, mockVersionId);

      expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: false });
      expect(result).toEqual(true);
    });

    it('should return false when a file does not exist', async () => {
      const connectFileId = 'non-existent-file-id';
      const mockVersionDirHandle = {
        getFileHandle: jest.fn().mockRejectedValueOnce('File does not exist'),
        name: mockVersionId,
        kind: 'directory',
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;
      const mockConnectFileSubDirHandle = {
        getDirectoryHandle: jest.fn().mockResolvedValue(mockVersionDirHandle),
        entries: jest.fn(),
        removeEntry: jest.fn(),
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      connectFilesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockConnectFileSubDirHandle);
      const result = await service.connectFileExists(connectFileId, mockVersionId);

      expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: false });
      expect(result).toEqual(false);
    });
  });

  describe('connectFileExists - Legacy Path (versionId = null)', () => {
    it('should return true when legacy file exists (versionId = null)', async () => {
      const connectFileId = 'legacy-existing-file-id';

      // Mock the legacy flat structure: connect-files/{connectFileId}/data.json
      const mockConnectFileSubDirHandle = {
        getFileHandle: jest.fn().mockResolvedValue(fileHandle),
        name: connectFileId,
        kind: 'directory',
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      connectFilesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockConnectFileSubDirHandle);

      const result = await service.connectFileExists(connectFileId, null);

      expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: false });
      expect(mockConnectFileSubDirHandle.getFileHandle).toHaveBeenCalledWith('data.json');
      expect(result).toEqual(true);
    });

    it('should return false when legacy file does not exist (versionId = null)', async () => {
      const connectFileId = 'legacy-non-existent-file-id';

      // Mock the legacy flat structure with file not found
      const mockConnectFileSubDirHandle = {
        getFileHandle: jest.fn().mockRejectedValue(new Error('File does not exist')),
        name: connectFileId,
        kind: 'directory',
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      connectFilesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockConnectFileSubDirHandle);

      const result = await service.connectFileExists(connectFileId, null);

      expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: false });
      expect(mockConnectFileSubDirHandle.getFileHandle).toHaveBeenCalledWith('data.json');
      expect(result).toEqual(false);
    });
  });

  describe('eraseEstimateData', () => {
    it('should delete an estimate subfolder successfully', async () => {
      const estimateId = 'test-estimate-id';

      // Make the removeEntry operation succeed
      estimatesDirectoryHandle.removeEntry.mockResolvedValueOnce(undefined);

      const result = await service.eraseEstimateData(estimateId);

      expect(estimatesDirectoryHandle.removeEntry).toHaveBeenCalledWith(estimateId, { recursive: true });
      expect(result).toEqual(true);
    });

    it('should return false and log error when deleting an estimate subfolder fails', async () => {
      const estimateId = 'test-estimate-id';

      // Make the removeEntry operation fail
      estimatesDirectoryHandle.removeEntry.mockRejectedValueOnce(new Error('Delete error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const result = await service.eraseEstimateData(estimateId);

      expect(estimatesDirectoryHandle.removeEntry).toHaveBeenCalled();
      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to delete estimate subfolder ${estimateId}:`,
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
          itemDescription: 'M_RPC Beetle',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'test-reference-id',
          jobModelId: 'model-id',
          origin: OriginType.model3D,
          count: { value: 10 },
        },
      ];

      const result = await service.saveEstimateItems(estimateId, items);

      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(estimateId, { create: true });
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('items.json', { create: true });
      expect(fileHandle.createWritable).toHaveBeenCalled();

      // Updated assertions for compressed data format
      expect(writableStream.write).toHaveBeenNthCalledWith(1, 'COMPRESSED');
      expect(writableStream.write).toHaveBeenCalledTimes(2); // Once for marker, once for data

      expect(writableStream.close).toHaveBeenCalled();
      expect(result).toEqual(true);
    });

    it('should return false and log error when saving estimate data fails', async () => {
      const estimateId = 'test-estimate-id';
      const items: ConnectFileItem[] = [
        {
          id: '1',
          itemDescription: 'M_RPC Beetle',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'test-reference-id',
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
      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(`Error saving items for estimate ${estimateId}:`, expect.any(Error));
      consoleErrorSpy.mockRestore();
    });

    it('should handle errors when getting estimate directory fails', async () => {
      const estimateId = 'test-estimate-id';
      const items: ConnectFileItem[] = [
        {
          id: '1',
          itemDescription: 'M_RPC Beetle',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'test-reference-id',
          jobModelId: 'model-id',
          origin: OriginType.model3D,
          count: { value: 10 },
        },
      ];
      estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new Error('Estimates dir not found'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveEstimateItems(estimateId, items);

      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to write items for estimate ${estimateId}:`,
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
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'test-reference-id',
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
        `Failed to read items for estimate ${estimateId}:`,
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
      expect(consoleWarnSpy).toHaveBeenCalledWith(`Items for estimate ${estimateId} not found: Directory not found`);
      consoleWarnSpy.mockRestore();
    });

    it('should return empty array and log warning when file does not exist in estimate directory', async () => {
      const estimateId = 'test-estimate-id';
      mockEstimateSubDirHandle.getFileHandle.mockRejectedValueOnce(new Error('File not found'));

      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      const result = await service.loadEstimateItems(estimateId);

      expect(result).toEqual([]);
      expect(consoleWarnSpy).toHaveBeenCalledWith(`Items for estimate ${estimateId} not found: File not found`);
      consoleWarnSpy.mockRestore();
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
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await (service as any).readJsonFromFile(fileHandle, 'test file', defaultValue);

      expect(result).toEqual(defaultValue);
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });

    it('should log error and return default value when JSON parsing fails', async () => {
      const defaultValue: any[] = [];
      file.text.mockResolvedValueOnce('invalid json');

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const result = await (service as any).readJsonFromFile(fileHandle, 'test file', defaultValue);

      expect(result).toEqual(defaultValue);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to read test file:', expect.any(Error));
      consoleErrorSpy.mockRestore();
    });

    it('should log error and return default value when file reading fails', async () => {
      const defaultValue: any[] = [];
      fileHandle.getFile.mockRejectedValueOnce(new Error('Read error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const result = await (service as any).readJsonFromFile(fileHandle, 'test file', defaultValue);

      expect(result).toEqual(defaultValue);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to read test file:', expect.any(Error));
      consoleErrorSpy.mockRestore();
    });

    it('should read and decompress COMPRESSED data successfully', async () => {
      const mockData = { id: '1', name: 'Compressed Item' };
      const compressedData = new ArrayBuffer(20);
      const decompressedData = new Uint8Array(new TextEncoder().encode(JSON.stringify(mockData)));
      const headerBytes = new TextEncoder().encode('COMPRESSED');

      // Mock file.slice for the data portion (after header)
      file.slice = jest.fn().mockImplementation((start: number, end?: number) => {
        if (start === 0 && end === 10) {
          // Header request - return mock Blob with COMPRESSED marker
          return {
            arrayBuffer: jest.fn().mockResolvedValue(headerBytes.buffer),
            text: jest.fn(),
            size: 10,
            type: 'application/octet-stream',
          } as unknown as Blob;
        } else if (start === 10) {
          // Compressed data request
          return {
            arrayBuffer: jest.fn().mockResolvedValue(compressedData),
            text: jest.fn(),
            size: 20,
            type: 'application/octet-stream',
          } as unknown as Blob;
        }
        return file;
      });

      // Mock decompressData to return decompressed content
      jest.spyOn(service as any, 'decompressData').mockResolvedValueOnce(decompressedData);

      const result = await (service as any).readJsonFromFile(fileHandle, 'test compressed file', {});

      expect(file.slice).toHaveBeenCalledWith(0, 10); // Header check
      expect(file.slice).toHaveBeenCalledWith(10); // Data slice
      expect(service['decompressData']).toHaveBeenCalledWith(compressedData);
      expect(result).toEqual(mockData);
    });

    it('should return default value when decompression fails', async () => {
      const defaultValue = { default: true };
      const headerBytes = new TextEncoder().encode('COMPRESSED');

      file.slice = jest.fn().mockImplementation((start: number, end?: number) => {
        if (start === 0 && end === 10) {
          return {
            arrayBuffer: jest.fn().mockResolvedValue(headerBytes.buffer),
            size: 10,
            type: 'application/octet-stream',
          } as unknown as Blob;
        } else {
          return {
            arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(20)),
            size: 20,
            type: 'application/octet-stream',
          } as unknown as Blob;
        }
      });

      // Mock decompressData to return null (failure)
      jest.spyOn(service as any, 'decompressData').mockResolvedValueOnce(null);
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await (service as any).readJsonFromFile(fileHandle, 'test compressed file', defaultValue);

      expect(result).toEqual(defaultValue);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to decompress test compressed file');
      consoleErrorSpy.mockRestore();
    });

    it('should handle legacy files without markers', async () => {
      const mockData = { id: '1', name: 'Legacy Item' };
      const jsonString = JSON.stringify(mockData);
      const headerBytes = new TextEncoder().encode(jsonString.substring(0, 10));

      file.slice = jest.fn().mockImplementation((start: number, end?: number) => {
        if (start === 0 && end === 10) {
          return {
            arrayBuffer: jest.fn().mockResolvedValue(headerBytes.buffer),
            size: 10,
            type: 'application/octet-stream',
          } as unknown as Blob;
        }
        return file;
      });

      file.text.mockResolvedValueOnce(jsonString);

      const result = await (service as any).readJsonFromFile(fileHandle, 'test legacy file', {});

      expect(file.slice).toHaveBeenCalledWith(0, 10);
      expect(file.text).toHaveBeenCalled();
      expect(result).toEqual(mockData);
    });
  });

  describe('OPFS Record Retrieval Operations', () => {
    describe('getEstimateItemById', () => {
      const estimateId = 'test-estimate';
      const mockItems: ConnectFileItem[] = [
        {
          id: 'item-1',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
        },
        {
          id: 'item-2',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 2 },
        },
      ];

      const mockEstimateSubDirHandle = {
        getFileHandle: jest.fn(),
        entries: jest.fn(),
        removeEntry: jest.fn(),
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
        file.text.mockRejectedValueOnce(new Error('Read failed'));
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.getEstimateItemById(estimateId, 'item-1');

        expect(result).toBeNull();
        expect(consoleErrorSpy).toHaveBeenCalled();
        consoleErrorSpy.mockRestore();
      });

      it('should handle general errors in getEstimateRecordById and return null', async () => {
        jest.spyOn(service as any, 'loadEstimateItems').mockRejectedValueOnce(new Error('General error'));

        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.getEstimateItemById(estimateId, 'item-1');

        expect(result).toBeNull();

        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Failed to find item with ID item-1 for estimate ${estimateId}:`,
          expect.any(Error)
        );

        consoleErrorSpy.mockRestore();
      });
    });
  });

  describe('Takeoff Data Creation Operations', () => {
    // Common test data and setup for both createTakeoffItem and createTakeoffElement tests
    const testEstimateId = 'test-estimate-id';
    const emptyEstimateId = 'empty-estimate-id';
    const errorEstimateId = 'error-estimate-id';
    const exceptionEstimateId = 'exception-estimate-id';
    const multipleItemsEstimateId = 'multiple-items-estimate';

    // Common test helpers
    const createMockConnectFileItem = (id: string, estimateId: string, parentId?: string): ConnectFileItem => ({
      id,
      itemDescription: `${parentId ? 'Child' : 'Test'} Item ${id}`,
      itemType: ArchitecturalItemTypes.objectType,
      origin: OriginType.manual,
      count: { value: 3 },
      estimateId,
      ...(parentId && { parentId }),
    });
  });

  describe('PSet Definition Operations', () => {
    const mockPsetDefinitions = [{ id: 'pset1', name: 'PSet 1' } as any, { id: 'pset2', name: 'PSet 2' } as any];
    const mockConnectFileId = 'test-connect-file-id';
    const mockConnectFileId2 = 'test-connect-file-id-2';
    const mockVersionId = 'test-version-id';
    const mockVersionId2 = 'test-version-id-2';
    const mockPsetDefinitions2 = [{ id: 'pset3', name: 'PSet 3' } as any, { id: 'pset4', name: 'PSet 4' } as any];

    describe('savePSetDefinition - Versioned Path (with versionId)', () => {
      it('should save PSet definition successfully', async () => {
        // Create a spy for writeJsonToFile to return success
        const writeJsonSpy = jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

        // Create a directory handle spy with version nesting
        const getDirSpy = jest.spyOn(service as any, 'getConnectFilesDirectory').mockResolvedValue({
          getDirectoryHandle: jest.fn().mockResolvedValue({
            getDirectoryHandle: jest.fn().mockResolvedValue({
              getFileHandle: jest.fn().mockResolvedValue(fileHandle),
            }),
          }),
        });

        const result = await service.savePSetDefinition(mockConnectFileId, mockVersionId, mockPsetDefinitions);

        expect(result).toEqual(true);
        expect(writeJsonSpy).toHaveBeenCalledWith(
          expect.anything(),
          mockPsetDefinitions,
          expect.stringContaining(mockConnectFileId)
        );

        writeJsonSpy.mockRestore();
        getDirSpy.mockRestore();
      });

      it('should handle errors when saving PSet definition', async () => {
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        // Make the getDirectoryHandle fail
        jest.spyOn(service as any, 'getConnectFilesDirectory').mockRejectedValueOnce(new Error('Failed to write'));

        const result = await service.savePSetDefinition(mockConnectFileId, mockVersionId, mockPsetDefinitions);

        expect(result).toEqual(false);
        expect(consoleErrorSpy).toHaveBeenCalled();

        consoleErrorSpy.mockRestore();
      });
    });

    describe('savePSetDefinition - Legacy Path (versionId = null)', () => {
      it('should save PSet definition successfully to legacy structure (versionId = null)', async () => {
        const connectFileId = 'legacy-pset-file-id';
        const mockPsetDefs: PsetDefinition[] = [
          { propertyName: 'Property1', pSetName: 'PSet1', propertyType: PropertyType.StringValue, id: 'pset1' },
        ];

        // Mock the legacy flat structure
        const mockConnectFileSubDirHandle = {
          getFileHandle: jest.fn().mockResolvedValue(fileHandle),
          name: connectFileId,
          kind: 'directory',
        } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

        connectFilesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockConnectFileSubDirHandle);

        // Mock writeJsonToFile to return true
        const writeJsonSpy = jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

        const result = await service.savePSetDefinition(connectFileId, null, mockPsetDefs);

        expect(result).toEqual(true);
        expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: true });
        expect(mockConnectFileSubDirHandle.getFileHandle).toHaveBeenCalledWith('pSetDef.json', { create: true });
        expect(writeJsonSpy).toHaveBeenCalledWith(
          expect.anything(),
          mockPsetDefs,
          expect.stringContaining(connectFileId)
        );

        writeJsonSpy.mockRestore();
      });

      it('should return false when saving PSet definition to legacy structure fails (versionId = null)', async () => {
        const connectFileId = 'legacy-failed-pset-id';
        const mockPsetDefs: PsetDefinition[] = [
          { propertyName: 'Property1', pSetName: 'PSet1', propertyType: PropertyType.StringValue, id: 'pset1' },
        ];

        // Make getDirectoryHandle fail for legacy structure
        connectFilesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new Error('Directory creation failed'));

        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.savePSetDefinition(connectFileId, null, mockPsetDefs);

        expect(result).toEqual(false);
        expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: true });
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Failed to save pSetDef data for ${connectFileId}:`,
          expect.any(Error)
        );

        consoleErrorSpy.mockRestore();
      });
    });

    describe('loadPSetDefinition - Versioned Path (with versionId)', () => {
      it('should load PSet definition successfully', async () => {
        // Mock the readJsonFromFile method to return the expected data
        const readJsonSpy = jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue(mockPsetDefinitions);

        const getDirSpy = jest.spyOn(service as any, 'getConnectFilesDirectory').mockResolvedValue({
          getDirectoryHandle: jest.fn().mockResolvedValue({
            getDirectoryHandle: jest.fn().mockResolvedValue({
              getFileHandle: jest.fn().mockResolvedValue(fileHandle),
            }),
          }),
        });

        const result = await service.loadPSetDefinition(mockConnectFileId, mockVersionId);

        expect(result).toEqual(mockPsetDefinitions);

        readJsonSpy.mockRestore();
        getDirSpy.mockRestore();
      });

      it('should return null when PSet definition file is not found', async () => {
        const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

        // Make the directory handle throw an error
        jest.spyOn(service as any, 'getConnectFilesDirectory').mockRejectedValueOnce(new Error('Directory not found'));

        const result = await service.loadPSetDefinition(mockConnectFileId, mockVersionId);

        expect(result).toBeNull();
        expect(consoleWarnSpy).toHaveBeenCalled();

        consoleWarnSpy.mockRestore();
      });
    });

    describe('loadPSetDefinition - Legacy Path (versionId = null)', () => {
      it('should load PSet definition successfully from legacy structure (versionId = null)', async () => {
        const connectFileId = 'legacy-pset-file-id';
        const mockPsetDefs: PsetDefinition[] = [
          { propertyName: 'Property1', pSetName: 'PSet1', propertyType: PropertyType.StringValue, id: 'pset1' },
        ];

        // Mock the legacy flat structure
        const mockConnectFileSubDirHandle = {
          getFileHandle: jest.fn().mockResolvedValue(fileHandle),
          name: connectFileId,
          kind: 'directory',
        } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

        connectFilesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockConnectFileSubDirHandle);

        // Mock readJsonFromFile to return the mock data
        const readJsonSpy = jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue(mockPsetDefs);

        const result = await service.loadPSetDefinition(connectFileId, null);

        expect(result).toEqual(mockPsetDefs);
        expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: false });
        expect(mockConnectFileSubDirHandle.getFileHandle).toHaveBeenCalledWith('pSetDef.json', { create: false });
        expect(readJsonSpy).toHaveBeenCalledWith(expect.anything(), expect.stringContaining(connectFileId), null);

        readJsonSpy.mockRestore();
      });

      it('should return null when loading PSet definition from legacy structure fails (versionId = null)', async () => {
        const connectFileId = 'legacy-failed-pset-id';

        // Make getDirectoryHandle fail for legacy structure
        connectFilesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new Error('Directory not found'));

        const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

        const result = await service.loadPSetDefinition(connectFileId, null);

        expect(result).toBeNull();
        expect(connectFilesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(connectFileId, { create: false });
        expect(consoleWarnSpy).toHaveBeenCalledWith(
          expect.stringContaining(
            `PSet definition for connect file ${connectFileId} not found or corrupted: Directory not found`
          )
        );

        consoleWarnSpy.mockRestore();
      });
    });

    describe('loadPSetDefinitions', () => {
      it('should load multiple PSet definitions successfully', async () => {
        // Mock loadPSetDefinition to return appropriate mock data based on ID
        const loadPSetDefSpy = jest.spyOn(service, 'loadPSetDefinition').mockImplementation((id, versionId) => {
          if (id === mockConnectFileId) return Promise.resolve(mockPsetDefinitions);
          if (id === mockConnectFileId2) return Promise.resolve(mockPsetDefinitions2);
          return Promise.resolve(null);
        });

        const connectFileVersions: { connectFileId: string; versionId: string }[] = [
          { connectFileId: mockConnectFileId, versionId: mockVersionId },
          { connectFileId: mockConnectFileId2, versionId: mockVersionId2 },
        ];
        const result = await service.loadPSetDefinitions(connectFileVersions);

        expect(result).toHaveLength(2);
        expect(result[0]).toEqual({
          connectFileId: mockConnectFileId,
          connectVersionId: mockVersionId,
          pSetDefinitions: mockPsetDefinitions,
        });
        expect(result[1]).toEqual({
          connectFileId: mockConnectFileId2,
          connectVersionId: mockVersionId2,
          pSetDefinitions: mockPsetDefinitions2,
        });

        loadPSetDefSpy.mockRestore();
      });

      it('should handle errors for individual connect files', async () => {
        // Mock loadPSetDefinition to succeed for first ID and fail for second ID
        const loadPSetDefSpy = jest.spyOn(service, 'loadPSetDefinition').mockImplementation((id, versionId) => {
          if (id === mockConnectFileId) return Promise.resolve(mockPsetDefinitions);
          if (id === mockConnectFileId2) return Promise.reject(new Error('Test Error')); // Simulate failure
          return Promise.resolve(null);
        });
        const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

        const connectFileVersions: { connectFileId: string; versionId: string }[] = [
          { connectFileId: mockConnectFileId, versionId: mockVersionId },
          { connectFileId: mockConnectFileId2, versionId: mockVersionId2 },
        ];
        const result = await service.loadPSetDefinitions(connectFileVersions);

        expect(result).toHaveLength(2);
        expect(result[0]).toEqual({
          connectFileId: mockConnectFileId,
          connectVersionId: mockVersionId,
          pSetDefinitions: mockPsetDefinitions,
        });
        expect(result[1]).toEqual({
          connectFileId: mockConnectFileId2,
          connectVersionId: mockVersionId2,
          pSetDefinitions: null,
        });
        expect(consoleWarnSpy).toHaveBeenCalled();

        loadPSetDefSpy.mockRestore();
        consoleWarnSpy.mockRestore();
      });
    });

    describe('savePSetDefinitions', () => {
      it('should save multiple PSet definitions successfully', async () => {
        const psetDefsWithConnectFileIds = [
          { connectFileId: mockConnectFileId, connectVersionId: mockVersionId, pSetDefinitions: mockPsetDefinitions },
          { connectFileId: 'connect-file-2', connectVersionId: 'version-2', pSetDefinitions: [] },
        ];

        // Spy on the single savePSetDefinition method
        const saveSpy = jest.spyOn(service, 'savePSetDefinition').mockResolvedValue(true);

        const result = await service.savePSetDefinitions(psetDefsWithConnectFileIds);

        expect(result).toEqual(true);
        expect(saveSpy).toHaveBeenCalledTimes(2);
        expect(saveSpy).toHaveBeenCalledWith(mockConnectFileId, mockVersionId, mockPsetDefinitions);
        expect(saveSpy).toHaveBeenCalledWith('connect-file-2', 'version-2', []);
      });

      it('should handle empty input gracefully', async () => {
        const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

        const result = await service.savePSetDefinitions([]);

        expect(result).toEqual(true);
        expect(consoleWarnSpy).toHaveBeenCalledWith('No PSet definitions provided to save');
        consoleWarnSpy.mockRestore();
      });

      it('should handle partial failures', async () => {
        const psetDefsWithConnectFileIds = [
          { connectFileId: mockConnectFileId, connectVersionId: mockVersionId, pSetDefinitions: mockPsetDefinitions },
          { connectFileId: 'connect-file-2', connectVersionId: 'version-2', pSetDefinitions: [] },
        ];

        // First save succeeds, second fails
        const saveSpy = jest.spyOn(service, 'savePSetDefinition').mockImplementation((connectFileId) => {
          if (connectFileId === mockConnectFileId) return Promise.resolve(true);
          return Promise.resolve(false);
        });

        const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
        const result = await service.savePSetDefinitions(psetDefsWithConnectFileIds);

        expect(result).toEqual(false);
        expect(consoleWarnSpy).toHaveBeenCalledWith('Some PSet definitions failed to save: 1 failures');
        consoleWarnSpy.mockRestore();
      });

      it('should handle exceptions during save', async () => {
        const psetDefsWithConnectFileIds = [
          { connectFileId: mockConnectFileId, connectVersionId: mockVersionId, pSetDefinitions: mockPsetDefinitions },
        ];

        // Make the save throw an error
        jest.spyOn(service, 'savePSetDefinition').mockRejectedValue(new Error('Save failed'));
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.savePSetDefinitions(psetDefsWithConnectFileIds);

        expect(result).toEqual(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith('Error saving multiple PSet definitions:', expect.any(Error));
        consoleErrorSpy.mockRestore();
      });
    });
  });

  // Add tests for compression and decompression methods
  describe('Data Compression and Decompression', () => {
    it('should compress data successfully', async () => {
      // Access the private method using type assertion
      const compressData = (service as any).compressData.bind(service);

      // Create test data
      const testData = new Uint8Array([1, 2, 3, 4, 5]);

      // Call the method
      const result = await compressData(testData);

      // Expect the result to be an ArrayBuffer (mock returns a 10-byte buffer)
      expect(result).toBeTruthy();
      expect(result instanceof ArrayBuffer).toEqual(true);
    });

    it('should decompress data successfully', async () => {
      // Access the private method using type assertion
      const decompressData = (service as any).decompressData.bind(service);

      // Create test data (a mock compressed buffer)
      const testData = new ArrayBuffer(10);

      // Call the method
      const result = await decompressData(testData);

      // Expect the result to be a Uint8Array (mock should return something)
      expect(result).toBeTruthy();
    });

    it('should handle compression errors gracefully', async () => {
      // Override the mock to simulate an error
      global.ReadableStream = class ErrorReadableStream {
        constructor() {
          throw new Error('Mock stream error');
        }
      } as any;
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      // Access the private method using type assertion
      const compressData = (service as any).compressData.bind(service);

      // Call the method with test data
      const result = await compressData(new Uint8Array([1, 2, 3]));

      // Expect the result to be null when compression fails
      expect(result).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalledWith('Data compression failed:', expect.any(Error));
      consoleErrorSpy.mockRestore();
    });
  });

  describe('Additional Data Storage Operations', () => {
    const mockEstimateId = 'test-estimate-id';
    const mockItems = [
      {
        id: 'item1',
        name: 'Item 1',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.manual,
      } as ConnectFileItem,
      {
        id: 'item2',
        name: 'Item 2',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.manual,
      } as ConnectFileItem,
    ];
    const mockChangeSetDetails = [
      { id: 'changeset1', name: 'Change Set 1' } as any,
      { id: 'changeset2', name: 'Change Set 2' } as any,
    ];

    describe('saveManualTakeoffData and loadManualTakeoffData', () => {
      it('should save manual takeoff data successfully', async () => {
        // Set up spy for the writeJsonToFile method
        const writeJsonSpy = jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValueOnce(true);
        // Set up spy for getEstimatesDirectory to avoid actual file system calls
        const getEstimatesDirSpy = jest.spyOn(service as any, 'getEstimatesDirectory').mockResolvedValueOnce({
          getDirectoryHandle: jest.fn().mockResolvedValueOnce({
            getFileHandle: jest.fn().mockResolvedValueOnce('fileHandle'),
          }),
        });

        const result = await service.saveManualTakeoffData(mockEstimateId, mockItems);

        expect(result).toEqual(true);
        expect(getEstimatesDirSpy).toHaveBeenCalled();
        expect(writeJsonSpy).toHaveBeenCalledWith('fileHandle', mockItems, expect.stringContaining(mockEstimateId));

        writeJsonSpy.mockRestore();
        getEstimatesDirSpy.mockRestore();
      });

      it('should handle errors when saving manual takeoff data', async () => {
        // Make getEstimatesDirectory throw an error
        jest.spyOn(service as any, 'getEstimatesDirectory').mockRejectedValueOnce(new Error('Directory access failed'));
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.saveManualTakeoffData(mockEstimateId, mockItems);

        expect(result).toEqual(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Failed to save manual takeoff data for estimate ${mockEstimateId}:`,
          expect.any(Error)
        );
        consoleErrorSpy.mockRestore();
      });

      it('should load manual takeoff data successfully', async () => {
        // Set up spy for the readJsonFromFile method
        const readJsonSpy = jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValueOnce(mockItems);
        // Set up spy for getEstimatesDirectory to avoid actual file system calls
        const getEstimatesDirSpy = jest.spyOn(service as any, 'getEstimatesDirectory').mockResolvedValueOnce({
          getDirectoryHandle: jest.fn().mockResolvedValueOnce({
            getFileHandle: jest.fn().mockResolvedValueOnce('fileHandle'),
          }),
        });

        const result = await service.loadManualTakeoffData(mockEstimateId);

        expect(result).toEqual(mockItems);
        expect(getEstimatesDirSpy).toHaveBeenCalled();
        expect(readJsonSpy).toHaveBeenCalledWith('fileHandle', expect.stringContaining(mockEstimateId), null);

        readJsonSpy.mockRestore();
        getEstimatesDirSpy.mockRestore();
      });

      it('should return null when manual takeoff data file is not found', async () => {
        // Make getEstimatesDirectory throw an error
        jest.spyOn(service as any, 'getEstimatesDirectory').mockRejectedValueOnce(new Error('Directory not found'));
        const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

        const result = await service.loadManualTakeoffData(mockEstimateId);

        expect(result).toBeNull();
        expect(consoleWarnSpy).toHaveBeenCalledWith(
          `Manual takeoff data for estimate ${mockEstimateId} not found or corrupted: Directory not found`
        );
        consoleWarnSpy.mockRestore();
      });
    });

    describe('saveChangesets and loadChangesets', () => {
      it('should save changesets successfully', async () => {
        // Set up spy for the writeJsonToFile method
        const writeJsonSpy = jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValueOnce(true);
        // Set up spy for getEstimatesDirectory to avoid actual file system calls
        const getEstimatesDirSpy = jest.spyOn(service as any, 'getEstimatesDirectory').mockResolvedValueOnce({
          getDirectoryHandle: jest.fn().mockResolvedValueOnce({
            getFileHandle: jest.fn().mockResolvedValueOnce('fileHandle'),
          }),
        });

        const result = await service.saveChangesets(mockEstimateId, mockChangeSetDetails);

        expect(result).toEqual(true);
        expect(getEstimatesDirSpy).toHaveBeenCalled();
        expect(writeJsonSpy).toHaveBeenCalledWith(
          'fileHandle',
          mockChangeSetDetails,
          expect.stringContaining(mockEstimateId)
        );

        writeJsonSpy.mockRestore();
        getEstimatesDirSpy.mockRestore();
      });

      it('should handle errors when saving changesets', async () => {
        // Make getEstimatesDirectory throw an error
        jest.spyOn(service as any, 'getEstimatesDirectory').mockRejectedValueOnce(new Error('Directory access failed'));
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.saveChangesets(mockEstimateId, mockChangeSetDetails);

        expect(result).toEqual(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Failed to save changesets for estimate ${mockEstimateId}:`,
          expect.any(Error)
        );
        consoleErrorSpy.mockRestore();
      });

      it('should load changesets successfully', async () => {
        // Set up spy for the readJsonFromFile method
        const readJsonSpy = jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValueOnce(mockChangeSetDetails);
        // Set up spy for getEstimatesDirectory to avoid actual file system calls
        const getEstimatesDirSpy = jest.spyOn(service as any, 'getEstimatesDirectory').mockResolvedValueOnce({
          getDirectoryHandle: jest.fn().mockResolvedValueOnce({
            getFileHandle: jest.fn().mockResolvedValueOnce('fileHandle'),
          }),
        });

        const result = await service.loadChangesets(mockEstimateId);

        expect(result).toEqual(mockChangeSetDetails);
        expect(getEstimatesDirSpy).toHaveBeenCalled();
        expect(readJsonSpy).toHaveBeenCalledWith('fileHandle', expect.stringContaining(mockEstimateId), null);

        readJsonSpy.mockRestore();
        getEstimatesDirSpy.mockRestore();
      });

      it('should return null when changesets file is not found', async () => {
        // Make getEstimatesDirectory throw an error
        jest.spyOn(service as any, 'getEstimatesDirectory').mockRejectedValueOnce(new Error('Directory not found'));
        const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

        const result = await service.loadChangesets(mockEstimateId);

        expect(result).toBeNull();
        expect(consoleWarnSpy).toHaveBeenCalledWith(
          `Changesets for estimate ${mockEstimateId} not found or corrupted: Directory not found`
        );
        consoleWarnSpy.mockRestore();
      });
    });

    describe('saveCustomPropertiesData and loadCustomPropertiesData', () => {
      const mockCustomPropertiesData = [
        { elementId: 'elem-001', propertyValues: { 'cp-001': 42, 'cp-002': 'Steel' } },
        { elementId: 'elem-002', propertyValues: { 'cp-001': 15 } },
      ];

      it('should save custom properties data successfully', async () => {
        const writeJsonSpy = jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValueOnce(true);
        const getEstimatesDirSpy = jest.spyOn(service as any, 'getEstimatesDirectory').mockResolvedValueOnce({
          getDirectoryHandle: jest.fn().mockResolvedValueOnce({
            getFileHandle: jest.fn().mockResolvedValueOnce('fileHandle'),
          }),
        });

        const result = await service.saveCustomPropertiesData(mockEstimateId, mockCustomPropertiesData);

        expect(result).toEqual(true);
        expect(getEstimatesDirSpy).toHaveBeenCalled();
        expect(writeJsonSpy).toHaveBeenCalledWith(
          'fileHandle',
          mockCustomPropertiesData,
          expect.stringContaining(mockEstimateId)
        );

        writeJsonSpy.mockRestore();
        getEstimatesDirSpy.mockRestore();
      });

      it('should handle errors when saving custom properties data', async () => {
        jest.spyOn(service as any, 'getEstimatesDirectory').mockRejectedValueOnce(new Error('Directory access failed'));
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.saveCustomPropertiesData(mockEstimateId, mockCustomPropertiesData);

        expect(result).toEqual(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Failed to save custom properties data for estimate ${mockEstimateId}:`,
          expect.any(Error)
        );
        consoleErrorSpy.mockRestore();
      });

      it('should load custom properties data successfully', async () => {
        const readJsonSpy = jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValueOnce(mockCustomPropertiesData);
        const getEstimatesDirSpy = jest.spyOn(service as any, 'getEstimatesDirectory').mockResolvedValueOnce({
          getDirectoryHandle: jest.fn().mockResolvedValueOnce({
            getFileHandle: jest.fn().mockResolvedValueOnce('fileHandle'),
          }),
        });

        const result = await service.loadCustomPropertiesData(mockEstimateId);

        expect(result).toEqual(mockCustomPropertiesData);
        expect(getEstimatesDirSpy).toHaveBeenCalled();
        expect(readJsonSpy).toHaveBeenCalledWith('fileHandle', expect.stringContaining(mockEstimateId), null);

        readJsonSpy.mockRestore();
        getEstimatesDirSpy.mockRestore();
      });

      it('should return null when custom properties data file is not found', async () => {
        jest.spyOn(service as any, 'getEstimatesDirectory').mockRejectedValueOnce(new Error('Directory not found'));
        const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

        const result = await service.loadCustomPropertiesData(mockEstimateId);

        expect(result).toBeNull();
        expect(consoleWarnSpy).toHaveBeenCalledWith(
          `Custom properties data for estimate ${mockEstimateId} not found or corrupted: Directory not found`
        );
        consoleWarnSpy.mockRestore();
      });
    });
  });

  // Add tests for compression and decompression
  describe('compressData and decompressData', () => {
    it('should compress data successfully', async () => {
      // Create a sample data buffer to compress
      const textEncoder = new TextEncoder();
      const sampleData = textEncoder.encode('{"id":"test","data":"sample"}');

      // Mock the Response.arrayBuffer to return a predictable result
      const mockCompressedBuffer = new ArrayBuffer(20);
      const responseSpy = jest.spyOn(Response.prototype, 'arrayBuffer').mockResolvedValueOnce(mockCompressedBuffer);

      const result = await (service as any).compressData(sampleData);

      // Verify compression functionality
      expect(result).toEqual(mockCompressedBuffer);

      // Restore the mock
      responseSpy.mockRestore();
    });

    it('should handle compression errors gracefully', async () => {
      // Create a sample data buffer to compress
      const textEncoder = new TextEncoder();
      const sampleData = textEncoder.encode('{"id":"test","data":"sample"}');

      // Mock the Response constructor to throw an error
      const originalResponse = global.Response;
      global.Response = jest.fn().mockImplementationOnce(() => {
        throw new Error('Compression error');
      }) as any;

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await (service as any).compressData(sampleData);

      // Verify error handling
      expect(result).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith('Data compression failed:', expect.any(Error));

      // Restore mocks
      global.Response = originalResponse;
      consoleSpy.mockRestore();
    });

    it('should decompress data successfully', async () => {
      // Create a mock compressed buffer
      const mockCompressedBuffer = new ArrayBuffer(20);

      // Create a mock decompressed result
      const mockDecompressedBuffer = new Uint8Array(10).buffer;

      // Mock the Response.arrayBuffer to return a predictable result
      const responseSpy = jest.spyOn(Response.prototype, 'arrayBuffer').mockResolvedValueOnce(mockDecompressedBuffer);

      const result = await (service as any).decompressData(mockCompressedBuffer);

      // Verify decompression functionality
      expect(result).toEqual(new Uint8Array(mockDecompressedBuffer));

      // Restore the mock
      responseSpy.mockRestore();
    });

    it('should handle decompression errors gracefully', async () => {
      // Create a mock compressed buffer
      const mockCompressedBuffer = new ArrayBuffer(20);

      // Mock the Response constructor to throw an error
      const originalResponse = global.Response;
      global.Response = jest.fn().mockImplementationOnce(() => {
        throw new Error('Decompression error');
      }) as any;

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await (service as any).decompressData(mockCompressedBuffer);

      // Verify error handling
      expect(result).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith('Data decompression failed:', expect.any(Error));

      // Restore mocks
      global.Response = originalResponse;
      consoleSpy.mockRestore();
    });
  });

  describe('saveEstimateElementsForParent', () => {
    const mockEstimateId = 'test-estimate-id';
    const mockParentId = 'test-parent-id';
    const mockElements: ConnectFileItem[] = [
      {
        id: 'element-1',
        parentId: mockParentId,
        itemDescription: 'Test Element 1',
        itemType: ArchitecturalItemTypes.objectType,
        connectFileId: 'test-reference-id',
        origin: OriginType.model3D,
        count: { value: 5 },
      },
      {
        id: 'element-2',
        parentId: mockParentId,
        itemDescription: 'Test Element 2',
        itemType: ArchitecturalItemTypes.objectType,
        connectFileId: 'test-reference-id',
        origin: OriginType.model3D,
        count: { value: 3 },
      },
    ];

    const mockEstimateSubDirHandle = {
      getDirectoryHandle: jest.fn(),
      getFileHandle: jest.fn(),
      entries: jest.fn(),
      removeEntry: jest.fn(),
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    const mockElementsSubDirHandle = {
      getFileHandle: jest.fn(),
      entries: jest.fn(),
      removeEntry: jest.fn(),
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      // Set up the estimates directory to return our mock estimate subfolder
      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);

      // Set up the estimate subfolder to return our mock elements subfolder
      mockEstimateSubDirHandle.getDirectoryHandle.mockResolvedValue(mockElementsSubDirHandle);

      // Set up the elements subfolder to return our mock file handle
      mockElementsSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
    });

    it('should save elements for a parent successfully', async () => {
      const result = await service.saveEstimateElementsForParent(mockEstimateId, mockParentId, mockElements);

      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(mockEstimateId, { create: true });
      expect(mockEstimateSubDirHandle.getDirectoryHandle).toHaveBeenCalledWith('elements', { create: true });
      expect(mockElementsSubDirHandle.getFileHandle).toHaveBeenCalledWith(expect.any(String), { create: true });
      expect(fileHandle.createWritable).toHaveBeenCalled();
      expect(writableStream.write).toHaveBeenNthCalledWith(1, 'COMPRESSED');
      expect(writableStream.write).toHaveBeenCalledTimes(2);
      expect(writableStream.close).toHaveBeenCalled();
      expect(result).toEqual(true);
    });

    it('should save empty elements array successfully', async () => {
      const emptyElements: ConnectFileItem[] = [];

      const result = await service.saveEstimateElementsForParent(mockEstimateId, mockParentId, emptyElements);

      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(mockEstimateId, { create: true });
      expect(mockEstimateSubDirHandle.getDirectoryHandle).toHaveBeenCalledWith('elements', { create: true });
      expect(mockElementsSubDirHandle.getFileHandle).toHaveBeenCalledWith(expect.any(String), { create: true });
      expect(result).toEqual(true);
    });

    it('should return false when estimate directory creation fails', async () => {
      estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new Error('Directory creation failed'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveEstimateElementsForParent(mockEstimateId, mockParentId, mockElements);

      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to write elements data for parent ${mockParentId} in estimate ${mockEstimateId}:`,
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });

    it('should return false when elements subdirectory creation fails', async () => {
      mockEstimateSubDirHandle.getDirectoryHandle.mockRejectedValueOnce(new Error('Elements dir creation failed'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveEstimateElementsForParent(mockEstimateId, mockParentId, mockElements);

      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to write elements data for parent ${mockParentId} in estimate ${mockEstimateId}:`,
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });

    it('should return false when file handle creation fails', async () => {
      mockElementsSubDirHandle.getFileHandle.mockRejectedValueOnce(new Error('File creation failed'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveEstimateElementsForParent(mockEstimateId, mockParentId, mockElements);

      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to write elements data for parent ${mockParentId} in estimate ${mockEstimateId}:`,
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });

    it('should return false when write operation fails', async () => {
      writableStream.write.mockRejectedValueOnce(new Error('Write error'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveEstimateElementsForParent(mockEstimateId, mockParentId, mockElements);

      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });

    it('should return false when stream close fails', async () => {
      writableStream.close.mockRejectedValueOnce(new Error('Close error'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveEstimateElementsForParent(mockEstimateId, mockParentId, mockElements);

      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });

    it('should handle large element arrays with compression', async () => {
      // Create a large array of elements
      const largeElements: ConnectFileItem[] = Array.from({ length: 15000 }, (_, i) => ({
        id: `element-${i}`,
        parentId: mockParentId,
        itemDescription: `Test Element ${i}`,
        itemType: ArchitecturalItemTypes.objectType,
        connectFileId: 'test-reference-id',
        origin: OriginType.model3D,
        count: { value: i },
      }));

      const result = await service.saveEstimateElementsForParent(mockEstimateId, mockParentId, largeElements);

      expect(result).toEqual(true);
      expect(writableStream.write).toHaveBeenNthCalledWith(1, 'COMPRESSED');
      expect(writableStream.write).toHaveBeenCalledTimes(2);
    });

    it('should create nested directory structure if not exists', async () => {
      const newEstimateId = 'new-estimate';
      const newParentId = 'new-parent';

      const result = await service.saveEstimateElementsForParent(newEstimateId, newParentId, mockElements);

      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(newEstimateId, { create: true });
      expect(mockEstimateSubDirHandle.getDirectoryHandle).toHaveBeenCalledWith('elements', { create: true });
      expect(result).toEqual(true);
    });
  });

  describe('loadEstimateElementsForParent', () => {
    const mockEstimateId = 'test-estimate-id';
    const mockParentId = 'test-parent-id';
    const mockElements: ConnectFileItem[] = [
      {
        id: 'element-1',
        parentId: mockParentId,
        itemDescription: 'Test Element 1',
        itemType: ArchitecturalItemTypes.objectType,
        connectFileId: 'test-reference-id',
        origin: OriginType.model3D,
        count: { value: 5 },
      },
      {
        id: 'element-2',
        parentId: mockParentId,
        itemDescription: 'Test Element 2',
        itemType: ArchitecturalItemTypes.objectType,
        connectFileId: 'test-reference-id',
        origin: OriginType.model3D,
        count: { value: 3 },
      },
    ];

    const mockEstimateSubDirHandle = {
      getDirectoryHandle: jest.fn(),
      getFileHandle: jest.fn(),
      entries: jest.fn(),
      removeEntry: jest.fn(),
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    const mockElementsSubDirHandle = {
      getFileHandle: jest.fn(),
      entries: jest.fn(),
      removeEntry: jest.fn(),
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
      mockEstimateSubDirHandle.getDirectoryHandle.mockResolvedValue(mockElementsSubDirHandle);
      mockElementsSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
      file.text.mockResolvedValue(JSON.stringify(mockElements));
    });

    it('should load elements for a parent successfully', async () => {
      const result = await service.loadEstimateElementsForParent(mockEstimateId, mockParentId);

      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(mockEstimateId);
      expect(mockEstimateSubDirHandle.getDirectoryHandle).toHaveBeenCalledWith('elements', { create: true });
      expect(mockElementsSubDirHandle.getFileHandle).toHaveBeenCalledWith(expect.any(String));
      expect(fileHandle.getFile).toHaveBeenCalled();
      expect(file.text).toHaveBeenCalled();
      expect(result).toEqual(mockElements);
    });

    it('should return empty array when elements directory does not exist', async () => {
      mockEstimateSubDirHandle.getDirectoryHandle.mockRejectedValueOnce(new Error('Directory not found'));
      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation(() => {});

      const result = await service.loadEstimateElementsForParent(mockEstimateId, mockParentId);

      expect(result).toEqual([]);
      expect(consoleDebugSpy).toHaveBeenCalledWith(
        `No elements found for parent ${mockParentId} in estimate ${mockEstimateId}, returning empty array`
      );
      consoleDebugSpy.mockRestore();
    });

    it('should return empty array when elements file does not exist', async () => {
      mockElementsSubDirHandle.getFileHandle.mockRejectedValueOnce(new Error('File not found'));
      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation(() => {});

      const result = await service.loadEstimateElementsForParent(mockEstimateId, mockParentId);

      expect(result).toEqual([]);
      expect(consoleDebugSpy).toHaveBeenCalledWith(
        `No elements found for parent ${mockParentId} in estimate ${mockEstimateId}, returning empty array`
      );
      consoleDebugSpy.mockRestore();
    });

    it('should return empty array when estimate directory does not exist', async () => {
      estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new Error('Estimate not found'));
      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation(() => {});

      const result = await service.loadEstimateElementsForParent(mockEstimateId, mockParentId);

      expect(result).toEqual([]);
      expect(consoleDebugSpy).toHaveBeenCalled();
      consoleDebugSpy.mockRestore();
    });

    it('should return empty array when file content is corrupted', async () => {
      file.text.mockResolvedValueOnce('invalid json');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation(() => {});

      const result = await service.loadEstimateElementsForParent(mockEstimateId, mockParentId);

      expect(result).toEqual([]);
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleDebugSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });

    it('should return empty array when file is empty', async () => {
      file.text.mockResolvedValueOnce('[]');

      const result = await service.loadEstimateElementsForParent(mockEstimateId, mockParentId);

      expect(result).toEqual([]);
    });

    it('should handle compressed data format', async () => {
      // Mock the file slice to indicate compressed data
      file.slice = jest.fn().mockReturnValue({
        arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(10)),
        text: jest.fn().mockResolvedValue('COMPRESSED'),
      } as any);

      // Mock decompressed data
      const decompressedData = new Uint8Array(new TextEncoder().encode(JSON.stringify(mockElements)));
      jest.spyOn(service as any, 'decompressData').mockResolvedValueOnce(decompressedData);

      const result = await service.loadEstimateElementsForParent(mockEstimateId, mockParentId);

      expect(result).toEqual(mockElements);
    });

    it('should handle file read errors gracefully', async () => {
      fileHandle.getFile.mockRejectedValueOnce(new Error('File read error'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation(() => {});

      const result = await service.loadEstimateElementsForParent(mockEstimateId, mockParentId);

      expect(result).toEqual([]);
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleDebugSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });

    it('should return null from readJsonFromFile and handle it as empty array', async () => {
      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValueOnce(null);

      const result = await service.loadEstimateElementsForParent(mockEstimateId, mockParentId);

      expect(result).toEqual([]);
    });

    it('should handle large element arrays', async () => {
      const largeElements: ConnectFileItem[] = Array.from({ length: 15000 }, (_, i) => ({
        id: `element-${i}`,
        parentId: mockParentId,
        itemDescription: `Test Element ${i}`,
        itemType: ArchitecturalItemTypes.objectType,
        connectFileId: 'test-reference-id',
        origin: OriginType.model3D,
        count: { value: i },
      }));

      file.text.mockResolvedValueOnce(JSON.stringify(largeElements));

      const result = await service.loadEstimateElementsForParent(mockEstimateId, mockParentId);

      expect(result).toEqual(largeElements);
      expect(result.length).toEqual(15000);
    });

    it('should return empty array for different parent IDs independently', async () => {
      const parentId1 = 'parent-1';
      const parentId2 = 'parent-2';

      // First parent exists
      mockElementsSubDirHandle.getFileHandle.mockResolvedValueOnce(fileHandle);
      file.text.mockResolvedValueOnce(JSON.stringify(mockElements));

      const result1 = await service.loadEstimateElementsForParent(mockEstimateId, parentId1);

      // Second parent doesn't exist
      mockElementsSubDirHandle.getFileHandle.mockRejectedValueOnce(new Error('File not found'));
      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation(() => {});

      const result2 = await service.loadEstimateElementsForParent(mockEstimateId, parentId2);

      expect(result1).toEqual(mockElements);
      expect(result2).toEqual([]);
      consoleDebugSpy.mockRestore();
    });
  });

  describe('addTakeoffEntry', () => {
    const mockEstimateId = 'test-estimate-id';
    const mockParentId = 'test-parent-id';

    const mockItem: ConnectFileItem = {
      id: 'item-1',
      itemDescription: 'Test Item',
      itemType: ArchitecturalItemTypes.objectType,
      connectFileId: 'test-reference-id',
      origin: OriginType.manual,
      count: { value: 5 },
    };

    const mockElement: ConnectFileItem = {
      id: 'element-1',
      parentId: mockParentId,
      itemDescription: 'Test Element',
      itemType: ArchitecturalItemTypes.objectType,
      connectFileId: 'test-reference-id',
      origin: OriginType.manual,
      count: { value: 3 },
    };

    const mockExistingItems: ConnectFileItem[] = [
      {
        id: 'existing-item-1',
        itemDescription: 'Existing Item 1',
        itemType: ArchitecturalItemTypes.objectType,
        connectFileId: 'ref-1',
        origin: OriginType.model3D,
        count: { value: 2 },
      },
      {
        id: 'existing-item-2',
        itemDescription: 'Existing Item 2',
        itemType: ArchitecturalItemTypes.objectType,
        connectFileId: 'ref-2',
        origin: OriginType.model3D,
        count: { value: 4 },
      },
    ];

    const mockExistingElements: ConnectFileItem[] = [
      {
        id: 'existing-element-1',
        parentId: mockParentId,
        itemDescription: 'Existing Element 1',
        itemType: ArchitecturalItemTypes.objectType,
        connectFileId: 'ref-1',
        origin: OriginType.model3D,
        count: { value: 1 },
      },
    ];

    beforeEach(() => {
      jest.clearAllMocks();
    });

    describe('when adding an item (no parentId)', () => {
      it('should add a new item to existing items successfully', async () => {
        const loadItemsSpy = jest.spyOn(service, 'loadEstimateItems').mockResolvedValueOnce(mockExistingItems);
        const saveItemsSpy = jest.spyOn(service, 'saveEstimateItems').mockResolvedValueOnce(true);

        const result = await service.addTakeoffEntry(mockEstimateId, mockItem);

        expect(result).toEqual(true);
        expect(loadItemsSpy).toHaveBeenCalledWith(mockEstimateId);
        expect(saveItemsSpy).toHaveBeenCalledWith(
          mockEstimateId,
          expect.arrayContaining([mockItem, ...mockExistingItems])
        );
      });

      it('should add item to empty items list successfully', async () => {
        const loadItemsSpy = jest.spyOn(service, 'loadEstimateItems').mockResolvedValueOnce([]);
        const saveItemsSpy = jest.spyOn(service, 'saveEstimateItems').mockResolvedValueOnce(true);

        const result = await service.addTakeoffEntry(mockEstimateId, mockItem);

        expect(result).toEqual(true);
        expect(loadItemsSpy).toHaveBeenCalledWith(mockEstimateId);
        expect(saveItemsSpy).toHaveBeenCalledWith(mockEstimateId, [mockItem]);
      });

      it('should return false when loadEstimateItems fails', async () => {
        const loadItemsSpy = jest.spyOn(service, 'loadEstimateItems').mockRejectedValueOnce(new Error('Load failed'));
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.addTakeoffEntry(mockEstimateId, mockItem);

        expect(result).toEqual(false);
        expect(loadItemsSpy).toHaveBeenCalledWith(mockEstimateId);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Failed to add takeoff item for estimate ${mockEstimateId}:`,
          'Load failed'
        );
        consoleErrorSpy.mockRestore();
      });

      it('should return false when saveEstimateItems fails', async () => {
        const loadItemsSpy = jest.spyOn(service, 'loadEstimateItems').mockResolvedValueOnce(mockExistingItems);
        const saveItemsSpy = jest.spyOn(service, 'saveEstimateItems').mockResolvedValueOnce(false);
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.addTakeoffEntry(mockEstimateId, mockItem);

        expect(result).toEqual(false);
        expect(loadItemsSpy).toHaveBeenCalledWith(mockEstimateId);
        expect(saveItemsSpy).toHaveBeenCalledWith(
          mockEstimateId,
          expect.arrayContaining([mockItem, ...mockExistingItems])
        );
        consoleErrorSpy.mockRestore();
      });
    });

    describe('when adding an element (with parentId)', () => {
      it('should add a new element to existing elements successfully', async () => {
        const loadElementsSpy = jest
          .spyOn(service, 'loadEstimateElementsForParent')
          .mockResolvedValueOnce(mockExistingElements);
        const saveElementsSpy = jest.spyOn(service, 'saveEstimateElementsForParent').mockResolvedValueOnce(true);

        const result = await service.addTakeoffEntry(mockEstimateId, mockElement);

        expect(result).toEqual(true);
        expect(loadElementsSpy).toHaveBeenCalledWith(mockEstimateId, mockParentId);
        expect(saveElementsSpy).toHaveBeenCalledWith(
          mockEstimateId,
          mockParentId,
          expect.arrayContaining([mockElement, ...mockExistingElements])
        );
      });

      it('should add element to empty elements list successfully', async () => {
        const loadElementsSpy = jest.spyOn(service, 'loadEstimateElementsForParent').mockResolvedValueOnce([]);
        const saveElementsSpy = jest.spyOn(service, 'saveEstimateElementsForParent').mockResolvedValueOnce(true);

        const result = await service.addTakeoffEntry(mockEstimateId, mockElement);

        expect(result).toEqual(true);
        expect(loadElementsSpy).toHaveBeenCalledWith(mockEstimateId, mockParentId);
        expect(saveElementsSpy).toHaveBeenCalledWith(mockEstimateId, mockParentId, [mockElement]);
      });

      it('should return false when loadEstimateElementsForParent fails', async () => {
        const loadElementsSpy = jest
          .spyOn(service, 'loadEstimateElementsForParent')
          .mockRejectedValueOnce(new Error('Load elements failed'));
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.addTakeoffEntry(mockEstimateId, mockElement);

        expect(result).toEqual(false);
        expect(loadElementsSpy).toHaveBeenCalledWith(mockEstimateId, mockParentId);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Failed to add takeoff element for estimate ${mockEstimateId}:`,
          'Load elements failed'
        );
        consoleErrorSpy.mockRestore();
      });

      it('should return false when saveEstimateElementsForParent fails', async () => {
        const loadElementsSpy = jest
          .spyOn(service, 'loadEstimateElementsForParent')
          .mockResolvedValueOnce(mockExistingElements);
        const saveElementsSpy = jest.spyOn(service, 'saveEstimateElementsForParent').mockResolvedValueOnce(false);
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.addTakeoffEntry(mockEstimateId, mockElement);

        expect(result).toEqual(false);
        expect(loadElementsSpy).toHaveBeenCalledWith(mockEstimateId, mockParentId);
        expect(saveElementsSpy).toHaveBeenCalledWith(
          mockEstimateId,
          mockParentId,
          expect.arrayContaining([mockElement, ...mockExistingElements])
        );
        consoleErrorSpy.mockRestore();
      });

      it('should sanitize parent ID when adding element', async () => {
        const unsafeParentId = 'parent/with\\invalid:chars*?"|<>';
        const elementWithUnsafeParentId: ConnectFileItem = {
          ...mockElement,
          parentId: unsafeParentId,
        };

        const loadElementsSpy = jest.spyOn(service, 'loadEstimateElementsForParent').mockResolvedValueOnce([]);
        const saveElementsSpy = jest.spyOn(service, 'saveEstimateElementsForParent').mockResolvedValueOnce(true);

        const result = await service.addTakeoffEntry(mockEstimateId, elementWithUnsafeParentId);

        expect(result).toEqual(true);
        expect(loadElementsSpy).toHaveBeenCalledWith(mockEstimateId, unsafeParentId);
        expect(saveElementsSpy).toHaveBeenCalledWith(mockEstimateId, unsafeParentId, [elementWithUnsafeParentId]);
      });
    });

    describe('entry validation and error handling', () => {
      it('should add entry with minimal required fields', async () => {
        const minimalItem: ConnectFileItem = {
          id: 'minimal-item',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'ref-1',
          origin: OriginType.manual,
        };

        jest.spyOn(service, 'loadEstimateItems').mockResolvedValueOnce([]);
        const saveItemsSpy = jest.spyOn(service, 'saveEstimateItems').mockResolvedValueOnce(true);

        const result = await service.addTakeoffEntry(mockEstimateId, minimalItem);

        expect(result).toEqual(true);
        expect(saveItemsSpy).toHaveBeenCalledWith(mockEstimateId, [minimalItem]);
      });

      it('should handle Error instance in catch block', async () => {
        const error = new Error('Test error');
        jest.spyOn(service, 'loadEstimateItems').mockRejectedValueOnce(error);
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.addTakeoffEntry(mockEstimateId, mockItem);

        expect(result).toEqual(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Failed to add takeoff item for estimate ${mockEstimateId}:`,
          'Test error'
        );
        consoleErrorSpy.mockRestore();
      });

      it('should handle non-Error instance in catch block', async () => {
        const errorString = 'String error message';
        jest.spyOn(service, 'loadEstimateItems').mockRejectedValueOnce(errorString);
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const result = await service.addTakeoffEntry(mockEstimateId, mockItem);

        expect(result).toEqual(false);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          `Failed to add takeoff item for estimate ${mockEstimateId}:`,
          'String error message'
        );
        consoleErrorSpy.mockRestore();
      });

      it('should prepend entry to beginning of array', async () => {
        jest.spyOn(service, 'loadEstimateItems').mockResolvedValueOnce([...mockExistingItems]);
        const saveItemsSpy = jest.spyOn(service, 'saveEstimateItems').mockResolvedValueOnce(true);

        await service.addTakeoffEntry(mockEstimateId, mockItem);

        const savedArray = saveItemsSpy.mock.calls[0][1];
        expect(savedArray[0]).toEqual(mockItem);
        expect(savedArray.length).toEqual(mockExistingItems.length + 1);
      });
    });

    describe('special estimate ID handling', () => {
      it('should handle estimate IDs with special characters', async () => {
        const specialEstimateId = 'estimate-2024/01/01';
        const loadItemsSpy = jest.spyOn(service, 'loadEstimateItems').mockResolvedValueOnce([]);
        const saveItemsSpy = jest.spyOn(service, 'saveEstimateItems').mockResolvedValueOnce(true);

        const result = await service.addTakeoffEntry(specialEstimateId, mockItem);

        expect(result).toEqual(true);
        expect(loadItemsSpy).toHaveBeenCalledWith(specialEstimateId);
        expect(saveItemsSpy).toHaveBeenCalledWith(specialEstimateId, [mockItem]);
      });

      it('should handle very long estimate IDs', async () => {
        const longEstimateId = 'a'.repeat(500);
        const loadItemsSpy = jest.spyOn(service, 'loadEstimateItems').mockResolvedValueOnce([]);
        jest.spyOn(service, 'saveEstimateItems').mockResolvedValueOnce(true);

        const result = await service.addTakeoffEntry(longEstimateId, mockItem);

        expect(result).toEqual(true);
        expect(loadItemsSpy).toHaveBeenCalledWith(longEstimateId);
      });
    });
  });

  describe('getEstimateElement', () => {
    const mockEstimateId = 'test-estimate-id';
    const mockParentId = 'test-parent-id';
    const mockElementId = 'element-1';

    const mockElements: ConnectFileItem[] = [
      {
        id: 'element-1',
        parentId: mockParentId,
        itemDescription: 'Test Element 1',
        itemType: ArchitecturalItemTypes.objectType,
        connectFileId: 'test-reference-id',
        origin: OriginType.model3D,
        count: { value: 5 },
      },
      {
        id: 'element-2',
        parentId: mockParentId,
        itemDescription: 'Test Element 2',
        itemType: ArchitecturalItemTypes.objectType,
        connectFileId: 'test-reference-id',
        origin: OriginType.model3D,
        count: { value: 3 },
      },
    ];

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should successfully retrieve an element by ID', async () => {
      const loadElementsSpy = jest.spyOn(service, 'loadEstimateElementsForParent').mockResolvedValueOnce(mockElements);

      const result = await service.getEstimateElement(mockEstimateId, mockElementId, mockParentId);

      expect(result).toEqual(mockElements[0]);
      expect(loadElementsSpy).toHaveBeenCalledWith(mockEstimateId, mockParentId);
    });

    it('should return null when element is not found', async () => {
      const loadElementsSpy = jest.spyOn(service, 'loadEstimateElementsForParent').mockResolvedValueOnce(mockElements);

      const result = await service.getEstimateElement(mockEstimateId, 'non-existent-id', mockParentId);

      expect(result).toBeNull();
      expect(loadElementsSpy).toHaveBeenCalledWith(mockEstimateId, mockParentId);
    });

    it('should return null when elements array is empty', async () => {
      const loadElementsSpy = jest.spyOn(service, 'loadEstimateElementsForParent').mockResolvedValueOnce([]);

      const result = await service.getEstimateElement(mockEstimateId, mockElementId, mockParentId);

      expect(result).toBeNull();
      expect(loadElementsSpy).toHaveBeenCalledWith(mockEstimateId, mockParentId);
    });

    it('should handle errors from loadEstimateElementsForParent', async () => {
      const loadElementsSpy = jest
        .spyOn(service, 'loadEstimateElementsForParent')
        .mockRejectedValueOnce(new Error('Load failed'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.getEstimateElement(mockEstimateId, mockElementId, mockParentId);

      expect(result).toBeNull();
      expect(loadElementsSpy).toHaveBeenCalledWith(mockEstimateId, mockParentId);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to find element with ID ${mockElementId} for estimate ${mockEstimateId} and parent ${mockParentId}:`,
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });

    it('should return the first matching element when multiple elements have the same ID', async () => {
      const duplicateElements: ConnectFileItem[] = [
        {
          id: 'element-1',
          parentId: mockParentId,
          itemDescription: 'First Element',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'ref-1',
          origin: OriginType.model3D,
          count: { value: 5 },
        },
        {
          id: 'element-1',
          parentId: mockParentId,
          itemDescription: 'Second Element',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'ref-2',
          origin: OriginType.model3D,
          count: { value: 10 },
        },
      ];

      jest.spyOn(service, 'loadEstimateElementsForParent').mockResolvedValueOnce(duplicateElements);

      const result = await service.getEstimateElement(mockEstimateId, 'element-1', mockParentId);

      expect(result).toEqual(duplicateElements[0]);
      expect(result?.itemDescription).toEqual('First Element');
    });
  });

  describe('OPFSService - cleanupEstimateDirectory', () => {
    it('should successfully clean up all estimate files and directories', async () => {
      const estimateId = 'test-estimate-123';
      const mockEstimateSubDir = {
        removeEntry: jest.fn().mockResolvedValue(undefined),
      };
      const mockEstimatesDir = {
        getDirectoryHandle: jest.fn().mockResolvedValue(mockEstimateSubDir),
      };

      jest.spyOn(service as any, 'getEstimatesDirectory').mockResolvedValue(mockEstimatesDir);

      const result = await service.cleanupEstimateDirectory(estimateId);

      expect(result).toEqual(true);
      expect(mockEstimatesDir.getDirectoryHandle).toHaveBeenCalledWith(estimateId);

      // Updated expectations - now receives estimateId as third parameter
      expect(mockEstimateSubDir.removeEntry).toHaveBeenCalledWith('items.json', undefined);
      expect(mockEstimateSubDir.removeEntry).toHaveBeenCalledWith('metadata.json', undefined);
      expect(mockEstimateSubDir.removeEntry).toHaveBeenCalledWith('elements', { recursive: true });
      expect(mockEstimateSubDir.removeEntry).toHaveBeenCalledTimes(3);
    });

    it('should handle partial cleanup when some operations fail', async () => {
      const estimateId = 'test-estimate-partial';
      const mockEstimateSubDir = {
        removeEntry: jest
          .fn()
          .mockResolvedValueOnce(undefined) // items.json succeeds
          .mockRejectedValueOnce(new DOMException('NotFoundError', 'NotFoundError')) // metadata.json not found
          .mockResolvedValueOnce(undefined), // elements succeeds
      };
      const mockEstimatesDir = {
        getDirectoryHandle: jest.fn().mockResolvedValue(mockEstimateSubDir),
      };

      jest.spyOn(service as any, 'getEstimatesDirectory').mockResolvedValue(mockEstimatesDir);

      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation();
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

      const result = await service.cleanupEstimateDirectory(estimateId);

      expect(result).toEqual(true);

      consoleDebugSpy.mockRestore();
      consoleLogSpy.mockRestore();
    });

    it('should handle cleanup when estimate directory does not exist', async () => {
      const estimateId = 'non-existent-estimate';
      const mockEstimatesDir = {
        getDirectoryHandle: jest.fn().mockRejectedValue(new DOMException('NotFoundError', 'NotFoundError')),
      };

      jest.spyOn(service as any, 'getEstimatesDirectory').mockResolvedValue(mockEstimatesDir);

      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation();

      const result = await service.cleanupEstimateDirectory(estimateId);

      expect(result).toEqual(true);

      consoleDebugSpy.mockRestore();
    });

    it('should handle errors during cleanup gracefully', async () => {
      const estimateId = 'error-estimate';
      const mockEstimatesDir = {
        getDirectoryHandle: jest.fn().mockRejectedValue(new Error('Disk I/O error')),
      };

      jest.spyOn(service as any, 'getEstimatesDirectory').mockResolvedValue(mockEstimatesDir);

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await service.cleanupEstimateDirectory(estimateId);

      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to clean up estimate directory ${estimateId}:`,
        expect.any(Error)
      );

      consoleErrorSpy.mockRestore();
    });

    it('should handle permission errors during entry removal', async () => {
      const estimateId = 'permission-denied-estimate';
      const permissionError = new DOMException('Permission denied', 'NotAllowedError');
      const mockEstimateSubDir = {
        removeEntry: jest
          .fn()
          .mockResolvedValueOnce(undefined) // items.json succeeds
          .mockRejectedValueOnce(permissionError) // metadata.json permission denied
          .mockResolvedValueOnce(undefined), // elements succeeds
      };
      const mockEstimatesDir = {
        getDirectoryHandle: jest.fn().mockResolvedValue(mockEstimateSubDir),
      };

      jest.spyOn(service as any, 'getEstimatesDirectory').mockResolvedValue(mockEstimatesDir);

      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      const result = await service.cleanupEstimateDirectory(estimateId);

      expect(result).toEqual(true); // Should still return true (non-fatal)
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        `Failed to remove metadata.json for estimate ${estimateId}:`,
        permissionError
      );

      consoleWarnSpy.mockRestore();
    });
  });

  describe('OPFSService - removeEntryIfExists', () => {
    it('should successfully remove an existing file', async () => {
      const mockDirHandle = {
        removeEntry: jest.fn().mockResolvedValue(undefined),
      };
      const estimateId = 'test-estimate';
      const entryName = 'test-file.json';

      await (service as any).removeEntryIfExists(mockDirHandle, entryName, estimateId);

      expect(mockDirHandle.removeEntry).toHaveBeenCalledWith(entryName, undefined);
    });

    it('should silently ignore NotFoundError', async () => {
      const mockDirHandle = {
        removeEntry: jest.fn().mockRejectedValue(new DOMException('NotFoundError', 'NotFoundError')),
      };
      const estimateId = 'test-estimate';
      const entryName = 'non-existent.json';

      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      // Should not throw
      await expect((service as any).removeEntryIfExists(mockDirHandle, entryName, estimateId)).resolves.not.toThrow();

      expect(consoleDebugSpy).not.toHaveBeenCalled();
      expect(consoleWarnSpy).not.toHaveBeenCalled();

      consoleDebugSpy.mockRestore();
      consoleWarnSpy.mockRestore();
    });

    it('should log warning for non-NotFound errors', async () => {
      const permissionError = new DOMException('Permission denied', 'NotAllowedError');
      const mockDirHandle = {
        removeEntry: jest.fn().mockRejectedValue(permissionError),
      };
      const estimateId = 'test-estimate';
      const entryName = 'locked-file.json';

      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      await (service as any).removeEntryIfExists(mockDirHandle, entryName, estimateId);

      expect(consoleWarnSpy).toHaveBeenCalledWith(
        `Failed to remove ${entryName} for estimate ${estimateId}:`,
        permissionError
      );

      consoleWarnSpy.mockRestore();
    });

    it('should handle recursive directory removal', async () => {
      const mockDirHandle = {
        removeEntry: jest.fn().mockResolvedValue(undefined),
      };
      const estimateId = 'test-estimate';
      const dirName = 'elements';

      await (service as any).removeEntryIfExists(mockDirHandle, dirName, estimateId, { recursive: true });

      expect(mockDirHandle.removeEntry).toHaveBeenCalledWith(dirName, { recursive: true });
    });
  });

  describe('saveProcessingMetadata', () => {
    const mockEstimateId = 'test-estimate-id';
    const mockMetadata: ProcessingMetadata = {
      lastProcessedTimestamp: Date.now(),
      changeSetChecksum: 'changeset-checksum-123',
      manualTakeoffChecksum: 'manual-checksum-456',
      modelChecksums: {
        model1: 'checksum1',
        model2: 'checksum2',
      },
    };

    const mockEstimateSubDirHandle = {
      getFileHandle: jest.fn(),
      entries: jest.fn(),
      removeEntry: jest.fn(),
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
      mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
    });

    it('should save processing metadata successfully', async () => {
      const writeJsonSpy = jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

      const result = await service.saveProcessingMetadata(mockEstimateId, mockMetadata);

      expect(result).toEqual(true);
      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(mockEstimateId, { create: true });
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('metadata.json', { create: true });
      expect(writeJsonSpy).toHaveBeenCalledWith(fileHandle, mockMetadata, `metadata for estimate ${mockEstimateId}`);
    });

    it('should create estimate directory if it does not exist', async () => {
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

      const result = await service.saveProcessingMetadata(mockEstimateId, mockMetadata);

      expect(result).toEqual(true);
      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(mockEstimateId, { create: true });
    });

    it('should create metadata.json file if it does not exist', async () => {
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

      const result = await service.saveProcessingMetadata(mockEstimateId, mockMetadata);

      expect(result).toEqual(true);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('metadata.json', { create: true });
    });

    it('should return false when writeJsonToFile fails', async () => {
      const writeJsonSpy = jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValueOnce(false);

      const result = await service.saveProcessingMetadata(mockEstimateId, mockMetadata);

      expect(result).toEqual(false);
      expect(writeJsonSpy).toHaveBeenCalled();
    });

    it('should return false and log error when getting estimates directory fails', async () => {
      estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new Error('Directory access failed'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveProcessingMetadata(mockEstimateId, mockMetadata);

      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to save processing metadata for estimate ${mockEstimateId}:`,
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });

    it('should return false and log error when getting file handle fails', async () => {
      mockEstimateSubDirHandle.getFileHandle.mockRejectedValueOnce(new Error('File handle error'));
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveProcessingMetadata(mockEstimateId, mockMetadata);

      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to save processing metadata for estimate ${mockEstimateId}:`,
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });

    it('should handle metadata with empty checksum objects', async () => {
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);
      const emptyMetadata: ProcessingMetadata = {
        lastProcessedTimestamp: Date.now(),
        changeSetChecksum: '',
        manualTakeoffChecksum: '',
        modelChecksums: {},
      };

      const result = await service.saveProcessingMetadata(mockEstimateId, emptyMetadata);

      expect(result).toEqual(true);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalled();
    });

    it('should handle metadata with large checksum objects', async () => {
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);
      const largeMetadata: ProcessingMetadata = {
        lastProcessedTimestamp: Date.now(),
        changeSetChecksum: 'large-changeset-checksum',
        manualTakeoffChecksum: 'large-manual-checksum',
        modelChecksums: Object.fromEntries(Array.from({ length: 100 }, (_, i) => [`model${i}`, `checksum${i}`])),
      };

      const result = await service.saveProcessingMetadata(mockEstimateId, largeMetadata);

      expect(result).toEqual(true);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalled();
    });

    it('should overwrite existing metadata file', async () => {
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

      await service.saveProcessingMetadata(mockEstimateId, mockMetadata);

      const updatedMetadata: ProcessingMetadata = {
        ...mockMetadata,
        lastProcessedTimestamp: Date.now() + 1000,
        changeSetChecksum: 'updated-changeset-checksum',
      };

      const result = await service.saveProcessingMetadata(mockEstimateId, updatedMetadata);

      expect(result).toEqual(true);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledTimes(2);
    });

    it('should handle error when writeJsonToFile throws an exception', async () => {
      jest.spyOn(service as any, 'writeJsonToFile').mockImplementationOnce(() => {
        throw new Error('Write exception');
      });
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await service.saveProcessingMetadata(mockEstimateId, mockMetadata);

      expect(result).toEqual(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to save processing metadata for estimate ${mockEstimateId}:`,
        expect.any(Error)
      );
      consoleErrorSpy.mockRestore();
    });
  });

  describe('loadProcessingMetadata', () => {
    const mockEstimateId = 'test-estimate-id';
    const mockMetadata: ProcessingMetadata = {
      lastProcessedTimestamp: Date.now(),
      changeSetChecksum: 'changeset-checksum-123',
      manualTakeoffChecksum: 'manual-checksum-456',
      modelChecksums: {
        model1: 'checksum1',
        model2: 'checksum2',
      },
    };

    const mockEstimateSubDirHandle = {
      getFileHandle: jest.fn(),
      entries: jest.fn(),
      removeEntry: jest.fn(),
    } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
      mockEstimateSubDirHandle.getFileHandle.mockResolvedValue(fileHandle);
    });

    it('should load processing metadata successfully', async () => {
      const readJsonSpy = jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue(mockMetadata);

      const result = await service.loadProcessingMetadata(mockEstimateId);

      expect(result).toEqual(mockMetadata);
      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(mockEstimateId);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('metadata.json');
      expect(readJsonSpy).toHaveBeenCalledWith(fileHandle, `processing metadata for estimate ${mockEstimateId}`, null);
    });

    it('should return null when metadata file does not exist (NotFoundError)', async () => {
      const notFoundError = new DOMException('File not found', 'NotFoundError');
      mockEstimateSubDirHandle.getFileHandle.mockRejectedValueOnce(notFoundError);
      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation(() => {});

      const result = await service.loadProcessingMetadata(mockEstimateId);

      expect(result).toBeNull();
      expect(consoleDebugSpy).toHaveBeenCalledWith(
        `No processing metadata found for estimate ${mockEstimateId} - first time processing`
      );
      consoleDebugSpy.mockRestore();
    });

    it('should return null when estimate directory does not exist (NotFoundError)', async () => {
      const notFoundError = new DOMException('Directory not found', 'NotFoundError');
      estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(notFoundError);
      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation(() => {});

      const result = await service.loadProcessingMetadata(mockEstimateId);

      expect(result).toBeNull();
      expect(consoleDebugSpy).toHaveBeenCalledWith(
        `No processing metadata found for estimate ${mockEstimateId} - first time processing`
      );
      consoleDebugSpy.mockRestore();
    });

    it('should return null and log warning for non-NotFoundError exceptions', async () => {
      const genericError = new Error('Disk read error');
      mockEstimateSubDirHandle.getFileHandle.mockRejectedValueOnce(genericError);
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      const result = await service.loadProcessingMetadata(mockEstimateId);

      expect(result).toBeNull();
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        `Failed to load processing metadata for estimate ${mockEstimateId}:`,
        genericError
      );
      consoleWarnSpy.mockRestore();
    });

    it('should handle compressed metadata files', async () => {
      const compressedMetadata = { ...mockMetadata };
      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue(compressedMetadata);

      const result = await service.loadProcessingMetadata(mockEstimateId);

      expect(result).toEqual(compressedMetadata);
      expect(result?.lastProcessedTimestamp).toEqual(mockMetadata.lastProcessedTimestamp);
    });

    it('should handle metadata with empty checksum objects', async () => {
      const emptyMetadata: ProcessingMetadata = {
        lastProcessedTimestamp: Date.now(),
        changeSetChecksum: '',
        manualTakeoffChecksum: '',
        modelChecksums: {},
      };
      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue(emptyMetadata);

      const result = await service.loadProcessingMetadata(mockEstimateId);

      expect(result).toEqual(emptyMetadata);
      expect(result?.modelChecksums).toEqual({});
    });

    it('should handle metadata with large checksum objects', async () => {
      const largeMetadata: ProcessingMetadata = {
        lastProcessedTimestamp: Date.now(),
        changeSetChecksum: 'large-changeset-checksum',
        manualTakeoffChecksum: 'large-manual-checksum',
        modelChecksums: Object.fromEntries(Array.from({ length: 100 }, (_, i) => [`model${i}`, `checksum${i}`])),
      };
      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue(largeMetadata);

      const result = await service.loadProcessingMetadata(mockEstimateId);

      expect(result).toEqual(largeMetadata);
      expect(Object.keys(result?.modelChecksums || {})).toHaveLength(100);
    });

    it('should return null when readJsonFromFile returns null', async () => {
      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue(null);

      const result = await service.loadProcessingMetadata(mockEstimateId);

      expect(result).toBeNull();
    });

    it('should handle corrupted metadata gracefully', async () => {
      const readError = new Error('JSON parse error');
      jest.spyOn(service as any, 'readJsonFromFile').mockRejectedValueOnce(readError);
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      const result = await service.loadProcessingMetadata(mockEstimateId);

      expect(result).toBeNull();
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        `Failed to load processing metadata for estimate ${mockEstimateId}:`,
        readError
      );
      consoleWarnSpy.mockRestore();
    });

    it('should differentiate between NotFoundError and other DOMExceptions', async () => {
      const securityError = new DOMException('Access denied', 'SecurityError');
      mockEstimateSubDirHandle.getFileHandle.mockRejectedValueOnce(securityError);
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      const result = await service.loadProcessingMetadata(mockEstimateId);

      expect(result).toBeNull();
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        `Failed to load processing metadata for estimate ${mockEstimateId}:`,
        securityError
      );
      consoleWarnSpy.mockRestore();
    });

    it('should handle multiple consecutive calls correctly', async () => {
      const firstMetadata = { ...mockMetadata, lastProcessedTimestamp: 1000 };
      const secondMetadata = { ...mockMetadata, lastProcessedTimestamp: 2000 };

      jest
        .spyOn(service as any, 'readJsonFromFile')
        .mockResolvedValueOnce(firstMetadata)
        .mockResolvedValueOnce(secondMetadata);

      const result1 = await service.loadProcessingMetadata(mockEstimateId);
      const result2 = await service.loadProcessingMetadata(mockEstimateId);

      expect(result1?.lastProcessedTimestamp).toEqual(1000);
      expect(result2?.lastProcessedTimestamp).toEqual(2000);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledTimes(2);
    });
  });

  // ---------------------------------------------------------------------------
  // deleteEstimateItems
  // ---------------------------------------------------------------------------
  describe('deleteEstimateItems', () => {
    const mockEstimateId = 'estimate-del-items';

    const mockItems: ConnectFileItem[] = [
      { id: 'item-1', estimateId: mockEstimateId, origin: OriginType.manual } as ConnectFileItem,
      { id: 'item-2', estimateId: mockEstimateId, origin: OriginType.manual } as ConnectFileItem,
      { id: 'item-3', estimateId: mockEstimateId, origin: OriginType.manual } as ConnectFileItem,
    ];

    let mockEstimateSubDirHandle: jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      mockEstimateSubDirHandle = {
        getFileHandle: jest.fn().mockResolvedValue(fileHandle),
        getDirectoryHandle: jest.fn(),
        removeEntry: jest.fn(),
        name: mockEstimateId,
        kind: 'directory',
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
    });

    it('should delete a single item by ID and return true', async () => {
      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue([...mockItems]);
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

      const result = await service.deleteEstimateItems(mockEstimateId, 'item-1');

      expect(result).toEqual(true);
      const writtenItems: ConnectFileItem[] = (service as any).writeJsonToFile.mock.calls[0][1];
      expect(writtenItems.map((i: ConnectFileItem) => i.id)).toEqual(['item-2', 'item-3']);
    });

    it('should delete multiple items by array of IDs and return true', async () => {
      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue([...mockItems]);
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

      const result = await service.deleteEstimateItems(mockEstimateId, ['item-1', 'item-3']);

      expect(result).toEqual(true);
      const writtenItems: ConnectFileItem[] = (service as any).writeJsonToFile.mock.calls[0][1];
      expect(writtenItems.map((i: ConnectFileItem) => i.id)).toEqual(['item-2']);
    });

    it('should return false when no matching items are found', async () => {
      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue([...mockItems]);
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

      const result = await service.deleteEstimateItems(mockEstimateId, 'non-existent-id');

      expect(result).toEqual(false);
      expect((service as any).writeJsonToFile).not.toHaveBeenCalled();
    });

    it('should access the correct estimate directory and items.json', async () => {
      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue([...mockItems]);
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

      await service.deleteEstimateItems(mockEstimateId, 'item-1');

      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(mockEstimateId);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('items.json');
    });

    it('should return false when directory access throws', async () => {
      estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new DOMException('Not Found', 'NotFoundError'));

      const result = await service.deleteEstimateItems(mockEstimateId, 'item-1');

      expect(result).toEqual(false);
    });
  });

  // ---------------------------------------------------------------------------
  // replaceEstimateItems
  // ---------------------------------------------------------------------------
  describe('replaceEstimateItems', () => {
    const mockEstimateId = 'estimate-replace-items';

    const existingItems: ConnectFileItem[] = [
      { id: 'item-1', estimateId: mockEstimateId, origin: OriginType.manual } as ConnectFileItem,
      { id: 'item-2', estimateId: mockEstimateId, origin: OriginType.manual } as ConnectFileItem,
      { id: 'item-3', estimateId: mockEstimateId, origin: OriginType.manual } as ConnectFileItem,
    ];

    let mockEstimateSubDirHandle: jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      mockEstimateSubDirHandle = {
        getFileHandle: jest.fn().mockResolvedValue(fileHandle),
        getDirectoryHandle: jest.fn(),
        removeEntry: jest.fn(),
        name: mockEstimateId,
        kind: 'directory',
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
    });

    it('should replace a single item and write updated records', async () => {
      const updated: ConnectFileItem = {
        id: 'item-2',
        estimateId: mockEstimateId,
        origin: OriginType.model3D,
      } as ConnectFileItem;
      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue([...existingItems]);
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

      const result = await service.replaceEstimateItems(mockEstimateId, updated);

      expect(result).toEqual(true);
      const writtenItems: ConnectFileItem[] = (service as any).writeJsonToFile.mock.calls[0][1];
      expect(writtenItems.find((i: ConnectFileItem) => i.id === 'item-2')?.origin).toEqual(OriginType.model3D);
      expect(writtenItems).toHaveLength(3);
    });

    it('should replace multiple items from an array', async () => {
      const updatedItems: ConnectFileItem[] = [
        { id: 'item-1', estimateId: mockEstimateId, origin: OriginType.model3D } as ConnectFileItem,
        { id: 'item-3', estimateId: mockEstimateId, origin: OriginType.model3D } as ConnectFileItem,
      ];
      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue([...existingItems]);
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

      const result = await service.replaceEstimateItems(mockEstimateId, updatedItems);

      expect(result).toEqual(true);
      const writtenItems: ConnectFileItem[] = (service as any).writeJsonToFile.mock.calls[0][1];
      expect(writtenItems.find((i: ConnectFileItem) => i.id === 'item-1')?.origin).toEqual(OriginType.model3D);
      expect(writtenItems.find((i: ConnectFileItem) => i.id === 'item-2')?.origin).toEqual(OriginType.manual);
      expect(writtenItems.find((i: ConnectFileItem) => i.id === 'item-3')?.origin).toEqual(OriginType.model3D);
    });

    it('should leave records unchanged when no IDs match', async () => {
      const nonExistent: ConnectFileItem = {
        id: 'ghost',
        estimateId: mockEstimateId,
        origin: OriginType.model3D,
      } as ConnectFileItem;
      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue([...existingItems]);
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

      await service.replaceEstimateItems(mockEstimateId, nonExistent);

      const writtenItems: ConnectFileItem[] = (service as any).writeJsonToFile.mock.calls[0][1];
      // All originals remain unchanged
      expect(writtenItems.every((i: ConnectFileItem) => i.origin === OriginType.manual)).toEqual(true);
    });

    it('should access the correct estimate directory and items.json', async () => {
      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue([...existingItems]);
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

      await service.replaceEstimateItems(mockEstimateId, existingItems[0]);

      expect(estimatesDirectoryHandle.getDirectoryHandle).toHaveBeenCalledWith(mockEstimateId);
      expect(mockEstimateSubDirHandle.getFileHandle).toHaveBeenCalledWith('items.json');
    });

    it('should return false when directory access throws', async () => {
      estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new DOMException('Not Found', 'NotFoundError'));

      const result = await service.replaceEstimateItems(mockEstimateId, existingItems[0]);

      expect(result).toEqual(false);
    });

    it('should stop iterating early once all replacements are applied', async () => {
      const largeList: ConnectFileItem[] = Array.from({ length: 100 }, (_, i) => ({
        id: `item-${i}`,
        estimateId: mockEstimateId,
        origin: OriginType.manual,
      })) as ConnectFileItem[];

      // Replace only the first item — loop should exit after first match
      const updated: ConnectFileItem = {
        id: 'item-0',
        estimateId: mockEstimateId,
        origin: OriginType.model3D,
      } as ConnectFileItem;

      jest.spyOn(service as any, 'readJsonFromFile').mockResolvedValue([...largeList]);
      jest.spyOn(service as any, 'writeJsonToFile').mockResolvedValue(true);

      const result = await service.replaceEstimateItems(mockEstimateId, updated);

      expect(result).toEqual(true);
      const writtenItems: ConnectFileItem[] = (service as any).writeJsonToFile.mock.calls[0][1];
      expect(writtenItems[0].origin).toEqual(OriginType.model3D);
      // Remaining items stay unchanged
      expect(writtenItems.slice(1).every((i: ConnectFileItem) => i.origin === OriginType.manual)).toEqual(true);
    });
  });

  // ---------------------------------------------------------------------------
  // deleteElementsFilesForParents
  // ---------------------------------------------------------------------------
  describe('deleteElementsFilesForParents', () => {
    const mockEstimateId = 'estimate-del-elements';
    const mockParentId = 'parent-abc';

    let mockEstimateSubDirHandle: jest.Mocked<FileSystemDirectoryHandle>;
    let mockElementsSubDirHandle: jest.Mocked<FileSystemDirectoryHandle>;

    beforeEach(() => {
      mockElementsSubDirHandle = {
        getFileHandle: jest.fn(),
        getDirectoryHandle: jest.fn(),
        removeEntry: jest.fn().mockResolvedValue(undefined),
        name: 'elements',
        kind: 'directory',
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      mockEstimateSubDirHandle = {
        getFileHandle: jest.fn(),
        getDirectoryHandle: jest.fn().mockResolvedValue(mockElementsSubDirHandle),
        removeEntry: jest.fn(),
        name: mockEstimateId,
        kind: 'directory',
      } as unknown as jest.Mocked<FileSystemDirectoryHandle>;

      estimatesDirectoryHandle.getDirectoryHandle.mockResolvedValue(mockEstimateSubDirHandle);
    });

    it('should remove elements file for a single parent ID and return true', async () => {
      const result = await service.deleteElementsFilesForParents(mockEstimateId, mockParentId);

      expect(result).toEqual(true);
      expect(mockEstimateSubDirHandle.getDirectoryHandle).toHaveBeenCalledWith('elements', { create: true });
      expect(mockElementsSubDirHandle.removeEntry).toHaveBeenCalledTimes(1);
      // The filename is a hash, just verify removeEntry was called with a .json file
      const [calledFileName] = (mockElementsSubDirHandle.removeEntry as jest.Mock).mock.calls[0];
      expect(calledFileName).toMatch(/\.json$/);
    });

    it('should remove elements files for each parent ID in an array and return true', async () => {
      const parentIds = ['parent-1', 'parent-2', 'parent-3'];

      const result = await service.deleteElementsFilesForParents(mockEstimateId, parentIds);

      expect(result).toEqual(true);
      expect(mockElementsSubDirHandle.removeEntry).toHaveBeenCalledTimes(3);
    });

    it('should continue and return true when a file is not found (NotFoundError)', async () => {
      mockElementsSubDirHandle.removeEntry
        .mockRejectedValueOnce(new DOMException('Not found', 'NotFoundError'))
        .mockResolvedValueOnce(undefined);

      const result = await service.deleteElementsFilesForParents(mockEstimateId, ['parent-1', 'parent-2']);

      expect(result).toEqual(true);
      expect(mockElementsSubDirHandle.removeEntry).toHaveBeenCalledTimes(2);
    });

    it('should return false when removeEntry throws a non-NotFoundError', async () => {
      mockElementsSubDirHandle.removeEntry.mockRejectedValueOnce(
        new DOMException('Permission denied', 'SecurityError')
      );

      const result = await service.deleteElementsFilesForParents(mockEstimateId, mockParentId);

      expect(result).toEqual(false);
    });

    it('should return false when estimate directory is not found', async () => {
      estimatesDirectoryHandle.getDirectoryHandle.mockRejectedValueOnce(new DOMException('Not Found', 'NotFoundError'));

      const result = await service.deleteElementsFilesForParents(mockEstimateId, mockParentId);

      expect(result).toEqual(false);
    });
  });
});
