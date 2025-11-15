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
import { throwError } from 'rxjs';

// Mock the entire worker file so we can control `self` and its interactions
// This is important because the worker file directly uses `self`
let postMessageSpy: jest.SpyInstance;
let addEventListenerSpy: jest.SpyInstance;
let messageHandler: ((event: MessageEvent) => void) | undefined;
const mockConnectFilesData: ConnectFileItem[] = [
  {
    id: 'item1',
    'Product Name,Product': 'A',
    Product: 'Category A',
    Length: 10,
    Width: 5,
    itemType: 'Type1',
    origin: 'Origin1',
  },
  {
    id: 'item2',
    'Product Name,Product': 'B',
    Product: 'Category B',
    Length: 15,
    Width: 8,
    itemType: 'Type1',
    origin: 'Origin1',
  },
  {
    id: 'item3',
    'Product Name,Product': 'C',
    Product: 'Category C',
    Length: 12,
    Width: 6,
    itemType: 'Type2',
    origin: 'Origin2',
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

// At the top of your test file, before any worker code is loaded
// Modified mock implementation with more debugging and explicit ID mapping
jest.mock('../services/opfs.service', () => {
  const mockOPFSService = jest.fn().mockImplementation(() => ({
    initialize: jest.fn().mockResolvedValue(true),
    loadConnectFileData: jest.fn().mockImplementation((id) => {
      if (id === 'process-error-id') {
        return Promise.reject(new Error('Simulated load error'));
      }
      // Return mock data for any connectFileId passed in
      return Promise.resolve(mockConnectFilesData);
    }),
    loadPSetDefinitions: jest.fn().mockResolvedValue(mockPsetDefinitionsForConnectFileIds),
    loadChangesets: jest.fn().mockResolvedValue([]),
    loadManualTakeoffData: jest.fn().mockResolvedValue(mockManualTakeoffData),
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
  }));
  return {
    OPFSService: mockOPFSService,
  };
});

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
          itemType: 'TypeA',
          referenceId: 'ref1',
          origin: 'origin1',
          length: { value: 5, propertyType: 0 },
          width: { value: 2, propertyType: 0 },
          material: { value: 'Steel', propertyType: 5 },
        },
        {
          id: '2',
          itemType: 'TypeA',
          referenceId: 'ref1',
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

  describe('ProcessConnectFileData', () => {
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
        isModelConverted: false,
      },
    ];

    beforeEach(async () => {
      // Ensure worker is initialized
      await simulateWorkerMessage({ type: DataProcessorMessageType.Init, requestId: 'init-for-process' });
      postMessageSpy.mockClear();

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
          connectFileId: 'file1',
          groupingDefinition: ['Product Name,Product_model1'],
          estimateId: '',
          name: '',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          selectedItemTypes: [],
          activeProperties: [],
          isModelConverted: false,
        },
        {
          id: 'model2',
          connectFileId: 'file2',
          groupingDefinition: ['Product Name,Product_model2'],
          estimateId: '',
          name: '',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          selectedItemTypes: [],
          activeProperties: [],
          isModelConverted: false,
        },
      ];

      // Create parent items that match the actual structure
      const mockParentItems = [
        {
          // For model1, A is the value of the 'Product Name,Product_model1' field
          id: 'model1_A',
          jobModelId: 'model1',
          itemType: 'Type1',
          origin: 'Origin1',
          parentId: null,
          itemDescription: 'A', // Using group key as description
          estimateId: undefined,
          referenceId: undefined,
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
          itemType: 'Type1',
          origin: 'Origin1',
          parentId: null,
          itemDescription: 'B', // Using group key as description
          estimateId: undefined,
          referenceId: undefined,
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
          itemType: 'Type2',
          origin: 'Origin2',
          parentId: null,
          itemDescription: 'C', // Using group key as description
          estimateId: undefined,
          referenceId: undefined,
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
          itemType: 'Type1',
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
          itemType: 'Type1',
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
          itemType: 'Type2',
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
              itemType: 'Type1',
              origin: 'Origin1',
              Length: 10,
              Width: 5,
            },
            {
              id: 'item2',
              'Product Name,Product_model1': 'B',
              Product: 'Category B',
              modelId: 'model1',
              itemType: 'Type1',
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
              itemType: 'Type2',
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
      const request: ProcessConnectFileDataRequest = {
        connectFileIds: ['file1', 'file2'],
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
      };

      // Process the message
      await simulateWorkerMessage({
        type: DataProcessorMessageType.ProcessConnectFileData,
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
      const request: ProcessConnectFileDataRequest = {
        connectFileIds: [],
        estimateId: 'test-estimate-id',
        modelsList: [],
        isMetricJob: false,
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
      jest.spyOn(ConnectFileProcessor.prototype, 'convertAndAggregateItemsByGroup').mockReturnValue([]);
      jest
        .spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId')
        .mockReturnValue({ parentItems: [], childItems: [] });

      const requestId = 'process-skip-empty';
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
          isModelConverted: false,
        },
      ];

      const request: ProcessConnectFileDataRequest = {
        connectFileIds: [],
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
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
      
      // Setup mocks before sending the message
      const convertAndAggregateMock = jest.fn().mockReturnValue([
        { id: 'grouped1', jobModelId: 'model1', itemType: 'Type1', origin: 'Origin1' },
      ]);
      
      jest
        .spyOn(ConnectFileProcessor.prototype, 'convertAndAggregateItemsByGroup')
        .mockImplementation(convertAndAggregateMock);

      jest.spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId').mockReturnValue({
        parentItems: [
          {
            id: 'grouped1',
            jobModelId: 'model1',
            itemType: 'Type1',
            origin: 'Origin1',
            count: { value: 1 },
          },
        ],
        childItems: [],
      });

      const request: ProcessConnectFileDataRequest = {
        connectFileIds: ['file1'],
        modelsList: [
          {
            id: 'model1',
            connectFileId: 'file1',
            groupingDefinition: undefined,
            estimateId: '',
            name: '',
            thumbnailPath: '',
            createdDate: '',
            status: '',
            selectedItemTypes: undefined,
            activeProperties: [],
            isModelConverted: false,
          },
        ],
        isMetricJob: false,
        estimateId: 'test-estimate-id',
      };
      
      await simulateWorkerMessage({
        type: DataProcessorMessageType.ProcessConnectFileData,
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
          connectFileId: 'file1',
          groupingDefinition: ['Product Name,Product_model1'],
          estimateId: '',
          name: '',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          selectedItemTypes: [],
          activeProperties: [],
          isModelConverted: false,
        },
      ];

      // Create manual elements that have jobModelId (these should be merged with 3D model items)
      const mockManualElementsWithJobModelId = [
        {
          id: 'manual-element-1',
          jobModelId: 'model1', // This links it to model1
          itemDescription: 'Manual Element for Model 1',
          itemType: 'Object',
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 2 },
        },
        {
          id: 'manual-element-2',
          jobModelId: 'model1', // This also links to model1
          itemDescription: 'Another Manual Element for Model 1',
          itemType: 'Object',
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 3 },
        },
      ];

      // Mock the OPFS service to return manual elements with jobModelId
      const mockOPFSService = require('../services/opfs.service').OPFSService;
      const mockInstance = new mockOPFSService();
      mockInstance.loadManualTakeoffData.mockResolvedValue(mockManualElementsWithJobModelId);

      // Mock convertAndAggregateItemsByGroup to verify it receives the merged items (3D + manual)
      const convertAndAggregateMock = jest.fn().mockImplementation((processingRequest) => {
        // Verify that the Items array contains both 3D items and manual elements
        expect(processingRequest.Items).toEqual(
          expect.arrayContaining([
            // Original 3D items (from mockConnectFilesData with processed keys)
            expect.objectContaining({
              id: 'item1',
              'Product Name,Product_model1': 'A',
            }),
            expect.objectContaining({
              id: 'item2', 
              'Product Name,Product_model1': 'B',
            }),
            // Manual elements that should be merged
            expect.objectContaining({
              id: 'manual-element-1',
              jobModelId: 'model1',
              itemDescription: 'Manual Element for Model 1',
            }),
            expect.objectContaining({
              id: 'manual-element-2',
              jobModelId: 'model1', 
              itemDescription: 'Another Manual Element for Model 1',
            }),
          ])
        );
        
        return [
          {
            id: 'processed-item-1',
            jobModelId: 'model1',
            itemType: 'Type1',
            origin: 'Origin1',
          },
        ];
      });
      
      jest
        .spyOn(ConnectFileProcessor.prototype, 'convertAndAggregateItemsByGroup')
        .mockImplementation(convertAndAggregateMock);

      jest.spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId').mockReturnValue({
        parentItems: [
          {
            id: 'processed-item-1',
            jobModelId: 'model1',
            itemType: 'Type1',
            origin: 'Origin1',
            count: { value: 1 },
          },
        ],
        childItems: [],
      });

      const request: ProcessConnectFileDataRequest = {
        connectFileIds: ['file1'],
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Verify that convertAndAggregateItemsByGroup was called (and our assertions in the mock passed)
      expect(convertAndAggregateMock).toHaveBeenCalled();
      
      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: DataProcessorMessageType.Success,
          payload: expect.objectContaining({
            success: true,
          }),
        })
      );
    });

    it('should separate manual-only items from 3D-linked manual elements', async () => {
      const requestId = 'process-data-manual-separation';
      
      const mockModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'file1',
          groupingDefinition: ['Product Name,Product_model1'],
          estimateId: '',
          name: '',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          selectedItemTypes: [],
          activeProperties: [],
          isModelConverted: false,
        },
      ];

      // Create mixed manual takeoff data: some with jobModelId, some without
      const mockMixedManualData = [
        {
          id: 'manual-item-1',
          // No jobModelId - this is a manual-only item
          itemDescription: 'Manual Only Item 1',
          itemType: 'Object',
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 1 },
        },
        {
          id: 'manual-element-1',
          jobModelId: 'model1', // Has jobModelId - this should be merged with 3D model
          itemDescription: 'Manual Element for 3D Model',
          itemType: 'Object', 
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 2 },
        },
        {
          id: 'manual-item-2',
          parentId: 'manual-item-1', // Child of manual-only item
          itemDescription: 'Manual Only Item 1 (1)',
          itemType: 'Object',
          origin: 'Manual',
          estimateId: 'test-estimate-id',
          count: { value: 1 },
        },
      ];

      // Mock OPFS service to return the mixed manual data
      const mockOPFSService = require('../services/opfs.service').OPFSService;
      const mockInstance = new mockOPFSService();
      mockInstance.loadManualTakeoffData.mockResolvedValue(mockMixedManualData);

      let capturedProcessingRequest: any;
      const convertAndAggregateMock = jest.fn().mockImplementation((processingRequest) => {
        capturedProcessingRequest = processingRequest;
        
        // Verify that only the manual element with jobModelId was merged with 3D items
        expect(processingRequest.Items).toEqual(
          expect.arrayContaining([
            // Original 3D items should be present
            expect.objectContaining({ id: 'item1' }),
            expect.objectContaining({ id: 'item2' }),
            // Manual element with jobModelId should be merged
            expect.objectContaining({
              id: 'manual-element-1',
              jobModelId: 'model1',
            }),
          ])
        );
        
        // Should NOT contain manual-only items (those without jobModelId)
        expect(processingRequest.Items).not.toEqual(
          expect.arrayContaining([
            expect.objectContaining({ id: 'manual-item-1' }),
            expect.objectContaining({ id: 'manual-item-2' }),
          ])
        );
        
        return [{
          id: 'processed-3d-item',
          jobModelId: 'model1',
          itemType: 'Type1',
          origin: 'Origin1',
        }];
      });
      
      jest
        .spyOn(ConnectFileProcessor.prototype, 'convertAndAggregateItemsByGroup')
        .mockImplementation(convertAndAggregateMock);

      // Mock segregateItemsByParentId to verify it receives both processed 3D items AND manual-only items
      const segregateItemsMock = jest.fn().mockImplementation((allItems) => {
        // Verify that allItems contains:
        // 1. Processed 3D items (result of convertAndAggregateItemsByGroup)
        // 2. Manual-only items (added at the end)
        expect(allItems).toEqual(
          expect.arrayContaining([
            // Processed 3D item from convertAndAggregateItemsByGroup
            expect.objectContaining({
              id: 'processed-3d-item',
              jobModelId: 'model1',
            }),
            // Manual-only items (without jobModelId) should be added at the end
            expect.objectContaining({
              id: 'manual-item-1',
              itemDescription: 'Manual Only Item 1',
            }),
            expect.objectContaining({
              id: 'manual-item-2', 
              parentId: 'manual-item-1',
            }),
          ])
        );
        
        return {
          parentItems: [
            {
              id: 'processed-3d-item',
              jobModelId: 'model1',
              itemType: 'Type1',
              origin: 'Origin1',
              count: { value: 1 },
            },
            {
              id: 'manual-item-1',
              itemDescription: 'Manual Only Item 1',
              itemType: 'Object',
              origin: 'Manual',
              count: { value: 1 },
            },
          ],
          childItems: [
            {
              id: 'manual-item-2',
              parentId: 'manual-item-1',
              itemDescription: 'Manual Only Item 1 (1)',
              itemType: 'Object',
              origin: 'Manual',
            },
          ],
        };
      });
      
      jest
        .spyOn(ConnectFileProcessor.prototype, 'segregateItemsByParentId')
        .mockImplementation(segregateItemsMock);

      const request: ProcessConnectFileDataRequest = {
        connectFileIds: ['file1'],
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
      };

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Verify both methods were called and our assertions passed
      expect(convertAndAggregateMock).toHaveBeenCalled();
      expect(segregateItemsMock).toHaveBeenCalled();
      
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
      const request: ProcessConnectFileDataRequest = {
        connectFileIds: ['file1'], // This ID will trigger an error in our mock
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'process-error-id',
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
          success: false,
        },
        requestId,
      });
    });

    it('should handle errors during processing and send sucess as false', async () => {
      const requestId = 'process-error-req';
      const request: ProcessConnectFileDataRequest = {
        connectFileIds: ['process-error-id'], // This ID will trigger an error in our mock
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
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
          success: false,
        },
        requestId,
      });
    });

    it('should handle errors during loadAndProcessConnectFiles and send sucess as false', async () => {
      const requestId = 'process-error-req';
      const request: ProcessConnectFileDataRequest = {
        connectFileIds: ['file1'], // This ID will trigger an error in our mock
        modelsList: mockModelsList,
        isMetricJob: false,
        estimateId: 'test-estimate-id',
      };

      // Mock console.error to prevent the error from showing in test output
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      postMessageSpy = jest.spyOn(self, 'postMessage').mockImplementationOnce(() => {
        throw new Error('Simulated postMessage error');
      });
      postMessageSpy.mockClear();

      await simulateWorkerMessage({
        type: DataProcessorMessageType.ProcessConnectFileData,
        payload: request,
        requestId,
      });

      // Restore console.error
      consoleErrorSpy.mockRestore();

      expect(postMessageSpy).toHaveBeenCalledTimes(2);
      expect(postMessageSpy).toHaveBeenCalledWith(
        {
          type: DataProcessorMessageType.Error,
          payload: {
            errorMessage: "Simulated postMessage error",
            success: false,
          },
          requestId,
        }
      );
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
