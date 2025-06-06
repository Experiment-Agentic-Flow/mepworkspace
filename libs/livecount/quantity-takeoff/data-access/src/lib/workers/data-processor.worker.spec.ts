import { DataProcessorMessageType, DEFAULT_CONNECT_FILE_ITEM_FIELDS } from './data-processor.messages';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { OriginType, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { Model3D } from '@hcworkspace/livecount/models/model';

// Mock the global self object to simulate web worker environment
const mockPostMessage = jest.fn();
const mockAddEventListener = jest.fn();

// Create a mock of the global self object
(global as any).self = {
  postMessage: mockPostMessage,
  addEventListener: mockAddEventListener
};

// Import the worker file to execute its code
// This import will cause the worker code to run in our mocked environment
import '../workers/data-processor.worker';

describe('DataProcessorWorker', () => {
  let onMessageHandler: (event: MessageEvent) => void;
  let mockConnectFileItems: ConnectFileItem[];
  let mockModels: Model3D[];
  
  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    // Capture the message event handler that the worker registers
    onMessageHandler = mockAddEventListener.mock.calls[0][1];
    
    // Setup mock data for testing
    const mockConnectFileId = 'test-connect-file-id';
    mockConnectFileItems = [
      {
        id: '1',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: mockConnectFileId,
        origin: OriginType.model3D,
        count: { value: 1 },
        'Product Name,Product': 'M_RPC Beetle',
        'Family Name,Trimble Connect Identity Data': 'M_RPC Beetle',
      },
      {
        id: '2',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: mockConnectFileId,
        origin: OriginType.model3D,
        count: { value: 1 },
        'Product Name,Product': 'M_RPC Beetle',
        'Family Name,Trimble Connect Identity Data': 'M_RPC Beetle',
      },
      {
        id: '3',
        itemType: QuantityTakeoffItemType.objectType,
        referenceId: mockConnectFileId,
        origin: OriginType.model3D,
        count: { value: 1 },
        'Product Name,Product': 'YinYin',
        'Family Name,Trimble Connect Identity Data': 'RPC Female',
      },
    ];
    
    mockModels = [
      {
        id: 'model-1',
        connectFileId: mockConnectFileId,
        groupingDefinition: ['Product Name,Product']
      } as Model3D
    ];

    // Mock console.error to avoid test output pollution
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    // Restore console.error
    jest.restoreAllMocks();
  });
  
  it('should register a message event listener on initialization', () => {
    expect(mockAddEventListener).toHaveBeenCalledWith('message', expect.any(Function));
  });
  
  it('should initialize the worker on Init message', async () => {
    // Simulate sending an Init message
    const initMessage = {
      data: {
        type: DataProcessorMessageType.Init,
        requestId: 'test-init-request'
      }
    };
    
    // Call the message handler directly
    await onMessageHandler(initMessage as any);
    
    // Verify the response
    expect(mockPostMessage).toHaveBeenCalledWith(expect.objectContaining({
      type: DataProcessorMessageType.Success,
      payload: { initialized: true },
      requestId: 'test-init-request'
    }));
  });
  
  it('should throw an error when trying to use worker before initialization', async () => {
    // Simulate sending a message without initializing
    const message = {
      data: {
        type: DataProcessorMessageType.ProjectFields,
        payload: {
          items: mockConnectFileItems,
          projectFields: ['id', 'itemType']
        },
        requestId: 'test-project-fields-request'
      }
    };
    
    // Call the message handler directly
    await onMessageHandler(message as any);
    
    // Verify an error response was sent
    expect(mockPostMessage).toHaveBeenCalledWith(expect.objectContaining({
      type: DataProcessorMessageType.Error,
      payload: expect.objectContaining({
        message: 'Data Processor not initialized. Call Init first.',
        operation: DataProcessorMessageType.ProjectFields
      }),
      requestId: 'test-project-fields-request'
    }));
  });
  
  describe('After initialization', () => {
    beforeEach(async () => {
      // Initialize the worker before each test
      const initMessage = {
        data: {
          type: DataProcessorMessageType.Init,
          requestId: 'init-request'
        }
      };
      
      await onMessageHandler(initMessage as any);
      mockPostMessage.mockClear(); // Clear the init response
    });
    
    describe('ProjectFields', () => {
      it('should project specified fields from items', async () => {
        const message = {
          data: {
            type: DataProcessorMessageType.ProjectFields,
            payload: {
              items: mockConnectFileItems,
              projectFields: ['id', 'itemType', 'count']
            },
            requestId: 'project-fields-request'
          }
        };
        
        await onMessageHandler(message as any);
        
        // Verify response
        expect(mockPostMessage).toHaveBeenCalledWith(expect.objectContaining({
          type: DataProcessorMessageType.Success,
          requestId: 'project-fields-request'
        }));
        
        // Check the projected items
        const response = mockPostMessage.mock.calls[0][0];
        const projectedItems = response.payload.items;
        
        expect(projectedItems.length).toBe(mockConnectFileItems.length);
        
        // Verify each item has only the specified fields
        projectedItems.forEach((item: ConnectFileItem) => {
          expect(Object.keys(item).sort()).toEqual(['id', 'itemType', 'count'].sort());
          expect(item['Product Name,Product']).toBeUndefined();
        });
      });
      
      it('should use default fields when projectFields is not provided', async () => {
        const message = {
          data: {
            type: DataProcessorMessageType.ProjectFields,
            payload: {
              items: mockConnectFileItems
              // No projectFields
            },
            requestId: 'project-fields-request'
          }
        };
        
        await onMessageHandler(message as any);
        
        // Verify response
        const response = mockPostMessage.mock.calls[0][0];
        const projectedItems = response.payload.items;
        
        // Each item should have the default fields where they exist in the original item
        projectedItems.forEach((item: ConnectFileItem) => {
          const itemFields = Object.keys(item);
          
          // Each field in the item should be in the default fields
          itemFields.forEach(field => {
            expect(DEFAULT_CONNECT_FILE_ITEM_FIELDS).toContain(field as keyof ConnectFileItem);
          });
          
          // Fields from the original item that aren't in default fields should be excluded
          expect(item['Product Name,Product']).toBeUndefined();
          expect(item['Family Name,Trimble Connect Identity Data']).toBeUndefined();
        });
      });
      
      it('should handle empty items array', async () => {
        const message = {
          data: {
            type: DataProcessorMessageType.ProjectFields,
            payload: {
              items: [],
              projectFields: ['id', 'itemType']
            },
            requestId: 'project-fields-request'
          }
        };
        
        await onMessageHandler(message as any);
        
        // Verify response
        const response = mockPostMessage.mock.calls[0][0];
        expect(response.payload.items).toEqual([]);
      });
    });
    
    describe('ProcessConnectFileData', () => {
      it('should process connect file data and return parent and child items', async () => {
        const connectFilesData = {
          [mockModels[0].connectFileId]: mockConnectFileItems
        };
        
        const message = {
          data: {
            type: DataProcessorMessageType.ProcessConnectFileData,
            payload: {
              connectFilesData,
              modelsList: mockModels
            },
            requestId: 'process-data-request'
          }
        };
        
        await onMessageHandler(message as any);
        
        // Verify response
        expect(mockPostMessage).toHaveBeenCalledWith(expect.objectContaining({
          type: DataProcessorMessageType.Success,
          requestId: 'process-data-request'
        }));
        
        // Check the response structure
        const response = mockPostMessage.mock.calls[0][0];
        expect(response.payload).toHaveProperty('parentItems');
        expect(response.payload).toHaveProperty('childItems');
        
        // Verify parent items (headers)
        const parentItems = response.payload.parentItems;
        expect(parentItems.length).toBe(2); // Should have 2 groups based on mockConnectFileItems
        
        // Verify child items
        const childItems = response.payload.childItems;
        expect(childItems.length).toBe(3); // Original 3 items become children
        
        // Check that all items have a jobModelId assigned
        expect(childItems.every(item => item.jobModelId === 'model-1')).toBe(true);
      });
      
      it('should handle empty connect files data', async () => {
        const message = {
          data: {
            type: DataProcessorMessageType.ProcessConnectFileData,
            payload: {
              connectFilesData: {},
              modelsList: mockModels
            },
            requestId: 'process-data-request'
          }
        };
        
        await onMessageHandler(message as any);
        
        // Verify response
        const response = mockPostMessage.mock.calls[0][0];
        expect(response.payload.parentItems).toEqual([]);
        expect(response.payload.childItems).toEqual([]);
      });
      
      it('should handle connect file IDs that don\'t exist in the data', async () => {
        const connectFilesData = {
          [mockModels[0].connectFileId]: mockConnectFileItems
        };
        
        // Use a model with a connectFileId that doesn't exist in the data
        const nonExistentModel = [
          {
            id: 'model-x',
            connectFileId: 'non-existent-file',
            groupingDefinition: ['Product Name,Product']
          } as Model3D
        ];
        
        const message = {
          data: {
            type: DataProcessorMessageType.ProcessConnectFileData,
            payload: {
              connectFilesData,
              modelsList: nonExistentModel
            },
            requestId: 'process-data-request'
          }
        };
        
        await onMessageHandler(message as any);
        
        // Verify response
        const response = mockPostMessage.mock.calls[0][0];
        expect(response.payload.parentItems).toEqual([]);
        expect(response.payload.childItems).toEqual([]);
      });
      
      it('should use default grouping when groupingDefinition is empty', async () => {
        const modelFileId = mockModels[0].connectFileId;
        const connectFilesData = {
          [modelFileId]: mockConnectFileItems
        };
        
        // Model with empty groupingDefinition
        const modelWithoutGrouping = [
          {
            id: 'model-1',
            connectFileId: modelFileId,
            groupingDefinition: [] // Empty grouping definition
          } as Model3D
        ];
        
        const message = {
          data: {
            type: DataProcessorMessageType.ProcessConnectFileData,
            payload: {
              connectFilesData,
              modelsList: modelWithoutGrouping
            },
            requestId: 'process-data-request'
          }
        };
        
        await onMessageHandler(message as any);
        
        // Verify default 'Product Name,Product' was used for grouping
        const response = mockPostMessage.mock.calls[0][0];
        const parentItems = response.payload.parentItems;
        
        // Should have 2 groups: one for 'M_RPC Beetle' and one for 'YinYin'
        expect(parentItems.length).toBe(2);
        expect(parentItems.some(item => item.id === 'model-1_M_RPC Beetle')).toBe(true);
        expect(parentItems.some(item => item.id === 'model-1_YinYin')).toBe(true);
      });
    });
    
    it('should handle unknown message types with an error', async () => {
      const message = {
        data: {
          type: 'UnknownType', // Not a valid DataProcessorMessageType
          requestId: 'unknown-request'
        }
      };
      
      await onMessageHandler(message as any);
      
      // Verify error response
      expect(mockPostMessage).toHaveBeenCalledWith(expect.objectContaining({
        type: DataProcessorMessageType.Error,
        payload: expect.objectContaining({
          message: 'Unknown message type: UnknownType',
          operation: 'UnknownType'
        }),
        requestId: 'unknown-request'
      }));
    });
  });
});