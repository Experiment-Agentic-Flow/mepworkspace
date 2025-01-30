import { TestBed } from '@angular/core/testing';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { WbsMetadata, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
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
      const expectedEstimateLineItem: EstimateLineItem = <any>{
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
            },
            workBreakdown2: 'node1',
            workBreakdown3: 'node2',
          },
        ],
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
        },
        workBreakdown2: 'node1',
        workBreakdown3: 'node2',
      };

      takeoffWbsBuilderService.setWbsPropertiesForLineItem(estimateLineItem, nodes);

      expect(estimateLineItem).toEqual(expectedEstimateLineItem);
    });
  });

  describe('removeWbsPropertiesForLineItem', () => {
    [null, undefined, []].forEach((nodes) =>
      it('should not remove wbs properties when nodes list is null or empty', () => {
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
          workBreakdown4: 'node3',
        } as EstimateLineItem;

        const expectedEstimateLineItem = estimateLineItem;

        takeoffWbsBuilderService.removeWbsPropertiesForLineItem(estimateLineItem, nodes);

        expect(estimateLineItem.wbsMetadata).toEqual(expectedEstimateLineItem.wbsMetadata);
        expect(estimateLineItem.workBreakdown2).toEqual(expectedEstimateLineItem.workBreakdown2);
        expect(estimateLineItem.workBreakdown3).toEqual(expectedEstimateLineItem.workBreakdown3);
        expect(estimateLineItem.workBreakdown4).toEqual(expectedEstimateLineItem.workBreakdown4);
      })
    );

    it('should remove wbs properties for all nodes in the list', () => {
      const estimateLineItem: EstimateLineItem = {
        estimateId: '123',
        wbsMetadata: {
          workBreakdown2: {
            nodeId: '1',
            forestId: 'forestId',
            treeId: 'treeId1',
            categoryName: 'workBreakdown2',
          },
          workBreakdown3: {
            nodeId: '2',
            forestId: 'forestId',
            treeId: 'treeId2',
            categoryName: 'workBreakdown3',
          },
          workBreakdown4: {
            nodeId: '3',
            forestId: 'forestId',
            treeId: 'treeId3',
            categoryName: 'workBreakdown4',
          },
        } as Record<string, WbsMetadata>,
        workBreakdown2: 'node1',
        workBreakdown3: 'node2',
        workBreakdown4: 'node3',
      } as EstimateLineItem;

      const node1: WbsNodeExtended = {
        id: '1',
        nodeName: 'node1',
        isSelected: true,
        treeName: 'WorkBreakdown2',
        forestId: 'forestId',
        treeId: 'treeId1',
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
        wbsMetadata: {
          workBreakdown4: {
            nodeId: '3',
            forestId: 'forestId',
            treeId: 'treeId3',
            categoryName: 'workBreakdown4',
          },
        },
        workBreakdown2: null,
        workBreakdown3: null,
        workBreakdown4: 'node3',
      };

      takeoffWbsBuilderService.removeWbsPropertiesForLineItem(estimateLineItem, nodes);

      expect(expectedEstimateLineItem.wbsMetadata).toEqual(estimateLineItem.wbsMetadata);
      expect(expectedEstimateLineItem.workBreakdown2).toEqual(estimateLineItem.workBreakdown2);
      expect(expectedEstimateLineItem.workBreakdown3).toEqual(estimateLineItem.workBreakdown3);
      expect(expectedEstimateLineItem.workBreakdown4).toEqual(estimateLineItem.workBreakdown4);
    });
  });
});
