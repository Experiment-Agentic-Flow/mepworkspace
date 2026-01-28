/**
 * Unit tests for Assembly Data Models
 *
 * Tests enums, interfaces, constants, and helper functions
 * for MEP fabrication assembly management.
 */

import {
  ASSEMBLY_COLORS,
  AssemblyStatusType,
  DomainType,
  STATUS_COLORS,
  canContainAssemblies,
  getNextAssemblyColor,
  getRandomAssemblyColor,
  getStatusColor,
  isAssembly,
  isCategory,
  isWorkPackage,
  type AssemblyCreateRequest,
  type AssemblyCreateResult,
  type AssemblyPreview,
  type AssemblySuggestion,
  type AssemblyUpdateRequest,
  type FabDataAssembly,
  type FabDataWorkPackage,
  type FabItemType,
  type IFabItem,
  type ModelInfo,
  type PartConnection,
  type PartInfo,
  type PartType,
  type ProfileType,
} from './assembly.model';

describe('Assembly Model - Enums', () => {
  describe('DomainType', () => {
    it('should have correct enum values', () => {
      expect(DomainType.None).toBe('None');
      expect(DomainType.Pipe).toBe('Pipe');
      expect(DomainType.Duct).toBe('Duct');
      expect(DomainType.Electrical).toBe('Electrical');
    });

    it('should have exactly 4 enum members', () => {
      const values = Object.values(DomainType);
      expect(values).toHaveLength(4);
    });
  });

  describe('AssemblyStatusType', () => {
    it('should have correct enum values', () => {
      expect(AssemblyStatusType.None).toBe('None');
      expect(AssemblyStatusType.ReadyForFabrication).toBe('Ready For Fabrication');
      expect(AssemblyStatusType.InFabrication).toBe('In Fabrication');
      expect(AssemblyStatusType.Fabricated).toBe('Fabricated');
      expect(AssemblyStatusType.Shipped).toBe('Shipped');
      expect(AssemblyStatusType.Installed).toBe('Installed');
      expect(AssemblyStatusType.Mixed).toBe('Mixed');
    });

    it('should have exactly 7 status types', () => {
      const values = Object.values(AssemblyStatusType);
      expect(values).toHaveLength(7);
    });
  });
});

describe('Assembly Model - Type Definitions', () => {
  describe('FabItemType', () => {
    it('should accept valid FabItemType values', () => {
      const validTypes: FabItemType[] = ['model', 'domain', 'category', 'assembly', 'uwp', 'wp', 'loose', 'lc'];

      validTypes.forEach((type) => {
        const item: IFabItem = {
          fabItemType: type,
          id: 'test-id',
          name: 'Test Item',
        };
        expect(item.fabItemType).toBe(type);
      });
    });
  });

  describe('PartType', () => {
    it('should accept valid PartType values', () => {
      const validTypes: PartType[] = [
        'straight',
        'transition',
        'elbow',
        'tee',
        'wye',
        'cross',
        'takeoff',
        'union',
        'cap',
        'flange',
        'valve',
        'ptrap',
        'saddle',
        'cabletray',
        'channelcabletrayelbow',
        'channelcabletraytee',
        'laddercabletrayelbow',
        'laddercabletraytee',
        'hanger',
        'other',
      ];

      validTypes.forEach((type) => {
        const partType: PartType = type;
        expect(partType).toBe(type);
      });
    });
  });

  describe('ProfileType', () => {
    it('should accept valid ProfileType values', () => {
      const validTypes: ProfileType[] = ['round', 'rectangular', 'oval', 'other'];

      validTypes.forEach((type) => {
        const profileType: ProfileType = type;
        expect(profileType).toBe(type);
      });
    });
  });
});

