import { TestBed } from '@angular/core/testing';
import { WbsUpdateGeneratorService } from './wbs-update-generator.service';
import { WbsNode, WbsNodeExtended, WbsUpdateAction } from '@hcworkspace/hcui/wbs/model';

describe('WbsUpdateGeneratorService', () => {
  let service: WbsUpdateGeneratorService;

  const WBS1_TREE_NAME = 'WorkBreakdown1';
  const WBS2_TREE_NAME = 'WorkBreakdown2';
  const WBS3_TREE_NAME = 'WorkBreakdown3';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [WbsUpdateGeneratorService],
    });
    service = TestBed.inject(WbsUpdateGeneratorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('generateWbsFieldUpdates', () => {
    describe('cleared WBS tags', () => {
      it('should generate Clear actions for multiple cleared tags', () => {
        const currentTags: WbsNodeExtended[] = [
          { id: null, nodeName: 'wbs-tag', treeName: WBS1_TREE_NAME, forestId: '1', treeId: '1' } as WbsNodeExtended,
          { id: null, nodeName: 'wbs3-tag', treeName: WBS3_TREE_NAME, forestId: '1', treeId: '3' } as WbsNodeExtended,
        ];
        const originalTagValues = new Map<number, string>([
          [1, 'wbs-tag'],
          [3, 'wbs3-tag'],
        ]);

        // Act
        const updates = service.generateWbsFieldUpdates(currentTags, originalTagValues);

        // Assert
        expect(updates[1]).toEqual({ action: WbsUpdateAction.Clear });
        expect(updates[3]).toEqual({ action: WbsUpdateAction.Clear });
      });
    });

    describe('modified WBS tags', () => {
      it('should generate Set actions for multiple changed tags', () => {
        const currentTags: WbsNodeExtended[] = [
          {
            id: '101',
            nodeName: 'wbs-tag-new',
            treeName: WBS1_TREE_NAME,
            forestId: '1',
            treeId: '1',
          } as WbsNodeExtended,
          {
            id: '202',
            nodeName: 'wbs2-tag-new',
            treeName: WBS2_TREE_NAME,
            forestId: '1',
            treeId: '2',
          } as WbsNodeExtended,
        ];
        const originalTagValues = new Map<number, string>([
          [1, 'wbs-tag-original'],
          [2, 'wbs2-tag-original'],
        ]);

        // Act
        const updates = service.generateWbsFieldUpdates(currentTags, originalTagValues);

        // Assert
        expect(updates[1]).toEqual({
          action: WbsUpdateAction.Set,
          value: 'wbs-tag-new',
          metadata: {
            nodeId: '101',
            forestId: '1',
            treeId: '1',
            categoryName: WBS1_TREE_NAME,
          },
        });
        expect(updates[2]).toEqual({
          action: WbsUpdateAction.Set,
          value: 'wbs2-tag-new',
          metadata: {
            nodeId: '202',
            forestId: '1',
            treeId: '2',
            categoryName: WBS2_TREE_NAME,
          },
        });
      });

      it('should include all metadata fields in Set action', () => {
        const currentTags: WbsNodeExtended[] = [
          {
            id: '999',
            nodeName: 'wbs-tag-new',
            treeName: WBS1_TREE_NAME,
            forestId: '42',
            treeId: '99',
          } as WbsNodeExtended,
        ];
        const originalTagValues = new Map<number, string>([[1, 'wbs-tag-original']]);

        // Act
        const updates = service.generateWbsFieldUpdates(currentTags, originalTagValues);

        // Assert
        expect(updates[1].metadata).toEqual({
          nodeId: '999',
          forestId: '42',
          treeId: '99',
          categoryName: WBS1_TREE_NAME,
        });
      });
    });

    describe('unchanged WBS tags', () => {
      it('should not generate updates when tag value unchanged', () => {
        const currentTags: WbsNodeExtended[] = [
          {
            id: '123',
            nodeName: 'wbs-tag-no-change',
            treeName: WBS1_TREE_NAME,
            forestId: '1',
            treeId: '1',
          } as WbsNodeExtended,
        ];
        const originalTagValues = new Map<number, string>([[1, 'wbs-tag-no-change']]);

        // Act
        const updates = service.generateWbsFieldUpdates(currentTags, originalTagValues);

        // Assert
        expect(Object.keys(updates).length).toBe(0);
      });
    });

    describe('mixed scenarios', () => {
      it('should handle mix of cleared, changed, and unchanged tags', () => {
        const currentTags: WbsNodeExtended[] = [
          { id: null, nodeName: 'wbs-tag', treeName: WBS1_TREE_NAME, forestId: '1', treeId: '1' } as WbsNodeExtended, // Cleared
          { id: '202', nodeName: 'wbs2-tag', treeName: WBS2_TREE_NAME, forestId: '1', treeId: '2' } as WbsNodeExtended, // Changed
          { id: '303', nodeName: 'wbs3-tag', treeName: WBS3_TREE_NAME, forestId: '1', treeId: '3' } as WbsNodeExtended, // Unchanged
        ];

        const originalTagValues = new Map<number, string>([
          [1, 'wbs-tag'],
          [2, 'wbs2-tag-new'],
          [3, 'wbs3-tag'],
        ]);

        // Act
        const updates = service.generateWbsFieldUpdates(currentTags, originalTagValues);

        // Asert
        expect(updates[1]).toEqual({ action: WbsUpdateAction.Clear });
        expect(updates[2]).toEqual({
          action: WbsUpdateAction.Set,
          value: 'wbs2-tag',
          metadata: {
            nodeId: '202',
            forestId: '1',
            treeId: '2',
            categoryName: WBS2_TREE_NAME,
          },
        });
        expect(updates[3]).toBeUndefined(); // Unchanged, no update
      });
    });

    describe('edge cases', () => {
      it('should handle empty currentTags array', () => {
        const currentTags: WbsNodeExtended[] = [];
        const originalTagValues = new Map<number, string>([[1, 'wbs-tag']]);

        // Act
        const updates = service.generateWbsFieldUpdates(currentTags, originalTagValues);

        // Assert
        expect(Object.keys(updates).length).toBe(0);
      });

      it('should handle empty original tag values', () => {
        const currentTags: WbsNodeExtended[] = [
          { id: '123', nodeName: 'wbs-tag', treeName: WBS1_TREE_NAME, forestId: '1', treeId: '1' } as WbsNodeExtended,
        ];

        const originalTagValues = new Map<number, string>([]);

        // Act
        const updates = service.generateWbsFieldUpdates(currentTags, originalTagValues);

        // Assert
        expect(updates[1]).toEqual({
          action: WbsUpdateAction.Set,
          value: 'wbs-tag',
          metadata: {
            nodeId: '123',
            forestId: '1',
            treeId: '1',
            categoryName: WBS1_TREE_NAME,
          },
        });
      });

      it.each([{ originalValue: null }, { originalValue: undefined }])(
        'should handle original value of $originalValue',
        (testData) => {
          const currentTags: WbsNodeExtended[] = [
            {
              id: '123',
              nodeName: 'wbs1-tag',
              treeName: WBS1_TREE_NAME,
              forestId: '1',
              treeId: '1',
            } as WbsNodeExtended,
          ];
          const originalTagValues = new Map<number, string>([[1, testData.originalValue]]);

          // Act
          const updates = service.generateWbsFieldUpdates(currentTags, originalTagValues);

          // Assert
          expect(updates[1]).toEqual({
            action: WbsUpdateAction.Set,
            value: 'wbs1-tag',
            metadata: {
              nodeId: '123',
              forestId: '1',
              treeId: '1',
              categoryName: WBS1_TREE_NAME,
            },
          });
        }
      );
    });
  });

  describe('extractWbsValues', () => {
    it('should extract all workBreakDown fields to wbs fields', () => {
      const source = {
        workBreakdown1: 'wbs-tag',
        workBreakdown2: 'wbs2-tag',
        workBreakdown3: 'wbs3-tag',
        workBreakdown4: 'wbs4-tag',
        workBreakdown5: 'wbs5-tag',
        workBreakdown6: 'wbs6-tag',
      };

      // Act
      const result = service.extractWbsValues(source);

      // Assert
      expect(result).toEqual(
        new Map<number, string>([
          [1, 'wbs-tag'],
          [2, 'wbs2-tag'],
          [3, 'wbs3-tag'],
          [4, 'wbs4-tag'],
          [5, 'wbs5-tag'],
          [6, 'wbs6-tag'],
        ])
      );
    });

    it('should handle partial workBreakDown fields', () => {
      const source = {
        workBreakdown1: 'wbs-tag',
        workBreakdown2: 'wbs2-tag',
      };

      // Act
      const result = service.extractWbsValues(source);

      // Assert
      expect(result).toEqual(
        new Map<number, string>([
          [1, 'wbs-tag'],
          [2, 'wbs2-tag'],
          [3, undefined],
          [4, undefined],
          [5, undefined],
          [6, undefined],
        ])
      );
    });

    it('should not include extra properties from source', () => {
      const source = {
        workBreakdown1: 'wbs-tag',
        workBreakdown2: 'wbs2-tag',
        otherProperty: 'other-property-value',
        description: 'description',
      };

      // Act
      const result = service.extractWbsValues(source);

      // Assert
      expect(result).not.toHaveProperty('otherProperty');
      expect(result).not.toHaveProperty('description');
    });
  });
});
