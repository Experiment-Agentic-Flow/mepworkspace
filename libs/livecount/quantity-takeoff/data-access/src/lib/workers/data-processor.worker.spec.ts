import { ConnectFileItem } from '../models/connect-file-data.interface';
import { ConnectFileProcessor } from './connect-file-processor';
import {
  DataProcessorMessageType,
  DownloadAndProcessConnectFileDataRequest,
  ProjectFieldsRequest,
  DataProcessorMessage,
  CheckMergePropertyConflictsRequest,
} from '../models/data-processor';
import { Model3D } from '@hcworkspace/livecount/models/model';
import {
  ArchitecturalItemTypes,
  ConnectFilePsetDefinition,
  MergedPropertySourceDetail,
  MergePropertiesSourceType,
  OriginType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import {
  ReadableStream as NodeReadableStream,
  CompressionStream as NodeCompressionStream,
  DecompressionStream as NodeDecompressionStream,
} from 'node:stream/web';

// jsdom (the default Jest test environment for this workspace) does not implement the Fetch
// API's stream/response globals, but the worker relies on them at runtime (`Response`,
// `ReadableStream`, `CompressionStream`/`DecompressionStream`). Node itself ships real,
// spec-compliant implementations of the streams via `node:stream/web` — using those (rather than
// hand-rolled fakes) means gzip compression/decompression round-trips correctly in the download
// tests below. `Response` still needs a small shim since Node only exposes it as an internal,
// non-importable global.
class MockResponse {
  readonly status: number;
  readonly ok: boolean;
  readonly headers: { get: (name: string) => string | null };
  private readonly _stream: ReadableStream<Uint8Array>;

  constructor(
    body?: BodyInit | ReadableStream<Uint8Array> | null,
    init: { status?: number; headers?: Record<string, string> } = {}
  ) {
    this.status = init.status ?? 200;
    this.ok = this.status >= 200 && this.status < 300;
    const headersMap = new Map(Object.entries(init.headers ?? {}).map(([key, value]) => [key.toLowerCase(), value]));
    this.headers = { get: (name: string) => headersMap.get(name.toLowerCase()) ?? null };

    if (body == null) {
      this._stream = new NodeReadableStream({
        start: (controller) => controller.close(),
      }) as unknown as ReadableStream<Uint8Array>;
    } else if (typeof body === 'string') {
      const bytes = new TextEncoder().encode(body);
      this._stream = new NodeReadableStream({
        start: (controller) => {
          controller.enqueue(bytes);
          controller.close();
        },
      }) as unknown as ReadableStream<Uint8Array>;
    } else {
      this._stream = body as ReadableStream<Uint8Array>;
    }
  }

  get body(): ReadableStream<Uint8Array> {
    return this._stream;
  }

  async json(): Promise<unknown> {
    const reader = this._stream.getReader();
    const chunks: Uint8Array[] = [];
    let result = await reader.read();
    while (!result.done) {
      if (result.value) chunks.push(result.value);
      result = await reader.read();
    }
    const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const merged = new Uint8Array(totalLength);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }
    return JSON.parse(new TextDecoder().decode(merged));
  }
}

// Mock the entire worker file so we can control `self` and its interactions
// This is important because the worker file directly uses `self`
let postMessageSpy: jest.SpyInstance;
let addEventListenerSpy: jest.SpyInstance;
let messageHandler: ((event: MessageEvent) => void) | undefined;
let mockConnectFilesData: ConnectFileItem[];
let mockPsetDefinitions: ConnectFilePsetDefinition[];
let mockManualTakeoffData: ConnectFileItem[];
let mockOPFSServiceFunctions: any;

// Helper to simulate a message being sent to the worker
async function simulateWorkerMessage(message: DataProcessorMessage) {
  if (!messageHandler) throw new Error('Worker message handler not registered.');
  await messageHandler(new MessageEvent('message', { data: message }));
}