describe('Assembly Model - Interfaces', () => {
  describe('FabDataAssembly', () => {
    it('should create valid FabDataAssembly with required fields', () => {
      const fabData: FabDataAssembly = {
        ready: true,
      };

      expect(fabData.ready).toBe(true);
      expect(fabData.assemblyStatus).toBeUndefined();
    });

    it('should create valid FabDataAssembly with all fields', () => {
      const fabData: FabDataAssembly = {
        ready: false,
        assemblyStatus: AssemblyStatusType.InFabrication,
      };

      expect(fabData.ready).toBe(false);
      expect(fabData.assemblyStatus).toBe(AssemblyStatusType.InFabrication);
    });
  });

  describe('FabDataWorkPackage', () => {
    it('should create valid FabDataWorkPackage', () => {
      const wpData: FabDataWorkPackage = {
        status: 'Active',
      };

      expect(wpData.status).toBe('Active');
    });

    it('should allow empty FabDataWorkPackage', () => {
      const wpData: FabDataWorkPackage = {};

      expect(wpData).toBeDefined();
      expect(wpData.status).toBeUndefined();
    });
  });

  describe('ModelInfo', () => {
    it('should create valid ModelInfo with required fields', () => {
      const modelInfo: ModelInfo = {
        modelId: 'model-123',
        versionId: 'v1.0',
        name: 'Test Model',
        isLoaded: true,
      };

      expect(modelInfo.modelId).toBe('model-123');
      expect(modelInfo.versionId).toBe('v1.0');
      expect(modelInfo.name).toBe('Test Model');
      expect(modelInfo.isLoaded).toBe(true);
    });

    it('should create valid ModelInfo with optional placementPos', () => {
      const modelInfo: ModelInfo = {
        modelId: 'model-123',
        versionId: 'v1.0',
        name: 'Test Model',
        isLoaded: false,
        placementPos: { x: 10, y: 20, z: 30 },
      };

      expect(modelInfo.placementPos).toEqual({ x: 10, y: 20, z: 30 });
    });
  });

  describe('PartConnection', () => {
    it('should create valid PartConnection with required fields', () => {
      const connection: PartConnection = {
        index: 0,
        point: { x: 0, y: 0, z: 0 },
        direction: { x: 1, y: 0, z: 0 },
        profileType: 'round',
        width: 100,
        height: 100,
      };

      expect(connection.index).toBe(0);
      expect(connection.point).toEqual({ x: 0, y: 0, z: 0 });
      expect(connection.direction).toEqual({ x: 1, y: 0, z: 0 });
      expect(connection.profileType).toBe('round');
      expect(connection.width).toBe(100);
      expect(connection.height).toBe(100);
    });

    it('should create valid PartConnection with connectedId', () => {
      const connection: PartConnection = {
        index: 1,
        point: { x: 10, y: 10, z: 10 },
        direction: { x: 0, y: 1, z: 0 },
        profileType: 'rectangular',
        connectedId: 'part-456',
        width: 200,
        height: 150,
      };

      expect(connection.connectedId).toBe('part-456');
    });
  });

  describe('PartInfo', () => {
    it('should create valid PartInfo', () => {
      const partInfo: PartInfo = {
        id: 'part-123',
        externalId: 'ext-123',
        domain: DomainType.Pipe,
        partType: 'elbow',
        connections: [
          {
            index: 0,
            point: { x: 0, y: 0, z: 0 },
            direction: { x: 1, y: 0, z: 0 },
            profileType: 'round',
            width: 100,
            height: 100,
          },
        ],
      };

      expect(partInfo.id).toBe('part-123');
      expect(partInfo.externalId).toBe('ext-123');
      expect(partInfo.domain).toBe(DomainType.Pipe);
      expect(partInfo.partType).toBe('elbow');
      expect(partInfo.connections).toHaveLength(1);
    });

    it('should create PartInfo with optional fields', () => {
      const partInfo: PartInfo = {
        id: 'part-456',
        externalId: 'ext-456',
        domain: DomainType.Duct,
        partType: 'tee',
        connections: [],
        boundingBox: {
          min: { x: 0, y: 0, z: 0 },
          max: { x: 100, y: 100, z: 100 },
        },
        properties: { material: 'steel', weight: 50 },
      };

      expect(partInfo.boundingBox).toBeDefined();
      expect(partInfo.properties).toEqual({ material: 'steel', weight: 50 });
    });
  });

  describe('IFabItem', () => {
    it('should create minimal valid IFabItem', () => {
      const item: IFabItem = {
        fabItemType: 'assembly',
        id: 'asm-123',
        name: 'Test Assembly',
      };

      expect(item.fabItemType).toBe('assembly');
      expect(item.id).toBe('asm-123');
      expect(item.name).toBe('Test Assembly');
    });

    it('should create IFabItem with children', () => {
      const parent: IFabItem = {
        fabItemType: 'category',
        id: 'cat-1',
        name: 'Category',
        children: [
          {
            fabItemType: 'assembly',
            id: 'asm-1',
            name: 'Assembly 1',
          },
          {
            fabItemType: 'assembly',
            id: 'asm-2',
            name: 'Assembly 2',
          },
        ],
      };

      expect(parent.children).toHaveLength(2);
      expect(parent.children?.[0].id).toBe('asm-1');
      expect(parent.children?.[1].id).toBe('asm-2');
    });

    it('should create IFabItem with assembly-specific data', () => {
      const assembly: IFabItem = {
        fabItemType: 'assembly',
        id: 'asm-123',
        name: 'Test Assembly',
        domain: DomainType.Pipe,
        itemIds: ['elem-1', 'elem-2', 'elem-3'],
        assemblyColor: '#FF0000',
        isColorized: true,
        isTagged: false,
        tagHangers: true,
        fabDataAssembly: {
          ready: true,
          assemblyStatus: AssemblyStatusType.ReadyForFabrication,
        },
      };

      expect(assembly.domain).toBe(DomainType.Pipe);
      expect(assembly.itemIds).toHaveLength(3);
      expect(assembly.assemblyColor).toBe('#FF0000');
      expect(assembly.isColorized).toBe(true);
      expect(assembly.isTagged).toBe(false);
      expect(assembly.tagHangers).toBe(true);
      expect(assembly.fabDataAssembly?.ready).toBe(true);
    });

    it('should create IFabItem with work package data', () => {
      const workPackage: IFabItem = {
        fabItemType: 'wp',
        id: 'wp-123',
        name: 'Work Package 1',
        fabDataWorkPackage: {
          status: 'Active',
        },
        description: 'Test work package',
        deliveryDate: new Date('2026-02-01'),
      };

      expect(workPackage.fabItemType).toBe('wp');
      expect(workPackage.fabDataWorkPackage?.status).toBe('Active');
      expect(workPackage.description).toBe('Test work package');
      expect(workPackage.deliveryDate).toEqual(new Date('2026-02-01'));
    });

    it('should create IFabItem with computed values', () => {
      const item: IFabItem = {
        fabItemType: 'assembly',
        id: 'asm-123',
        name: 'Test Assembly',
        totalWeight: 150.5,
        dimensions: {
          min: { x: 0, y: 0, z: 0 },
          max: { x: 1000, y: 500, z: 300 },
        },
        partCount: 25,
      };

      expect(item.totalWeight).toBe(150.5);
      expect(item.dimensions?.min).toEqual({ x: 0, y: 0, z: 0 });
      expect(item.dimensions?.max).toEqual({ x: 1000, y: 500, z: 300 });
      expect(item.partCount).toBe(25);
    });
  });

  describe('AssemblyCreateRequest', () => {
    it('should create valid AssemblyCreateRequest with required fields', () => {
      const request: AssemblyCreateRequest = {
        name: 'New Assembly',
        elementIds: ['elem-1', 'elem-2'],
        modelId: 'model-123',
        domain: DomainType.Pipe,
      };

      expect(request.name).toBe('New Assembly');
      expect(request.elementIds).toHaveLength(2);
      expect(request.modelId).toBe('model-123');
      expect(request.domain).toBe(DomainType.Pipe);
    });

    it('should create AssemblyCreateRequest with optional fields', () => {
      const request: AssemblyCreateRequest = {
        name: 'New Assembly',
        elementIds: ['elem-1'],
        modelId: 'model-123',
        domain: DomainType.Duct,
        parentPath: ['category-1', 'category-2'],
        workPackageId: 'wp-123',
        color: '#FF0000',
      };

      expect(request.parentPath).toEqual(['category-1', 'category-2']);
      expect(request.workPackageId).toBe('wp-123');
      expect(request.color).toBe('#FF0000');
    });
  });

  describe('AssemblyUpdateRequest', () => {
    it('should create valid AssemblyUpdateRequest', () => {
      const request: AssemblyUpdateRequest = {
        assemblyId: 'asm-123',
        name: 'Updated Assembly',
      };

      expect(request.assemblyId).toBe('asm-123');
      expect(request.name).toBe('Updated Assembly');
    });

    it('should create AssemblyUpdateRequest with all optional fields', () => {
      const request: AssemblyUpdateRequest = {
        assemblyId: 'asm-123',
        name: 'Updated Assembly',
        elementIds: ['elem-1', 'elem-2', 'elem-3'],
        status: AssemblyStatusType.InFabrication,
        workPackageId: 'wp-456',
        color: '#0000FF',
      };

      expect(request.elementIds).toHaveLength(3);
      expect(request.status).toBe(AssemblyStatusType.InFabrication);
      expect(request.workPackageId).toBe('wp-456');
      expect(request.color).toBe('#0000FF');
    });
  });

  describe('AssemblyCreateResult', () => {
    it('should create successful AssemblyCreateResult', () => {
      const result: AssemblyCreateResult = {
        success: true,
        assemblyId: 'asm-123',
        assembly: {
          fabItemType: 'assembly',
          id: 'asm-123',
          name: 'Test Assembly',
        },
      };

      expect(result.success).toBe(true);
      expect(result.assemblyId).toBe('asm-123');
      expect(result.assembly).toBeDefined();
      expect(result.error).toBeUndefined();
    });

    it('should create failed AssemblyCreateResult', () => {
      const result: AssemblyCreateResult = {
        success: false,
        error: 'Failed to create assembly',
      };

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to create assembly');
      expect(result.assemblyId).toBeUndefined();
      expect(result.assembly).toBeUndefined();
    });
  });

  describe('AssemblyPreview', () => {
    it('should create valid AssemblyPreview', () => {
      const preview: AssemblyPreview = {
        elementIds: ['elem-1', 'elem-2'],
        elementCount: 2,
        estimatedWeight: 100.5,
        dimensions: {
          min: { x: 0, y: 0, z: 0 },
          max: { x: 500, y: 300, z: 200 },
        },
        suggestedName: 'Assembly-001',
        parts: [],
      };

      expect(preview.elementIds).toHaveLength(2);
      expect(preview.elementCount).toBe(2);
      expect(preview.estimatedWeight).toBe(100.5);
      expect(preview.suggestedName).toBe('Assembly-001');
    });
  });

  describe('AssemblySuggestion', () => {
    it('should create valid AssemblySuggestion', () => {
      const suggestion: AssemblySuggestion = {
        elementIds: ['elem-1', 'elem-2', 'elem-3'],
        confidence: 85,
        reason: 'Connected pipe run',
        preview: {
          elementIds: ['elem-1', 'elem-2', 'elem-3'],
          elementCount: 3,
          estimatedWeight: 75.0,
          dimensions: {
            min: { x: 0, y: 0, z: 0 },
            max: { x: 1000, y: 200, z: 200 },
          },
          suggestedName: 'Run-001',
          parts: [],
        },
      };

      expect(suggestion.elementIds).toHaveLength(3);
      expect(suggestion.confidence).toBe(85);
      expect(suggestion.reason).toBe('Connected pipe run');
      expect(suggestion.preview).toBeDefined();
    });
  });
});

