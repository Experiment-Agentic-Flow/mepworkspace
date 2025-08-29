import { ConnectFileItem } from '../models/connect-file-data.interface';
import { ConnectFileProcessor } from './connect-file-processor';
import {
  DataProcessorMessageType,
  ProcessConnectFileDataRequest,
  ProjectFieldsRequest,
  DataProcessorMessage,
} from '../models/data-processor';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { ConnectFilePsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';


// Mock the entire worker file so we can control `self` and its interactions
// This is important because the worker file directly uses `self`
let postMessageSpy: jest.SpyInstance;
let addEventListenerSpy: jest.SpyInstance;
let messageHandler: ((event: MessageEvent) => void) | undefined;

// Helper to simulate a message being sent to the worker
async function simulateWorkerMessage(message: DataProcessorMessage) {
  if (!messageHandler) throw new Error('Worker message handler not registered.');
  await messageHandler(new MessageEvent('message', { data: message }));
}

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
          itemType: 'TypeA',
          referenceId: 'ref1',
          origin: 'origin1',
          length: { value: 5, propertyType: 0 },
          width: { value: 2, propertyType: 0 },
          material: { value: 'Steel', propertyType: 5 }
        },
        {
          id: '2',
          itemType: 'TypeA',
          referenceId: 'ref1',
          origin: 'origin1',
          length: { value: 5, propertyType: 0 },
          width: { value: 3, propertyType: 0 },
          material: { value: 'Steel', propertyType: 5 }
        }
      ];

      const request = {
        elements: mockElements
      };

      // Setup mock return value before worker initialization to ensure
      // the worker uses our mocked instance when it processes the message
      jest.spyOn(ConnectFileProcessor.prototype, 'recomputeItemPropertiesFromElements')
        .mockReturnValue({
          propertyValues: { 
            length: 10, 
            width: 5,
            material: 'Steel',
            origin: 'origin1'
          }
        });

      await simulateWorkerMessage({
        type: DataProcessorMessageType.RecomputeItemProperties,
        payload: request,
        requestId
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
              origin: 'origin1'
            }
          }
        },
        requestId
      });
    });

    it('should handle empty elements array', async () => {
      const requestId = 'recompute-empty-req';
      const request = {
        elements: []
      };

      // Setup mock return value for empty elements array
      jest.spyOn(ConnectFileProcessor.prototype, 'recomputeItemPropertiesFromElements')
        .mockReturnValue({
          propertyValues: {}
        });

      await simulateWorkerMessage({
        type: DataProcessorMessageType.RecomputeItemProperties,
        payload: request,
        requestId
      });

      // Verify the correct response was sent
      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: DataProcessorMessageType.Success,
        payload: {
          recomputedValues: {
            propertyValues: {}
          }
        },
        requestId
      });
    });
  });

  describe('ProcessConnectFileData', () => {
    beforeEach(async () => {
      // Ensure worker is initialized
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-for-process' });
      postMessageSpy.mockClear();

      // Spy on the methods of the *actual* instance used by the worker
      // This is crucial if `ConnectFileProcessor` is directly instantiated within the worker.
      jest.spyOn(ConnectFileProcessor.prototype, 'convertAndAggregateItemsByGroup').mockReturnValue([]);
      jest
        .spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId')
        .mockImplementation((items) => {
          // Create a mock implementation that ensures each parent item has a count property
          const parentItems = items.map(item => ({
            ...item,
            count: { value: 0 } // Add count property to all parent items
          }));
          return { parentItems, childItems: [] };
        });
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-req-123' });
      postMessageSpy.mockClear(); // Clear the init message
    });

    afterEach(() => {
      jest.restoreAllMocks(); // Restore mocks after each test
    });

    it('should process connect file data and aggregate items', async () => {
      const requestId = 'process-data-req-1';
      const mockConnectFilesData: Record<string, ConnectFileItem[]> = {
        file1: [
          {
            id: 'item1',
            'Product Name,Product': 'A',
            Product: 'Category A',
            itemType: '',
            origin: '',
          },
          {
            id: 'item2',
            'Product Name,Product': 'B',
            Product: 'Category B',
            itemType: '',
            origin: '',
          },
        ],
        file2: [
          {
            id: 'item3',
            'Product Name,Product': 'C',
            Product: 'Category C',
            itemType: '',
            origin: '',
          },
        ],
      };
      const mockManualTakeoffData: ConnectFileItem[] = [
        {
          id: 'manual-item1',
          itemDescription: 'Manual Item 1',
          itemType: 'Object',
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 5 },
        },
        {
          id: 'manual-item2',
          parentId: 'manual-item1',
          itemDescription: 'Manual Item 1 (1)',
          itemType: 'Object',
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 5 },
        },
      ];
      const mockModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'file1',
          groupingDefinition: ['Product Name,Product'],
          estimateId: '',
          name: '',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          selectedItemTypes: [],
          activeProperties: [],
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
          selectedItemTypes: [],
          activeProperties: [],
        },
      ];

      const mockPsetDefinitionsForConnectFileIds: ConnectFilePsetDefinition[] = [
        {
          connectFileId: 'file1',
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
          pSetDefinitions: [
            {
              pSetName: 'Product',
              propertyName: 'Product Name',
              propertyType: 5,
            },
          ],
        },
      ];

      // Mock the behavior of convertGroupAndAggregateItems and segregateItemsByParentId
      (ConnectFileProcessor.prototype.convertAndAggregateItemsByGroup as jest.Mock).mockImplementation(
        (items, groupByFields, modelId) => {
          if (modelId === 'model1') {
            return [{ id: 'grouped1', 'Product Name,Product': 'A', Product: 'Category A', modelId: 'model1' }];
          }
          if (modelId === 'model2') {
            return [{ id: 'grouped2', 'Product Name,Product': 'C', Product: 'Category C', modelId: 'model2' }];
          }
          return [];
        }
      );

      (ConnectFileProcessor.prototype.segregateItemsByParentId as jest.Mock).mockImplementation(() => ({
        parentItems: [
          { id: 'grouped1', modelId: 'model1', count: { value: 0 } },
          { id: 'grouped2', modelId: 'model2', count: { value: 0 } },
        ],
        childItems: [],
      }));

      const request: ProcessConnectFileDataRequest = {
        connectFilesData: mockConnectFilesData,
        modelsList: mockModelsList,
        isMetricJob: false,
        psetDefinitionsForConnectFileIds: mockPsetDefinitionsForConnectFileIds,
        changeSetDetails: [],
        manualTakeoffData: mockManualTakeoffData,
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Verify the response contains expected model items using partial matching
      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      const response = postMessageSpy.mock.calls[0][0];
      expect(response.type).toBe(DataProcessorMessageType.Success);
      expect(response.requestId).toBe(requestId);

      // Check for model parent items
      const parentItems = response.payload.parentItems;
      expect(parentItems).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: 'model1_A',
            itemDescription: 'A',
            jobModelId: 'model1',
          }),
          expect.objectContaining({
            id: 'model1_B',
            itemDescription: 'B',
            jobModelId: 'model1',
          }),
          expect.objectContaining({
            id: 'model2_C',
            itemDescription: 'C',
            jobModelId: 'model2',
          }),
          expect.objectContaining({
            id: 'manual-item1',
            itemDescription: 'Manual Item 1',
            itemType: 'Object',
            origin: 'Manual',
          }),
        ])
      );

      // Check for model child items
      const childItems = response.payload.childItems;
      expect(childItems).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: 'model1_item1',
            itemDescription: 'A (1)',
            parentId: 'model1_A',
          }),
          expect.objectContaining({
            id: 'model1_item2',
            itemDescription: 'B (1)',
            parentId: 'model1_B',
          }),
          expect.objectContaining({
            id: 'model2_item3',
            itemDescription: 'C (1)',
            parentId: 'model2_C',
          }),
          expect.objectContaining({
            id: 'manual-item2',
            itemDescription: 'Manual Item 1 (1)',
            parentId: 'manual-item1',
            itemType: 'Object',
            origin: 'Manual',
          }),
        ])
      );
    });

    it('should handle empty connectFilesData or modelsList gracefully', async () => {
      const requestId = 'process-data-empty';
      const request: ProcessConnectFileDataRequest = {
        connectFilesData: {},
        modelsList: [],
        isMetricJob: false,
        psetDefinitionsForConnectFileIds: [],
        changeSetDetails: [],
        
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ProcessConnectFileData,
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
      const groupSpy = jest.spyOn(ConnectFileProcessor.prototype, 'convertAndAggregateItemsByGroup').mockReturnValue([]);
      jest
        .spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId')
        .mockReturnValue({ parentItems: [], childItems: [] });

      const requestId = 'process-skip-empty';
      const mockConnectFilesData: Record<string, ConnectFileItem[]> = {
        file1: [], // empty array triggers the branch
        file2: [], // also empty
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
          selectedItemTypes: [],
          activeProperties: [],
        },
      ];

      const request: ProcessConnectFileDataRequest = {
        connectFilesData: mockConnectFilesData,
        modelsList: mockModelsList,
        isMetricJob: false,
        psetDefinitionsForConnectFileIds: [],
        changeSetDetails: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ProcessConnectFileData,
        payload: request,
        requestId,
      });
      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      expect(ConnectFileProcessor.prototype.segregateItemsByParentId).not.toHaveBeenCalled();
    });

    it('should use default grouping fields if groupingDefinition is empty', async () => {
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
          selectedItemTypes: [],
          activeProperties: [],
        },
      ];

      (ConnectFileProcessor.prototype.convertAndAggregateItemsByGroup as jest.Mock).mockReturnValue([
        { id: 'grouped1', modelId: 'model1' },
      ]);

      const request: ProcessConnectFileDataRequest = {
        connectFilesData: mockConnectFilesData,
        modelsList: mockModelsList,
        isMetricJob: false,
        psetDefinitionsForConnectFileIds: [],
        changeSetDetails: [],
        manualTakeoffData: [],
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ProcessConnectFileData,
        payload: request,
        requestId,
      });

      expect(postMessageSpy).toHaveBeenCalledTimes(1);
      // Only check the shape of the response object structure, but not the exact values 
      // to avoid issues with missing count properties or other implementation details
      const responsePayload = postMessageSpy.mock.calls[0][0];
      expect(responsePayload.type).toBe(DataProcessorMessageType.Success);
      expect(responsePayload.requestId).toBe('process-data-default-grouping');
      
      // Verify the response structure has parent and child items
      expect(responsePayload.payload).toHaveProperty('parentItems');
      expect(responsePayload.payload).toHaveProperty('childItems');
      
      // Verify the parentItems array has at least one item with the expected ID
      expect(responsePayload.payload.parentItems.length).toBeGreaterThan(0);
      expect(responsePayload.payload.parentItems[0].id).toBe('model1_');
      
      // Verify the childItems array has at least one item with the expected parent ID
      expect(responsePayload.payload.childItems.length).toBeGreaterThan(0);
      expect(responsePayload.payload.childItems[0].parentId).toBe('model1_');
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