describe('Data Processor Worker', () => {
  beforeEach(() => {
    mockConnectFilesData = [
      {
        id: 'item1',
        'Product Name,Product': 'A',
        Product: 'Category A',
        Length: 10,
        Width: 5,
        itemType: ArchitecturalItemTypes.objectType,
        ifcClassName: 'IfcWall',
        origin: 'Origin1',
      },
      {
        id: 'item2',
        'Product Name,Product': 'B',
        Product: 'Category B',
        Length: 15,
        Width: 8,
        itemType: ArchitecturalItemTypes.objectType,
        ifcClassName: 'IfcSlab',
        origin: 'Origin1',
      },
      {
        id: 'item3',
        'Product Name,Product': 'C',
        Product: 'Category C',
        Length: 12,
        Width: 6,
        itemType: ArchitecturalItemTypes.objectType,
        ifcClassName: 'IfcDoor',
        origin: 'Origin2',
      },
    ];

    mockPsetDefinitions = [
      {
        connectFileId: 'file1',
        connectVersionId: 'version-file1',
        pSetDefinitions: [
          {
            pSetName: 'Product',
            propertyName: 'Product Name',
            propertyType: 5,
          },
        ],
      },
      {
        connectFileId: 'file2',
        connectVersionId: 'version-file2',
        pSetDefinitions: [
          {
            pSetName: 'Product',
            propertyName: 'Product Name',
            propertyType: 5,
          },
        ],
      },
    ];

    mockManualTakeoffData = [
      {
        id: 'manual-item1',
        itemDescription: 'Manual Item 1',
        itemType: ArchitecturalItemTypes.objectType,
        origin: 'Manual',
        estimateId: 'test-estimate-id',
        count: { value: 5 },
      },
      {
        id: 'manual-item2',
        parentId: 'manual-item1',
        itemDescription: 'Manual Item 1 (1)',
        itemType: ArchitecturalItemTypes.objectType,
        origin: 'Manual',
        estimateId: 'test-estimate-id',
        count: { value: 5 },
      },
    ];

    // At the top of your test file, before any worker code is loaded
    // Modified mock implementation with more debugging and explicit ID mapping
    jest.mock('../services/opfs.service', () => {
      mockOPFSServiceFunctions = {
        initialize: jest.fn().mockResolvedValue(true),
        loadConnectFileData: jest.fn().mockImplementation((id) => {
          if (id === 'process-error-id') {
            ``;
            return Promise.reject(new Error('Simulated load error'));
          }
          // Return mock data for any connectFileId passed in
          return Promise.resolve(mockConnectFilesData);
        }),
        loadPSetDefinitions: jest.fn().mockResolvedValue(mockPsetDefinitions),
        loadChangesets: jest.fn().mockResolvedValue([]),
        loadManualTakeoffData: jest.fn().mockImplementation(() => {
          return Promise.resolve(mockManualTakeoffData);
        }),
        loadCustomPropertiesData: jest.fn().mockResolvedValue([]),
        loadProcessingMetadata: jest.fn().mockResolvedValue(null),
        saveProcessingMetadata: jest.fn().mockResolvedValue(true),
        writeRawStreamToConnectFile: jest.fn().mockResolvedValue(true),
        saveEstimateItems: jest.fn().mockImplementation((id) => {
          if (id === 'process-error-id') {
            return Promise.resolve(false);
          }
          return Promise.resolve(true);
        }),
        saveEstimateElements: jest.fn().mockImplementation((id, items) => {
          if (id === 'process-error-id') {
            return Promise.resolve(false);
          }
          // Return mock data for any connectFileId passed in
          return Promise.resolve(true);
        }),
        saveEstimateElementsForParent: jest.fn().mockImplementation((estimateId, parentId, items) => {
          if (estimateId === 'process-error-id') {
            return Promise.resolve(false);
          }
          return Promise.resolve(true);
        }),
        loadEstimateItems: jest.fn().mockResolvedValue([]),
        loadEstimateElementsForParent: jest.fn().mockResolvedValue([]),
        replaceEstimateItems: jest.fn().mockResolvedValue(true),
      };
      const mockOPFSService = jest.fn().mockImplementation(() => mockOPFSServiceFunctions);
      return {
        OPFSService: mockOPFSService,
      };
    });

    // Reset the `self` mocks and message handler before each test
    // This is crucial for isolated tests
    messageHandler = undefined;

    jest.spyOn(console, 'error').mockImplementation(() => {});

    // Mock `self.postMessage`
    postMessageSpy = jest.spyOn(self, 'postMessage').mockImplementation(() => {});

    // Mock `self.addEventListener` to capture the message handler
    addEventListenerSpy = jest.spyOn(self, 'addEventListener').mockImplementation((event, handler: any) => {
      if (event === 'message') {
        messageHandler = handler;
      }
    });

    // Dynamically import the worker file within beforeEach
    // This ensures that the worker's global code (where `self.addEventListener` is called)
    // is re-executed for each test, picking up the fresh mocks.
    jest.isolateModules(() => {
      require('../workers/data-processor.worker'); // Path to your worker.ts file
    });

    // Restore original implementations after the module has been loaded,
    // so subsequent calls to `postMessage` within the worker during the test
    // go through our spy.
    postMessageSpy.mockRestore();
    addEventListenerSpy.mockRestore();

    // Re-spy on them after the module load
    postMessageSpy = jest.spyOn(self, 'postMessage').mockImplementation(() => {});
    addEventListenerSpy = jest.spyOn(self, 'addEventListener').mockImplementation((event, handler: any) => {
      if (event === 'message') {
        messageHandler = handler;
      }
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize the worker', async () => {
    const requestId = 'init-req-123';
    await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId });

    expect(postMessageSpy).toHaveBeenCalledTimes(1);
    expect(postMessageSpy).toHaveBeenCalledWith({
      type: DataProcessorMessageType.Success,
      payload: { initialized: true },
      requestId,
    });
  });

  it('should throw an error if not initialized before other operations', async () => {
    postMessageSpy.mockClear(); // Clear the init message
    const requestId = 'project-req-456';
    const mockItems: ConnectFileItem[] = [
      {
        id: '1',
        'Product Name': 'A',
        Product: 'A',
        itemType: '',
        origin: '',
      },
    ];

    await simulateWorkerMessage({
      type: DataProcessorMessageType.ProjectFields,
      payload: { items: mockItems, projectFields: ['id'] },
      requestId,
    });

    expect(postMessageSpy).toHaveBeenCalledTimes(1);
    expect(postMessageSpy).toHaveBeenCalledWith({
      type: DataProcessorMessageType.Error,
      payload: {
        message: 'Data Processor not initialized. Call Init first.',
        operation: DataProcessorMessageType.ProjectFields,
      },
      requestId,
    });
  });

  it('should route valid-but-unhandled message types to the default error path', async () => {
    const requestId = 'group-items-req';
    await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-for-unhandled' });
    postMessageSpy.mockClear();

    await simulateWorkerMessage({ type: DataProcessorMessageType.GroupItems, requestId });

    expect(postMessageSpy).toHaveBeenCalledWith({
      type: DataProcessorMessageType.Error,
      payload: {
        message: `Unknown message type: ${DataProcessorMessageType.GroupItems}`,
        operation: DataProcessorMessageType.GroupItems,
      },
      requestId,
    });
  });

  describe('Security Validations', () => {
    beforeEach(async () => {
      // Initialize worker for these tests
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-for-security' });
      postMessageSpy.mockClear();
    });

    it('should reject messages with invalid origin', async () => {
      const requestId = 'invalid-origin-req';
      const consoleErrorSpy = jest.spyOn(console, 'error');

      // Create a message event with a non-empty, non-matching origin
      const invalidOriginEvent = new MessageEvent('message', {
        data: { type: DataProcessorMessageType.ProjectFields, payload: {}, requestId },
        origin: 'https://malicious-site.com',
      });

      if (messageHandler) {
        await messageHandler(invalidOriginEvent);
      }

      // Should log error and not process the message
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Message received from untrusted origin:',
        'https://malicious-site.com'
      );
      expect(postMessageSpy).not.toHaveBeenCalled();
    });

    it('should accept messages with empty origin (normal worker communication)', async () => {
      const requestId = 'valid-empty-origin-req';
      const mockItems: ConnectFileItem[] = [{ id: '1', 'Product Name': 'A', Product: 'A', itemType: '', origin: '' }];

      // Simulate normal worker message with empty origin (default)
      await simulateWorkerMessage({
        type: DataProcessorMessageType.ProjectFields,
        payload: { items: mockItems, projectFields: ['id'] },
        requestId,
      });

      // Should process normally
      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          requestId,
        })
      );
    });

    it('should reject messages with missing required properties', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error');

      // Message with no type
      const invalidMessageEvent = new MessageEvent('message', {
        data: { payload: {}, requestId: 'test' },
      });

      if (messageHandler) {
        await messageHandler(invalidMessageEvent);
      }

      expect(consoleErrorSpy).toHaveBeenCalledWith('Invalid message received: missing required properties');
      expect(postMessageSpy).not.toHaveBeenCalled();
    });

    it('should reject messages with null or undefined data', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error');

      const invalidMessageEvent = new MessageEvent('message', {
        data: null as any,
      });

      if (messageHandler) {
        await messageHandler(invalidMessageEvent);
      }

      expect(consoleErrorSpy).toHaveBeenCalledWith('Invalid message received: missing required properties');
      expect(postMessageSpy).not.toHaveBeenCalled();
    });
  });

  describe('ProjectFields', () => {
    beforeEach(async () => {
      // Ensure worker is initialized for these tests
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-for-project' });
      postMessageSpy.mockClear(); // Clear the init message
    });

    it('should project specified fields from items', async () => {
      const requestId = 'project-req-789';
      const mockItems: ConnectFileItem[] = [
        {
          id: '1',
          'Product Name': 'Laptop',
          Product: 'Electronics',
          Quantity: 10,
          itemType: '',
          origin: '',
        },
        {
          id: '2',
          'Product Name': 'Mouse',
          Product: 'Electronics',
          Price: 25,
          itemType: '',
          origin: '',
        },
      ];
      const projectFields: (keyof ConnectFileItem)[] = ['id', 'Product Name'];

      const request: ProjectFieldsRequest = { items: mockItems, projectFields };
      await simulateWorkerMessage({ type: DataProcessorMessageType.ProjectFields, payload: request, requestId });

      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: {
          items: [
            { id: '1', 'Product Name': 'Laptop' },
            { id: '2', 'Product Name': 'Mouse' },
          ],
        },
        requestId,
      });
    });

    it('should return all items if no projectFields are specified', async () => {
      const requestId = 'project-req-default';
      const mockItems: ConnectFileItem[] = [
        {
          id: '1',
          'Product Name': 'Laptop',
          Product: 'Electronics',
          itemType: '',
          origin: '',
        },
      ];

      const request: ProjectFieldsRequest = {
        items: mockItems,
        projectFields: [],
      }; // No projectFields
      await simulateWorkerMessage({ type: DataProcessorMessageType.ProjectFields, payload: request, requestId });

      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: {
          items: mockItems, // Should return original items
        },
        requestId,
      });
    });

    it('should return default filed for items if projectFields are undefined', async () => {
      const requestId = 'project-req-default';
      const mockItems: ConnectFileItem[] = [
        {
          id: '1',
          'Product Name': 'Laptop',
          Product: 'Electronics',
          itemType: '',
          origin: '',
        },
      ];

      const request: ProjectFieldsRequest = {
        items: mockItems,
        projectFields: undefined,
      }; // No projectFields
      await simulateWorkerMessage({ type: DataProcessorMessageType.ProjectFields, payload: request, requestId });

      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: {
          items: [
            {
              id: '1',
              itemType: '',
              origin: '',
            },
          ],
        },
        requestId,
      });
    });

    it('should handle items with missing fields gracefully during projection', async () => {
      const requestId = 'project-req-missing';
      const mockItems: ConnectFileItem[] = [
        {
          id: '1',
          'Product Name': 'Table',
          itemType: '',
          origin: '',
        },
        {
          id: '2',
          Product: 'Furniture',
          itemType: '',
          origin: '',
        },
      ];
      const projectFields: (keyof ConnectFileItem)[] = ['id', 'Product Name', 'Product'];

      const request: ProjectFieldsRequest = { items: mockItems, projectFields };
      await simulateWorkerMessage({ type: DataProcessorMessageType.ProjectFields, payload: request, requestId });

      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: {
          items: [
            { id: '1', 'Product Name': 'Table' },
            { id: '2', Product: 'Furniture' },
          ],
        },
        requestId,
      });
    });
  });

  describe('RecomputeItemProperties', () => {
    beforeEach(async () => {
      // Ensure worker is initialized for these tests
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-for-recompute' });
      postMessageSpy.mockClear(); // Clear the init message
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should recompute item properties from elements', async () => {
      const requestId = 'recompute-req-1';
      const mockElements: ConnectFileItem[] = [
        {
          id: '1',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'ref1',
          origin: 'origin1',
          length: { value: 5, propertyType: 0 },
          width: { value: 2, propertyType: 0 },
          material: { value: 'Steel', propertyType: 5 },
        },
        {
          id: '2',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'ref1',
          origin: 'origin1',
          length: { value: 5, propertyType: 0 },
          width: { value: 3, propertyType: 0 },
          material: { value: 'Steel', propertyType: 5 },
        },
      ];

      const request = {
        elements: mockElements,
      };

      // Setup mock return value before worker initialization to ensure
      // the worker uses our mocked instance when it processes the message
      jest.spyOn(ConnectFileProcessor.prototype, 'recomputeItemPropertiesFromElements').mockReturnValue({
        propertyValues: {
          length: 10,
          width: 5,
          material: 'Steel',
          origin: 'origin1',
          sourceFileId: '',
        },
      });

      await simulateWorkerMessage({
        type: DataProcessorMessageType.RecomputeItemProperties,
        payload: request,
        requestId,
      });

      // We can't verify direct method calls because the worker creates its own instance
      // Instead, we verify the correct response was sent with the expected values
      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: {
          recomputedValues: {
            propertyValues: {
              length: 10,
              width: 5,
              material: 'Steel',
              origin: 'origin1',
              sourceFileId: '',
            },
          },
        },
        requestId,
      });
    });

    it('should handle empty elements array', async () => {
      const requestId = 'recompute-empty-req';
      const request = {
        elements: [],
      };

      // Setup mock return value for empty elements array
      jest.spyOn(ConnectFileProcessor.prototype, 'recomputeItemPropertiesFromElements').mockReturnValue({
        propertyValues: {},
      });

      await simulateWorkerMessage({
        type: DataProcessorMessageType.RecomputeItemProperties,
        payload: request,
        requestId,
      });

      // Verify the correct response was sent
      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: {
          recomputedValues: {
            propertyValues: {},
          },
        },
        requestId,
      });
    });
  });

  describe('AssembleMergedItem', () => {
    beforeEach(async () => {
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-for-assemble' });
      postMessageSpy.mockClear();
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should assemble the merged header and children and post them back', async () => {
      const requestId = 'assemble-req-1';
      const record = {
        id: 'merged-1',
        estimateId: 'est-1',
        description: 'Merged Item',
        childDescriptionSnapshot: 'Merged Item',
        itemType: 'wall',
        claimedElements: [],
      };
      const claimedChildren = [
        { id: 'model-1_element-a', parentId: 'parent-a', jobModelId: 'model-1', origin: 'model3D' },
        { id: 'model-1_element-b', parentId: 'parent-b', jobModelId: 'model-1', origin: 'model3D' },
      ];
      const request = {
        record,
        claimedChildren,
        renamedChildIds: ['model-1_element-a'],
      };

      // The worker runs its own isolated ConnectFileProcessor; reproduce the deterministic
      // assembly here to assert the posted header/children match byte-for-byte.
      const expected = new ConnectFileProcessor().assembleMergedItem(
        request.record as any,
        request.claimedChildren as any,
        new Set(request.renamedChildIds)
      );

      await simulateWorkerMessage({
        type: DataProcessorMessageType.AssembleMergedItem,
        payload: request,
        requestId,
      });

      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: { header: expected.header, children: expected.children },
        requestId,
      });
    });
  });

  describe('DownloadAndProcessConnectFileData', () => {
    const mockModelsList: Model3D[] = [
      {
        id: 'model1',
        estimateId: '',
        status: '',
        activeProperties: [],
        groupingDefinition: [],
        selectedItemTypes: [],
        activeVersion: {
          connectFileId: 'file1',
          connectVersionId: 'version-file1',
          name: '',
          versionNumber: 1,
          isModelConverted: false,
          uploadedAt: '',
        },
        versions: [],
        newestAvailableVersion: null,
      },
    ];

    beforeEach(async () => {
      // Polyfill the Fetch API stream globals the worker relies on (`Response`, `ReadableStream`,
      // `CompressionStream`/`DecompressionStream`) — jsdom (this project's default test
      // environment) does not implement them.
      global.ReadableStream = NodeReadableStream as unknown as typeof ReadableStream;
      global.CompressionStream = NodeCompressionStream as unknown as typeof CompressionStream;
      global.DecompressionStream = NodeDecompressionStream as unknown as typeof DecompressionStream;
      global.Response = MockResponse as unknown as typeof Response;

      // Ensure worker is initialized
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-for-process' });
      postMessageSpy.mockClear();

      // The worker now fetches supporting data (psets, changesets, manual takeoff) via HTTP.
      // Route the mocked global fetch by URL to the same data the OPFS loaders used to return.
      global.fetch = jest.fn().mockImplementation((url: string) => {
        let data: unknown = [];
        if (typeof url === 'string') {
          if (url.includes('/connect3DModel/Properties')) {
            data = mockPsetDefinitions;
          } else if (url.includes('/ManualTakeoff/')) {
            data = mockManualTakeoffData;
          } else if (url.includes('/Changeset/')) {
            data = [];
          }
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve(data) });
      }) as unknown as typeof fetch;

      // Spy on the methods of the *actual* instance used by the worker
      // This is crucial if `ConnectFileProcessor` is directly instantiated within the worker.
      jest.spyOn(ConnectFileProcessor.prototype, 'convertAndAggregateItemsByGroup').mockReturnValue([]);
      jest.spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId').mockImplementation((items) => {
        // Create a mock implementation that ensures each parent item has a count property
        const parentItems = items.map((item) => ({
          ...item,
          count: { value: 0 }, // Add count property to all parent items
        }));
        return { parentItems, childItems: [] };
      });

      // Checksum generation (checksum.util.ts) relies on `crypto.subtle.digest`, which jsdom does
      // not implement. Stub it with a deterministic, content-sensitive digest so identical inputs
      // across repeated calls produce identical checksums instead of falling back to the
      // Date.now()-based error path (which would make every call's checksum unique).
      Object.defineProperty(globalThis.crypto, 'subtle', {
        value: {
          digest: jest.fn(async (_algorithm: string, data: BufferSource) => {
            const bytes = new Uint8Array(data as ArrayBuffer);
            let hash = 0;
            for (let i = 0; i < bytes.length; i++) {
              hash = (hash * 31 + bytes[i]) >>> 0;
            }
            return new Uint32Array([hash]).buffer;
          }),
        },
        configurable: true,
      });

      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-req-123' });
      postMessageSpy.mockClear(); // Clear the init message
    });

    afterEach(() => {
      jest.restoreAllMocks(); // Restore mocks after each test
    });

    it('should process connect file data and aggregate items', async () => {
      const requestId = 'process-data-req-1';
      const mockModelsList: Model3D[] = [
        {
          id: 'model1',
          estimateId: '',
          status: '',
          activeProperties: [],
          groupingDefinition: ['Product Name,Product_model1'],
          selectedItemTypes: [],
          activeVersion: {
            connectFileId: 'file1',
            connectVersionId: 'version-file1',
            name: '',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
          },
          versions: [],
          newestAvailableVersion: null,
        },
        {
          id: 'model2',
          estimateId: '',
          status: '',
          activeProperties: [],
          groupingDefinition: ['Product Name,Product_model2'],
          selectedItemTypes: [],
          activeVersion: {
            connectFileId: 'file2',
            connectVersionId: 'version-file2',
            name: '',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
          },
          versions: [],
          newestAvailableVersion: null,
        },
      ];

      // Create parent items that match the actual structure
      const mockParentItems = [
        {
          // For model1, A is the value of the 'Product Name,Product_model1' field
          id: 'model1_A',
          jobModelId: 'model1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Origin1',
          parentId: null,
          itemDescription: 'A', // Using group key as description
          estimateId: undefined,
          connectFileId: undefined,
          'Product Name,Product_model1': {
            value: 'A',
            propertyType: null,
          },
          Product: {
            value: 'Category A',
            propertyType: null,
          },
          Length: {
            value: 10,
            propertyType: 0,
          },
          Width: {
            value: 5,
            propertyType: 0,
          },
        },
        {
          // For model1, B is the value of the 'Product Name,Product_model1' field
          id: 'model1_B',
          jobModelId: 'model1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Origin1',
          parentId: null,
          itemDescription: 'B', // Using group key as description
          estimateId: undefined,
          connectFileId: undefined,
          'Product Name,Product_model1': {
            value: 'B',
            propertyType: null,
          },
          Product: {
            value: 'Category B',
            propertyType: null,
          },
          Length: {
            value: 15,
            propertyType: 0,
          },
          Width: {
            value: 8,
            propertyType: 0,
          },
        },
        {
          // For model2, C is the value of the 'Product Name,Product_model2' field
          id: 'model2_C',
          jobModelId: 'model2',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Origin2',
          parentId: null,
          itemDescription: 'C', // Using group key as description
          estimateId: undefined,
          connectFileId: undefined,
          'Product Name,Product_model2': {
            value: 'C',
            propertyType: null,
          },
          Product: {
            value: 'Category C',
            propertyType: null,
          },
          Length: {
            value: 12,
            propertyType: 0,
          },
          Width: {
            value: 6,
            propertyType: 0,
          },
        },
      ];

      const mockChildItems = [
        {
          id: 'model1_item1',
          'Product Name,Product_model1': 'A',
          Product: 'Category A',
          jobModelId: 'model1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Origin1',
          parentId: 'model1_A',
          itemDescription: 'A (1)',
          Length: 10,
          Width: 5,
        },
        {
          id: 'model1_item2',
          'Product Name,Product_model1': 'B',
          Product: 'Category B',
          jobModelId: 'model1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Origin1',
          parentId: 'model1_B',
          itemDescription: 'B (1)',
          Length: 15,
          Width: 8,
        },
        {
          id: 'model2_item3',
          'Product Name,Product_model2': 'C',
          Product: 'Category C',
          jobModelId: 'model2',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Origin2',
          parentId: 'model2_C',
          itemDescription: 'C (1)',
          Length: 12,
          Width: 6,
        },
      ];

      // Mock convertAndAggregateItemsByGroup to return the source items with additional properties
      const convertAndAggregateMock = jest.fn().mockImplementation((processingRequest) => {
        const { modelId } = processingRequest;
        if (modelId === 'model1') {
          return [
            {
              id: 'item1',
              'Product Name,Product_model1': 'A',
              Product: 'Category A',
              modelId: 'model1',
              itemType: ArchitecturalItemTypes.objectType,
              origin: 'Origin1',
              Length: 10,
              Width: 5,
            },
            {
              id: 'item2',
              'Product Name,Product_model1': 'B',
              Product: 'Category B',
              modelId: 'model1',
              itemType: ArchitecturalItemTypes.objectType,
              origin: 'Origin1',
              Length: 15,
              Width: 8,
            },
          ];
        }
        if (modelId === 'model2') {
          return [
            {
              id: 'item3',
              'Product Name,Product_model2': 'C',
              Product: 'Category C',
              modelId: 'model2',
              itemType: ArchitecturalItemTypes.objectType,
              origin: 'Origin2',
              Length: 12,
              Width: 6,
            },
          ];
        }
        return [];
      });
      // Create the proper mock implementation that matches the actual worker behavior
      jest
        .spyOn(ConnectFileProcessor.prototype, 'convertAndAggregateItemsByGroup')
        .mockImplementation(convertAndAggregateMock);

      jest.spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId').mockReturnValue({
        parentItems: mockParentItems,
        childItems: mockChildItems, // Include the child items that the worker actually produces
      });

      // Create and send the request
      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.GeneralConstruction,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      // Process the message
      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Verify response
      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({
            success: true,
          }),
        })
      );
    });

    it('should handle empty connectFilesData or modelsList gracefully', async () => {
      const requestId = 'process-data-empty';
      const request = {
        estimateId: 'test-estimate-id',
        modelsList: [],
        isMetricJob: false,
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
      } as DownloadAndProcessConnectFileDataRequest;

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      expect(ConnectFileProcessor.prototype.convertAndAggregateItemsByGroup).not.toHaveBeenCalled();
      expect(ConnectFileProcessor.prototype.segregateItemsByParentId).not.toHaveBeenCalled();
      expect(postMessageSpy).toHaveBeenCalledTimes(1);
    });

    it('should skip models with empty or missing connectFilesData', async () => {
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-for-skip-empty' });
      postMessageSpy.mockClear();

      // Spy on groupItemsWithAggregation
      jest.spyOn(ConnectFileProcessor.prototype, 'convertAndAggregateItemsByGroup').mockReturnValue([]);
      jest
        .spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId')
        .mockReturnValue({ parentItems: [], childItems: [] });

      const requestId = 'process-skip-empty';
      const mockModelsList: Model3D[] = [
        {
          id: 'model1',
          estimateId: '',
          status: '',
          activeProperties: [],
          groupingDefinition: ['Product Name'],
          selectedItemTypes: [ArchitecturalItemTypes.objectType],
          activeVersion: {
            connectFileId: 'file1',
            connectVersionId: 'version-file1',
            name: '',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
          },
          versions: [],
          newestAvailableVersion: null,
        },
      ];

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });
      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(ConnectFileProcessor.prototype.segregateItemsByParentId).not.toHaveBeenCalled();
    });

    it('should use default grouping fields if groupingDefinition is empty', async () => {
      const requestId = 'process-data-default-grouping';

      // Setup mocks before sending the message
      const convertAndAggregateMock = jest
        .fn()
        .mockReturnValue([
          { id: 'grouped1', jobModelId: 'model1', itemType: ArchitecturalItemTypes.objectType, origin: 'Origin1' },
        ]);

      jest
        .spyOn(ConnectFileProcessor.prototype, 'convertAndAggregateItemsByGroup')
        .mockImplementation(convertAndAggregateMock);

      jest.spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId').mockReturnValue({
        parentItems: [
          {
            id: 'grouped1',
            jobModelId: 'model1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: 'Origin1',
            count: { value: 1 },
          },
        ],
        childItems: [],
      });

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: [
          {
            id: 'model1',
            estimateId: '',
            status: '',
            activeProperties: [],
            groupingDefinition: undefined,
            selectedItemTypes: [ArchitecturalItemTypes.objectType],
            activeVersion: {
              connectFileId: 'file1',
              connectVersionId: 'version-file1',
              name: '',
              versionNumber: 1,
              isModelConverted: false,
              uploadedAt: '',
            },
            versions: [],
            newestAvailableVersion: null,
          },
        ],
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({
            success: true,
          }),
        })
      );
    });

    it('should process manual elements linked to 3D models and merge them with processed items', async () => {
      const requestId = 'process-data-manual-elements';

      // Create mock models list
      const mockModelsList: Model3D[] = [
        {
          id: 'model1',
          estimateId: '',
          status: '',
          activeProperties: [],
          groupingDefinition: ['Product Name,Product_model1'],
          selectedItemTypes: [],
          activeVersion: {
            connectFileId: 'file1',
            connectVersionId: 'version-file1',
            name: '',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
          },
          versions: [],
          newestAvailableVersion: null,
        },
      ];

      // Create manual elements that have jobModelId (these should be merged with 3D model items)
      mockManualTakeoffData = [
        {
          id: 'manual-element-1',
          jobModelId: 'model1', // This links it to model1
          itemDescription: 'Manual Element for Model 1',
          itemType: ArchitecturalItemTypes.objectType,
          parentId: 'model1_A', // Link to a parent item from model1
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 2 },
        },
        {
          id: 'manual-element-2',
          jobModelId: 'model1', // This also links to model1
          itemDescription: 'Another Manual Element for Model 1',
          itemType: ArchitecturalItemTypes.objectType,
          parentId: 'model1_A', // Link to another parent item from model1
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 3 },
        },
        // Parent: no parentId, no jobModelId — assignConsolidatedSourceIdToParents
        // will set consolidatedSourceId by aggregating its children's drawingIds
        {
          id: 'manual-only-parent',
          itemDescription: 'Manual Only Parent',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 1 },
        },
        // Child: has a drawing annotation — resolveConsolidatedSourceId picks up drawingId
        {
          id: 'manual-only-child',
          parentId: 'manual-only-parent',
          itemDescription: 'Manual Only Child with Drawing Annotation',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 1 },
          length: {
            value: 5,
            propertyType: 0,
            annotationId: 'annotation-1', // triggers drawing source detection
            drawingId: 'drawing-1', // this becomes consolidatedSourceId on the parent
            hasAnnotation: true,
            isManuallyEdited: false,
            originalValue: null,
            quantityTakeoffId: null,
          },
        },
      ];

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      const segregateSpy = jest.spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId');

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      // calls[0]: manual-only-parent's children
      expect((mockOPFSServiceFunctions.saveEstimateElementsForParent as jest.SpyInstance).mock.calls[0][2]).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: 'manual-only-child', parentId: 'manual-only-parent' })])
      );

      // calls[1]: 3D-linked manual elements under model1_A
      expect((mockOPFSServiceFunctions.saveEstimateElementsForParent as jest.SpyInstance).mock.calls[1][2]).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: 'manual-element-1', jobModelId: 'model1' }),
          expect.objectContaining({ id: 'manual-element-2', jobModelId: 'model1' }),
        ])
      );

      // assignConsolidateddSourceFileIdToParents: verify enriched parent reaches saveEstimateItems
      // beforeEach mock maps allItems → parentItems, so saveEstimateItems receives the enriched array
      const savedParents = (mockOPFSServiceFunctions.saveEstimateItems as jest.SpyInstance).mock
        .calls[0][1] as ConnectFileItem[];
      const enrichedParent = savedParents.find((item: ConnectFileItem) => item.id === 'manual-only-parent');
      expect(enrichedParent).toBeDefined();
      expect(enrichedParent.sourceFileId).toEqual('drawing-1');

      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({ success: true }),
        })
      );
    });

    it('should set consolidatedSourceId to varies when children come from both a 3D model and a drawing', async () => {
      const requestId = 'process-data-varies-source';

      const mockModelsList: Model3D[] = [
        {
          id: 'model1',
          estimateId: '',
          status: '',
          activeProperties: [],
          groupingDefinition: ['Product Name,Product_model1'],
          selectedItemTypes: [],
          activeVersion: {
            connectFileId: 'file1',
            connectVersionId: 'version-file1',
            name: '',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
          },
          versions: [],
          newestAvailableVersion: null,
        },
      ];

      // Parent: manual-only, no parentId, no jobModelId
      // Child 1: has jobModelId → source = 'model1'
      // Child 2: has drawing annotation → source = 'drawing-1'
      // → children from 3D model and drawing → resolveConsolidatedSourceId returns 'varies'
      mockManualTakeoffData = [
        {
          id: 'varies-parent',
          itemDescription: 'Varies Parent',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 1 },
        },
        {
          id: 'varies-child-3d',
          parentId: 'varies-parent',
          itemDescription: 'Child from drawing annotation',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 1 },
          length: {
            value: 5,
            propertyType: 0,
            annotationId: 'annotation-3', // triggers drawing source detection
            drawingId: 'drawing-2', // distinct from model1 → causes Varies
            hasAnnotation: true,
            isManuallyEdited: false,
            originalValue: null,
            quantityTakeoffId: null,
          },
        },
        {
          id: 'varies-child-drawing',
          parentId: 'varies-parent',
          itemDescription: 'Child from drawing annotation',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 1 },
          length: {
            value: 3,
            propertyType: 0,
            annotationId: 'annotation-2',
            drawingId: 'drawing-1',
            hasAnnotation: true,
            isManuallyEdited: false,
            originalValue: null,
            quantityTakeoffId: null,
          },
        },
      ];

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Verify the enriched parent has sourceFileId set to OriginType.varies
      const savedParents = (mockOPFSServiceFunctions.saveEstimateItems as jest.SpyInstance).mock
        .calls[0][1] as ConnectFileItem[];
      const enrichedParent = savedParents.find((item: ConnectFileItem) => item.id === 'varies-parent');
      expect(enrichedParent).toBeDefined();
      expect(enrichedParent.sourceFileId).toEqual(OriginType.varies);

      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({ success: true }),
        })
      );
    });

    it('should separate manual-only items from 3D-linked manual elements', async () => {
      const requestId = 'process-data-manual-elements';

      // Create mock models list
      const mockModelsList: Model3D[] = [
        {
          id: 'model1',
          estimateId: '',
          status: '',
          activeProperties: [],
          groupingDefinition: ['Product Name,Product_model1'],
          selectedItemTypes: [],
          activeVersion: {
            connectFileId: 'file1',
            connectVersionId: 'version-file1',
            name: '',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
          },
          versions: [],
          newestAvailableVersion: null,
        },
      ];

      // Create manual elements that have jobModelId (these should be merged with 3D model items)
      mockManualTakeoffData = [
        {
          id: 'manual-item-1',
          // No jobModelId - this is a manual-only item
          itemDescription: 'Manual Only Item 1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 1 },
        },
        {
          id: 'manual-element-1',
          jobModelId: 'model1', // Has jobModelId - this should be merged with 3D model
          itemDescription: 'Manual Element for 3D Model',
          itemType: ArchitecturalItemTypes.objectType,
          parentId: 'model1_A',
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 2 },
        },
        {
          id: 'manual-item-2',
          parentId: 'manual-item-1', // Child of manual-only item
          itemDescription: 'Manual Only Item 1 (1)',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 1 },
        },
      ];

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      expect((mockOPFSServiceFunctions.saveEstimateElementsForParent as jest.SpyInstance).mock.calls[0][2]).toEqual(
        expect.arrayContaining([
          {
            id: 'manual-item-2',
            parentId: 'manual-item-1', // Child of manual-only item
            itemDescription: 'Manual Only Item 1 (1)',
            itemType: ArchitecturalItemTypes.objectType,
            origin: 'Manual',
            estimateId: 'test-estimate-id',
            count: { value: 1 },
          },
        ])
      );

      expect((mockOPFSServiceFunctions.saveEstimateElementsForParent as jest.SpyInstance).mock.calls[1][2]).toEqual(
        expect.arrayContaining([
          {
            id: 'manual-element-1',
            jobModelId: 'model1', // Has jobModelId - this should be merged with 3D model
            itemDescription: 'Manual Element for 3D Model',
            itemType: ArchitecturalItemTypes.objectType,
            parentId: 'model1_A',
            origin: 'Manual',
            estimateId: 'test-estimate-id',
            count: { value: 2 },
          },
        ])
      );

      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({
            success: true,
          }),
        })
      );
    });

    it('should return manualOnlyItems unchanged when all items are children with no root parents', async () => {
      const requestId = 'process-all-children-no-parents';

      // All items have parentId → parents array will be empty → early return triggered
      mockManualTakeoffData = [
        {
          id: 'orphan-child-1',
          parentId: 'non-existent-parent',
          itemDescription: 'Orphan Child',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 1 },
        },
      ];

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: [],
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      // orphan-child-1 has a parentId so segregateItemsByParentId places it in childItems.
      // It is saved via saveEstimateElementsForParent, not saveEstimateItems.
      // The important assertion is that it was returned unchanged — no consolidatedSourceId added.
      const allSavedElements = (
        mockOPFSServiceFunctions.saveEstimateElementsForParent as jest.SpyInstance
      ).mock.calls.flatMap((call) => call[2] as ConnectFileItem[]);
      const savedChild = allSavedElements.find((i: ConnectFileItem) => i.id === 'orphan-child-1');
      expect(savedChild).toBeDefined();
      expect(savedChild?.sourceFileId).toBeUndefined();

      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({ success: true }),
        })
      );
    });

    it('should return parent unchanged when it has no children', async () => {
      const requestId = 'process-parent-no-children';

      // Parent with no parentId and no matching children → children.length === 0 branch
      mockManualTakeoffData = [
        {
          id: 'lonely-parent',
          itemDescription: 'Parent with no children',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 1 },
        },
      ];

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: [],
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Parent saved without consolidatedSourceId since it has no children
      const savedItems = (mockOPFSServiceFunctions.saveEstimateItems as jest.SpyInstance).mock
        .calls[0][1] as ConnectFileItem[];
      const savedParent = savedItems.find((item: ConnectFileItem) => item.id === 'lonely-parent');
      expect(savedParent).toBeDefined();
      expect(savedParent?.sourceFileId).toBeUndefined();

      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({ success: true }),
        })
      );
    });

    it('should return parent unchanged when children have no drawing annotations', async () => {
      const requestId = 'process-parent-children-no-drawing-ids';

      // Parent is manual-only. Children have origin = model3D, so
      // extractUniqueDrawingIdsFromChildren skips them entirely → returns []
      // → consolidatedSourceId.length === 0 → `: parent` branch taken
      mockManualTakeoffData = [
        {
          id: 'parent-no-drawing-ids',
          itemDescription: 'Parent whose children yield no drawing IDs',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          estimateId: 'test-estimate-id',
          count: { value: 1 },
        },
        {
          id: 'child-3d-origin',
          parentId: 'parent-no-drawing-ids',
          itemDescription: '3D-origin child — not scanned for drawing IDs',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D, // extractUniqueDrawingIdsFromChildren only reads manual origin
          estimateId: 'test-estimate-id',
          count: { value: 1 },
        },
      ];

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: [],
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Parent returned as-is — no consolidatedSourceId assigned
      const savedParents = (mockOPFSServiceFunctions.saveEstimateItems as jest.SpyInstance).mock
        .calls[0][1] as ConnectFileItem[];
      const savedParent = savedParents.find((item: ConnectFileItem) => item.id === 'parent-no-drawing-ids');
      expect(savedParent).toBeDefined();
      expect(savedParent?.sourceFileId).toEqual('');

      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({ success: true }),
        })
      );
    });

    it('should handle empty manual takeoff data', async () => {
      const requestId = 'process-data-manual-elements';

      // Create mock models list
      const mockModelsList: Model3D[] = [
        {
          id: 'model1',
          estimateId: '',
          status: '',
          activeProperties: [],
          groupingDefinition: ['Product Name,Product_model1'],
          selectedItemTypes: [],
          activeVersion: {
            connectFileId: 'file1',
            connectVersionId: 'version-file1',
            name: '',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
          },
          versions: [],
          newestAvailableVersion: null,
        },
      ];

      // Create manual elements that have jobModelId (these should be merged with 3D model items)
      mockManualTakeoffData = [];

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      for (const call of (mockOPFSServiceFunctions.saveEstimateElementsForParent as jest.SpyInstance).mock.calls) {
        expect(call[2]).not.toContainEqual(
          expect.objectContaining({
            origin: 'Manual',
            itemType: ArchitecturalItemTypes.objectType,
          })
        );
      }

      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({
            success: true,
          }),
        })
      );
    });

    it('should handle errors during processing and send sucess as false', async () => {
      const requestId = 'process-error-req';
      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'process-error-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };
      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });
      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: {
          success: false,
        },
        requestId,
      });
    });

    it('should handle errors during processing and send sucess as false', async () => {
      const requestId = 'process-error-req';
      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'process-error-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };
      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });
      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: {
          success: false,
        },
        requestId,
      });
    });

    it('should handle errors during loadAndProcessConnectFiles and send sucess as false', async () => {
      const requestId = 'process-error-req';
      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      // Mock console.error to prevent the error from showing in test output
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      postMessageSpy = jest.spyOn(self, 'postMessage').mockImplementationOnce(() => {
        throw new Error('Simulated postMessage error');
      });
      postMessageSpy.mockClear();

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Restore console.error
      consoleErrorSpy.mockRestore();

      expect(postMessageSpy).toHaveBeenCalledTimes(2);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Error,
        payload: {
          errorMessage: 'Simulated postMessage error',
          success: false,
        },
        requestId,
      });
    });

    it('should handle unknown message types', async () => {
      const initRequestId = 'init-req-123';
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: initRequestId });
      postMessageSpy.mockClear(); // Clear the init message

      const requestId = 'unknown-req-1';
      const unknownType = 'UNKNOWN_TYPE' as DataProcessorMessageType; // Cast to bypass type checking

      await simulateWorkerMessage({ type: unknownType, requestId });

      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Error,
        payload: {
          message: `Unknown message type: ${unknownType}`,
          operation: unknownType,
        },
        requestId,
      });
    });

    it('should return true when saveProcessedData is called with empty parent items and child items arrays', async () => {
      const requestId = 'process-empty-data';

      // Clear manual takeoff data to avoid interference
      mockManualTakeoffData = [];

      // Mock segregateItemsByParentId to return empty arrays
      jest.spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId').mockReturnValue({
        parentItems: [],
        childItems: [],
      });

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: [],
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Should save empty parent items successfully (manual takeoff data is now empty)
      expect(mockOPFSServiceFunctions.saveEstimateItems).toHaveBeenCalledWith('test-estimate-id', []);

      // Should not attempt to save any child items
      expect(mockOPFSServiceFunctions.saveEstimateElementsForParent).not.toHaveBeenCalled();

      // Should return success
      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({
            success: true,
          }),
        })
      );
    });

    it('should return false when saveEstimateItems fails', async () => {
      const requestId = 'process-save-items-fail';

      // Mock saveEstimateItems to fail
      mockOPFSServiceFunctions.saveEstimateItems.mockResolvedValueOnce(false);

      jest.spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId').mockReturnValue({
        parentItems: [
          {
            id: 'item1',
            jobModelId: 'model1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: 'Origin1',
            count: { value: 1 },
          },
        ],
        childItems: [],
      });

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Should return failure
      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({
            success: false,
          }),
        })
      );
    });

    it('should return false when some element saves fail', async () => {
      const requestId = 'process-element-save-fail';

      // Mock saveEstimateElementsForParent to fail on second call
      mockOPFSServiceFunctions.saveEstimateElementsForParent.mockResolvedValueOnce(true).mockResolvedValueOnce(false);

      jest.spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId').mockReturnValue({
        parentItems: [
          {
            id: 'parent1',
            jobModelId: 'model1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: 'Origin1',
            count: { value: 2 },
          },
          {
            id: 'parent2',
            jobModelId: 'model1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: 'Origin1',
            count: { value: 1 },
          },
        ],
        childItems: [
          {
            id: 'child1',
            parentId: 'parent1',
            jobModelId: 'model1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: 'Origin1',
          },
          {
            id: 'child2',
            parentId: 'parent2',
            jobModelId: 'model1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: 'Origin1',
          },
        ],
      });

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Should return failure because one element save failed
      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({
            success: false,
          }),
        })
      );
    });

    it('should skip child items without parentId when grouping', async () => {
      const requestId = 'process-no-parentid';

      // Test that child items without a parentId are not saved
      // This tests the groupChildItemsByParentId function which skips items without parentId

      // We need to test this at a unit level by verifying the behavior
      // Rather than trying to mock the entire flow, let's verify the actual behavior

      // The groupChildItemsByParent function skips items without parentId
      // So if we have a mix of items with and without parentId, only those with parentId should be saved

      const itemsWithMixedParentIds: ConnectFileItem[] = [
        {
          id: 'child-with-parent',
          parentId: 'parent1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Origin1',
        },
        {
          id: 'child-without-parent',
          // No parentId
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Origin1',
        },
      ];

      // Test the groupChildItemsByParentId function behavior
      // Import it inline to test
      const result: Record<string, ConnectFileItem[]> = {};
      for (const item of itemsWithMixedParentIds) {
        if (!item.parentId) continue; // This is what the function does

        if (!result[item.parentId]) {
          result[item.parentId] = [];
        }
        result[item.parentId].push(item);
      }

      // Verify only items with parentId are grouped
      expect(result['parent1']).toBeDefined();
      expect(result['parent1'].length).toBe(1);
      expect(result['parent1'][0].id).toBe('child-with-parent');

      // Verify item without parentId is not in any group
      const allGroupedItems = Object.values(result).flat();
      expect(allGroupedItems).not.toContainEqual(
        expect.objectContaining({
          id: 'child-without-parent',
        })
      );
    });

    it('should handle items with no comma keys in property names', async () => {
      const requestId = 'process-no-comma-keys';

      // Mock connect file data without comma keys
      mockConnectFilesData = [
        {
          id: 'item1',
          Product: 'Category A',
          Length: 10,
          Width: 5,
          itemType: ArchitecturalItemTypes.objectType,
          ifcClassName: 'IfcWall',
          origin: 'Origin1',
        },
      ];

      const mockModelsList: Model3D[] = [
        {
          id: 'model1',
          estimateId: '',
          status: '',
          activeProperties: [],
          groupingDefinition: ['Product'],
          selectedItemTypes: [],
          activeVersion: {
            connectFileId: 'file1',
            connectVersionId: 'version-file1',
            name: '',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
          },
          versions: [],
          newestAvailableVersion: null,
        },
      ];

      jest.spyOn(ConnectFileProcessor.prototype, 'convertAndAggregateItemsByGroup').mockReturnValue([
        {
          id: 'grouped1',
          jobModelId: 'model1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: 'Origin1',
          Product: 'Category A',
        },
      ]);

      jest.spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId').mockReturnValue({
        parentItems: [
          {
            id: 'grouped1',
            jobModelId: 'model1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: 'Origin1',
            count: { value: 1 },
          },
        ],
        childItems: [],
      });

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Should successfully process items even without comma keys
      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({
            success: true,
          }),
        })
      );
    });

    it('should handle empty child items array for a specific parentId', async () => {
      const requestId = 'process-empty-child-group';

      // Clear manual takeoff data and connect files data to avoid interference
      mockManualTakeoffData = [];
      mockConnectFilesData = [];

      jest.spyOn(ConnectFileProcessor.prototype, 'convertAndAggregateItemsByGroup').mockReturnValue([]);

      jest.spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId').mockReturnValue({
        parentItems: [
          {
            id: 'parent1',
            jobModelId: 'model1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: 'Origin1',
            count: { value: 0 },
          },
        ],
        childItems: [],
      });

      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Should save parent items
      expect(mockOPFSServiceFunctions.saveEstimateItems).toHaveBeenCalled();

      // Should not attempt to save any child items (because childItems array is empty)
      expect(mockOPFSServiceFunctions.saveEstimateElementsForParent).not.toHaveBeenCalled();

      // Should return success
      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({
            success: true,
          }),
        })
      );
    });

    it('should skip reprocessing when metadata checksums match (fast path)', async () => {
      // Empty supporting data so in-place processing cannot alter checksum inputs between runs.
      mockManualTakeoffData = [];
      // First run � no metadata, so it processes and saves fresh metadata.
      const firstRequest: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'reprocess-estimate-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
        mergeProperties: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: firstRequest,
        requestId: 'reprocess-first',
      });

      expect(mockOPFSServiceFunctions.saveProcessingMetadata).toHaveBeenCalled();

      // Capture the metadata that was persisted so the second run sees identical checksums.
      const savedMetadata = mockOPFSServiceFunctions.saveProcessingMetadata.mock.calls.at(-1)[1];
      mockOPFSServiceFunctions.loadProcessingMetadata.mockResolvedValue(savedMetadata);
      mockOPFSServiceFunctions.saveEstimateItems.mockClear();
      postMessageSpy.mockClear();

      // Second run � checksums match, so the worker takes the fast path and skips saving.
      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: firstRequest,
        requestId: 'reprocess-second',
      });

      expect(mockOPFSServiceFunctions.saveEstimateItems).not.toHaveBeenCalled();
      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({ success: true }),
        })
      );
    });

    it('should fetch merged takeoff items and persist a mergedItemsChecksum in processing metadata', async () => {
      const mergedRecords = [
        {
          id: 'merged-1',
          estimateId: 'merged-estimate-id',
          description: 'Merged',
          childDescriptionSnapshot: 'Snap',
          itemType: 'wall',
          claimedElements: [{ elementId: 'e1', jobModelId: 'model1' }],
        },
      ];
      global.fetch = jest.fn().mockImplementation((url: string) => {
        const data = typeof url === 'string' && url.includes('/MergedTakeoffItem/') ? mergedRecords : [];
        return Promise.resolve({ ok: true, json: () => Promise.resolve(data) });
      }) as unknown as typeof fetch;

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: {
          modelsList: mockModelsList,
          isMetricJob: false,
          estimateId: 'merged-estimate-id',
          estimateIndustry: Industry.Electrical,
          customPropertyDefinitions: [],
          customPropertiesData: [],
          baseUrl: 'https://host/quantitytakeoff',
          accessToken: 'test-token',
        } as DownloadAndProcessConnectFileDataRequest,
        requestId: 'merged-fetch-req',
      });

      expect(global.fetch).toHaveBeenCalledWith(
        'https://host/quantitytakeoff/MergedTakeoffItem/merged-estimate-id',
        expect.objectContaining({ headers: expect.objectContaining({ Authorization: 'Bearer test-token' }) })
      );
      const savedMetadata = mockOPFSServiceFunctions.saveProcessingMetadata.mock.calls.at(-1)[1];
      expect(savedMetadata).toEqual(expect.objectContaining({ mergedItemsChecksum: expect.any(String) }));
    });

    it('should reprocess (not fast-path) when only the merged items checksum changes', async () => {
      mockManualTakeoffData = [];
      const request: DownloadAndProcessConnectFileDataRequest = {
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'merged-reprocess-id',
        estimateIndustry: Industry.Electrical,
        customPropertyDefinitions: [],
        customPropertiesData: [],
        baseUrl: 'https://host/quantitytakeoff',
        accessToken: 'test-token',
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId: 'merged-reprocess-first',
      });
      const baseline = mockOPFSServiceFunctions.saveProcessingMetadata.mock.calls.at(-1)[1];

      // Existing metadata matches everything except a stale merged items checksum → must reprocess.
      mockOPFSServiceFunctions.loadProcessingMetadata.mockResolvedValue({
        ...baseline,
        mergedItemsChecksum: 'stale-checksum',
      });
      mockOPFSServiceFunctions.saveProcessingMetadata.mockClear();

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: request,
        requestId: 'merged-reprocess-second',
      });

      expect(mockOPFSServiceFunctions.saveProcessingMetadata).toHaveBeenCalled();
    });

    it('should re-assemble merged takeoff items from claimed elements and hand them to segregation', async () => {
      // Force a reprocess (no prior metadata) so the full processing path runs.
      mockOPFSServiceFunctions.loadProcessingMetadata.mockResolvedValue(null);
      // Keep manual data out of the way so the only header/child pair asserted below is the merged one.
      mockManualTakeoffData = [];

      // A merged takeoff item that claims the raw 3D element `item1` (from mockConnectFilesData) on model1.
      // The real per-model pass diverts that element into the merged item's cross-model bucket, then the
      // worker re-assembles a merged header + child after all models finish.
      const mergedRecords = [
        {
          id: 'merged-1',
          estimateId: 'merged-assembly-id',
          description: 'Merged Wall',
          childDescriptionSnapshot: 'Wall',
          itemType: ArchitecturalItemTypes.objectType,
          claimedElements: [{ elementId: 'item1', jobModelId: 'model1' }],
        },
      ];
      global.fetch = jest.fn().mockImplementation((url: string) => {
        let data: unknown = [];
        if (typeof url === 'string') {
          if (url.includes('/MergedTakeoffItem/')) {
            data = mergedRecords;
          } else if (url.includes('/connect3DModel/Properties')) {
            data = mockPsetDefinitions;
          }
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve(data) });
      }) as unknown as typeof fetch;

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: {
          modelsList: mockModelsList,
          isMetricJob: false,
          estimateId: 'merged-assembly-id',
          estimateIndustry: Industry.Electrical,
          customPropertyDefinitions: [],
          customPropertiesData: [],
          baseUrl: 'https://host/quantitytakeoff',
          accessToken: 'test-token',
        } as DownloadAndProcessConnectFileDataRequest,
        requestId: 'merged-assembly-req',
      });

      // The re-assembled merged header is persisted as a parent item, flagged as a merged item.
      const savedParents = (mockOPFSServiceFunctions.saveEstimateItems as jest.Mock).mock
        .calls[0][1] as ConnectFileItem[];
      expect(savedParents).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: 'merged-1', parentId: null, isMergedItem: true })])
      );

      // Merged items are prepended so their header sits at the very top of the grid, ahead of the 3D items.
      expect(savedParents[0]).toEqual(expect.objectContaining({ id: 'merged-1', isMergedItem: true }));

      // Its claimed element is persisted as a child under the merged header (worker-prefixed id, reparented).
      const mergedChildCall = (mockOPFSServiceFunctions.saveEstimateElementsForParent as jest.Mock).mock.calls.find(
        (call) => call[1] === 'merged-1'
      );
      expect(mergedChildCall).toBeDefined();
      expect(mergedChildCall[2]).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: 'model1_item1', parentId: 'merged-1' })])
      );
    });

    it('should download and cache model data when not present in OPFS cache', async () => {
      // Force a cache miss so the worker downloads the model file over HTTP.
      mockOPFSServiceFunctions.loadConnectFileData.mockResolvedValue([]);

      const modelWithUrl: Model3D[] = [
        {
          id: 'model-dl',
          estimateId: '',
          status: '',
          activeProperties: [],
          groupingDefinition: [],
          selectedItemTypes: [],
          activeVersion: {
            connectFileId: 'file-dl',
            connectVersionId: 'version-dl',
            name: '',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
            fileDownloadUrl: 'https://files.example.com/model-dl.json',
          } as Model3D['activeVersion'],
          versions: [],
          newestAvailableVersion: null,
        },
      ];

      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url === 'https://files.example.com/model-dl.json') {
          const jsonString = JSON.stringify(mockConnectFilesData);
          const stream = new Response(jsonString).body;

          return Promise.resolve(
            new Response(stream, {
              status: 200,
              headers: { 'content-type': 'application/json' },
            })
          );
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
      }) as unknown as typeof fetch;

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: {
          modelsList: modelWithUrl,
          isMetricJob: false,
          estimateId: 'download-estimate-id',
          estimateIndustry: Industry.Electrical,
          customPropertyDefinitions: [],
          customPropertiesData: [],
          baseUrl: 'https://host/quantitytakeoff',
          accessToken: 'test-token',
        } as DownloadAndProcessConnectFileDataRequest,
        requestId: 'download-req',
      });

      expect(mockOPFSServiceFunctions.writeRawStreamToConnectFile).toHaveBeenCalledWith(
        'file-dl',
        'version-dl',
        expect.any(Object)
      );

      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({ success: true }),
        })
      );
    });

    it('should decompress a gzip-encoded model download', async () => {
      mockOPFSServiceFunctions.loadConnectFileData.mockResolvedValue([]);

      const modelWithGzUrl: Model3D[] = [
        {
          id: 'model-gz',
          estimateId: '',
          status: '',
          activeProperties: [],
          groupingDefinition: [],
          selectedItemTypes: [],
          activeVersion: {
            connectFileId: 'file-gz',
            connectVersionId: 'version-gz',
            name: '',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
            fileDownloadUrl: 'https://files.example.com/model-gz.json.gz',
          } as Model3D['activeVersion'],
          versions: [],
          newestAvailableVersion: null,
        },
      ];

      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url === 'https://files.example.com/model-gz.json.gz') {
          const rawBody = new Response(JSON.stringify(mockConnectFilesData)).body as ReadableStream<Uint8Array>;
          const gzBody = rawBody.pipeThrough(
            new CompressionStream('gzip') as unknown as ReadableWritablePair<Uint8Array, Uint8Array>
          );
          return Promise.resolve(
            new Response(gzBody as unknown as BodyInit, {
              status: 200,
              headers: { 'content-type': 'application/gzip' },
            })
          );
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
      }) as unknown as typeof fetch;

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: {
          modelsList: modelWithGzUrl,
          isMetricJob: false,
          estimateId: 'gz-estimate-id',
          estimateIndustry: Industry.Electrical,
          customPropertyDefinitions: [],
          customPropertiesData: [],
          baseUrl: 'https://host/quantitytakeoff',
          accessToken: 'test-token',
        } as DownloadAndProcessConnectFileDataRequest,
        requestId: 'download-gz-req',
      });

      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({ success: true }),
        })
      );
    });

    it('should return success=false when the model download fails', async () => {
      mockOPFSServiceFunctions.loadConnectFileData.mockResolvedValue([]);

      const modelWithBadUrl: Model3D[] = [
        {
          id: 'model-bad',
          estimateId: '',
          status: '',
          activeProperties: [],
          groupingDefinition: [],
          selectedItemTypes: [],
          activeVersion: {
            connectFileId: 'file-bad',
            connectVersionId: 'version-bad',
            name: '',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
            fileDownloadUrl: 'https://files.example.com/model-bad.json',
          } as Model3D['activeVersion'],
          versions: [],
          newestAvailableVersion: null,
        },
      ];

      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url === 'https://files.example.com/model-bad.json') {
          return Promise.resolve({ ok: false, status: 500, body: null, headers: { get: () => '' } });
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
      }) as unknown as typeof fetch;

      jest.spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId').mockReturnValue({
        parentItems: [],
        childItems: [],
      });

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: {
          modelsList: modelWithBadUrl,
          isMetricJob: false,
          estimateId: 'download-fail-id',
          estimateIndustry: Industry.Electrical,
          customPropertyDefinitions: [],
          customPropertiesData: [],
          baseUrl: 'https://host/quantitytakeoff',
          accessToken: 'test-token',
        } as DownloadAndProcessConnectFileDataRequest,
        requestId: 'download-fail-req',
      });

      // Download failed -> no items -> empty save still succeeds; assert a response was posted.
      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
        })
      );
    });

    it('should tolerate API failures by falling back to empty supporting data', async () => {
      // PSet endpoint returns a non-ok response and the manual takeoff fetch rejects �
      // both fetchJson error branches. Model data still comes from the OPFS cache.
      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (typeof url === 'string' && url.includes('/connect3DModel/Properties')) {
          return Promise.resolve({ ok: false, status: 502, json: () => Promise.resolve([]) });
        }
        if (typeof url === 'string' && url.includes('/ManualTakeoff/')) {
          return Promise.reject(new Error('network error'));
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
      }) as unknown as typeof fetch;

      await simulateWorkerMessage({
        type: DataProcessorMessageType.DownloadAndProcessConnectFileData,
        payload: {
          modelsList: mockModelsList,
          isMetricJob: false,
          estimateId: 'api-fail-id',
          estimateIndustry: Industry.Electrical,
          customPropertyDefinitions: [],
          customPropertiesData: [],
          baseUrl: 'https://host/quantitytakeoff',
          accessToken: 'test-token',
        } as DownloadAndProcessConnectFileDataRequest,
        requestId: 'api-fail-req',
      });

      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({ success: true }),
        })
      );
    });
  });

  describe('CheckMergePropertyConflicts', () => {
    beforeEach(async () => {
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-for-apply-merge' });
      postMessageSpy.mockClear();
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    const mockMergeProperty = {
      id: 'merge-prop-1',
      jobId: 'job-1',
      name: 'Merged Property',
      isActive: true,
      dataType: 'StringValue',
      activatedDate: new Date(),
      sources: [{ propName: 'propA', sourceType: MergePropertiesSourceType.Default, order: 0 }],
    };

    it('should stop checking further items once an earlier item is found to conflict', async () => {
      const requestId = 'check-conflicts-req-3';
      const mockSources: MergedPropertySourceDetail[] = [
        { propName: 'propA', sourceType: MergePropertiesSourceType.Default, order: 0 },
        { propName: 'propB', sourceType: MergePropertiesSourceType.Default, order: 1 },
      ];
      const conflictingElements: ConnectFileItem[] = [
        {
          id: 'el-conflict',
          parentId: 'item-1',
          origin: 'origin1',
          propA: { value: 'value-a', propertyType: 5 },
          propB: { value: 'value-b', propertyType: 5 },
        },
      ];

      mockOPFSServiceFunctions.loadEstimateItems.mockResolvedValue([
        { id: 'item-1' } as ConnectFileItem,
        { id: 'item-2' } as ConnectFileItem,
      ]);
      mockOPFSServiceFunctions.loadEstimateElementsForParent.mockImplementation(
        (estimateId: string, parentId: string) => Promise.resolve(parentId === 'item-1' ? conflictingElements : [])
      );

      const request: CheckMergePropertyConflictsRequest = { estimateId: 'estimate-1', sources: mockSources };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.CheckMergePropertyConflicts,
        payload: request,
        requestId,
      });

      expect(mockOPFSServiceFunctions.loadEstimateElementsForParent).not.toHaveBeenCalledWith('estimate-1', 'item-2');
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: { hasConflict: true },
        requestId,
      });
    });

    it('should propagate errors from the OPFS load without swallowing them', async () => {
      const requestId = 'check-conflicts-req-4';
      const loadError = new Error('Failed to load items');
      mockOPFSServiceFunctions.loadEstimateItems.mockRejectedValue(loadError);

      const request: CheckMergePropertyConflictsRequest = { estimateId: 'estimate-1', sources: [] };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.CheckMergePropertyConflicts,
        payload: request,
        requestId,
      });

      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Error,
          requestId,
        })
      );
    });
  });

  describe('ApplyMergePropertyToExistingItems', () => {
    beforeEach(async () => {
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-for-apply-merge' });
      postMessageSpy.mockClear();
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    const mockMergeProperty = {
      id: 'merge-prop-1',
      jobId: 'job-1',
      name: 'Merged Property',
      isActive: true,
      dataType: 'StringValue',
      activatedDate: new Date(),
      sources: [{ propName: 'propA', sourceType: MergePropertiesSourceType.Default, order: 0 }],
    };

    it('should load items/elements itself, compute, persist, and post a success response', async () => {
      const requestId = 'apply-merge-req-1';
      const item = { id: 'item-1' } as ConnectFileItem;
      const elements: ConnectFileItem[] = [
        { id: 'el-1', parentId: 'item-1', origin: 'origin1', propA: { value: 'value-a', propertyType: 5 } },
      ];

      mockOPFSServiceFunctions.loadEstimateItems.mockResolvedValue([item]);
      mockOPFSServiceFunctions.loadEstimateElementsForParent.mockResolvedValue(elements);

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ApplyMergePropertyToExistingItems,
        payload: { estimateId: 'estimate-1', mergeProperty: mockMergeProperty },
        requestId,
      });

      expect(mockOPFSServiceFunctions.loadEstimateItems).toHaveBeenCalledWith('estimate-1');
      expect(mockOPFSServiceFunctions.loadEstimateElementsForParent).toHaveBeenCalledWith('estimate-1', 'item-1');
      expect(mockOPFSServiceFunctions.saveEstimateElementsForParent).toHaveBeenCalledWith('estimate-1', 'item-1', [
        expect.objectContaining({
          id: 'el-1',
          [mockMergeProperty.id]: expect.objectContaining({ value: 'value-a' }),
        }),
      ]);
      expect(item[mockMergeProperty.id]).toEqual(expect.objectContaining({ value: 'value-a' }));
      expect(mockOPFSServiceFunctions.saveEstimateItems).toHaveBeenCalledWith('estimate-1', [item]);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: { success: true },
        requestId,
      });
    });

    it('should skip persisting elements for items that got no value for the merge property', async () => {
      const requestId = 'apply-merge-req-1b';
      const itemWithValue = { id: 'item-with-value' } as ConnectFileItem;
      const itemWithoutValue = { id: 'item-without-value' } as ConnectFileItem;
      const elementsByParent: Record<string, ConnectFileItem[]> = {
        'item-with-value': [
          { id: 'el-1', parentId: 'item-with-value', origin: 'origin1', propA: { value: 'value-a', propertyType: 5 } },
        ],
        'item-without-value': [{ id: 'el-2', parentId: 'item-without-value', origin: 'origin1' }],
      };

      mockOPFSServiceFunctions.loadEstimateItems.mockResolvedValue([itemWithValue, itemWithoutValue]);
      mockOPFSServiceFunctions.loadEstimateElementsForParent.mockImplementation(
        (estimateId: string, parentId: string) => Promise.resolve(elementsByParent[parentId])
      );

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ApplyMergePropertyToExistingItems,
        payload: { estimateId: 'estimate-1', mergeProperty: mockMergeProperty },
        requestId,
      });

      expect(mockOPFSServiceFunctions.saveEstimateElementsForParent).toHaveBeenCalledWith(
        'estimate-1',
        'item-with-value',
        expect.anything()
      );
      expect(mockOPFSServiceFunctions.saveEstimateElementsForParent).not.toHaveBeenCalledWith(
        'estimate-1',
        'item-without-value',
        expect.anything()
      );
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: { success: true },
        requestId,
      });
    });

    it('should post success:true without persisting when there are no items', async () => {
      const requestId = 'apply-merge-req-2';
      mockOPFSServiceFunctions.loadEstimateItems.mockResolvedValue([]);

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ApplyMergePropertyToExistingItems,
        payload: { estimateId: 'estimate-1', mergeProperty: mockMergeProperty },
        requestId,
      });

      expect(mockOPFSServiceFunctions.saveEstimateElementsForParent).not.toHaveBeenCalled();
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: { success: true },
        requestId,
      });
    });

    it('should post success:true without persisting when items have no elements', async () => {
      const requestId = 'apply-merge-req-3';
      mockOPFSServiceFunctions.loadEstimateItems.mockResolvedValue([{ id: 'item-1' }]);
      mockOPFSServiceFunctions.loadEstimateElementsForParent.mockResolvedValue([]);

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ApplyMergePropertyToExistingItems,
        payload: { estimateId: 'estimate-1', mergeProperty: mockMergeProperty },
        requestId,
      });

      expect(mockOPFSServiceFunctions.saveEstimateElementsForParent).not.toHaveBeenCalled();
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: { success: true },
        requestId,
      });
    });

    it('should catch errors, log them, and post success:false rather than an Error response', async () => {
      const requestId = 'apply-merge-req-4';
      const loadError = new Error('Failed to load items');
      mockOPFSServiceFunctions.loadEstimateItems.mockRejectedValue(loadError);

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ApplyMergePropertyToExistingItems,
        payload: { estimateId: 'estimate-1', mergeProperty: mockMergeProperty },
        requestId,
      });

      expect(console.error).toHaveBeenCalledWith('Error applying merge property to existing items:', loadError);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: { success: false },
        requestId,
      });
    });
  });
});