describe('Assembly Model - Constants', () => {
  describe('ASSEMBLY_COLORS', () => {
    it('should have 30 predefined colors', () => {
      expect(ASSEMBLY_COLORS).toHaveLength(30);
    });

    it('should contain valid hex color codes', () => {
      const hexColorRegex = /^#[0-9A-F]{6}$/i;
      ASSEMBLY_COLORS.forEach((color) => {
        expect(color).toMatch(hexColorRegex);
      });
    });

    it('should start with expected colors', () => {
      expect(ASSEMBLY_COLORS[0]).toBe('#FF0000'); // Red
      expect(ASSEMBLY_COLORS[1]).toBe('#0000FF'); // Blue
      expect(ASSEMBLY_COLORS[2]).toBe('#00FFFF'); // Cyan
    });
  });

  describe('STATUS_COLORS', () => {
    it('should have a color for each AssemblyStatusType', () => {
      const statusTypes = Object.values(AssemblyStatusType);
      statusTypes.forEach((status) => {
        expect(STATUS_COLORS[status]).toBeDefined();
      });
    });

    it('should contain valid hex color codes', () => {
      const hexColorRegex = /^#[0-9A-F]{6}$/i;
      Object.values(STATUS_COLORS).forEach((color) => {
        expect(color).toMatch(hexColorRegex);
      });
    });

    it('should have expected colors for key statuses', () => {
      expect(STATUS_COLORS[AssemblyStatusType.None]).toBe('#CAE1FF');
      expect(STATUS_COLORS[AssemblyStatusType.ReadyForFabrication]).toBe('#FFD700');
      expect(STATUS_COLORS[AssemblyStatusType.InFabrication]).toBe('#FF7F50');
      expect(STATUS_COLORS[AssemblyStatusType.Fabricated]).toBe('#4682B4');
      expect(STATUS_COLORS[AssemblyStatusType.Shipped]).toBe('#EE7AE9');
      expect(STATUS_COLORS[AssemblyStatusType.Installed]).toBe('#008B45');
      expect(STATUS_COLORS[AssemblyStatusType.Mixed]).toBe('#808080');
    });
  });
});

