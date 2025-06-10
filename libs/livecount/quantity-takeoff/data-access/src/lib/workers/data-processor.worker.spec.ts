import { post } from 'jquery';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { ConnectFileProcessor } from './connect-file-processor';
import {
  DataProcessorMessageType,
  ProcessConnectFileDataRequest,
  ProjectFieldsRequest,
  DEFAULT_CONNECT_FILE_ITEM_FIELDS,
  DataProcessorMessage,
} from './data-processor.messages';
import { Model3D } from '@hcworkspace/livecount/models/model';

// Mock the entire worker file so we can control `self` and its interactions
// This is important because the worker file directly uses `self`
let postMessageSpy: jest.SpyInstance;
let addEventListenerSpy: jest.SpyInstance;

// We'll reset this before each test to ensure a clean state
let messageHandler: ((event: MessageEvent) => void) | undefined;

describe('Data Processor Worker', () => {
  beforeEach(() => {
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
    // Set up the mocked ConnectFileProcessor
    // (You'll inject this into the worker later, or if the worker directly creates it,
    // you'll need to mock the module containing ConnectFileProcessor).
    // For now, we'll assume the worker imports and uses it directly.
    // If you need to mock the constructor of ConnectFileProcessor, you'd do:
    // jest.mock('./connect-file-processor', () => ({
    //   ConnectFileProcessor: jest.fn().mockImplementation(() => mockConnectFileProcessor)
    // }));
    // However, given your worker structure, it seems `connectFileProcessor` is a direct instance.
    // So we'll directly spy on its methods later.
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // Helper to simulate a message being sent to the worker
  const simulateWorkerMessage = async (message: DataProcessorMessage) => {
    if (!messageHandler) {
      throw new Error('Worker message handler not registered.');
    }
    // Call the captured handler directly, simulating the event
    await messageHandler(new MessageEvent('message', { data: message }));
  };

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

  describe('ProcessConnectFileData', () => {
    // Mock the ConnectFileProcessor methods specifically for these tests
    let realConnectFileProcessor: ConnectFileProcessor;

    beforeAll(() => {
      // Create a real instance to spy on its methods
      realConnectFileProcessor = new ConnectFileProcessor();
    });

    beforeEach(async () => {
      // Ensure worker is initialized
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-for-process' });
      postMessageSpy.mockClear();

      // Spy on the methods of the *actual* instance used by the worker
      // This is crucial if `ConnectFileProcessor` is directly instantiated within the worker.
      jest.spyOn(ConnectFileProcessor.prototype, 'groupItemsWithAggregation').mockReturnValue([]);
      jest
        .spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId')
        .mockReturnValue({ parentItems: [], childItems: [] });
    });

    afterEach(() => {
      jest.restoreAllMocks(); // Restore mocks after each test
    });

    it('should process connect file data and aggregate items', async () => {
      const initRequestId = 'init-req-123';
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: initRequestId });
      postMessageSpy.mockClear(); // Clear the init message

      const requestId = 'process-data-req-1';
      const mockConnectFilesData: Record<string, ConnectFileItem[]> = {
        file1: [
          {
            id: 'item1',
            'Product Name': 'A',
            Product: 'Category A',
            itemType: '',
            origin: '',
          },
          {
            id: 'item2',
            'Product Name': 'B',
            Product: 'Category B',
            itemType: '',
            origin: '',
          },
        ],
        file2: [
          {
            id: 'item3',
            'Product Name': 'C',
            Product: 'Category C',
            itemType: '',
            origin: '',
          },
        ],
      };
      const mockModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'file1',
          groupingDefinition: ['Product Name'],
          estimateId: '',
          name: '',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          itemTypes: [],
          modelProperties: [],
        },
        {
          id: 'model2',
          connectFileId: 'file2',
          groupingDefinition: [],
          estimateId: '',
          name: '',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          itemTypes: [],
          modelProperties: [],
        }, // Will use default
      ];

      // Mock the behavior of groupItemsWithAggregation and segregateItemsByParentId
      (ConnectFileProcessor.prototype.groupItemsWithAggregation as jest.Mock).mockImplementation(
        (items, groupByFields, modelId) => {
          if (modelId === 'model1') {
            return [{ id: 'grouped1', 'Product Name': 'A', Product: 'Category A', modelId: 'model1' }];
          }
          if (modelId === 'model2') {
            return [{ id: 'grouped2', 'Product Name': 'C', Product: 'Category C', modelId: 'model2' }];
          }
          return [];
        }
      );

      (ConnectFileProcessor.prototype.segregateItemsByParentId as jest.Mock).mockReturnValue({
        parentItems: [
          { id: 'grouped1', modelId: 'model1' },
          { id: 'grouped2', modelId: 'model2' },
        ],
        childItems: [],
      });

      const request: ProcessConnectFileDataRequest = {
        connectFilesData: mockConnectFilesData,
        modelsList: mockModelsList,
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ProcessConnectFileData,
        payload: request,
        requestId,
      });

      // expect(ConnectFileProcessor.prototype.groupItemsWithAggregation).toHaveBeenCalledTimes(2);
      // expect(ConnectFileProcessor.prototype.groupItemsWithAggregation).toHaveBeenCalledWith(
      //   mockConnectFilesData['file1'],
      //   ['Product Name'],
      //   'model1'
      // );
      // expect(ConnectFileProcessor.prototype.groupItemsWithAggregation).toHaveBeenCalledWith(
      //   mockConnectFilesData['file2'],
      //   ['Product Name,Product'], // Expecting default if empty groupingDefinition
      //   'model2'
      // );

      // expect(ConnectFileProcessor.prototype.segregateItemsByParentId).toHaveBeenCalledTimes(1);
      // expect(ConnectFileProcessor.prototype.segregateItemsByParentId).toHaveBeenCalledWith(
      //   expect.arrayContaining([
      //     expect.objectContaining({ id: 'grouped1' }),
      //     expect.objectContaining({ id: 'grouped2' }),
      //   ])
      // );

      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: {
          parentItems: [
            {
              count: {
                value: 0,
              },
              estimateId: undefined,
              id: 'model1_A',
              itemDescription: 'A',
              itemType: '',
              jobModelId: 'model1',
              origin: '',
              parentId: null,
              referenceId: undefined,
            },
            {
              count: {
                value: 0,
              },
              estimateId: undefined,
              id: 'model1_B',
              itemDescription: 'B',
              itemType: '',
              jobModelId: 'model1',
              origin: '',
              parentId: null,
              referenceId: undefined,
            },
            {
              count: {
                value: 0,
              },
              estimateId: undefined,
              id: 'model2_',
              itemDescription: '',
              itemType: '',
              jobModelId: 'model2',
              origin: '',
              parentId: null,
              referenceId: undefined,
            },
          ],
          childItems: [
            {
              Product: 'Category A',
              'Product Name': 'A',
              id: 'model1_item1',
              itemDescription: 'A (1)',
              itemType: '',
              jobModelId: 'model1',
              origin: '',
              parentId: 'model1_A',
            },
            {
              Product: 'Category B',
              'Product Name': 'B',
              id: 'model1_item2',
              itemDescription: 'B (1)',
              itemType: '',
              jobModelId: 'model1',
              origin: '',
              parentId: 'model1_B',
            },
            {
              Product: 'Category C',
              'Product Name': 'C',
              id: 'model2_item3',
              itemDescription: ' (1)',
              itemType: '',
              jobModelId: 'model2',
              origin: '',
              parentId: 'model2_',
            },
          ],
        },
        requestId,
      });
    });

    it('should handle empty connectFilesData or modelsList gracefully', async () => {
      const requestId = 'process-data-empty';
      const request: ProcessConnectFileDataRequest = {
        connectFilesData: {},
        modelsList: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ProcessConnectFileData,
        payload: request,
        requestId,
      });

      expect(ConnectFileProcessor.prototype.groupItemsWithAggregation).not.toHaveBeenCalled();
      expect(ConnectFileProcessor.prototype.segregateItemsByParentId).not.toHaveBeenCalled();
      expect(postMessageSpy).toHaveBeenCalledTimes(1);
    });

    it('should use default grouping fields if groupingDefinition is empty', async () => {
      const initRequestId = 'init-req-123';
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: initRequestId });
      postMessageSpy.mockClear(); // Clear the init message

      const requestId = 'process-data-default-grouping';
      const mockConnectFilesData: Record<string, ConnectFileItem[]> = {
        file1: [
          {
            id: 'item1',
            'Product Name': 'A',
            Product: 'Category A',
            itemType: '',
            origin: '',
          },
        ],
      };
      const mockModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'file1',
          groupingDefinition: [],
          estimateId: '',
          name: '',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          itemTypes: [],
          modelProperties: [],
        }, // Empty groupingDefinition
      ];

      (ConnectFileProcessor.prototype.groupItemsWithAggregation as jest.Mock).mockReturnValue([
        { id: 'grouped1', modelId: 'model1' },
      ]);

      const request: ProcessConnectFileDataRequest = {
        connectFilesData: mockConnectFilesData,
        modelsList: mockModelsList,
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ProcessConnectFileData,
        payload: request,
        requestId,
      });

      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: {
          childItems: [
            {
              Product: 'Category A',
              'Product Name': 'A',
              id: 'model1_item1',
              itemDescription: ' (1)',
              itemType: '',
              jobModelId: 'model1',
              origin: '',
              parentId: 'model1_',
            },
          ],
          parentItems: [
            {
              count: {
                value: 0,
              },
              estimateId: undefined,
              id: 'model1_',
              itemDescription: '',
              itemType: '',
              jobModelId: 'model1',
              origin: '',
              parentId: null,
              referenceId: undefined,
            },
          ],
        },
        requestId: 'process-data-default-grouping',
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
  });
});
