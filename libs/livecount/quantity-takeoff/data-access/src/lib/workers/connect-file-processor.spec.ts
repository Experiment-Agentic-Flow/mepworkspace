import { TestBed } from '@angular/core/testing';
import { ConnectFileProcessor } from './connect-file-processor';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import {
  invisibleUnicodeText,
  MergePropertiesDetail,
  MergedPropertySourceDetail,
  MergePropertiesSourceType,
  IMergedTakeoffItem,
  OriginType,
  PropertyDetail,
  PsetDefinition,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { getCovertedPropertyValue } from '../utils/unit-conversion.util';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { getUnitForPropertyType } from '../utils/unit-conversion.util';
import { ChangeSetDetails } from '../models/change-set-details';
import { ConnectFileProcessingRequest, MergedItemClaimContext } from '../models/data-processor';

describe('ConnectFileProcessor', () => {
  let processor: ConnectFileProcessor;
  let mockConnectFileItems: ConnectFileItem[];
  let mockPsetDefinitions: PsetDefinition[];
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ConnectFileProcessor],
    });
    processor = TestBed.inject(ConnectFileProcessor);

    // Setup mock data for testing
    mockConnectFileItems = [
      {
        id: '1',
        connectFileId: 'ref1',
        origin: OriginType.model3D,
        count: { value: 1 },
        'Product Name,Product_model-1': 'M_RPC Beetle',
        'Family Name,Trimble Connect Identity Data_model-1': 'M_RPC Beetle',
      },
      {
        id: '2',
        connectFileId: 'ref2',
        origin: OriginType.model3D,
        count: { value: 1 },
        'Product Name,Product_model-1': 'M_RPC Beetle',
        'Family Name,Trimble Connect Identity Data_model-1': 'M_RPC Beetle',
      },
      {
        id: '3',
        connectFileId: 'ref3',
        origin: OriginType.model3D,
        count: { value: 1 },
        'Product Name,Product_model-1': 'YinYin',
        'Family Name,Trimble Connect Identity Data_model-1': 'RPC Female',
      },
    ];

    mockPsetDefinitions = [
      {
        pSetName: 'Product',
        propertyName: 'Profile Name',
        propertyType: 5,
      },
      {
        pSetName: 'Trimble Connect Identity Data',
        propertyName: 'Family Name',
        propertyType: 5,
      },
      {
        pSetName: 'Product',
        propertyName: 'Product Name',
        propertyType: 5,
      },
    ];
  });

  it('should be created', () => {
    expect(processor).toBeTruthy();
  });

  describe('convertAndAggregateItemsByGroup', () => {
    it('should return empty array for empty input', () => {
      const processingRequest: ConnectFileProcessingRequest = {
        Items: [],
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: true,
        psetDefinitions: [],
        changeSetDetails: [],
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };
      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      expect(result).toEqual([]);
    });

    it('should handle manual elements with proper grouping, preservation, and aggregation', () => {
      const threeDItems: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          'Product Name,Product_model-1': 'Product A',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 2 },
          'Product Name,Product_model-1': 'Product B',
        },
      ];

      const manualItems: ConnectFileItem[] = [
        {
          id: 'custom-manual-id-A',
          connectFileId: 'ref-manual-1',
          origin: OriginType.manual,
          parentId: 'model-1_Product A',
          itemDescription: 'Custom Manual Description A',
          count: { value: 3 },
          'Product Name,Product_model-1': {
            value: 'Different Product Name',
            propertyType: PropertyType.StringValue,
          } as PropertyDetail,
        },
        {
          id: 'custom-manual-id-B',
          connectFileId: 'ref-manual-2',
          origin: OriginType.manual,
          parentId: 'model-1_Product B',
          itemDescription: 'Custom Manual Description B',
          count: { value: 4 },
          'Product Name,Product_model-1': {
            value: 'Another Different Name',
            propertyType: PropertyType.StringValue,
          } as PropertyDetail,
        },
      ];

      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model-1_1',
          estimateId: 'est-1',
          changesets: [{ fieldName: 'count', value: '50' }],
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: [...threeDItems, ...manualItems],
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'est-1',
        isMetricJob: true,
        psetDefinitions: mockPsetDefinitions,
        changeSetDetails,
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      // 1. Verify manual elements are grouped by their parentId, not property values
      const manualUnderA = result.find((item) => item.id === 'custom-manual-id-A');
      expect(manualUnderA.parentId).toBe('model-1_Product A');

      const manualUnderB = result.find((item) => item.id === 'custom-manual-id-B');
      expect(manualUnderB.parentId).toBe('model-1_Product B');

      // 2. Verify manual element ID and description are preserved
      expect(manualUnderA.id).toBe('custom-manual-id-A');
      expect(manualUnderA.itemDescription).toBe('Custom Manual Description A');
      expect(manualUnderB.id).toBe('custom-manual-id-B');
      expect(manualUnderB.itemDescription).toBe('Custom Manual Description B');

      // 3. Verify manual element properties were NOT converted (remain as-is)
      expect(manualUnderA['Product Name,Product_model-1']).toEqual({
        value: 'Different Product Name',
        propertyType: PropertyType.StringValue,
      });

      // 4. Verify 3D elements were converted with additional PropertyDetail fields
      const threeDElement = result.find((item) => item.id === 'model-1_1');
      expect(threeDElement['Product Name,Product_model-1']).toHaveProperty('unit');
      expect(threeDElement['Product Name,Product_model-1']).toHaveProperty('isManuallyEdited');

      // 5. Verify headers include manual items in aggregation
      const headerA = result.find((item) => item.id === 'model-1_Product A' && item.parentId === null);
      expect(headerA.count.value).toBe(53); // 50 (3D with changeset) + 3 (manual)

      const headerB = result.find((item) => item.id === 'model-1_Product B' && item.parentId === null);
      expect(headerB.count.value).toBe(6); // 2 (3D) + 4 (manual)

      // 6. Verify mixed origin groups show "Varies"
      expect(headerA.origin).toBe(OriginType.varies);
      expect(headerB.origin).toBe(OriginType.varies);

      // 7. Verify 3D element has changeset applied
      expect(threeDElement.count.value).toBe(50);
      expect(threeDElement.count.isManuallyEdited).toBe(true);

      // 9. Verify estimateId is set on 3D child items (manual items don't get estimateId added)
      expect(threeDElement.estimateId).toBe('est-1');
    });

    it('should return empty array for null input', () => {
      const processingRequest: ConnectFileProcessingRequest = {
        Items: null,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: true,
        psetDefinitions: [],
        changeSetDetails: [],
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };
      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      expect(result).toEqual([]);
    });

    it('should group items by "Product Name,Product" property field', () => {
      const processingRequest: ConnectFileProcessingRequest = {
        Items: mockConnectFileItems,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: true,
        psetDefinitions: mockPsetDefinitions,
        changeSetDetails: [],
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };
      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      expect(result.length).toBe(5); // 2 groups + 3 original items

      // Verify header records
      const headers = result.filter((item) => item.parentId === null);
      expect(headers.length).toBe(2);

      // Find headers by ID pattern (not by itemDescription which is no longer used)
      const beetleHeader = headers.find((h) => h.id === 'model-1_M_RPC Beetle');
      expect(beetleHeader).toBeDefined();
      expect(beetleHeader.count.value).toBe(2); // 1 + 1

      const yinYinHeader = headers.find((h) => h.id === 'model-1_YinYin');
      expect(yinYinHeader).toBeDefined();
      expect(yinYinHeader.count.value).toBe(1);

      // Verify child items
      const childItems = result.filter((item) => item.parentId !== null);
      expect(childItems.length).toBe(3);
      expect(childItems.every((item) => item.jobModelId === 'model-1')).toBe(true);

      // Verify parent-child relationships
      const beetleChildren = childItems.filter((item) => item.parentId === 'model-1_M_RPC Beetle');
      expect(beetleChildren.length).toBe(2);

      const yinYinChildren = childItems.filter((item) => item.parentId === 'model-1_YinYin');
      expect(yinYinChildren.length).toBe(1);
    });

    it('should group items by "Family Name,Trimble Connect Identity Data" property field', () => {
      const processingRequest: ConnectFileProcessingRequest = {
        Items: mockConnectFileItems,
        groupBy: ['Family Name,Trimble Connect Identity Data_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: true,
        psetDefinitions: mockPsetDefinitions,
        changeSetDetails: [],
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };
      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      expect(result.length).toBe(5); // 2 groups + 3 original items

      // Verify header records
      const headers = result.filter((item) => item.parentId === null);
      expect(headers.length).toBe(2);

      // Find headers by ID
      const beetleHeader = headers.find((h) => h.id === 'model-1_M_RPC Beetle');
      expect(beetleHeader).toBeDefined();
      expect(beetleHeader.count.value).toBe(2); // 1 + 1

      const femaleHeader = headers.find((h) => h.id === 'model-1_RPC Female');
      expect(femaleHeader).toBeDefined();
      expect(femaleHeader.count.value).toBe(1);

      // Verify child items
      const childItems = result.filter((item) => item.parentId !== null);
      expect(childItems.length).toBe(3);

      // Verify parent-child relationships
      const beetleChildren = childItems.filter((item) => item.parentId === 'model-1_M_RPC Beetle');
      expect(beetleChildren.length).toBe(2);

      const femaleChildren = childItems.filter((item) => item.parentId === 'model-1_RPC Female');
      expect(femaleChildren.length).toBe(1);
    });

    it('should group items by combination of property fields', () => {
      mockConnectFileItems.push({
        id: '4',
        connectFileId: 'ref4',
        origin: OriginType.model3D,
        count: { value: 1 },
        'Product Name,Product_model-1': 'M_RPC Beetle',
        'Family Name,Trimble Connect Identity Data_model-1': 'Floor',
      });
      const processingRequest: ConnectFileProcessingRequest = {
        Items: mockConnectFileItems,
        groupBy: ['Product Name,Product_model-1', 'Family Name,Trimble Connect Identity Data_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: true,
        psetDefinitions: mockPsetDefinitions,
        changeSetDetails: [],
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };
      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      // This should create 3 groups:
      // 1. M_RPC Beetle + M_RPC Beetle
      // 2. M_RPC Beetle + Floor
      // 3. YinYin + RPC Female
      expect(result.length).toBe(7); // 3 groups + 4 original items

      // Verify header records
      const headers = result.filter((item) => item.parentId === null);
      expect(headers.length).toBe(3);

      // Find headers by ID pattern
      const beetleHeader = headers.find((h) => h.id === 'model-1_M_RPC Beetle - M_RPC Beetle');
      expect(beetleHeader).toBeDefined();
      expect(beetleHeader.count.value).toBe(2);

      const beetleFloorHeader = headers.find((h) => h.id === 'model-1_M_RPC Beetle - Floor');
      expect(beetleFloorHeader).toBeDefined();
      expect(beetleFloorHeader.count.value).toBe(1);

      const yinYinHeader = headers.find((h) => h.id === 'model-1_YinYin - RPC Female');
      expect(yinYinHeader).toBeDefined();
      expect(yinYinHeader.count.value).toBe(1);

      // Verify parent-child relationships
      const childItems = result.filter((item) => item.parentId !== null);
      expect(childItems.length).toBe(4);

      const beetleChildren = childItems.filter((item) => item.parentId === 'model-1_M_RPC Beetle - M_RPC Beetle');
      expect(beetleChildren.length).toBe(2);

      const beetleFloorChildren = childItems.filter((item) => item.parentId === 'model-1_M_RPC Beetle - Floor');
      expect(beetleFloorChildren.length).toBe(1);

      const yinYinChildren = childItems.filter((item) => item.parentId === 'model-1_YinYin - RPC Female');
      expect(yinYinChildren.length).toBe(1);
    });

    it('should handle string count values correctly', () => {
      // Create mock data with string count values
      const itemsWithStringCounts: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: '10' as any }, // String value
          'Product Name,Product_model-1': 'M_RPC Beetle',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: '20.5' as any }, // String value with decimal
          'Product Name,Product_model-1': 'M_RPC Beetle',
        },
      ];
      const processingRequest: ConnectFileProcessingRequest = {
        Items: itemsWithStringCounts,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: true,
        psetDefinitions: mockPsetDefinitions,
        changeSetDetails: [],
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };
      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      // Find header by ID
      const header = result.find((h) => h.id === 'model-1_M_RPC Beetle' && h.parentId === null);
      expect(header).toBeDefined();
      expect(header.count.value).toBe(30.5); // 10 + 20.5
    });

    it('should handle missing properties gracefully', () => {
      // Create mock data with missing properties
      const itemsWithMissingProps: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 10 },
          // No Product Name property
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 20 },
          'Product Name,Product_model-1': 'M_RPC Beetle',
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: itemsWithMissingProps,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: true,
        psetDefinitions: mockPsetDefinitions,
        changeSetDetails: [],
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };
      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      // Should have 2 headers - one for invisibleUnicodeText and one for M_RPC Beetle
      const headers = result.filter((item) => item.parentId === null);
      expect(headers.length).toBe(2);

      // Find invisibleUnicodeText header (for undefined property)
      const undefinedHeader = headers.find((h) => h.itemDescription === '\u200B\u200C\u200D');
      expect(undefinedHeader).toBeDefined();
      expect(undefinedHeader.count.value).toBe(10);

      // Find M_RPC Beetle header
      const beetleHeader = headers.find((h) => h.itemDescription === 'M_RPC Beetle');
      expect(beetleHeader).toBeDefined();
      expect(beetleHeader.count.value).toBe(20);
    });

    it('should group items with missing or empty Product Name using invisibleUnicodeText', () => {
      const mixedItems: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          // Product Name field is undefined (missing from BIM)
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 2 },
          'Product Name,Product_model-1': '', // Product Name field is empty string
        },
        {
          id: '3',
          connectFileId: 'ref3',
          origin: OriginType.model3D,
          count: { value: 3 },
          'Product Name,Product_model-1': 'EMT Conduit 3/4"', // Valid Product Name
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: mixedItems,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: true,
        psetDefinitions: mockPsetDefinitions,
        changeSetDetails: [],
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      // Items with undefined and empty string should be grouped together
      // Item with valid value should be in a separate group
      expect(result.length).toBe(5); // 2 headers + 3 children

      const headers = result.filter((item) => item.parentId === null);
      expect(headers.length).toBe(2);

      // Find header for undefined/empty items - will display as "Unassigned" in UI
      const unassignedHeader = headers.find((h) => h.itemDescription === '\u200B\u200C\u200D');
      expect(unassignedHeader).toBeDefined();
      expect(unassignedHeader.count.value).toBe(3); // 1 (undefined) + 2 (empty string)

      // Find header for valid Product Name
      const validHeader = headers.find((h) => h.itemDescription === 'EMT Conduit 3/4"');
      expect(validHeader).toBeDefined();
      expect(validHeader.count.value).toBe(3);
    });

    it('should use invisibleUnicodeText in composite keys when groupBy fields are missing', () => {
      const psetWithHeight = [
        ...mockPsetDefinitions,
        {
          pSetName: 'Product',
          propertyName: 'HEIGHT',
          propertyType: PropertyType.LengthMeasure, // Type 0 triggers / 1000 conversion in metric
        },
      ];

      const itemsWithPartialData: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          'Product Name,Product_model-1': 'Steel Beam',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 2 },
          'Product Name,Product_model-1': 'Steel Beam',
          'HEIGHT,Product_model-1': 300,
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: itemsWithPartialData,
        groupBy: ['Product Name,Product_model-1', 'HEIGHT,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: true, // This causes 300 -> 0.3
        psetDefinitions: psetWithHeight,
        changeSetDetails: [],
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      expect(result.length).toBe(4);

      const headers = result.filter((item) => item.parentId === null);
      expect(headers.length).toBe(2);

      // Group 1: Missing field uses invisibleUnicodeText
      const partialHeader = headers.find((h) => h.id.includes(invisibleUnicodeText));
      expect(partialHeader).toBeDefined();

      // Group 2: Value 300 was converted to 0.3 because isMetricJob is true
      // Search for '0.3' instead of '300'
      const completeHeader = headers.find((h) => h.id.includes('0.3'));
      expect(completeHeader).toBeDefined();

      // Extra safety: Verify the property value inside the header is correct
      expect(completeHeader['HEIGHT,Product_model-1'].value).toBe(0.3);
    });

    it('should use compositeKey as id when modelId is falsy', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product': 'TestProduct', // No model ID when modelId is falsy
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 10 },
          'Product Name,Product': 'TestProduct', // No model ID when modelId is falsy
        },
      ];
      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product'],
        modelId: null,
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: mockPsetDefinitions,
        changeSetDetails: [],
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };
      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const header = result.find((h) => h.parentId === null);
      expect(header).toBeDefined();
      expect(header.id).toBe('TestProduct');
      expect(header.count.value).toBe(15);

      const children = result.filter((item) => item.parentId === 'TestProduct');
      expect(children.length).toBe(2);
      expect(children[0]).toEqual({
        id: '1',
        connectFileId: 'ref1',
        origin: 'Model3D',
        count: { value: 5 },
        estimateId: 'test-estimate-id',
        'Product Name,Product': {
          quantityTakeoffId: null,
          value: 'TestProduct',
          propertyType: 5,
          annotationId: null,
          hasAnnotation: false,
          originalValue: null,
          isManuallyEdited: false,
          unit: '',
        },
        parentId: 'TestProduct',
        itemDescription: 'TestProduct (1)',
      });
      expect(children[1]).toEqual({
        id: '2',
        connectFileId: 'ref2',
        origin: 'Model3D',
        count: { value: 10 },
        estimateId: 'test-estimate-id',
        'Product Name,Product': {
          quantityTakeoffId: null,
          value: 'TestProduct',
          propertyType: 5,
          annotationId: null,
          hasAnnotation: false,
          originalValue: null,
          isManuallyEdited: false,
          unit: '',
        },
        parentId: 'TestProduct',
        itemDescription: 'TestProduct (2)',
      });
    });

    it('should Convert properties to property detail structure', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct', // With model ID since modelId is provided
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 10 },
          'Product Name,Product_model-1': 'TestProduct', // With model ID since modelId is provided
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: mockPsetDefinitions,
        changeSetDetails: [],
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };
      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const header = result.find((h) => h.parentId === null);
      expect(header).toBeDefined();
      expect(header.id).toBe('model-1_TestProduct');
      expect(header.count.value).toBe(15);

      const children = result.filter((item) => item.parentId === 'model-1_TestProduct');
      expect(children.length).toBe(2);
      expect(children[0]['Product Name,Product_model-1']).toEqual({
        quantityTakeoffId: null,
        value: 'TestProduct',
        propertyType: 5,
        annotationId: null,
        hasAnnotation: false,
        originalValue: null,
        isManuallyEdited: false,
        unit: '',
      });
      expect(children[1]['Product Name,Product_model-1']).toEqual({
        quantityTakeoffId: null,
        value: 'TestProduct',
        propertyType: 5,
        annotationId: null,
        hasAnnotation: false,
        originalValue: null,
        isManuallyEdited: false,
        unit: '',
      });
    });
  });

  describe('recomputeItemPropertiesFromElements', () => {
    it('should recompute item properties from elements', () => {
      // Mock elements
      const elements: ConnectFileItem[] = [
        {
          id: 'element-1',
          parentId: 'parent-1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          jobModelId: 'model-1',
          count: {
            value: 5,
            propertyType: null,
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
          type: {
            value: 'Type 1',
            propertyType: PropertyType.StringValue,
          },
          itemDescription: 'Test element 1',
        },
        {
          id: 'element-2',
          parentId: 'parent-1',
          connectFileId: 'ref1',
          origin: OriginType.manual,
          count: {
            value: 10,
            propertyType: null,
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
          itemDescription: 'Test element 2',
        },
      ];

      // Test
      const result = processor.recomputeItemPropertiesFromElements(elements);

      // Verify numeric properties are correctly summed
      expect(result.propertyValues.count).toBe(15); // 5 + 10
      expect(result.propertyValues.length).toBe(25); // 10 + 15
      expect(result.propertyValues.area).toBe(50); // 20 + 30
      expect(result.propertyValues.volume).toBe(80); // 30 + 50

      // Verify consistent string properties use the common value
      expect(result.propertyValues.familyName).toBe('Family A');

      // Verify different string properties use 'Varies' with capitalization
      expect(result.propertyValues.level).toBe('Varies');
      expect(result.propertyValues.origin).toBe('Varies');

      // Verify properties only present in one item (missing from another) use 'Varies'
      // Changed: Previously expected 'Type 1', now expects 'Varies' because the field is missing from element-2
      expect(result.propertyValues.type).toBe('Varies');
      expect(result.propertyValues['sourceFileId']).toEqual(OriginType.varies);
    });

    it('should return varies when elements come from both a 3D model and a drawing', () => {
      const elements: ConnectFileItem[] = [
        {
          id: 'element-1',
          parentId: 'parent-1',
          referenceId: 'ref1',
          origin: OriginType.model3D,
          jobModelId: 'model-1',
          count: { value: 2, propertyType: null } as PropertyDetail,
          itemDescription: 'Element 1',
        },
        {
          id: 'element-2',
          parentId: 'parent-1',
          referenceId: 'ref2',
          origin: OriginType.manual,
          count: { value: 3, propertyType: null } as PropertyDetail,
          itemDescription: 'Element 2',
          // Drawing annotation: computeAggregatedDrawingIds collects drawingId
          // from any property that has both annotationId and drawingId set
          length: {
            value: 5,
            propertyType: PropertyType.LengthMeasure,
            annotationId: 'annotation-1',
            drawingId: 'drawing-1',
            quantityTakeoffId: null,
            hasAnnotation: true,
            isManuallyEdited: false,
            originalValue: null,
          } as PropertyDetail,
        },
      ];

      const result = processor.recomputeItemPropertiesFromElements(elements);

      // element-1 contributes no drawing IDs (model3D with jobModelId only)
      // element-2 contributes 'drawing-1' (via length.drawingId + annotationId)
      // Mixed 3D + drawing sources → resolveParentSourceFileId returns OriginType.varies
      expect(result.propertyValues['sourceFileId']).toEqual(OriginType.varies);
    });

    it('should handle empty elements array', () => {
      const result = processor.recomputeItemPropertiesFromElements([]);
      expect(result).toEqual({ propertyValues: {} });
    });

    it('should handle undefined elements', () => {
      const result = processor.recomputeItemPropertiesFromElements(undefined);
      expect(result).toEqual({ propertyValues: {} });
    });
  });

  describe('checkMergePropertyConflicts', () => {
    const sourceA: MergedPropertySourceDetail = {
      propName: 'propA',
      sourceType: MergePropertiesSourceType.Default,
      order: 0,
    };
    const sourceB: MergedPropertySourceDetail = {
      propName: 'propB',
      sourceType: MergePropertiesSourceType.Default,
      order: 1,
    };

    it('should return false when fewer than 2 sources are provided', () => {
      const elements: ConnectFileItem[] = [
        { id: '1', origin: OriginType.model3D, propA: 'value-a', propB: 'value-b' } as ConnectFileItem,
      ];

      const result = processor.checkMergePropertyConflicts(elements, [sourceA]);

      expect(result).toBe(false);
    });

    it('should return false when no elements are provided', () => {
      const result = processor.checkMergePropertyConflicts([], [sourceA, sourceB]);

      expect(result).toBe(false);
    });

    it('should return false when no element has present values on 2 or more sources', () => {
      const elements: ConnectFileItem[] = [
        { id: '1', origin: OriginType.model3D, propA: 'value-a' } as ConnectFileItem,
        { id: '2', origin: OriginType.model3D, propB: 'value-b' } as ConnectFileItem,
      ];

      const result = processor.checkMergePropertyConflicts(elements, [sourceA, sourceB]);

      expect(result).toBe(false);
    });

    it('should return true when an element has present values on 2 or more sources', () => {
      const elements: ConnectFileItem[] = [
        { id: '1', origin: OriginType.model3D, propA: 'value-a', propB: 'value-b' } as ConnectFileItem,
      ];

      const result = processor.checkMergePropertyConflicts(elements, [sourceA, sourceB]);

      expect(result).toBe(true);
    });

    it('should detect a conflict on a later element, not just the first', () => {
      const elements: ConnectFileItem[] = [
        { id: '1', origin: OriginType.model3D, propA: 'value-a' } as ConnectFileItem,
        { id: '2', origin: OriginType.model3D, propA: 'value-a', propB: 'value-b' } as ConnectFileItem,
      ];

      const result = processor.checkMergePropertyConflicts(elements, [sourceA, sourceB]);

      expect(result).toBe(true);
    });
  });

  describe('applyRecomputedMergePropertyToItem', () => {
    const mergeProperty: MergePropertiesDetail = {
      id: 'merge-prop-1',
      jobId: 'job-1',
      name: 'Merged Property',
      isActive: true,
      dataType: 'LengthMeasure',
      activatedDate: new Date(),
      sources: [],
    };

    it('should set the merge property field when an aggregated value is present', () => {
      const item: ConnectFileItem = { id: '1', origin: OriginType.model3D } as ConnectFileItem;

      processor.applyRecomputedMergePropertyToItem(item, mergeProperty, {
        propertyValues: { [mergeProperty.id]: 42 },
      });

      expect(item[mergeProperty.id]).toEqual(
        expect.objectContaining({ value: 42, propertyType: PropertyType.LengthMeasure, isManuallyEdited: false })
      );
    });

    it('should remove the merge property field when no aggregated value is present', () => {
      const item: ConnectFileItem = {
        id: '1',
        origin: OriginType.model3D,
        [mergeProperty.id]: { value: 42, propertyType: PropertyType.LengthMeasure, isManuallyEdited: false },
      } as ConnectFileItem;

      processor.applyRecomputedMergePropertyToItem(item, mergeProperty, { propertyValues: {} });

      expect(item[mergeProperty.id]).toBeUndefined();
    });
  });

  describe('segregateItemsByParentId', () => {
    it('should return empty arrays for empty input', () => {
      const result = processor.segregateItemsByParentId([]);
      expect(result.parentItems).toEqual([]);
      expect(result.childItems).toEqual([]);
    });

    it('should return empty arrays for null input', () => {
      const result = processor.segregateItemsByParentId(null);
      expect(result.parentItems).toEqual([]);
      expect(result.childItems).toEqual([]);
    });

    it('should correctly segregate parent and child items', () => {
      // Create mixed data with parent and child items
      const mixedItems: ConnectFileItem[] = [
        {
          id: '1',
          parentId: null,
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 10 },
        },
        {
          id: '2',
          parentId: '1',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 5 },
        },
        {
          id: '3',
          parentId: null,
          connectFileId: 'ref3',
          origin: OriginType.model3D,
          count: { value: 15 },
        },
        {
          id: '4',
          parentId: '3',
          connectFileId: 'ref4',
          origin: OriginType.model3D,
          count: { value: 7 },
        },
      ];

      const result = processor.segregateItemsByParentId(mixedItems);

      // Verify parent items
      expect(result.parentItems.length).toBe(2);
      expect(result.parentItems.every((item) => item.parentId === null)).toBe(true);
      expect(result.parentItems.map((item) => item.id)).toEqual(['1', '3']);

      // Verify child items
      expect(result.childItems.length).toBe(2);
      expect(result.childItems.every((item) => item.parentId !== null)).toBe(true);
      expect(result.childItems.map((item) => item.id)).toEqual(['2', '4']);
    });

    it('should handle undefined parentId as a parent item', () => {
      // Create data with undefined parentId
      const mixedItems: ConnectFileItem[] = [
        {
          id: '1',
          parentId: undefined, // Should be treated as a parent
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 10 },
        },
        {
          id: '2',
          parentId: '1',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 5 },
        },
      ];

      const result = processor.segregateItemsByParentId(mixedItems);

      // Verify parent items includes the item with undefined parentId
      expect(result.parentItems.length).toBe(1);
      expect(result.parentItems[0].id).toBe('1');

      // Verify child items
      expect(result.childItems.length).toBe(1);
      expect(result.childItems[0].id).toBe('2');
    });
  });

  describe('private parseCountValue', () => {
    it('should handle various input types correctly', () => {
      // Create a test method to access the private method
      const parseCountValueMethod = (value: unknown) => {
        return (processor as any).parseCountValue(value);
      };

      // Test with number input
      expect(parseCountValueMethod(10)).toBe(10);
      expect(parseCountValueMethod(20.5)).toBe(20.5);

      // Test with string input
      expect(parseCountValueMethod('15')).toBe(15);
      expect(parseCountValueMethod('25.75')).toBe(25.75);
      expect(parseCountValueMethod('not-a-number')).toBe(0);

      // Test with other types
      expect(parseCountValueMethod(null)).toBe(0);
      expect(parseCountValueMethod(undefined)).toBe(0);
      expect(parseCountValueMethod({})).toBe(0);
      expect(parseCountValueMethod([])).toBe(0);
    });
  });

  describe('convertItemPropertyValues', () => {
    it('should convert length, area, and volume properties', () => {
      const psetMap = new Map([
        ['Length,Product', { propertyType: 0, propertyName: 'Length', pSetName: 'Product' }],
        ['Area,Product', { propertyType: 1, propertyName: 'Area', pSetName: 'Product' }],
        ['Volume,Product', { propertyType: 2, propertyName: 'Volume', pSetName: 'Product' }],
        ['Product Name,Product', { propertyType: 5, propertyName: 'Product Name', pSetName: 'Product' }],
      ]);
      const item: ConnectFileItem = {
        id: '1',
        connectFileId: 'ref1',
        origin: OriginType.model3D,
        count: { value: 1 },
        'Length,Product': 1000,
        'Area,Product': 2,
        'Volume,Product': 3,
        'Product Name,Product': 'Test Product',
      };
      (processor as any).convertItemPropertyValues(item, true, psetMap);
      expect(item['Length,Product']['value']).toEqual(1);
      expect(item['Area,Product']['value']).toEqual(2);
      expect(item['Volume,Product']['value']).toEqual(3);
      expect(typeof item['Length,Product'].value).toBe('number');
    });
  });

  describe('getCovertedPropertyValue', () => {
    it('should convert based on property type and isMetricJob', () => {
      // Length
      expect(getCovertedPropertyValue(0, 1000, true)).toEqual(1);
      expect(getCovertedPropertyValue(0, 1000, false)).toEqual(3.28084); // 1000 mm to ft
      // Area
      expect(getCovertedPropertyValue(1, 2, true)).toEqual(2);
      expect(getCovertedPropertyValue(1, 2, false)).toEqual(21.5278); // 2 m² to ft²
      // Volume
      expect(getCovertedPropertyValue(2, 3, true)).toEqual(3);
      expect(getCovertedPropertyValue(2, 3, false)).toEqual(105.9441); // 3 m³ to ft³
      // Invalid type
      expect(getCovertedPropertyValue(5, 100, true)).toBe(100);
      expect(getCovertedPropertyValue(5, 100, false)).toBe(100);
      // value null
      expect(getCovertedPropertyValue(1, null, true)).toBe(0);
      expect(getCovertedPropertyValue(1, null, false)).toBe(0);
    });
  });

  describe('getUnitForPropertyType', () => {
    it('should return correct metric units for supported property types', () => {
      expect(getUnitForPropertyType(PropertyType.LengthMeasure, true)).toBe('m');
      expect(getUnitForPropertyType(PropertyType.AreaMeasure, true)).toBe('m²');
      expect(getUnitForPropertyType(PropertyType.VolumeMeasure, true)).toBe('m³');
    });

    it('should return correct imperial units for supported property types', () => {
      expect(getUnitForPropertyType(PropertyType.LengthMeasure, false)).toBe('ft');
      expect(getUnitForPropertyType(PropertyType.AreaMeasure, false)).toBe('ft²');
      expect(getUnitForPropertyType(PropertyType.VolumeMeasure, false)).toBe('ft³');
    });

    it('should return empty string for unsupported property types', () => {
      expect(getUnitForPropertyType(PropertyType.StringValue, true)).toBe('');
      expect(getUnitForPropertyType(PropertyType.StringValue, false)).toBe('');
    });
  });

  describe('ConnectFileProcessor aggregation logic', () => {
    let processor: ConnectFileProcessor;

    beforeEach(() => {
      processor = new ConnectFileProcessor();
    });

    it('should return empty array if the groups are empty', () => {
      const psetMap: Map<string, PsetDefinition> = new Map([
        ['Length,Product', { propertyType: PropertyType.LengthMeasure, propertyName: 'Length', pSetName: 'Product' }],
      ]);
      const result = processor['createHeadersAndChildItems'](new Map([]), 'model1', [], psetMap);
      expect(result).toEqual([]);
    });

    describe('aggregateItemProperties', () => {
      it('should correctly aggregate all types of properties', () => {
        const items = [
          {
            id: '1',
            connectFileId: 'ref1',
            origin: 'origin1',
            count: {
              value: '5',
              propertyType: null,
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
            Level: {
              value: 'Level 1',
              propertyType: PropertyType.StringValue,
            } as PropertyDetail,
            familyType: {
              value: 'Type A',
              propertyType: PropertyType.StringValue,
            } as PropertyDetail,
          },
          {
            id: '2',
            connectFileId: 'ref1',
            origin: 'origin1',
            count: {
              value: 8,
              originalValue: 5,
              isManuallyEdited: true,
              propertyType: null,
            } as PropertyDetail,
            length: {
              value: null,
              propertyType: PropertyType.LengthMeasure,
            } as PropertyDetail,
            area: {
              value: undefined,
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
            Level: {
              value: 'Level 2',
              propertyType: PropertyType.StringValue,
            } as PropertyDetail,
          },
        ];

        const result = processor.aggregateItemProperties(items);

        // Verify numeric properties are summed correctly
        expect(result.aggregatedProperties.count.value).toBe(13); // 5 + 8
        expect(result.aggregatedProperties.length.value).toBe(10); // 10 + 0 (null values treated as 0)
        expect(result.aggregatedProperties.area.value).toBe(20); // 20 + 0 (undefined values treated as 0)
        expect(result.aggregatedProperties.volume.value).toBe(80); // 30 + 50

        // Verify string properties
        expect(result.aggregatedProperties.familyName.value).toBe('Family A'); // Same value in both items
        expect(result.aggregatedProperties.Level.value).toBe('Varies'); // Different values
        expect(result.aggregatedProperties.familyType.value).toBe('Varies'); // Only in first item - missing from second item

        // Verify property types are preserved
        expect(result.aggregatedProperties.count.propertyType).toBe(null);
        expect(result.aggregatedProperties.length.propertyType).toBe(PropertyType.LengthMeasure);
        expect(result.aggregatedProperties.area.propertyType).toBe(PropertyType.AreaMeasure);
        expect(result.aggregatedProperties.volume.propertyType).toBe(PropertyType.VolumeMeasure);
        expect(result.aggregatedProperties.familyName.propertyType).toBe(PropertyType.StringValue);
        expect(result.aggregatedProperties.Level.propertyType).toBe(PropertyType.StringValue);
        expect(result.aggregatedProperties.familyType.propertyType).toBe(PropertyType.StringValue);

        // Verify isManuallyEdited is reset to false
        expect(result.aggregatedProperties.count.isManuallyEdited).toBe(false);
        expect(result.aggregatedProperties.length.isManuallyEdited).toBe(false);
        expect(result.aggregatedProperties.area.isManuallyEdited).toBe(false);
        expect(result.aggregatedProperties.volume.isManuallyEdited).toBe(false);
        expect(result.aggregatedProperties.familyName.isManuallyEdited).toBe(false);
        expect(result.aggregatedProperties.Level.isManuallyEdited).toBe(false);
        expect(result.aggregatedProperties.familyType.isManuallyEdited).toBe(false);

        // Verify hasAnnotation is reset to false
        expect(result.aggregatedProperties.count.hasAnnotation).toBe(false);
        expect(result.aggregatedProperties.length.hasAnnotation).toBe(false);
        expect(result.aggregatedProperties.area.hasAnnotation).toBe(false);
        expect(result.aggregatedProperties.volume.hasAnnotation).toBe(false);
        expect(result.aggregatedProperties.familyName.hasAnnotation).toBe(false);
        expect(result.aggregatedProperties.Level.hasAnnotation).toBe(false);
        expect(result.aggregatedProperties.familyType.hasAnnotation).toBe(false);

        // Verify annotationId is reset to null
        expect(result.aggregatedProperties.count.annotationId).toBeNull();
        expect(result.aggregatedProperties.length.annotationId).toBeNull();
        expect(result.aggregatedProperties.area.annotationId).toBeNull();
        expect(result.aggregatedProperties.volume.annotationId).toBeNull();
        expect(result.aggregatedProperties.familyName.annotationId).toBeNull();
        expect(result.aggregatedProperties.Level.annotationId).toBeNull();
        expect(result.aggregatedProperties.familyType.annotationId).toBeNull();

        // Verify quantityTakeoffId is reset to null
        expect(result.aggregatedProperties.count.quantityTakeoffId).toBeNull();
        expect(result.aggregatedProperties.length.quantityTakeoffId).toBeNull();
        expect(result.aggregatedProperties.area.quantityTakeoffId).toBeNull();
        expect(result.aggregatedProperties.volume.quantityTakeoffId).toBeNull();
        expect(result.aggregatedProperties.familyName.quantityTakeoffId).toBeNull();
        expect(result.aggregatedProperties.Level.quantityTakeoffId).toBeNull();
        expect(result.aggregatedProperties.familyType.quantityTakeoffId).toBeNull();

        // Verify drawingId is reset to null
        expect(result.aggregatedProperties.count.drawingId).toBeNull();
        expect(result.aggregatedProperties.length.drawingId).toBeNull();
        expect(result.aggregatedProperties.area.drawingId).toBeNull();
        expect(result.aggregatedProperties.volume.drawingId).toBeNull();
        expect(result.aggregatedProperties.familyName.drawingId).toBeNull();
        expect(result.aggregatedProperties.Level.drawingId).toBeNull();
        expect(result.aggregatedProperties.familyType.drawingId).toBeNull();
      });

      it('should handle empty items array', () => {
        const result = processor.aggregateItemProperties([]);
        expect(result.aggregatedProperties).toEqual({});
      });
    });

    it('should aggregate measure type properties by summing values', () => {
      const items = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: 'origin1',
          count: { value: 2 },
          estimateId: 'est1',
          jobModelId: 'model1',
          Length_Product: {
            propertyType: PropertyType.LengthMeasure,
            value: 5,
          } as PropertyDetail,
        },
        {
          id: '2',
          connectFileId: 'ref1',
          origin: 'origin1',
          count: { value: 3 },
          estimateId: 'est1',
          jobModelId: 'model1',
          Length_Product: {
            propertyType: PropertyType.LengthMeasure,
            value: 7,
          } as PropertyDetail,
        },
      ];
      const psetMap: Map<string, PsetDefinition> = new Map([
        ['Length,Product', { propertyType: PropertyType.LengthMeasure, propertyName: 'Length', pSetName: 'Product' }],
      ]);
      const result = processor['createHeadersAndChildItems'](
        new Map([['TypeA - ref1 - origin1', items]]),
        'model1',
        [],
        psetMap
      );
      const header = result[result.length - 1];
      expect(header.Length_Product.value).toBe(12);
    });

    it('should aggregate non-measure type properties as the value if all are the same', () => {
      const items = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: 'origin1',
          count: { value: 1 },
          estimateId: 'est1',
          jobModelId: 'model1',
          'Product Name_Product': {
            propertyType: PropertyType.StringValue,
            value: 'Product 1',
          } as PropertyDetail,
        },
        {
          id: '2',
          connectFileId: 'ref1',
          origin: 'origin1',
          count: { value: 1 },
          estimateId: 'est1',
          jobModelId: 'model1',
          'Product Name_Product': {
            propertyType: PropertyType.StringValue,
            value: 'Product 1',
          } as PropertyDetail,
        },
      ];
      const psetMap: Map<string, PsetDefinition> = new Map([
        [
          'Product Name,Product',
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
        ],
      ]);
      const result = processor['createHeadersAndChildItems'](
        new Map([['TypeA - ref1 - origin1', items]]),
        'model1',
        [],
        psetMap
      );
      const header = result[result.length - 1];
      expect(header['Product Name_Product'].value).toBe('Product 1');
    });

    it('should include properties not present in the first item but present in others', () => {
      const items = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: 'origin1',
          count: { value: 1 },
          estimateId: 'est1',
          jobModelId: 'model1',
        },
        {
          id: '2',
          connectFileId: 'ref1',
          origin: 'origin1',
          count: { value: 1 },
          estimateId: 'est1',
          jobModelId: 'model1',
          'Product Name_Product': {
            propertyType: PropertyType.StringValue,
            value: 'Product 2',
          } as PropertyDetail,
        },
      ];
      const psetMap: Map<string, PsetDefinition> = new Map([
        [
          'Product Name,Product',
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
        ],
      ]);
      const result = processor['createHeadersAndChildItems'](
        new Map([['TypeA - ref1 - origin1', items]]),
        'model1',
        [],
        psetMap
      );
      const header = result[result.length - 1];
      // Should include the property even though it's not in the first item
      // Changed: Now expects 'Varies' because the property is missing from the first item
      expect(header['Product Name_Product']).toBeDefined();
      expect(header['Product Name_Product'].value).toBe('Varies');
    });

    it('should aggregate non-measure type properties as the value if all are the same', () => {
      const items = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: 'origin1',
          count: { value: 1 },
          estimateId: 'est1',
          jobModelId: 'model1',
          'Product Name_Product': {
            propertyType: PropertyType.StringValue,
            value: 'Product 1',
          } as PropertyDetail,
        },
        {
          id: '2',
          connectFileId: 'ref1',
          origin: 'origin1',
          count: { value: 1 },
          estimateId: 'est1',
          jobModelId: 'model1',
          'Product Name_Product': {
            propertyType: PropertyType.StringValue,
            value: 'Product 1',
          } as PropertyDetail,
        },
      ];
      const psetMap: Map<string, PsetDefinition> = new Map([
        [
          'Product Name,Product',
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
        ],
      ]);
      const result = processor['createHeadersAndChildItems'](
        new Map([['TypeA - ref1 - origin1', items]]),
        'model1',
        [],
        psetMap
      );
      const header = result[result.length - 1];
      expect(header['Product Name_Product'].value).toBe('Product 1');
    });

    it('should include properties not present in the first item but present in others', () => {
      const items = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: 'origin1',
          count: { value: 1 },
          estimateId: 'est1',
          jobModelId: 'model1',
          // No 'Product Name_Product' property here
        },
        {
          id: '2',
          connectFileId: 'ref1',
          origin: 'origin1',
          count: { value: 1 },
          estimateId: 'est1',
          jobModelId: 'model1',
          'Product Name_Product': {
            propertyType: PropertyType.StringValue,
            value: 'Product 1',
          } as PropertyDetail,
        },
      ];
      const psetMap: Map<string, PsetDefinition> = new Map([
        [
          'Product Name,Product',
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
        ],
      ]);
      const changeSetDetails = [{ id: '1', estimateId: 'est-1', changesets: [] }] as ChangeSetDetails[];

      const result = processor['createHeadersAndChildItems'](
        new Map([['TypeA - ref1 - origin1', items]]),
        'model1',
        changeSetDetails,
        psetMap
      );
      const header = result[result.length - 1];
      // Changed: Now expects 'Varies' because 'Product Name_Product' is missing from the first item
      expect(header['Product Name_Product'].value).toBe('Varies');
    });
  });

  describe('convertAndAggregateItemsByGroup - Change Set Application', () => {
    let processor: ConnectFileProcessor;

    beforeEach(() => {
      processor = TestBed.inject(ConnectFileProcessor);
    });

    it('should not apply changes when changeSetDetails is not provided', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct',
        },
      ] as ConnectFileItem[];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: [
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
        ],
        changeSetDetails: [],
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const header = result.find((item) => item.parentId === null);

      expect(header.itemDescription).toBe('TestProduct');
      expect(header.count.value).toBe(5);
    });

    it('should not apply changes when changesets array is empty within existing ChangeSetDetails', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct',
        },
      ] as ConnectFileItem[];

      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model-1_TestProduct',
          estimateId: 'est-1',
          changesets: [],
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: [
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
        ],
        changeSetDetails,
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const header = result.find((item) => item.parentId === null);

      expect(header.itemDescription).toBe('TestProduct');
      expect(header.count.value).toBe(5);
    });

    it('should apply primitive field changes (itemDescription)', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct',
        },
      ] as ConnectFileItem[];

      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model-1_TestProduct',
          estimateId: 'est-1',
          changesets: [{ fieldName: 'itemDescription', value: 'New Description' }],
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: [
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
        ],
        changeSetDetails,
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const header = result.find((item) => item.parentId === null);

      expect(header.itemDescription).toBe('New Description');
    });

    it('should create PropertyDetail for new properties with correct property type', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct',
        },
      ] as ConnectFileItem[];

      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model-1_TestProduct',
          estimateId: 'est-1',
          changesets: [{ fieldName: 'Length,Product_model-1', value: '10' }],
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: [
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
          { propertyType: PropertyType.LengthMeasure, propertyName: 'Length', pSetName: 'Product' },
        ],
        changeSetDetails,
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const header = result.find((item) => item.parentId === null);

      expect(header['Length,Product_model-1']).toEqual({
        isManuallyEdited: true,
        originalValue: null,
        propertyType: PropertyType.LengthMeasure,
        annotationId: null,
        hasAnnotation: false,
        quantityTakeoffId: null,
        value: 10,
      });
    });

    it('should resolve property type from customPropertyDefinitions for header-level custom property changesets', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct',
        },
      ] as ConnectFileItem[];

      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model-1_TestProduct',
          estimateId: 'est-1',
          changesets: [{ fieldName: 'cp-001', value: '25' }],
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: [
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
        ],
        customPropertyDefinitions: [
          { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: PropertyType.LengthMeasure },
        ],
        changeSetDetails,
      } as ConnectFileProcessingRequest;

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const header = result.find((item) => item.parentId === null);

      expect(header['cp-001']).toEqual({
        isManuallyEdited: true,
        originalValue: null,
        propertyType: PropertyType.LengthMeasure,
        annotationId: null,
        hasAnnotation: false,
        quantityTakeoffId: null,
        value: 25,
      });
    });

    it('should update existing PropertyDetail values and set isManuallyEdited flag', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct',
        },
      ] as ConnectFileItem[];

      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model-1_1',
          estimateId: 'est-1',
          changesets: [{ fieldName: 'count', value: '10' }],
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: [
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
        ],
        changeSetDetails,
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const child = result.find((item) => item.id === 'model-1_1');

      expect(child.count.value).toBe(10);
      expect(child.count.isManuallyEdited).toBe(true);
      expect(child.count.originalValue).toBe(5);
    });

    it('should handle multiple changesets for one item', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct',
        },
      ] as ConnectFileItem[];

      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model-1_TestProduct',
          estimateId: 'est-1',
          changesets: [
            { fieldName: 'count', value: '10' },
            { fieldName: 'Height,Product_model-1', value: '5' },
          ],
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: [
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
          { propertyType: PropertyType.LengthMeasure, propertyName: 'Height', pSetName: 'Product' },
        ],
        changeSetDetails,
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const header = result.find((item) => item.parentId === null);

      expect(header.count.value).toBe(10);
      expect(header.count.isManuallyEdited).toBe(true);
      expect(header['Height,Product_model-1']).toBeDefined();
      expect(header['Height,Product_model-1'].value).toBe(5);
      expect(header['Height,Product_model-1'].isManuallyEdited).toBe(true);
      expect(header['Height,Product_model-1'].originalValue).toBe(null);
    });

    it('should convert numeric string values to numbers for quantitative properties', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct',
        },
      ] as ConnectFileItem[];

      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model-1_1',
          estimateId: 'est-1',
          changesets: [{ fieldName: 'count', value: '42' }],
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: [
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
        ],
        changeSetDetails,
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const child = result.find((item) => item.id === 'model-1_1');

      expect(child.count.value).toBe(42);
      expect(typeof child.count.value).toBe('number');
    });

    it('should keep empty string as empty string for itemDescription when applying change sets', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct',
        },
      ] as ConnectFileItem[];

      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model-1_TestProduct',
          estimateId: 'est-1',
          changesets: [{ fieldName: 'itemDescription', value: '' }],
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: [
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
        ],
        changeSetDetails,
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const header = result.find((item) => item.parentId === null);

      expect(header.itemDescription).toBe('');
      expect(typeof header.itemDescription).toBe('string');
    });

    it('should keep empty string as empty string for non-quantitative custom properties when applying change sets', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct',
        },
      ] as ConnectFileItem[];

      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model-1_TestProduct',
          estimateId: 'est-1',
          changesets: [{ fieldName: 'Level,Identity Data_model-1', value: '' }],
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: [
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
          { propertyType: PropertyType.StringValue, propertyName: 'Level', pSetName: 'Identity Data' },
        ],
        changeSetDetails,
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const header = result.find((item) => item.parentId === null);

      expect(header['Level,Identity Data_model-1'].value).toBe('');
      expect(typeof header['Level,Identity Data_model-1'].value).toBe('string');
    });

    it('should convert numeric strings to numbers for quantitative properties (count) when applying change sets', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct',
        },
      ] as ConnectFileItem[];

      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model-1_1',
          estimateId: 'est-1',
          changesets: [{ fieldName: 'count', value: '15' }],
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: [
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
        ],
        changeSetDetails,
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const child = result.find((item) => item.id === 'model-1_1');

      expect(child.count.value).toBe(15);
      expect(typeof child.count.value).toBe('number');
    });

    it('should convert numeric strings to numbers for quantitative properties (length) when applying change sets', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct',
        },
      ] as ConnectFileItem[];

      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model-1_1',
          estimateId: 'est-1',
          changesets: [{ fieldName: 'Length,Dimensions_model-1', value: '25.5' }],
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: [
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
          { propertyType: PropertyType.LengthMeasure, propertyName: 'Length', pSetName: 'Dimensions' },
        ],
        changeSetDetails,
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const child = result.find((item) => item.id === 'model-1_1');

      expect(child['Length,Dimensions_model-1'].value).toBe(25.5);
      expect(typeof child['Length,Dimensions_model-1'].value).toBe('number');
    });

    it('should handle null values for descriptive properties when applying change sets', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          'Product Name,Product_model-1': 'TestProduct',
        },
      ] as ConnectFileItem[];

      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model-1_TestProduct',
          estimateId: 'est-1',
          changesets: [{ fieldName: 'itemDescription', value: null }],
        },
      ];

      const processingRequest: ConnectFileProcessingRequest = {
        Items: items,
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'test-estimate-id',
        isMetricJob: false,
        psetDefinitions: [
          { propertyType: PropertyType.StringValue, propertyName: 'Product Name', pSetName: 'Product' },
        ],
        changeSetDetails,
        customPropertiesData: [],
        customPropertyDefinitions: [],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);
      const header = result.find((item) => item.parentId === null);

      expect(header.itemDescription).toBeNull();
    });
  });

  describe('createHeadersAndChildItems - Deletion Scenarios', () => {
    let processor: ConnectFileProcessor;
    let mockGroups: Map<string, ConnectFileItem[]>;
    let mockPsetDefMap: Map<string, PsetDefinition>;

    beforeEach(() => {
      processor = TestBed.inject(ConnectFileProcessor);
      mockPsetDefMap = new Map([
        ['Length,Product', { propertyType: PropertyType.LengthMeasure, propertyName: 'Length', pSetName: 'Product' }],
      ]);

      // Setup base test data
      mockGroups = new Map();
      const groupItems = [
        {
          id: 'item1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          estimateId: 'est1',
        },
        {
          id: 'item2',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 2 },
          estimateId: 'est1',
        },
        {
          id: 'item3',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 3 },
          estimateId: 'est1',
        },
      ] as ConnectFileItem[];

      mockGroups.set('Group1', groupItems);
    });

    it('should skip deleted parent items', () => {
      const modelId = 'model1';
      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model1_Group1',
          estimateId: 'est1',
          isDeleted: true,
          changesets: [],
        },
      ];

      const result = processor['createHeadersAndChildItems'](mockGroups, modelId, changeSetDetails, mockPsetDefMap);

      expect(result.length).toBe(0);
      expect(result.find((item) => item.id === 'model1_Group1')).toBeUndefined();
    });

    it('should skip deleted child items but keep parent', () => {
      const modelId = 'model1';
      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model1_item1',
          estimateId: 'est1',
          isDeleted: true,
          changesets: [],
        },
      ];

      const result = processor['createHeadersAndChildItems'](mockGroups, modelId, changeSetDetails, mockPsetDefMap);

      // Should have one child and one header
      expect(result.length).toBe(3);

      // Verify deleted child is not present
      expect(result.find((item) => item.id === 'model1_item1')).toBeUndefined();

      // Verify other child exists
      const remainingChild = result.find((item) => item.id === 'model1_item2');
      expect(remainingChild).toBeDefined();

      // Verify header exists with updated count
      const header = result.find((item) => item.parentId === null);
      expect(header).toBeDefined();
      expect(header.count.value).toBe(5); // Only counting the non-deleted item
    });

    it('should handle multiple deleted children', () => {
      const modelId = 'model1';
      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model1_item1',
          estimateId: 'est1',
          isDeleted: true,
          changesets: [],
        },
        {
          id: 'model1_item2',
          estimateId: 'est1',
          isDeleted: true,
          changesets: [],
        },
      ];

      const result = processor['createHeadersAndChildItems'](mockGroups, modelId, changeSetDetails, mockPsetDefMap);

      // Should only have header with zero count
      expect(result.length).toBe(2);
      const child = result[0];
      expect(child.parentId).toBe('model1_Group1');
      expect(child.count.value).toBe(3);

      const header = result[1];
      expect(header.id).toBe('model1_Group1');
      expect(header.count.value).toBe(3); // Remaining count after deletions
      expect(header.parentId).toBeNull();
    });

    it('should handle mixed deletions across multiple groups', () => {
      // Add another group
      mockGroups.set('Group2', [
        {
          id: 'item3',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 3 },
          estimateId: 'est1',
        },
        {
          id: 'item4',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 3 },
          estimateId: 'est1',
        },
      ] as ConnectFileItem[]);

      const modelId = 'model1';
      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model1_Group1', // Delete first group
          estimateId: 'est1',
          isDeleted: true,
          changesets: [],
        },
        {
          id: 'model1_item3', // Delete item in second group
          estimateId: 'est1',
          isDeleted: true,
          changesets: [],
        },
      ];

      const result = processor['createHeadersAndChildItems'](mockGroups, modelId, changeSetDetails, mockPsetDefMap);

      // Should have only the second group's header with zero count
      expect(result.length).toBe(2);
      const child = result[0];
      expect(child.id).toBe('model1_item4');
      expect(child.count.value).toBe(3);

      const header = result[1];
      expect(header.id).toBe('model1_Group2');
      expect(header.count.value).toBe(3); // Remaining count after deletions
      expect(header.parentId).toBeNull();
    });

    it('should handle deletion with property changes', () => {
      const modelId = 'model1';
      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model1_item1',
          estimateId: 'est1',
          isDeleted: true,
          changesets: [{ fieldName: 'count', value: '10' }],
        },
      ];

      const result = processor['createHeadersAndChildItems'](mockGroups, modelId, changeSetDetails, mockPsetDefMap);

      // Verify deleted item with changes is not included
      expect(result.find((item) => item.id === 'model1_item1')).toBeUndefined();

      // Verify remaining items are correct
      const remainingChild = result.find((item) => item.id === 'model1_item2');
      expect(remainingChild).toBeDefined();
      expect(remainingChild.count.value).toBe(2);
    });

    it('should maintain correct header-child relationships after deletions', () => {
      const modelId = 'model1';
      const changeSetDetails: ChangeSetDetails[] = [
        {
          id: 'model1_item1',
          estimateId: 'est1',
          isDeleted: true,
          changesets: [],
        },
      ];

      const result = processor['createHeadersAndChildItems'](mockGroups, modelId, changeSetDetails, mockPsetDefMap);

      const header = result.find((item) => item.parentId === null);
      const child = result.find((item) => item.parentId === header.id);

      expect(header).toBeDefined();
      expect(child).toBeDefined();
      expect(child.parentId).toBe(header.id);
      expect(child.itemDescription).toBe('Group1 (2)'); // Index should be 2 as it's the only remaining item
    });
  });

  describe('applyCustomPropertyValues', () => {
    let processor: ConnectFileProcessor;

    beforeEach(() => {
      processor = TestBed.inject(ConnectFileProcessor);
    });

    it('should apply custom property values to matching 3D elements', () => {
      const processingRequest: ConnectFileProcessingRequest = {
        Items: [
          { id: 'elem-001', origin: OriginType.model3D, connectFileId: 'cf-1', 'Product Name,Product_model-1': 'A' },
        ] as ConnectFileItem[],
        groupBy: ['Product Name,Product_model-1'] as any,
        modelId: 'model-1',
        estimateId: 'est-1',
        isMetricJob: true,
        psetDefinitions: [
          { propertyName: 'Product Name', pSetName: 'Product', propertyType: PropertyType.StringValue },
        ],
        changeSetDetails: [],
        customPropertiesData: [{ elementId: 'elem-001', propertyValues: { 'cp-001': 42 } }],
        customPropertyDefinitions: [
          { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: PropertyType.LengthMeasure },
        ],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      // Find the child element (has parentId)
      const element = result.find((item) => !!item.parentId);
      expect(element['cp-001']).toBeDefined();
      expect(element['cp-001'].value).toBe(42);
      expect(element['cp-001'].propertyType).toBe(PropertyType.LengthMeasure);
    });

    it('should not apply custom properties when customPropertiesData is empty', () => {
      const processingRequest: ConnectFileProcessingRequest = {
        Items: [
          { id: 'elem-001', origin: OriginType.model3D, connectFileId: 'cf-1', 'Product Name,Product_model-1': 'A' },
        ] as ConnectFileItem[],
        groupBy: ['Product Name,Product_model-1'] as any,
        modelId: 'model-1',
        estimateId: 'est-1',
        isMetricJob: true,
        psetDefinitions: [
          { propertyName: 'Product Name', pSetName: 'Product', propertyType: PropertyType.StringValue },
        ],
        changeSetDetails: [],
        customPropertiesData: [],
        customPropertyDefinitions: [
          { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: PropertyType.LengthMeasure },
        ],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      const element = result.find((item) => !!item.parentId);
      expect(element['cp-001']).toBeUndefined();
    });

    it('should not apply custom properties when element ID does not match', () => {
      const processingRequest: ConnectFileProcessingRequest = {
        Items: [
          { id: 'elem-999', origin: OriginType.model3D, connectFileId: 'cf-1', 'Product Name,Product_model-1': 'A' },
        ] as ConnectFileItem[],
        groupBy: ['Product Name,Product_model-1'] as any,
        modelId: 'model-1',
        estimateId: 'est-1',
        isMetricJob: true,
        psetDefinitions: [
          { propertyName: 'Product Name', pSetName: 'Product', propertyType: PropertyType.StringValue },
        ],
        changeSetDetails: [],
        customPropertiesData: [{ elementId: 'elem-001', propertyValues: { 'cp-001': 42 } }],
        customPropertyDefinitions: [
          { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: PropertyType.LengthMeasure },
        ],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      const element = result.find((item) => !!item.parentId);
      expect(element['cp-001']).toBeUndefined();
    });

    it('should use null propertyType when custom property definition is not found', () => {
      const processingRequest: ConnectFileProcessingRequest = {
        Items: [
          { id: 'elem-001', origin: OriginType.model3D, connectFileId: 'cf-1', 'Product Name,Product_model-1': 'A' },
        ] as ConnectFileItem[],
        groupBy: ['Product Name,Product_model-1'] as any,
        modelId: 'model-1',
        estimateId: 'est-1',
        isMetricJob: true,
        psetDefinitions: [
          { propertyName: 'Product Name', pSetName: 'Product', propertyType: PropertyType.StringValue },
        ],
        changeSetDetails: [],
        customPropertiesData: [{ elementId: 'elem-001', propertyValues: { 'unknown-cp': 'value' } }],
        customPropertyDefinitions: [], // No definitions
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      const element = result.find((item) => !!item.parentId);
      expect(element['unknown-cp']).toBeDefined();
      expect(element['unknown-cp'].value).toBe('value');
      expect(element['unknown-cp'].propertyType).toBeNull();
    });

    it('should aggregate custom property values on parent (sum for quantitative)', () => {
      const processingRequest: ConnectFileProcessingRequest = {
        Items: [
          { id: 'elem-001', origin: OriginType.model3D, connectFileId: 'cf-1', 'Product Name,Product_model-1': 'A' },
          { id: 'elem-002', origin: OriginType.model3D, connectFileId: 'cf-1', 'Product Name,Product_model-1': 'A' },
        ] as ConnectFileItem[],
        groupBy: ['Product Name,Product_model-1'] as any,
        modelId: 'model-1',
        estimateId: 'est-1',
        isMetricJob: true,
        psetDefinitions: [
          { propertyName: 'Product Name', pSetName: 'Product', propertyType: PropertyType.StringValue },
        ],
        changeSetDetails: [],
        customPropertiesData: [
          { elementId: 'elem-001', propertyValues: { 'cp-001': 10 } },
          { elementId: 'elem-002', propertyValues: { 'cp-001': 20 } },
        ],
        customPropertyDefinitions: [
          { id: 'cp-001', propertyName: 'Length', pSetName: '', propertyType: PropertyType.LengthMeasure },
        ],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      // Find the parent (no parentId)
      const parent = result.find((item) => !item.parentId);
      expect(parent['cp-001']).toBeDefined();
      expect(parent['cp-001'].value).toBe(30); // 10 + 20
    });

    it('should sum Count property type as quantitative during aggregation', () => {
      const processingRequest: ConnectFileProcessingRequest = {
        Items: [
          { id: 'elem-001', origin: OriginType.model3D, connectFileId: 'cf-1', 'Product Name,Product_model-1': 'A' },
          { id: 'elem-002', origin: OriginType.model3D, connectFileId: 'cf-1', 'Product Name,Product_model-1': 'A' },
        ] as ConnectFileItem[],
        groupBy: ['Product Name,Product_model-1'] as any,
        modelId: 'model-1',
        estimateId: 'est-1',
        isMetricJob: true,
        psetDefinitions: [
          { propertyName: 'Product Name', pSetName: 'Product', propertyType: PropertyType.StringValue },
        ],
        changeSetDetails: [],
        customPropertiesData: [
          { elementId: 'elem-001', propertyValues: { 'cp-count': 5 } },
          { elementId: 'elem-002', propertyValues: { 'cp-count': 3 } },
        ],
        customPropertyDefinitions: [
          { id: 'cp-count', propertyName: 'Bolt Count', pSetName: '', propertyType: PropertyType.Count },
        ],
        mergeProperties: [],
      };

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      const parent = result.find((item) => !item.parentId);
      expect(parent['cp-count']).toBeDefined();
      expect(parent['cp-count'].value).toBe(8); // 5 + 3 (Count is quantitative)
      expect(parent['cp-count'].propertyType).toBe(PropertyType.Count);
    });
  });

  describe('filterAndClassifyItemsByIfcClass', () => {
    let processor: ConnectFileProcessor;

    beforeEach(() => {
      processor = TestBed.inject(ConnectFileProcessor);
    });

    it('should return empty array when items is null', () => {
      const result = processor.filterAndClassifyItemsByIfcClass(null, 'Mechanical', null);
      expect(result).toEqual([]);
    });

    it('should return empty array when items is undefined', () => {
      const result = processor.filterAndClassifyItemsByIfcClass(undefined, 'Mechanical', null);
      expect(result).toEqual([]);
    });

    it('should return empty array when items array is empty', () => {
      const result = processor.filterAndClassifyItemsByIfcClass([], 'Mechanical', null);
      expect(result).toEqual([]);
    });

    it('should classify items by IFC class name and assign correct itemType for Mechanical industry', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcPipeSegment',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcDuctSegment',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, 'Mechanical', null);

      expect(result.length).toEqual(2);
      expect(result[0].itemType).toEqual('pipe');
      expect(result[1].itemType).toEqual('duct');
    });

    it('should classify items with unrecognized IFC class as other', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcUnknownClass',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, 'Mechanical', null);

      expect(result.length).toEqual(1);
      expect(result[0].itemType).toEqual('other');
    });

    it('should filter items when selectedItemTypes is provided', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcPipeSegment',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcDuctSegment',
        },
        {
          id: '3',
          connectFileId: 'ref3',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcValve',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, 'Mechanical', ['pipe', 'valve']);

      expect(result.length).toEqual(2);
      expect(result[0].itemType).toEqual('pipe');
      expect(result[1].itemType).toEqual('valve');
    });

    it('should return all applicable items when selectedItemTypes is empty array', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcPipeSegment',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcDuctSegment',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, 'Mechanical', []);

      expect(result.length).toEqual(2);
    });

    it('should handle case-insensitive IFC class name matching', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IFCPIPESEGMENT',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'ifcductsegment',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, 'Mechanical', null);

      expect(result.length).toEqual(2);
      expect(result[0].itemType).toEqual('pipe');
      expect(result[1].itemType).toEqual('duct');
    });

    it('should classify items correctly for Electrical industry', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcLightFixture',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcOutlet',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, 'Electrical', null);

      expect(result.length).toEqual(2);
      expect(result[0].itemType).toEqual('lightingFixture');
      expect(result[1].itemType).toEqual('outletsAndReceptacles');
    });

    it('should classify items correctly for default (Architectural) industry', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcWall',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcDoor',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, undefined, null);

      expect(result.length).toEqual(2);
      expect(result[0].itemType).toEqual('wall');
      expect(result[1].itemType).toEqual('door');
    });

    it('should preserve all original item properties while adding itemType', () => {
      const items: ConnectFileItem[] = [
        {
          id: 'test-id-1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 5 },
          ifcClassName: 'IfcPipeSegment',
          estimateId: 'est-1',
          jobModelId: 'model-1',
          'Length,Dimensions_model-1': { value: 100, propertyType: PropertyType.LengthMeasure },
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, 'Mechanical', null);

      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('test-id-1');
      expect(result[0].connectFileId).toEqual('ref1');
      expect(result[0].origin).toEqual(OriginType.model3D);
      expect(result[0].count.value).toEqual(5);
      expect(result[0].estimateId).toEqual('est-1');
      expect(result[0].jobModelId).toEqual('model-1');
      expect(result[0]['Length,Dimensions_model-1'].value).toEqual(100);
      expect(result[0].itemType).toEqual('pipe');
    });

    it('should resolve IFC class name from Common Type and File Format when ifcClassName is missing', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: null,
          'Common Type,Reference Object': 'PipeSegment',
          'File Format,Reference Object': 'Ifc',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, 'Mechanical', null);

      expect(result.length).toEqual(1);
      expect(result[0].itemType).toEqual('pipe');
    });

    it('should classify as other when ifcClassName is missing and Common Type/File Format are incomplete', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: null,
          'Common Type,Reference Object': 'PipeSegment',
          'File Format,Reference Object': null,
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: undefined,
          'Common Type,Reference Object': null,
          'File Format,Reference Object': 'Ifc',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, 'Mechanical', null);

      expect(result.length).toEqual(2);
      expect(result[0].itemType).toEqual('other');
      expect(result[1].itemType).toEqual('other');
    });

    it('should exclude IfcGrid elements from results', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcGrid',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcPipeSegment',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, 'Mechanical', null);

      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('2');
      expect(result[0].itemType).toEqual('pipe');
    });

    it('should exclude IfcAnnotation elements from results', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcAnnotation',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcPipeSegment',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, 'Mechanical', null);

      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('2');
      expect(result[0].itemType).toEqual('pipe');
    });

    it('should exclude both IfcGrid and IfcAnnotation elements from results', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcGrid',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcAnnotation',
        },
        {
          id: '3',
          connectFileId: 'ref3',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcWall',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, 'Architectural', null);

      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('3');
      expect(result[0].itemType).toEqual('wall');
    });

    it('should exclude non-geometric elements case-insensitively', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IFCGRID',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'ifcgrid',
        },
        {
          id: '3',
          connectFileId: 'ref3',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcWall',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, undefined, null);

      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('3');
      expect(result[0].itemType).toEqual('wall');
    });

    it('should exclude IfcAnnotation elements case-insensitively', () => {
      const items: ConnectFileItem[] = [
        {
          id: '1',
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IFCANNOTATION',
        },
        {
          id: '2',
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'ifcannotation',
        },
        {
          id: '3',
          connectFileId: 'ref3',
          origin: OriginType.model3D,
          count: { value: 1 },
          ifcClassName: 'IfcWall',
        },
      ] as ConnectFileItem[];

      const result = processor.filterAndClassifyItemsByIfcClass(items, undefined, null);

      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('3');
      expect(result[0].itemType).toEqual('wall');
    });
  });

  describe('computeMergePropertyValues', () => {
    const makeMergeProperty = (
      id: string,
      dataType: string,
      sources: MergePropertiesDetail['sources']
    ): MergePropertiesDetail => ({
      id,
      jobId: 'job-1',
      name: `Merge ${id}`,
      isActive: true,
      dataType,
      activatedDate: new Date(),
      sources,
    });

    it('should return defaults when elements array is empty', () => {
      const mergeProps = [makeMergeProperty('mp1', 'StringValue', [])];

      const result = processor.computeMergePropertyValues([], mergeProps);

      expect(result.elements).toEqual([]);
      expect(result.itemPropertyValuesByParentId).toEqual({});
    });

    it('should return defaults when mergeProperties array is empty', () => {
      const elements: ConnectFileItem[] = [{ id: 'e1', parentId: 'item-1' } as ConnectFileItem];

      const result = processor.computeMergePropertyValues(elements, []);

      expect(result.elements).toEqual(elements);
      expect(result.itemPropertyValuesByParentId).toEqual({});
    });

    it('should return defaults when elements is null', () => {
      const mergeProps = [makeMergeProperty('mp1', 'StringValue', [])];

      const result = processor.computeMergePropertyValues(null as any, mergeProps);

      expect(result.elements).toEqual([]);
      expect(result.itemPropertyValuesByParentId).toEqual({});
    });

    it('should return defaults when mergeProperties is null', () => {
      const elements: ConnectFileItem[] = [{ id: 'e1', parentId: 'item-1' } as ConnectFileItem];

      const result = processor.computeMergePropertyValues(elements, null as any);

      expect(result.elements).toEqual(elements);
      expect(result.itemPropertyValuesByParentId).toEqual({});
    });

    it('should resolve merge property value from first non-empty Model3D source', () => {
      const mergeProps = [
        makeMergeProperty('mp1', 'StringValue', [
          {
            id: 's1',
            modelId: 'model-1',
            propertySetName: 'PSet1',
            propName: 'Material',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 1,
          },
          {
            id: 's2',
            modelId: 'model-1',
            propertySetName: 'PSet2',
            propName: 'Material2',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 2,
          },
        ]),
      ];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 1 },
          'Material,PSet1_model-1': { value: 'Steel', propertyType: PropertyType.StringValue } as PropertyDetail,
          'Material2,PSet2_model-1': { value: 'Copper', propertyType: PropertyType.StringValue } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect((result.elements[0]['mp1'] as PropertyDetail).value).toBe('Steel');
    });

    it('should skip empty sources and use next available source value', () => {
      const mergeProps = [
        makeMergeProperty('mp1', 'StringValue', [
          {
            id: 's1',
            modelId: 'model-1',
            propertySetName: 'PSet1',
            propName: 'Material',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 1,
          },
          {
            id: 's2',
            modelId: 'model-1',
            propertySetName: 'PSet2',
            propName: 'Fallback',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 2,
          },
        ]),
      ];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 1 },
          'Material,PSet1_model-1': { value: '', propertyType: PropertyType.StringValue } as PropertyDetail,
          'Fallback,PSet2_model-1': { value: 'Aluminum', propertyType: PropertyType.StringValue } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect((result.elements[0]['mp1'] as PropertyDetail).value).toBe('Aluminum');
    });

    it('should resolve CustomProperty source using id as key', () => {
      const customPropId = 'custom-prop-uuid';
      const mergeProps = [
        makeMergeProperty('mp1', 'StringValue', [
          {
            id: customPropId,
            propName: 'MyCustom',
            sourceType: MergePropertiesSourceType.CustomProperty,
            order: 1,
          },
        ]),
      ];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 1 },
          [customPropId]: { value: 'CustomVal', propertyType: PropertyType.StringValue } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect((result.elements[0]['mp1'] as PropertyDetail).value).toBe('CustomVal');
    });

    it('should resolve Default source using propName as key', () => {
      const mergeProps = [
        makeMergeProperty('mp1', 'Count', [
          {
            propName: 'count',
            sourceType: MergePropertiesSourceType.Default,
            order: 1,
          },
        ]),
      ];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 5 },
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect((result.elements[0]['mp1'] as PropertyDetail).value).toBe(5);
    });

    it('should delete merge property field when no source has a value', () => {
      const mergeProps = [
        makeMergeProperty('mp1', 'StringValue', [
          {
            id: 's1',
            modelId: 'model-1',
            propertySetName: 'PSet1',
            propName: 'Missing',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 1,
          },
        ]),
      ];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 1 },
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect(result.elements[0]['mp1']).toBeUndefined();
    });

    it('should preserve manually edited values on elements', () => {
      const mergeProps = [
        makeMergeProperty('mp1', 'StringValue', [
          {
            id: 's1',
            modelId: 'model-1',
            propertySetName: 'PSet1',
            propName: 'Material',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 1,
          },
        ]),
      ];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 1 },
          mp1: {
            value: 'ManualValue',
            isManuallyEdited: true,
            propertyType: PropertyType.StringValue,
          } as PropertyDetail,
          'Material,PSet1_model-1': { value: 'Steel', propertyType: PropertyType.StringValue } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect((result.elements[0]['mp1'] as PropertyDetail).value).toBe('ManualValue');
      expect((result.elements[0]['mp1'] as PropertyDetail).isManuallyEdited).toBe(true);
    });

    it('should sum quantitative merge property values across elements in aggregation', () => {
      const mergeProps = [
        makeMergeProperty('mp1', 'LengthMeasure', [
          {
            id: 's1',
            modelId: 'model-1',
            propertySetName: 'PSet1',
            propName: 'Length',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 1,
          },
        ]),
      ];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 1 },
          'Length,PSet1_model-1': { value: 10, propertyType: PropertyType.LengthMeasure } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
        {
          id: 'e2',
          parentId: 'item-1',
          count: { value: 1 },
          'Length,PSet1_model-1': { value: 20, propertyType: PropertyType.LengthMeasure } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect(result.itemPropertyValuesByParentId['item-1'].propertyValues['mp1']).toBe(30);
    });

    it('should show "Varies" for descriptive merge property when values differ across elements', () => {
      const mergeProps = [
        makeMergeProperty('mp1', 'StringValue', [
          {
            id: 's1',
            modelId: 'model-1',
            propertySetName: 'PSet1',
            propName: 'Material',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 1,
          },
        ]),
      ];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 1 },
          'Material,PSet1_model-1': { value: 'Steel', propertyType: PropertyType.StringValue } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
        {
          id: 'e2',
          parentId: 'item-1',
          count: { value: 1 },
          'Material,PSet1_model-1': { value: 'Copper', propertyType: PropertyType.StringValue } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect(result.itemPropertyValuesByParentId['item-1'].propertyValues['mp1']).toBe('Varies');
    });

    it('should use consistent value for descriptive merge property when all elements match', () => {
      const mergeProps = [
        makeMergeProperty('mp1', 'StringValue', [
          {
            id: 's1',
            modelId: 'model-1',
            propertySetName: 'PSet1',
            propName: 'Material',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 1,
          },
        ]),
      ];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 1 },
          'Material,PSet1_model-1': { value: 'Steel', propertyType: PropertyType.StringValue } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
        {
          id: 'e2',
          parentId: 'item-1',
          count: { value: 1 },
          'Material,PSet1_model-1': { value: 'Steel', propertyType: PropertyType.StringValue } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect(result.itemPropertyValuesByParentId['item-1'].propertyValues['mp1']).toBe('Steel');
    });

    it('should group elements by parentId for isolated aggregation', () => {
      const mergeProps = [
        makeMergeProperty('mp1', 'LengthMeasure', [
          {
            id: 's1',
            modelId: 'model-1',
            propertySetName: 'PSet1',
            propName: 'Length',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 1,
          },
        ]),
      ];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 1 },
          'Length,PSet1_model-1': { value: 10, propertyType: PropertyType.LengthMeasure } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
        {
          id: 'e2',
          parentId: 'item-1',
          count: { value: 1 },
          'Length,PSet1_model-1': { value: 20, propertyType: PropertyType.LengthMeasure } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
        {
          id: 'e3',
          parentId: 'item-2',
          count: { value: 1 },
          'Length,PSet1_model-1': { value: 100, propertyType: PropertyType.LengthMeasure } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect(result.itemPropertyValuesByParentId['item-1'].propertyValues['mp1']).toBe(30);
      expect(result.itemPropertyValuesByParentId['item-2'].propertyValues['mp1']).toBe(100);
      expect(result.elements).toHaveLength(3);
    });

    it('should resolve source value from raw non-object property on element', () => {
      const mergeProps = [
        makeMergeProperty('mp1', 'StringValue', [
          {
            id: 's1',
            modelId: 'model-1',
            propertySetName: 'PSet1',
            propName: 'RawProp',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 1,
          },
        ]),
      ];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 1 },
          'RawProp,PSet1_model-1': 'RawStringValue',
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect((result.elements[0]['mp1'] as PropertyDetail).value).toBe('RawStringValue');
    });

    it('should handle Model3D source key without modelId', () => {
      const mergeProps = [
        makeMergeProperty('mp1', 'StringValue', [
          {
            id: 's1',
            propertySetName: 'PSet1',
            propName: 'Material',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 1,
          },
        ]),
      ];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 1 },
          'Material,PSet1': { value: 'Bronze', propertyType: PropertyType.StringValue } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect((result.elements[0]['mp1'] as PropertyDetail).value).toBe('Bronze');
    });

    it('should skip null source value and try next source', () => {
      const mergeProps = [
        makeMergeProperty('mp1', 'StringValue', [
          {
            id: 's1',
            modelId: 'model-1',
            propertySetName: 'PSet1',
            propName: 'NullProp',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 1,
          },
          {
            id: 's2',
            modelId: 'model-1',
            propertySetName: 'PSet2',
            propName: 'ValidProp',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 2,
          },
        ]),
      ];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 1 },
          'NullProp,PSet1_model-1': { value: null, propertyType: PropertyType.StringValue } as PropertyDetail,
          'ValidProp,PSet2_model-1': { value: 'Found', propertyType: PropertyType.StringValue } as PropertyDetail,
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect((result.elements[0]['mp1'] as PropertyDetail).value).toBe('Found');
    });

    it('should handle merge property with empty sources array', () => {
      const mergeProps = [makeMergeProperty('mp1', 'StringValue', [])];

      const elements: ConnectFileItem[] = [
        {
          id: 'e1',
          parentId: 'item-1',
          count: { value: 1 },
        } as ConnectFileItem,
      ];

      const result = processor.computeMergePropertyValues(elements, mergeProps);

      expect(result.elements[0]['mp1']).toBeUndefined();
    });
  });

  describe('assembleMergedItem', () => {
    const record: IMergedTakeoffItem = {
      id: 'merged-1',
      estimateId: 'est-1',
      description: 'Merged Wall',
      childDescriptionSnapshot: 'Wall Group',
      itemType: 'wall',
      claimedElements: [],
    };

    const buildChild = (id: string, overrides: Partial<ConnectFileItem> = {}): ConnectFileItem =>
      ({
        id,
        parentId: 'old-parent',
        itemDescription: 'Original',
        itemType: 'wall',
        origin: OriginType.model3D,
        estimateId: 'est-1',
        jobModelId: 'model-1',
        connectFileId: 'ref-1',
        count: { value: 1, propertyType: PropertyType.NumberValue },
        ...overrides,
      }) as unknown as ConnectFileItem;

    it('re-parents children under the merged record and renumbers them against the snapshot', () => {
      const children = [buildChild('model-1_a'), buildChild('model-2_b')];

      const { children: result } = processor.assembleMergedItem(record, children, new Set());

      expect(result[0]).toEqual(expect.objectContaining({ parentId: 'merged-1', itemDescription: 'Wall Group (1)' }));
      expect(result[1]).toEqual(expect.objectContaining({ parentId: 'merged-1', itemDescription: 'Wall Group (2)' }));
    });

    it('preserves a manually-renamed child (one carrying an itemDescription changeset) while renumbering the rest', () => {
      const children = [buildChild('model-1_a', { itemDescription: 'Renamed' }), buildChild('model-2_b')];

      const { children: result } = processor.assembleMergedItem(record, children, new Set(['model-1_a']));

      expect(result[0].itemDescription).toBe('Renamed');
      expect(result[1].itemDescription).toBe('Wall Group (2)');
    });

    it('builds a merged header with the record identity, a null connectFileId, and the merged flag', () => {
      const children = [buildChild('model-1_a')];

      const { header } = processor.assembleMergedItem(record, children, new Set());

      expect(header).toEqual(
        expect.objectContaining({
          id: 'merged-1',
          parentId: null,
          itemDescription: 'Merged Wall',
          itemType: 'wall',
          connectFileId: null,
          estimateId: 'est-1',
          isMergedItem: true,
        })
      );
    });

    it('marks the header origin as varies when its children have different origins', () => {
      const children = [
        buildChild('model-1_a', { origin: OriginType.model3D }),
        buildChild('model-2_b', { origin: OriginType.manual }),
      ];

      const { header } = processor.assembleMergedItem(record, children, new Set());

      expect(header.origin).toBe(OriginType.varies);
    });

    it('keeps the shared child origin on the header when all children agree', () => {
      const children = [buildChild('model-1_a'), buildChild('model-2_b')];

      const { header } = processor.assembleMergedItem(record, children, new Set());

      expect(header.origin).toBe(OriginType.model3D);
    });
  });

  describe('convertAndAggregateItemsByGroup — merged item claim diversion', () => {
    it('diverts a claimed 3D element into the shared bucket and out of its natural group header', () => {
      const claimContext: MergedItemClaimContext = {
        claimMap: new Map([['model-1::1', 'merged-1']]),
        buckets: new Map(),
      };
      const processingRequest: ConnectFileProcessingRequest = {
        Items: [
          {
            id: '1',
            connectFileId: 'ref1',
            origin: OriginType.model3D,
            count: { value: 1 },
            'Product Name,Product_model-1': 'Group A',
          },
          {
            id: '2',
            connectFileId: 'ref2',
            origin: OriginType.model3D,
            count: { value: 1 },
            'Product Name,Product_model-1': 'Group A',
          },
        ] as ConnectFileItem[],
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'est-1',
        isMetricJob: true,
        psetDefinitions: mockPsetDefinitions,
        changeSetDetails: [],
      } as ConnectFileProcessingRequest;

      const result = processor.convertAndAggregateItemsByGroup(processingRequest, claimContext);

      // The claimed element (id 1) is prefixed, diverted to the bucket, and stamped with job/estimate IDs.
      const bucket = claimContext.buckets.get('merged-1');
      expect(bucket).toHaveLength(1);
      expect(bucket[0]).toEqual(
        expect.objectContaining({ id: 'model-1_1', jobModelId: 'model-1', estimateId: 'est-1' })
      );

      // It no longer appears in the normal grouped output; only the unclaimed sibling and its header remain.
      expect(result.some((item) => item.id === 'model-1_1')).toBe(false);
      expect(result.some((item) => item.id === 'model-1_2')).toBe(true);
    });

    it('leaves grouping unchanged when no claim context is supplied', () => {
      const processingRequest: ConnectFileProcessingRequest = {
        Items: [
          {
            id: '1',
            connectFileId: 'ref1',
            origin: OriginType.model3D,
            count: { value: 1 },
            'Product Name,Product_model-1': 'Group A',
          },
        ] as ConnectFileItem[],
        groupBy: ['Product Name,Product_model-1'],
        modelId: 'model-1',
        estimateId: 'est-1',
        isMetricJob: true,
        psetDefinitions: mockPsetDefinitions,
        changeSetDetails: [],
      } as ConnectFileProcessingRequest;

      const result = processor.convertAndAggregateItemsByGroup(processingRequest);

      expect(result.some((item) => item.id === 'model-1_1')).toBe(true);
    });
  });
});