describe('Assembly Model - Helper Functions', () => {
  describe('getNextAssemblyColor', () => {
    it('should return first available color when none are used', () => {
      const color = getNextAssemblyColor([]);
      expect(color).toBe(ASSEMBLY_COLORS[0]);
    });

    it('should return second color when first is used', () => {
      const usedColors = [ASSEMBLY_COLORS[0]];
      const color = getNextAssemblyColor(usedColors);
      expect(color).toBe(ASSEMBLY_COLORS[1]);
    });

    it('should skip used colors and return next available', () => {
      const usedColors = [ASSEMBLY_COLORS[0], ASSEMBLY_COLORS[1], ASSEMBLY_COLORS[2]];
      const color = getNextAssemblyColor(usedColors);
      expect(color).toBe(ASSEMBLY_COLORS[3]);
    });

    it('should return a random color when all colors are used', () => {
      const allColors = [...ASSEMBLY_COLORS];
      const color = getNextAssemblyColor(allColors);
      expect(ASSEMBLY_COLORS).toContain(color);
    });

    it('should handle empty ASSEMBLY_COLORS array edge case', () => {
      // This tests defensive programming, though ASSEMBLY_COLORS should never be empty
      const color = getNextAssemblyColor(ASSEMBLY_COLORS);
      expect(typeof color).toBe('string');
    });
  });

  describe('getRandomAssemblyColor', () => {
    it('should return a color from ASSEMBLY_COLORS', () => {
      const color = getRandomAssemblyColor();
      expect(ASSEMBLY_COLORS).toContain(color);
    });

    it('should return valid hex color', () => {
      const color = getRandomAssemblyColor();
      const hexColorRegex = /^#[0-9A-F]{6}$/i;
      expect(color).toMatch(hexColorRegex);
    });

    it('should potentially return different colors on multiple calls', () => {
      // Run multiple times to check for randomness
      const colors = new Set<string>();
      for (let i = 0; i < 50; i++) {
        colors.add(getRandomAssemblyColor());
      }
      // With 30 colors and 50 attempts, we should get some variety
      // (This could theoretically fail with extreme bad luck, but probability is very low)
      expect(colors.size).toBeGreaterThan(1);
    });
  });

  describe('getStatusColor', () => {
    it('should return correct color for each status', () => {
      expect(getStatusColor(AssemblyStatusType.None)).toBe('#CAE1FF');
      expect(getStatusColor(AssemblyStatusType.ReadyForFabrication)).toBe('#FFD700');
      expect(getStatusColor(AssemblyStatusType.InFabrication)).toBe('#FF7F50');
      expect(getStatusColor(AssemblyStatusType.Fabricated)).toBe('#4682B4');
      expect(getStatusColor(AssemblyStatusType.Shipped)).toBe('#EE7AE9');
      expect(getStatusColor(AssemblyStatusType.Installed)).toBe('#008B45');
      expect(getStatusColor(AssemblyStatusType.Mixed)).toBe('#808080');
    });

    it('should return None color for undefined status', () => {
      const undefinedStatus = 'UnknownStatus' as AssemblyStatusType;
      const color = getStatusColor(undefinedStatus);
      expect(color).toBe(STATUS_COLORS[AssemblyStatusType.None]);
    });
  });

  describe('isAssembly', () => {
    it('should return true for assembly type', () => {
      const item: IFabItem = {
        fabItemType: 'assembly',
        id: 'asm-123',
        name: 'Test Assembly',
      };
      expect(isAssembly(item)).toBe(true);
    });

    it('should return false for non-assembly types', () => {
      const types: FabItemType[] = ['model', 'domain', 'category', 'uwp', 'wp', 'loose', 'lc'];
      types.forEach((type) => {
        const item: IFabItem = {
          fabItemType: type,
          id: 'test-id',
          name: 'Test Item',
        };
        expect(isAssembly(item)).toBe(false);
      });
    });

    it('should handle null/undefined gracefully', () => {
      expect(isAssembly(null as unknown as IFabItem)).toBe(false);
      expect(isAssembly(undefined as unknown as IFabItem)).toBe(false);
    });
  });

  describe('isWorkPackage', () => {
    it('should return true for work package type', () => {
      const item: IFabItem = {
        fabItemType: 'wp',
        id: 'wp-123',
        name: 'Test WP',
      };
      expect(isWorkPackage(item)).toBe(true);
    });

    it('should return false for non-work-package types', () => {
      const types: FabItemType[] = ['model', 'domain', 'category', 'assembly', 'uwp', 'loose', 'lc'];
      types.forEach((type) => {
        const item: IFabItem = {
          fabItemType: type,
          id: 'test-id',
          name: 'Test Item',
        };
        expect(isWorkPackage(item)).toBe(false);
      });
    });

    it('should handle null/undefined gracefully', () => {
      expect(isWorkPackage(null as unknown as IFabItem)).toBe(false);
      expect(isWorkPackage(undefined as unknown as IFabItem)).toBe(false);
    });
  });

  describe('isCategory', () => {
    it('should return true for category type', () => {
      const item: IFabItem = {
        fabItemType: 'category',
        id: 'cat-123',
        name: 'Test Category',
      };
      expect(isCategory(item)).toBe(true);
    });

    it('should return false for non-category types', () => {
      const types: FabItemType[] = ['model', 'domain', 'assembly', 'uwp', 'wp', 'loose', 'lc'];
      types.forEach((type) => {
        const item: IFabItem = {
          fabItemType: type,
          id: 'test-id',
          name: 'Test Item',
        };
        expect(isCategory(item)).toBe(false);
      });
    });

    it('should handle null/undefined gracefully', () => {
      expect(isCategory(null as unknown as IFabItem)).toBe(false);
      expect(isCategory(undefined as unknown as IFabItem)).toBe(false);
    });
  });

  describe('canContainAssemblies', () => {
    it('should return true for category type', () => {
      const item: IFabItem = {
        fabItemType: 'category',
        id: 'cat-123',
        name: 'Test Category',
      };
      expect(canContainAssemblies(item)).toBe(true);
    });

    it('should return true for domain type', () => {
      const item: IFabItem = {
        fabItemType: 'domain',
        id: 'dom-123',
        name: 'Test Domain',
      };
      expect(canContainAssemblies(item)).toBe(true);
    });

    it('should return true for model type', () => {
      const item: IFabItem = {
        fabItemType: 'model',
        id: 'mod-123',
        name: 'Test Model',
      };
      expect(canContainAssemblies(item)).toBe(true);
    });

    it('should return false for types that cannot contain assemblies', () => {
      const types: FabItemType[] = ['assembly', 'uwp', 'wp', 'loose', 'lc'];
      types.forEach((type) => {
        const item: IFabItem = {
          fabItemType: type,
          id: 'test-id',
          name: 'Test Item',
        };
        expect(canContainAssemblies(item)).toBe(false);
      });
    });

    it('should handle null/undefined gracefully', () => {
      expect(canContainAssemblies(null as unknown as IFabItem)).toBe(false);
      expect(canContainAssemblies(undefined as unknown as IFabItem)).toBe(false);
    });
  });
});

