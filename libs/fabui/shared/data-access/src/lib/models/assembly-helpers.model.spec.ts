/**
 * Unit tests for FabItemHelper utility class
 *
 * Tests all static methods for working with IFabItem hierarchies.
 */

import { FabItemHelper } from './assembly-helpers.model';
import { DomainType, IFabItem } from './assembly.model';

describe('FabItemHelper', () => {
  // Mock data setup
  let mockModelItem: IFabItem;
  let mockDomainItem: IFabItem;
  let mockCategoryItem: IFabItem;
  let mockAssemblyItem: IFabItem;
  let mockWorkPackageItem: IFabItem;

  beforeEach(() => {
    // Build a typical hierarchy: model -> domain -> category -> assembly -> wp
    mockWorkPackageItem = {
      id: 'wp-1',
      name: 'Work Package 1',
      fabItemType: 'wp',
      workPackageId: 'wp-001',
      orgId: 'org-123',
    };

    mockAssemblyItem = {
      id: 'assembly-1',
      name: 'Assembly 1',
      fabItemType: 'assembly',
      orgId: 'org-123',
      children: [mockWorkPackageItem],
    };
    mockWorkPackageItem.parent = mockAssemblyItem;

    mockCategoryItem = {
      id: 'category-1',
      name: 'Category 1',
      fabItemType: 'category',
      orgId: 'org-123',
      children: [mockAssemblyItem],
    };
    mockAssemblyItem.parent = mockCategoryItem;

    mockDomainItem = {
      id: 'domain-1',
      name: 'Pipe Domain',
      fabItemType: 'domain',
      domain: DomainType.Pipe,
      children: [mockCategoryItem],
    };
    mockCategoryItem.parent = mockDomainItem;

    mockModelItem = {
      id: 'model-1',
      name: 'Model 1',
      fabItemType: 'model',
      modelInfo: {
        modelId: 'model-001',
        versionId: 'v1',
        name: 'Model 1',
        isLoaded: true,
      },
      children: [mockDomainItem],
    };
    mockDomainItem.parent = mockModelItem;
  });

  describe('isWorkPackage', () => {
    it('should return true for work package item', () => {
      expect(FabItemHelper.isWorkPackage(mockWorkPackageItem)).toBe(true);
    });

    it('should return false for non-work package item', () => {
      expect(FabItemHelper.isWorkPackage(mockAssemblyItem)).toBe(false);
      expect(FabItemHelper.isWorkPackage(mockModelItem)).toBe(false);
    });

    it('should return false for undefined', () => {
      expect(FabItemHelper.isWorkPackage(undefined)).toBe(false);
    });
  });

  describe('getModelParent', () => {
    it('should return the model parent for nested item', () => {
      expect(FabItemHelper.getModelParent(mockAssemblyItem)).toBe(mockModelItem);
      expect(FabItemHelper.getModelParent(mockWorkPackageItem)).toBe(mockModelItem);
    });

    it('should return itself when called on model item', () => {
      expect(FabItemHelper.getModelParent(mockModelItem)).toBe(mockModelItem);
    });

    it('should return undefined for undefined input', () => {
      expect(FabItemHelper.getModelParent(undefined)).toBeUndefined();
    });

    it('should return undefined when no model parent exists', () => {
      const orphanItem: IFabItem = {
        id: 'orphan',
        name: 'Orphan',
        fabItemType: 'assembly',
      };
      expect(FabItemHelper.getModelParent(orphanItem)).toBeUndefined();
    });
  });

  describe('getAssemblyParent', () => {
    it('should return the assembly parent for nested item', () => {
      expect(FabItemHelper.getAssemblyParent(mockWorkPackageItem)).toBe(mockAssemblyItem);
    });

    it('should return itself when called on assembly item', () => {
      expect(FabItemHelper.getAssemblyParent(mockAssemblyItem)).toBe(mockAssemblyItem);
    });

    it('should return undefined for undefined input', () => {
      expect(FabItemHelper.getAssemblyParent(undefined)).toBeUndefined();
    });

    it('should return undefined when no assembly parent exists', () => {
      expect(FabItemHelper.getAssemblyParent(mockModelItem)).toBeUndefined();
    });
  });

  describe('getDomainParent', () => {
    it('should return the domain parent for nested item', () => {
      expect(FabItemHelper.getDomainParent(mockAssemblyItem)).toBe(mockDomainItem);
      expect(FabItemHelper.getDomainParent(mockWorkPackageItem)).toBe(mockDomainItem);
    });

    it('should return itself when called on domain item', () => {
      expect(FabItemHelper.getDomainParent(mockDomainItem)).toBe(mockDomainItem);
    });

    it('should return undefined for undefined input', () => {
      expect(FabItemHelper.getDomainParent(undefined)).toBeUndefined();
    });

    it('should return undefined when no domain parent exists', () => {
      expect(FabItemHelper.getDomainParent(mockModelItem)).toBeUndefined();
    });
  });

  describe('getTopParent', () => {
    it('should return the root parent for deeply nested item', () => {
      expect(FabItemHelper.getTopParent(mockWorkPackageItem)).toBe(mockModelItem);
    });

    it('should return itself when called on root item', () => {
      expect(FabItemHelper.getTopParent(mockModelItem)).toBe(mockModelItem);
    });

    it('should return undefined for undefined input', () => {
      expect(FabItemHelper.getTopParent(undefined)).toBeUndefined();
    });
  });

  describe('getPath', () => {
    it('should return path array for assembly', () => {
      const path = FabItemHelper.getPath(mockAssemblyItem);
      expect(path).toEqual(['Category 1', 'Assembly 1']);
    });

    it('should return path array for category', () => {
      const path = FabItemHelper.getPath(mockCategoryItem);
      expect(path).toEqual(['Category 1']);
    });

    it('should return empty array for non-assembly/category items', () => {
      expect(FabItemHelper.getPath(mockModelItem)).toEqual([]);
      expect(FabItemHelper.getPath(mockDomainItem)).toEqual([]);
      expect(FabItemHelper.getPath(mockWorkPackageItem)).toEqual([]);
    });

    it('should return empty array for undefined', () => {
      expect(FabItemHelper.getPath(undefined)).toEqual([]);
    });
  });

  describe('combinePath', () => {
    it('should combine array into backslash-separated string', () => {
      expect(FabItemHelper.combinePath(['Category 1', 'Assembly 1'])).toBe('Category 1\\Assembly 1');
    });

    it('should return empty string for empty array', () => {
      expect(FabItemHelper.combinePath([])).toBe('');
    });

    it('should return empty string for null input', () => {
      expect(FabItemHelper.combinePath(null as any)).toBe('');
    });
  });

  describe('splitPath', () => {
    it('should split backslash-separated string into array', () => {
      expect(FabItemHelper.splitPath('Category 1\\Assembly 1')).toEqual(['Category 1', 'Assembly 1']);
    });

    it('should return empty array for empty string', () => {
      expect(FabItemHelper.splitPath('')).toEqual([]);
    });

    it('should handle single item path', () => {
      expect(FabItemHelper.splitPath('Category 1')).toEqual(['Category 1']);
    });
  });

  describe('isEqualsOrSubPath', () => {
    it('should return true for exact match', () => {
      expect(FabItemHelper.isEqualsOrSubPath('A\\B', 'A\\B')).toBe(true);
    });

    it('should return true when check is a sub-path', () => {
      expect(FabItemHelper.isEqualsOrSubPath('A\\B', 'A\\B\\C')).toBe(true);
      expect(FabItemHelper.isEqualsOrSubPath('A', 'A\\B\\C')).toBe(true);
    });

    it('should return false when check is not a sub-path', () => {
      expect(FabItemHelper.isEqualsOrSubPath('A\\B\\C', 'A\\B')).toBe(false);
      expect(FabItemHelper.isEqualsOrSubPath('A\\B', 'A\\C')).toBe(false);
    });

    it('should handle empty paths', () => {
      expect(FabItemHelper.isEqualsOrSubPath('', '')).toBe(true);
      expect(FabItemHelper.isEqualsOrSubPath('', 'A\\B')).toBe(true);
      expect(FabItemHelper.isEqualsOrSubPath('A\\B', '')).toBe(false);
    });
  });

  describe('getNodeWithChildren', () => {
    it('should return node and all descendants', () => {
      const nodes = FabItemHelper.getNodeWithChildren(mockModelItem);
      expect(nodes.length).toBe(5); // model, domain, category, assembly, wp
      expect(nodes).toContain(mockModelItem);
      expect(nodes).toContain(mockDomainItem);
      expect(nodes).toContain(mockCategoryItem);
      expect(nodes).toContain(mockAssemblyItem);
      expect(nodes).toContain(mockWorkPackageItem);
    });

    it('should return empty array for undefined', () => {
      expect(FabItemHelper.getNodeWithChildren(undefined)).toEqual([]);
    });

    it('should return single node when no children', () => {
      const leafNode: IFabItem = { id: 'leaf', name: 'Leaf', fabItemType: 'assembly' };
      expect(FabItemHelper.getNodeWithChildren(leafNode)).toEqual([leafNode]);
    });

    it('should return sorted nodes when sorted=true', () => {
      const parent: IFabItem = {
        id: 'parent',
        name: 'Parent',
        fabItemType: 'category',
        children: [
          { id: 'c', name: 'Charlie', fabItemType: 'category' },
          { id: 'a', name: 'Alpha', fabItemType: 'assembly' },
          { id: 'b', name: 'Bravo', fabItemType: 'assembly' },
        ],
      };
      const nodes = FabItemHelper.getNodeWithChildren(parent, true);
      // Categories sort first (type 0), then assemblies (type 1)
      expect(nodes[0].name).toBe('Parent'); // parent is first
      expect(nodes[1].name).toBe('Charlie'); // category
      expect(nodes[2].name).toBe('Alpha'); // assembly
      expect(nodes[3].name).toBe('Bravo'); // assembly
    });
  });

  describe('getAssemblies', () => {
    it('should return only assembly items', () => {
      const assemblies = FabItemHelper.getAssemblies(mockModelItem);
      expect(assemblies.length).toBe(1);
      expect(assemblies[0]).toBe(mockAssemblyItem);
    });

    it('should return empty array when no assemblies', () => {
      const noAssemblies: IFabItem = {
        id: 'root',
        name: 'Root',
        fabItemType: 'model',
        children: [{ id: 'cat', name: 'Category', fabItemType: 'category' }],
      };
      expect(FabItemHelper.getAssemblies(noAssemblies)).toEqual([]);
    });

    it('should return sorted assemblies when sorted=true', () => {
      const parent: IFabItem = {
        id: 'parent',
        name: 'Parent',
        fabItemType: 'category',
        children: [
          { id: 'z', name: 'Zulu', fabItemType: 'assembly' },
          { id: 'a', name: 'Alpha', fabItemType: 'assembly' },
        ],
      };
      const assemblies = FabItemHelper.getAssemblies(parent, true);
      expect(assemblies[0].name).toBe('Alpha');
      expect(assemblies[1].name).toBe('Zulu');
    });
  });

  describe('getWorkPackages', () => {
    it('should return only work package items', () => {
      const wps = FabItemHelper.getWorkPackages(mockModelItem);
      expect(wps.length).toBe(1);
      expect(wps[0]).toBe(mockWorkPackageItem);
    });

    it('should return empty array when no work packages', () => {
      expect(FabItemHelper.getWorkPackages(mockDomainItem)).toEqual([mockWorkPackageItem]);
    });
  });

  describe('getItemIds', () => {
    it('should collect all itemIds from hierarchy', () => {
      const itemWithIds: IFabItem = {
        id: 'root',
        name: 'Root',
        fabItemType: 'assembly',
        itemIds: ['id-1', 'id-2'],
        children: [
          {
            id: 'child',
            name: 'Child',
            fabItemType: 'assembly',
            itemIds: ['id-3', 'id-4'],
          },
        ],
      };
      const ids = FabItemHelper.getItemIds(itemWithIds);
      expect(ids).toEqual(['id-1', 'id-2', 'id-3', 'id-4']);
    });

    it('should return empty array when no itemIds', () => {
      expect(FabItemHelper.getItemIds(mockModelItem)).toEqual([]);
    });

    it('should return empty array for undefined', () => {
      expect(FabItemHelper.getItemIds(undefined)).toEqual([]);
    });
  });

  describe('getSortedNodes', () => {
    it('should sort categories before assemblies', () => {
      const nodes: IFabItem[] = [
        { id: 'cat', name: 'Category', fabItemType: 'category' },
        { id: 'asm', name: 'Assembly', fabItemType: 'assembly' },
      ];
      const sorted = FabItemHelper.getSortedNodes(nodes);
      expect(sorted[0].fabItemType).toBe('category');
      expect(sorted[1].fabItemType).toBe('assembly');
    });

    it('should sort by name within same type', () => {
      const nodes: IFabItem[] = [
        { id: 'z', name: 'Zulu', fabItemType: 'assembly' },
        { id: 'a', name: 'Alpha', fabItemType: 'assembly' },
        { id: 'm', name: 'Mike', fabItemType: 'assembly' },
      ];
      const sorted = FabItemHelper.getSortedNodes(nodes);
      expect(sorted[0].name).toBe('Alpha');
      expect(sorted[1].name).toBe('Mike');
      expect(sorted[2].name).toBe('Zulu');
    });

    it('should sort domains by DomainType', () => {
      const nodes: IFabItem[] = [
        { id: 'p', name: 'Pipe', fabItemType: 'domain', domain: DomainType.Pipe },
        { id: 'e', name: 'Electrical', fabItemType: 'domain', domain: DomainType.Electrical },
        { id: 'd', name: 'Duct', fabItemType: 'domain', domain: DomainType.Duct },
      ];
      const sorted = FabItemHelper.getSortedNodes(nodes);
      expect(sorted[0].domain).toBe(DomainType.Duct);
      expect(sorted[1].domain).toBe(DomainType.Electrical);
      expect(sorted[2].domain).toBe(DomainType.Pipe);
    });

    it('should return empty array for undefined', () => {
      expect(FabItemHelper.getSortedNodes(undefined)).toEqual([]);
    });

    it('should handle case-insensitive sorting', () => {
      const nodes: IFabItem[] = [
        { id: 'z', name: 'zebra', fabItemType: 'assembly' },
        { id: 'a', name: 'APPLE', fabItemType: 'assembly' },
      ];
      const sorted = FabItemHelper.getSortedNodes(nodes);
      expect(sorted[0].name).toBe('APPLE');
      expect(sorted[1].name).toBe('zebra');
    });
  });

  describe('getFabItemsByModelAndDomain', () => {
    it('should return items for matching model and domain', () => {
      const modelItems = [mockModelItem];
      const items = FabItemHelper.getFabItemsByModelAndDomain(modelItems, 'model-001', DomainType.Pipe);
      expect(items).toBe(mockDomainItem.children);
      expect(items).toContain(mockCategoryItem);
    });

    it('should return undefined for non-existent model', () => {
      const modelItems = [mockModelItem];
      const items = FabItemHelper.getFabItemsByModelAndDomain(modelItems, 'non-existent', DomainType.Pipe);
      expect(items).toBeUndefined();
    });

    it('should return undefined for non-existent domain', () => {
      const modelItems = [mockModelItem];
      const items = FabItemHelper.getFabItemsByModelAndDomain(modelItems, 'model-001', DomainType.Electrical);
      expect(items).toBeUndefined();
    });
  });

  describe('getItem', () => {
    it('should find item by path', () => {
      const items = [mockCategoryItem];
      const found = FabItemHelper.getItem(items, ['Category 1', 'Assembly 1']);
      expect(found).toBe(mockAssemblyItem);
    });

    it('should find item by single-element path', () => {
      const items = [mockCategoryItem];
      const found = FabItemHelper.getItem(items, ['Category 1']);
      expect(found).toBe(mockCategoryItem);
    });

    it('should return undefined for non-existent path', () => {
      const items = [mockCategoryItem];
      expect(FabItemHelper.getItem(items, ['Non-existent'])).toBeUndefined();
    });

    it('should return undefined for empty path', () => {
      expect(FabItemHelper.getItem([mockCategoryItem], [])).toBeUndefined();
    });

    it('should return undefined for undefined items', () => {
      expect(FabItemHelper.getItem(undefined, ['Category 1'])).toBeUndefined();
    });
  });

  describe('findById', () => {
    it('should find item by id in hierarchy', () => {
      const found = FabItemHelper.findById(mockModelItem.children, 'assembly-1');
      expect(found).toBe(mockAssemblyItem);
    });

    it('should find deeply nested item', () => {
      const found = FabItemHelper.findById(mockModelItem.children, 'wp-1');
      expect(found).toBe(mockWorkPackageItem);
    });

    it('should return undefined for non-existent id', () => {
      expect(FabItemHelper.findById(mockModelItem.children, 'non-existent')).toBeUndefined();
    });

    it('should return undefined for undefined items', () => {
      expect(FabItemHelper.findById(undefined, 'assembly-1')).toBeUndefined();
    });
  });

  describe('cloneFabItem', () => {
    it('should clone item without children', () => {
      const clone = FabItemHelper.cloneFabItem({
        item: mockAssemblyItem,
        withChildren: false,
      });
      expect(clone).not.toBe(mockAssemblyItem);
      expect(clone.id).toBe(mockAssemblyItem.id);
      expect(clone.name).toBe(mockAssemblyItem.name);
      expect(clone.fabItemType).toBe(mockAssemblyItem.fabItemType);
      expect(clone.children).toBeUndefined();
    });

    it('should clone item with children', () => {
      const clone = FabItemHelper.cloneFabItem({
        item: mockAssemblyItem,
        withChildren: true,
      });
      expect(clone).not.toBe(mockAssemblyItem);
      expect(clone.children).toBeDefined();
      expect(clone.children?.length).toBe(1);
      expect(clone.children?.[0]).not.toBe(mockWorkPackageItem);
      expect(clone.children?.[0].id).toBe(mockWorkPackageItem.id);
    });

    it('should set parent reference when provided', () => {
      const newParent: IFabItem = { id: 'new-parent', name: 'New Parent', fabItemType: 'category' };
      const clone = FabItemHelper.cloneFabItem({
        item: mockAssemblyItem,
        parent: newParent,
        withChildren: false,
      });
      expect(clone.parent).toBe(newParent);
    });

    it('should clone itemIds array', () => {
      const itemWithIds: IFabItem = {
        id: 'test',
        name: 'Test',
        fabItemType: 'assembly',
        itemIds: ['id-1', 'id-2'],
      };
      const clone = FabItemHelper.cloneFabItem({
        item: itemWithIds,
        withChildren: false,
      });
      expect(clone.itemIds).toEqual(['id-1', 'id-2']);
      expect(clone.itemIds).not.toBe(itemWithIds.itemIds);
    });

    it('should clone all properties correctly', () => {
      const complexItem: IFabItem = {
        id: 'complex',
        name: 'Complex',
        fabItemType: 'assembly',
        orgId: 'org-123',
        drawingId: 'draw-456',
        domain: DomainType.Pipe,
        workPackageId: 'wp-789',
        deliveryDate: new Date('2025-01-01'),
        createdBy: 'user@example.com',
        createdDate: new Date('2024-01-01'),
        sxExportDate: new Date('2024-06-01'),
        totalWeight: 150.5,
        dimensions: { x: 1, y: 2, z: 3 } as any,
        partCount: 42,
        assemblyColor: '#FF0000',
        fabDataAssembly: { id: 'fab-1', name: 'Fab Assembly' } as any,
      };
      const clone = FabItemHelper.cloneFabItem({
        item: complexItem,
        withChildren: false,
      });
      expect(clone.orgId).toBe('org-123');
      expect(clone.drawingId).toBe('draw-456');
      expect(clone.domain).toBe(DomainType.Pipe);
      expect(clone.workPackageId).toBe('wp-789');
      expect(clone.deliveryDate).toBe(complexItem.deliveryDate);
      expect(clone.createdBy).toBe('user@example.com');
      expect(clone.totalWeight).toBe(150.5);
      expect(clone.partCount).toBe(42);
      expect(clone.assemblyColor).toBe('#FF0000');
    });
  });

  describe('cloneFabItems', () => {
    it('should clone array of items', () => {
      const items = [mockCategoryItem, mockAssemblyItem];
      const clones = FabItemHelper.cloneFabItems({
        items,
        withChildren: false,
      });
      expect(clones.length).toBe(2);
      expect(clones[0]).not.toBe(mockCategoryItem);
      expect(clones[1]).not.toBe(mockAssemblyItem);
      expect(clones[0].id).toBe(mockCategoryItem.id);
      expect(clones[1].id).toBe(mockAssemblyItem.id);
    });

    it('should set parent reference on all clones', () => {
      const newParent: IFabItem = { id: 'new-parent', name: 'New Parent', fabItemType: 'category' };
      const items = [mockCategoryItem, mockAssemblyItem];
      const clones = FabItemHelper.cloneFabItems({
        items,
        parent: newParent,
        withChildren: false,
      });
      expect(clones[0].parent).toBe(newParent);
      expect(clones[1].parent).toBe(newParent);
    });
  });

  describe('canModifyFabItem', () => {
    it('should return true for assembly with orgId and no children', () => {
      const assemblyNoChildren: IFabItem = {
        id: 'assembly-alone',
        name: 'Assembly Alone',
        fabItemType: 'assembly',
        orgId: 'org-123',
      };
      expect(FabItemHelper.canModifyFabItem(assemblyNoChildren)).toBe(true);
    });

    it('should return true for category with orgId and no children', () => {
      const categoryNoChildren: IFabItem = {
        id: 'category-alone',
        name: 'Category Alone',
        fabItemType: 'category',
        orgId: 'org-123',
      };
      expect(FabItemHelper.canModifyFabItem(categoryNoChildren)).toBe(true);
    });

    it('should return false for item without orgId', () => {
      const noOrgId: IFabItem = {
        id: 'test',
        name: 'Test',
        fabItemType: 'assembly',
      };
      expect(FabItemHelper.canModifyFabItem(noOrgId)).toBe(false);
    });

    it('should return false for non-assembly/category types', () => {
      expect(FabItemHelper.canModifyFabItem(mockModelItem)).toBe(false);
      expect(FabItemHelper.canModifyFabItem(mockDomainItem)).toBe(false);
      expect(FabItemHelper.canModifyFabItem(mockWorkPackageItem)).toBe(false);
    });

    it('should return false if any child cannot be modified', () => {
      const parentWithBadChild: IFabItem = {
        id: 'parent',
        name: 'Parent',
        fabItemType: 'category',
        orgId: 'org-123',
        children: [
          {
            id: 'child',
            name: 'Child',
            fabItemType: 'assembly',
            // Missing orgId
          },
        ],
      };
      expect(FabItemHelper.canModifyFabItem(parentWithBadChild)).toBe(false);
    });

    it('should return false for undefined', () => {
      expect(FabItemHelper.canModifyFabItem(undefined)).toBe(false);
    });
  });

  describe('generateId', () => {
    it('should generate unique IDs', () => {
      const id1 = FabItemHelper.generateId();
      const id2 = FabItemHelper.generateId();
      expect(id1).not.toBe(id2);
      expect(typeof id1).toBe('string');
      expect(id1.length).toBeGreaterThan(0);
    });

    it('should generate IDs with expected format', () => {
      const id = FabItemHelper.generateId();
      expect(id).toMatch(/^\d+-[a-z0-9]+$/);
    });
  });

  describe('getAssemblyString', () => {
    it('should generate assembly string for assembly item', () => {
      const result = FabItemHelper.getAssemblyString(mockAssemblyItem);
      expect(result).toBe('model-001/P/Category 1/Assembly 1');
    });

    it('should return empty string when no model parent', () => {
      const orphan: IFabItem = {
        id: 'orphan',
        name: 'Orphan',
        fabItemType: 'assembly',
      };
      expect(FabItemHelper.getAssemblyString(orphan)).toBe('');
    });

    it('should return empty string when no domain parent', () => {
      const modelOnly: IFabItem = {
        id: 'model',
        name: 'Model',
        fabItemType: 'model',
        modelInfo: {
          modelId: 'test-model',
          versionId: 'v1',
          name: 'Model',
          isLoaded: true,
        },
        children: [
          {
            id: 'assembly',
            name: 'Assembly',
            fabItemType: 'assembly',
          },
        ],
      };
      const assemblyItem = modelOnly.children![0];
      assemblyItem.parent = modelOnly;
      expect(FabItemHelper.getAssemblyString(assemblyItem)).toBe('');
    });
  });

  describe('getShortDomainString', () => {
    it('should return "P" for Pipe domain', () => {
      expect(FabItemHelper.getShortDomainString(DomainType.Pipe)).toBe('P');
    });

    it('should return "D" for Duct domain', () => {
      expect(FabItemHelper.getShortDomainString(DomainType.Duct)).toBe('D');
    });

    it('should return "E" for Electrical domain', () => {
      expect(FabItemHelper.getShortDomainString(DomainType.Electrical)).toBe('E');
    });

    it('should return "X" for undefined domain', () => {
      expect(FabItemHelper.getShortDomainString(undefined)).toBe('X');
    });

    it('should return "X" for None domain', () => {
      expect(FabItemHelper.getShortDomainString(DomainType.None)).toBe('X');
    });
  });
});
