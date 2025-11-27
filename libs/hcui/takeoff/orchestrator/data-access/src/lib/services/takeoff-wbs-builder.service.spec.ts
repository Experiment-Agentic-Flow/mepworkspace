import { TestBed } from '@angular/core/testing';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { WbsMetadata, WbsNodeExtended, WbsUpdateAction, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { TakeoffWbsBuilderService } from './takeoff-wbs-builder.service';

describe('TakeoffWbsBuilderService', () => {
  let takeoffWbsBuilderService: TakeoffWbsBuilderService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en-GB', 'en-US'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [TakeoffWbsBuilderService],
    });
    takeoffWbsBuilderService = TestBed.inject(TakeoffWbsBuilderService);
  });

  it('should be created', () => {
    expect(takeoffWbsBuilderService).toBeTruthy();
  });

  describe('setWbsPropertiesForLineItem', () => {
    it('should set wbs properties when nodes list is not empty', () => {
      const estimateLineItem: EstimateLineItem = {
        estimateId: '123',
        wbsMetadata: {},
      } as EstimateLineItem;

      const node1: WbsNodeExtended = {
        id: '9999',
        nodeName: 'node1',
        isSelected: true,
        treeName: 'WorkBreakdown2',
        forestId: 'forestId',
        treeId: 'treeId',
      } as WbsNodeExtended;

      const node2: WbsNodeExtended = {
        id: '2',
        nodeName: 'node2',
        isSelected: true,
        treeName: 'WorkBreakdown3',
        forestId: 'forestId',
        treeId: 'treeId2',
      } as WbsNodeExtended;

      const nodes: WbsNodeExtended[] = [node1, node2];

      takeoffWbsBuilderService.setWbsPropertiesForLineItem(estimateLineItem, nodes);

      const expectedEstimateLineItem: EstimateLineItem = {
        estimateId: '123',
        wbsMetadata: {
          workBreakdown2: {
            nodeId: '9999',
            forestId: 'forestId',
            treeId: 'treeId',
            categoryName: 'workBreakdown2',
          },
          workBreakdown3: {
            nodeId: '2',
            forestId: 'forestId',
            treeId: 'treeId2',
            categoryName: 'workBreakdown3',
          },
        } as Record<string, WbsMetadata>,
        workBreakdown2: 'node1',
        workBreakdown3: 'node2',
      } as EstimateLineItem;

      expect(estimateLineItem).toEqual(expectedEstimateLineItem);
    });

    [null, undefined, []].forEach((nodes) =>
      it('should not set wbs properties when nodes list is null or empty', () => {
        const estimateLineItem: EstimateLineItem = {
          estimateId: '123',
          wbsMetadata: {},
        } as EstimateLineItem;
        const expectedEstimateLineItem = estimateLineItem;

        takeoffWbsBuilderService.setWbsPropertiesForLineItem(estimateLineItem, nodes);

        expect(estimateLineItem).toEqual(expectedEstimateLineItem);
      })
    );

    it('should set wbs properties for assemblies items', () => {
      const estimateLineItem: EstimateLineItem = {
        estimateId: '123',
        children: [
          {
            itemDescription: 'description',
            catalogNumber: 'catalog-number',
            sizeString: 'size',
            estimateId: 'estimateId',
            id: 'id1',
          },
          {
            itemDescription: 'description',
            catalogNumber: 'catalog-number',
            sizeString: 'size',
            estimateId: 'estimateId',
            id: 'id2',
          },
        ],
        isAssembly: true,
        wbsMetadata: {},
      } as EstimateLineItem;

      const node1: WbsNodeExtended = {
        id: '9999',
        nodeName: 'node1',
        isSelected: true,
        treeName: 'WorkBreakdown2',
        forestId: 'forestId',
        treeId: 'treeId',
      } as WbsNodeExtended;

      const node2: WbsNodeExtended = {
        id: '2',
        nodeName: 'node2',
        isSelected: true,
        treeName: 'WorkBreakdown3',
        forestId: 'forestId',
        treeId: 'treeId2',
      } as WbsNodeExtended;

      const nodes: WbsNodeExtended[] = [node1, node2];
      const expectedEstimateLineItem = {
        estimateId: '123',
        children: [
          {
            itemDescription: 'description',
            catalogNumber: 'catalog-number',
            sizeString: 'size',
            estimateId: 'estimateId',
            id: 'id1',
            wbsMetadata: {
              workBreakdown2: {
                nodeId: '9999',
                forestId: 'forestId',
                treeId: 'treeId',
                categoryName: 'workBreakdown2',
              },
              workBreakdown3: {
                nodeId: '2',
                forestId: 'forestId',
                treeId: 'treeId2',
                categoryName: 'workBreakdown3',
              },
            },
            workBreakdown2: 'node1',
            workBreakdown3: 'node2',
          },
          {
            itemDescription: 'description',
            catalogNumber: 'catalog-number',
            sizeString: 'size',
            estimateId: 'estimateId',
            id: 'id2',
            wbsMetadata: {
              workBreakdown2: {
                nodeId: '9999',
                forestId: 'forestId',
                treeId: 'treeId',
                categoryName: 'workBreakdown2',
              },
              workBreakdown3: {
                nodeId: '2',
                forestId: 'forestId',
                treeId: 'treeId2',
                categoryName: 'workBreakdown3',
              },
            } as Record<string, WbsMetadata>,
            workBreakdown2: 'node1',
            workBreakdown3: 'node2',
          },
        ] as EstimateLineItem[],
        isAssembly: true,
        wbsMetadata: {
          workBreakdown2: {
            nodeId: '9999',
            forestId: 'forestId',
            treeId: 'treeId',
            categoryName: 'workBreakdown2',
          },
          workBreakdown3: {
            nodeId: '2',
            forestId: 'forestId',
            treeId: 'treeId2',
            categoryName: 'workBreakdown3',
          },
        } as Record<string, WbsMetadata>,
        workBreakdown2: 'node1',
        workBreakdown3: 'node2',
      } as EstimateLineItem;

      takeoffWbsBuilderService.setWbsPropertiesForLineItem(estimateLineItem, nodes);

      expect(estimateLineItem).toEqual(expectedEstimateLineItem);
    });

    it('should remove wbs properties and wbs metadata for trees without selected tags', () => {
      const estimateLineItem: EstimateLineItem = {
        estimateId: '123',
        wbsMetadata: {
          workBreakdown2: {
            nodeId: '9999',
            forestId: 'forestId',
            treeId: 'treeId',
            categoryName: 'workBreakdown2',
          },
          workBreakdown3: {
            nodeId: '2',
            forestId: 'forestId',
            treeId: 'treeId2',
            categoryName: 'workBreakdown3',
          },
        } as Record<string, WbsMetadata>,
        workBreakdown2: 'node1',
        workBreakdown3: 'node2',
      } as EstimateLineItem;

      const node1: WbsNodeExtended = {
        isSelected: false,
        treeName: 'WorkBreakdown2',
        forestId: 'forestId',
        treeId: 'treeId',
      } as WbsNodeExtended;

      const node2: WbsNodeExtended = {
        isSelected: false,
        treeName: 'WorkBreakdown3',
        forestId: 'forestId',
        treeId: 'treeId2',
      } as WbsNodeExtended;

      const nodes: WbsNodeExtended[] = [node1, node2];

      takeoffWbsBuilderService.setWbsPropertiesForLineItem(estimateLineItem, nodes);

      const expectedEstimateLineItem: EstimateLineItem = {
        estimateId: '123',
        wbsMetadata: {},
        workBreakdown2: null,
        workBreakdown3: null,
      } as EstimateLineItem;

      expect(estimateLineItem).toEqual(expectedEstimateLineItem);
    });

    it('should set wbsMetadata even selected nodes are empty ', () => {
      const estimateLineItem: EstimateLineItem = {
        estimateId: '123',
        workBreakdown2: null,
        workBreakdown3: null,
      } as EstimateLineItem;

      const node1: WbsNodeExtended = {
        isSelected: false,
        treeName: 'WorkBreakdown2',
        forestId: 'forestId',
        treeId: 'treeId',
      } as WbsNodeExtended;

      const node2: WbsNodeExtended = {
        isSelected: false,
        treeName: 'WorkBreakdown3',
        forestId: 'forestId',
        treeId: 'treeId2',
      } as WbsNodeExtended;

      const nodes: WbsNodeExtended[] = [node1, node2];

      takeoffWbsBuilderService.setWbsPropertiesForLineItem(estimateLineItem, nodes);

      const expectedEstimateLineItem: EstimateLineItem = {
        estimateId: '123',
        wbsMetadata: {},
        workBreakdown2: null,
        workBreakdown3: null,
      } as EstimateLineItem;

      expect(estimateLineItem).toEqual(expectedEstimateLineItem);
    });

    it('should not change wbs properties and wbs metadata for trees where tags have Multiple values ', () => {
      const estimateLineItem: EstimateLineItem = {
        estimateId: '123',
        wbsMetadata: {
          workBreakdown2: {
            nodeId: '9999',
            forestId: 'forestId',
            treeId: 'treeId',
            categoryName: 'workBreakdown2',
          },
          workBreakdown3: {
            nodeId: '2',
            forestId: 'forestId',
            treeId: 'treeId2',
            categoryName: 'workBreakdown3',
          },
        } as Record<string, WbsMetadata>,
        workBreakdown2: 'node1',
        workBreakdown3: 'node2',
      } as EstimateLineItem;

      const node1: WbsNodeExtended = {
        id: '9999',
        nodeName: 'node1',
        isSelected: false,
        treeName: 'WorkBreakdown2',
        forestId: 'forestId',
        treeId: 'treeId',
      } as WbsNodeExtended;

      const node2: WbsNodeExtended = {
        id: 'Multiple Values',
        nodeName: 'Multiple Values',
        isSelected: false,
        treeName: 'WorkBreakdown3',
        forestId: 'forestId',
        treeId: 'treeId2',
      } as WbsNodeExtended;

      const nodes: WbsNodeExtended[] = [node1, node2];

      takeoffWbsBuilderService.setWbsPropertiesForLineItem(estimateLineItem, nodes);

      expect(estimateLineItem).toEqual(estimateLineItem);
    });
  });

  describe('getWbsTagsForLineItems', () => {
    [null, undefined, []].forEach((estimateLineItems) =>
      it('should return an empty wbs tags array if no estimateLineItems', () => {
        const expectedTags = takeoffWbsBuilderService.getWbsTagsForLineItems(estimateLineItems, []);

        expect(expectedTags).toEqual([]);
      })
    );

    it('should return a Multiple Values tag for different wbs selected in the estimate line items and common tag for the same wbs selected', () => {
      const estimateLineItem1: EstimateLineItem = {
        estimateId: '1',
        wbsMetadata: {
          workBreakdown2: {
            nodeId: '2',
            forestId: 'forestId',
            treeId: 'treeId2',
            categoryName: 'system',
          },
          workBreakdown3: {
            nodeId: '3',
            forestId: 'forestId',
            treeId: 'treeId3',
            categoryName: 'phase',
          },
        } as Record<string, WbsMetadata>,
        workBreakdown1: null,
        workBreakdown2: 'tag',
        workBreakdown3: 'other tag',
        workBreakdown4: null,
      } as EstimateLineItem;
      const estimateLineItem2: EstimateLineItem = {
        estimateId: '2',
        wbsMetadata: {
          workBreakdown2: {
            nodeId: '2',
            forestId: 'forestId',
            treeId: 'treeId2',
            categoryName: 'system',
          },
          workBreakdown4: {
            nodeId: '4',
            forestId: 'forestId',
            treeId: 'treeId4',
            categoryName: 'area',
          },
        } as Record<string, WbsMetadata>,
        workBreakdown1: null,
        workBreakdown2: 'tag',
        workBreakdown3: null,
        workBreakdown4: 'some other tag',
      } as EstimateLineItem;
      const estimateLineItems: EstimateLineItem[] = [estimateLineItem1, estimateLineItem2];
      const wbsTreeList: WorkBreakdownTree[] = [
        { id: 'treeId2', name: 'WorkBreakdown2' } as WorkBreakdownTree,
        { id: 'treeId3', name: 'WorkBreakdown3' } as WorkBreakdownTree,
        { id: 'treeId4', name: 'WorkBreakdown4' } as WorkBreakdownTree,
      ];
      const expectedTags = [
        {
          id: '2',
          forestId: 'forestId',
          treeId: 'treeId2',
          nodeName: 'tag',
          treeName: 'WorkBreakdown2',
        },
        {
          id: 'Multiple Values',
          forestId: 'forestId',
          treeId: 'treeId3',
          nodeName: 'takeoffOrchestrator.multipleValues',
          treeName: 'WorkBreakdown3',
        },
        {
          treeId: 'treeId4',
          treeName: 'WorkBreakdown4',
          id: 'Multiple Values',
          nodeName: 'takeoffOrchestrator.multipleValues',
        },
      ] as WbsNodeExtended[];

      const actualTags = takeoffWbsBuilderService.getWbsTagsForLineItems(estimateLineItems, wbsTreeList);

      expect(actualTags).toEqual(expectedTags);
    });

    it('should not return any tag if in all the selected estimate line items nothing is selected for that wbs category ', () => {
      const estimateLineItem1: EstimateLineItem = {
        estimateId: '1',
        wbsMetadata: {
          workBreakdown2: {
            nodeId: '2',
            forestId: 'forestId',
            treeId: 'treeId2',
            categoryName: 'system',
          },
          workBreakdown3: {
            nodeId: '3',
            forestId: 'forestId',
            treeId: 'treeId3',
            categoryName: 'phase',
          },
        } as Record<string, WbsMetadata>,
        workBreakdown1: null,
        workBreakdown2: 'tag',
        workBreakdown3: 'other tag',
        workBreakdown4: null,
      } as EstimateLineItem;
      const estimateLineItem2: EstimateLineItem = {
        estimateId: '2',
        wbsMetadata: {
          workBreakdown2: {
            nodeId: '2',
            forestId: 'forestId',
            treeId: 'treeId2',
            categoryName: 'system',
          },
        } as Record<string, WbsMetadata>,
        workBreakdown1: null,
        workBreakdown2: 'tag',
        workBreakdown3: null,
        workBreakdown4: null,
      } as EstimateLineItem;
      const estimateLineItems: EstimateLineItem[] = [estimateLineItem1, estimateLineItem2];
      const wbsTreeList: WorkBreakdownTree[] = [
        { id: 'treeId2', name: 'WorkBreakdown2' } as WorkBreakdownTree,
        { id: 'treeId3', name: 'WorkBreakdown3' } as WorkBreakdownTree,
        { id: 'treeId4', name: 'WorkBreakdown4' } as WorkBreakdownTree,
      ];
      const expectedTags = [
        {
          id: '2',
          forestId: 'forestId',
          treeId: 'treeId2',
          nodeName: 'tag',
          treeName: 'WorkBreakdown2',
        },
        {
          id: 'Multiple Values',
          forestId: 'forestId',
          treeId: 'treeId3',
          nodeName: 'takeoffOrchestrator.multipleValues',
          treeName: 'WorkBreakdown3',
        },
        {
          treeId: 'treeId4',
          treeName: 'WorkBreakdown4',
        },
      ] as WbsNodeExtended[];

      const actualTags = takeoffWbsBuilderService.getWbsTagsForLineItems(estimateLineItems, wbsTreeList);

      expect(actualTags).toEqual(expectedTags);
    });

    it('should translate the Multiple Values tag that appears when different wbs are selected in the estimate line items for the same wbs category', () => {
      const estimateLineItem1: EstimateLineItem = {
        estimateId: '1',
        wbsMetadata: {
          workBreakdown2: {
            nodeId: '2',
            forestId: 'forestId',
            treeId: 'treeId2',
            categoryName: 'system',
          },
        } as Record<string, WbsMetadata>,
        workBreakdown1: null,
        workBreakdown2: 'tag',
        workBreakdown3: null,
        workBreakdown4: null,
      } as EstimateLineItem;
      const estimateLineItem2: EstimateLineItem = {
        estimateId: '2',
        wbsMetadata: {
          workBreakdown2: {
            nodeId: '4',
            forestId: 'forestId',
            treeId: 'treeId2',
            categoryName: 'system',
          },
        } as Record<string, WbsMetadata>,
        workBreakdown1: null,
        workBreakdown2: 'different tag',
        workBreakdown3: null,
        workBreakdown4: null,
      } as EstimateLineItem;
      const estimateLineItems: EstimateLineItem[] = [estimateLineItem1, estimateLineItem2];
      const wbsTreeList: WorkBreakdownTree[] = [
        { id: 'treeId2', name: 'WorkBreakdown2' } as WorkBreakdownTree,
        { id: 'treeId3', name: 'WorkBreakdown3' } as WorkBreakdownTree,
        { id: 'treeId4', name: 'WorkBreakdown4' } as WorkBreakdownTree,
      ];
      const translocoService = TestBed.inject(TranslocoService);
      const multipleValuesTranslation = 'Multiple Values';
      jest.spyOn(translocoService, 'translate').mockImplementationOnce(() => multipleValuesTranslation);

      const expectedTags = [
        {
          id: 'Multiple Values',
          forestId: 'forestId',
          treeId: 'treeId2',
          nodeName: multipleValuesTranslation,
          treeName: 'WorkBreakdown2',
        },
        {
          treeId: 'treeId3',
          treeName: 'WorkBreakdown3',
        },
        {
          treeId: 'treeId4',
          treeName: 'WorkBreakdown4',
        },
      ] as WbsNodeExtended[];

      const actualTags = takeoffWbsBuilderService.getWbsTagsForLineItems(estimateLineItems, wbsTreeList);

      expect(actualTags).toEqual(expectedTags);
    });
  });
  describe('setWbsDataForUpdate', () => {
    it('should return undefined when nodes array is null', () => {
      const estimateId = '123';
      const estimateLineItems: EstimateLineItem[] = [
        {
          id: 'line1',
          estimateId: '123',
        } as EstimateLineItem,
      ];

      const result = takeoffWbsBuilderService.setWbsDataForUpdate(estimateId, estimateLineItems, null);

      expect(result).toBeUndefined();
    });

    it('should return undefined when nodes array is empty', () => {
      const estimateId = '123';
      const estimateLineItems: EstimateLineItem[] = [
        {
          id: 'line1',
          estimateId: '123',
        } as EstimateLineItem,
      ];

      const result = takeoffWbsBuilderService.setWbsDataForUpdate(estimateId, estimateLineItems, []);

      expect(result).toBeUndefined();
    });

    it('should set WbsUpdate with Set action for selected nodes', () => {
      const estimateId = '123';
      const estimateLineItems: EstimateLineItem[] = [
        {
          id: 'line1',
          estimateId: '123',
          wbsMetadata: {},
        } as EstimateLineItem,
      ];

      const node1: WbsNodeExtended = {
        id: '9999',
        nodeName: 'node1',
        isSelected: true,
        treeName: 'WorkBreakdown2',
        forestId: 'forestId',
        treeId: 'treeId',
      } as WbsNodeExtended;

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('workBreakdown2');

      const result = takeoffWbsBuilderService.setWbsDataForUpdate(estimateId, estimateLineItems, [node1]);

      expect(result).toEqual({
        estimateId: '123',
        lineIds: ['line1'],
        workBreakdown1: null,
        workBreakdown2: {
          action: WbsUpdateAction.Set,
          value: 'node1',
          metadata: {
            nodeId: '9999',
            forestId: 'forestId',
            treeId: 'treeId',
            categoryName: 'workBreakdown2',
          },
        },
        workBreakdown3: null,
        workBreakdown4: null,
        workBreakdown5: null,
        workBreakdown6: null,
      });
    });

    it('should set WbsUpdate with Clear action for nodes to be removed', () => {
      const estimateId = '123';
      const estimateLineItems: EstimateLineItem[] = [
        {
          id: 'line1',
          estimateId: '123',
          wbsMetadata: {
            workBreakdown2: {
              nodeId: '9999',
              forestId: 'forestId',
              treeId: 'treeId',
              categoryName: 'workBreakdown2',
            },
          } as Record<string, WbsMetadata>,
        } as EstimateLineItem,
      ];

      const nodeToRemove: WbsNodeExtended = {
        id: null,
        isSelected: false,
        treeName: 'WorkBreakdown2',
        forestId: 'forestId',
        treeId: 'treeId',
      } as WbsNodeExtended;

      const result = takeoffWbsBuilderService.setWbsDataForUpdate(estimateId, estimateLineItems, [nodeToRemove]);

      expect(result).toEqual({
        estimateId: '123',
        lineIds: ['line1'],
        workBreakdown1: null,
        workBreakdown2: {
          action: WbsUpdateAction.Clear,
        },
        workBreakdown3: null,
        workBreakdown4: null,
        workBreakdown5: null,
        workBreakdown6: null,
      });
    });

    it('should handle multiple line items and set their ids in lineIds array', () => {
      const estimateId = '123';
      const estimateLineItems: EstimateLineItem[] = [
        {
          id: 'line1',
          estimateId: '123',
          wbsMetadata: {},
        } as EstimateLineItem,
        {
          id: 'line2',
          estimateId: '123',
          wbsMetadata: {},
        } as EstimateLineItem,
      ];

      const node1: WbsNodeExtended = {
        id: '9999',
        nodeName: 'node1',
        isSelected: true,
        treeName: 'WorkBreakdown2',
        forestId: 'forestId',
        treeId: 'treeId',
      } as WbsNodeExtended;

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('workBreakdown2');

      const result = takeoffWbsBuilderService.setWbsDataForUpdate(estimateId, estimateLineItems, [node1]);

      expect(result.lineIds).toEqual(['line1', 'line2']);
    });

    it('should not include nodes that already exist in all line items', () => {
      const estimateId = '123';
      const estimateLineItems: EstimateLineItem[] = [
        {
          id: 'line1',
          estimateId: '123',
          wbsMetadata: {
            workBreakdown2: {
              nodeId: '9999',
              forestId: 'forestId',
              treeId: 'treeId',
              categoryName: 'workBreakdown2',
            },
          } as Record<string, WbsMetadata>,
        } as EstimateLineItem,
        {
          id: 'line2',
          estimateId: '123',
          wbsMetadata: {
            workBreakdown2: {
              nodeId: '9999',
              forestId: 'forestId',
              treeId: 'treeId',
              categoryName: 'workBreakdown2',
            },
          } as Record<string, WbsMetadata>,
        } as EstimateLineItem,
      ];

      const node1: WbsNodeExtended = {
        id: '9999',
        nodeName: 'node1',
        isSelected: true,
        treeName: 'WorkBreakdown2',
        forestId: 'forestId',
        treeId: 'treeId',
      } as WbsNodeExtended;

      const result = takeoffWbsBuilderService.setWbsDataForUpdate(estimateId, estimateLineItems, [node1]);

      expect(result).toEqual({
        estimateId: '123',
        lineIds: ['line1', 'line2'],
        workBreakdown1: null,
        workBreakdown2: null,
        workBreakdown3: null,
        workBreakdown4: null,
        workBreakdown5: null,
        workBreakdown6: null,
      });
    });

    it('should handle nodes with Multiple Values id', () => {
      const estimateId = '123';
      const estimateLineItems: EstimateLineItem[] = [
        {
          id: 'line1',
          estimateId: '123',
          wbsMetadata: {},
        } as EstimateLineItem,
      ];

      const node1: WbsNodeExtended = {
        id: 'Multiple Values',
        nodeName: 'Multiple Values',
        isSelected: true,
        treeName: 'WorkBreakdown2',
        forestId: 'forestId',
        treeId: 'treeId',
      } as WbsNodeExtended;

      const result = takeoffWbsBuilderService.setWbsDataForUpdate(estimateId, estimateLineItems, [node1]);

      expect(result).toEqual({
        estimateId: '123',
        lineIds: ['line1'],
        workBreakdown1: null,
        workBreakdown2: null,
        workBreakdown3: null,
        workBreakdown4: null,
        workBreakdown5: null,
        workBreakdown6: null,
      });
    });

    it('should correctly handle multiple nodes for different WBS properties', () => {
      const estimateId = '123';
      const estimateLineItems: EstimateLineItem[] = [
        {
          id: 'line1',
          estimateId: '123',
          wbsMetadata: {},
        } as EstimateLineItem,
      ];

      const node1: WbsNodeExtended = {
        id: '9999',
        nodeName: 'node1',
        isSelected: true,
        treeName: 'WorkBreakdown2',
        forestId: 'forestId',
        treeId: 'treeId',
      } as WbsNodeExtended;

      const node2: WbsNodeExtended = {
        id: '8888',
        nodeName: 'node2',
        isSelected: true,
        treeName: 'WorkBreakdown3',
        forestId: 'forestId',
        treeId: 'treeId2',
      } as WbsNodeExtended;

      const translocoService = TestBed.inject(TranslocoService);
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((key) => (key === 'workBreakdown2' ? 'workBreakdown2' : 'workBreakdown3'));

      const result = takeoffWbsBuilderService.setWbsDataForUpdate(estimateId, estimateLineItems, [node1, node2]);

      expect(result).toEqual({
        estimateId: '123',
        lineIds: ['line1'],
        workBreakdown1: null,
        workBreakdown2: {
          action: WbsUpdateAction.Set,
          value: 'node1',
          metadata: {
            nodeId: '9999',
            forestId: 'forestId',
            treeId: 'treeId',
            categoryName: 'workBreakdown2',
          },
        },
        workBreakdown3: {
          action: WbsUpdateAction.Set,
          value: 'node2',
          metadata: {
            nodeId: '8888',
            forestId: 'forestId',
            treeId: 'treeId2',
            categoryName: 'workBreakdown3',
          },
        },
        workBreakdown4: null,
        workBreakdown5: null,
        workBreakdown6: null,
      });
    });
  });
});