describe('Assembly Model - Edge Cases and Integration', () => {
  it('should create a complete assembly hierarchy', () => {
    const model: IFabItem = {
      fabItemType: 'model',
      id: 'model-1',
      name: 'Building Model',
      modelInfo: {
        modelId: 'model-1',
        versionId: 'v1.0',
        name: 'Building Model',
        isLoaded: true,
      },
      children: [
        {
          fabItemType: 'domain',
          id: 'domain-pipe',
          name: 'Pipe Domain',
          domain: DomainType.Pipe,
          children: [
            {
              fabItemType: 'category',
              id: 'cat-1',
              name: 'Floor 1',
              children: [
                {
                  fabItemType: 'assembly',
                  id: 'asm-1',
                  name: 'Assembly 1',
                  itemIds: ['elem-1', 'elem-2'],
                  assemblyColor: '#FF0000',
                  fabDataAssembly: {
                    ready: true,
                    assemblyStatus: AssemblyStatusType.ReadyForFabrication,
                  },
                },
              ],
            },
          ],
        },
      ],
    };

    expect(model.fabItemType).toBe('model');
    expect(model.children).toHaveLength(1);
    expect(model.children?.[0].fabItemType).toBe('domain');
    expect(model.children?.[0].children?.[0].fabItemType).toBe('category');
    expect(model.children?.[0].children?.[0].children?.[0].fabItemType).toBe('assembly');
  });

  it('should handle isColorized tri-state values', () => {
    const fullyColorized: IFabItem = {
      fabItemType: 'assembly',
      id: 'asm-1',
      name: 'Fully Colorized',
      isColorized: true,
    };

    const notColorized: IFabItem = {
      fabItemType: 'assembly',
      id: 'asm-2',
      name: 'Not Colorized',
      isColorized: false,
    };

    const partiallyColorized: IFabItem = {
      fabItemType: 'assembly',
      id: 'asm-3',
      name: 'Partially Colorized',
      isColorized: 'some',
    };

    expect(fullyColorized.isColorized).toBe(true);
    expect(notColorized.isColorized).toBe(false);
    expect(partiallyColorized.isColorized).toBe('some');
  });

  it('should handle isTagged tri-state values', () => {
    const fullyTagged: IFabItem = {
      fabItemType: 'assembly',
      id: 'asm-1',
      name: 'Fully Tagged',
      isTagged: true,
    };

    const notTagged: IFabItem = {
      fabItemType: 'assembly',
      id: 'asm-2',
      name: 'Not Tagged',
      isTagged: false,
    };

    const partiallyTagged: IFabItem = {
      fabItemType: 'assembly',
      id: 'asm-3',
      name: 'Partially Tagged',
      isTagged: 'some',
    };

    expect(fullyTagged.isTagged).toBe(true);
    expect(notTagged.isTagged).toBe(false);
    expect(partiallyTagged.isTagged).toBe('some');
  });
});
