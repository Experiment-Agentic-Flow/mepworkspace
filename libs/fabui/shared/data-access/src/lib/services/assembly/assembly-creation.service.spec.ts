import { TestBed } from '@angular/core/testing';
import { AssemblyCreateRequest, AssemblyStatusType, DomainType, IFabItem } from '../../models';
import { AlgXYZ } from '../../util/geometry';
import { AssemblyCreationService, ElementInfo } from './assembly-creation.service';
import { RunBuilderService } from './run-builder.service';

describe('AssemblyCreationService', () => {
  let service: AssemblyCreationService;
  let mockRunBuilderService: any;

  // Mock data
  const mockElementInfo1: ElementInfo = {
    id: 'element1',
    externalId: 'ext1',
    domain: DomainType.Pipe,
    partType: 'straight',
    boundingBox: {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 10, y: 2, z: 2 },
    },
    weight: 5.5,
    connections: [
      {
        point: { x: 0, y: 1, z: 1 },
        direction: { x: 1, y: 0, z: 0 },
        connectedId: 'ext2',
        width: 2,
        height: 2,
      },
      {
        point: { x: 10, y: 1, z: 1 },
        direction: { x: -1, y: 0, z: 0 },
        width: 2,
        height: 2,
      },
    ],
  };

  const mockElementInfo2: ElementInfo = {
    id: 'element2',
    externalId: 'ext2',
    domain: DomainType.Pipe,
    partType: 'elbow',
    boundingBox: {
      min: { x: 10, y: 0, z: 0 },
      max: { x: 12, y: 2, z: 2 },
    },
    weight: 3.2,
    connections: [
      {
        point: { x: 10, y: 1, z: 1 },
        direction: { x: -1, y: 0, z: 0 },
        connectedId: 'ext1',
        width: 2,
        height: 2,
      },
      {
        point: { x: 11, y: 2, z: 1 },
        direction: { x: 0, y: 1, z: 0 },
        width: 2,
        height: 2,
      },
    ],
  };

  const mockExistingAssembly: IFabItem = {
    fabItemType: 'assembly',
    id: 'assembly1',
    name: 'Existing Assembly',
    domain: DomainType.Pipe,
    itemIds: ['ext3', 'ext4'],
    assemblyColor: '#FF0000',
    isColorized: false,
    isTagged: false,
    fabDataAssembly: {
      ready: false,
      assemblyStatus: AssemblyStatusType.None,
    },
    workPackageId: 'wp1',
    createdDate: new Date('2024-01-01'),
    totalWeight: 10.0,
    dimensions: {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 20, y: 5, z: 5 },
    },
    partCount: 2,
  };

  const mockValidRequest: AssemblyCreateRequest = {
    name: 'Test Assembly',
    domain: DomainType.Pipe,
    elementIds: ['ext1', 'ext2'],
    modelId: 'model123',
    workPackageId: 'wp1',
    color: '#0000FF',
  };

  beforeEach(() => {
    const runBuilderSpy = {
      analyzeRuns: jest.fn(),
      getRuns: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [AssemblyCreationService, { provide: RunBuilderService, useValue: runBuilderSpy }],
    });

    service = TestBed.inject(AssemblyCreationService);
    mockRunBuilderService = TestBed.inject(RunBuilderService) as any;

    // Setup default mock return values
    mockRunBuilderService.analyzeRuns.mockReturnValue({
      connectedGroups: [
        [
          {
            id: 'element1',
            externalId: 'ext1',
            domain: DomainType.Pipe,
            partType: 'straight',
            connections: [
              {
                index: 0,
                point: { x: 0, y: 1, z: 1 },
                direction: { x: 1, y: 0, z: 0 },
                profileType: 'round' as const,
                connectedId: 'ext2',
                width: 2,
                height: 2,
              },
            ],
            boundingBox: mockElementInfo1.boundingBox,
          },
          {
            id: 'element2',
            externalId: 'ext2',
            domain: DomainType.Pipe,
            partType: 'elbow',
            connections: [
              {
                index: 0,
                point: { x: 10, y: 1, z: 1 },
                direction: { x: -1, y: 0, z: 0 },
                profileType: 'round' as const,
                connectedId: 'ext1',
                width: 2,
                height: 2,
              },
            ],
            boundingBox: mockElementInfo2.boundingBox,
          },
        ],
      ],
      branches: [],
      totalParts: 2,
    });
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('generatePreview', () => {
    it('should return empty preview for no elements', () => {
      const result = service.generatePreview([], DomainType.Pipe);

      expect(result.elementIds).toEqual([]);
      expect(result.elementCount).toBe(0);
      expect(result.estimatedWeight).toBe(0);
      expect(result.suggestedName).toBe('');
      expect(result.parts).toEqual([]);
    });

    it('should generate preview for single element', () => {
      const result = service.generatePreview([mockElementInfo1], DomainType.Pipe);

      expect(result.elementIds).toEqual(['ext1']);
      expect(result.elementCount).toBe(1);
      expect(result.estimatedWeight).toBe(5.5);
      expect(result.suggestedName).toContain('PIPE-');
      expect(result.parts).toHaveLength(1);
      expect(result.parts[0].externalId).toBe('ext1');
    });

    it('should generate preview for multiple elements', () => {
      const result = service.generatePreview([mockElementInfo1, mockElementInfo2], DomainType.Pipe);

      expect(result.elementIds).toEqual(['ext1', 'ext2']);
      expect(result.elementCount).toBe(2);
      expect(result.estimatedWeight).toBe(8.7); // 5.5 + 3.2
      expect(result.suggestedName).toContain('PIPE-');
      expect(result.parts).toHaveLength(2);
      expect(result.dimensions.min.x).toBe(0);
      expect(result.dimensions.max.x).toBe(12);
    });

    it('should handle elements without weight', () => {
      const elementWithoutWeight = { ...mockElementInfo1, weight: undefined };
      const result = service.generatePreview([elementWithoutWeight], DomainType.Pipe);

      expect(result.estimatedWeight).toBe(0);
    });

    it('should handle elements without connections', () => {
      const elementWithoutConnections = { ...mockElementInfo1, connections: undefined };
      const result = service.generatePreview([elementWithoutConnections], DomainType.Pipe);

      expect(result.parts[0].connections).toEqual([]);
    });
  });

  describe('createAssembly', () => {
    it('should create assembly successfully with valid request', () => {
      const result = service.createAssembly(
        mockValidRequest,
        [mockExistingAssembly],
        [mockElementInfo1, mockElementInfo2]
      );

      expect(result.success).toBe(true);
      expect(result.assemblyId).toBeDefined();
      expect(result.assembly).toBeDefined();
      expect(result.assembly!.name).toBe('Test Assembly');
      expect(result.assembly!.domain).toBe(DomainType.Pipe);
      expect(result.assembly!.itemIds).toEqual(['ext1', 'ext2']);
      expect(result.assembly!.assemblyColor).toBe('#0000FF');
      expect(result.assembly!.totalWeight).toBe(8.7);
      expect(result.assembly!.partCount).toBe(2);
    });

    it('should fail with invalid request', () => {
      const invalidRequest = { ...mockValidRequest, name: '' };
      const result = service.createAssembly(
        invalidRequest,
        [mockExistingAssembly],
        [mockElementInfo1, mockElementInfo2]
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain('Assembly name is required');
    });

    it('should use next available color if none specified', () => {
      const requestWithoutColor = { ...mockValidRequest };
      delete requestWithoutColor.color;

      const result = service.createAssembly(
        requestWithoutColor,
        [mockExistingAssembly],
        [mockElementInfo1, mockElementInfo2]
      );

      expect(result.success).toBe(true);
      expect(result.assembly!.assemblyColor).toBeDefined();
      expect(result.assembly!.assemblyColor).not.toBe('#FF0000'); // Should not be the existing color
    });
  });

  describe('validateAssemblyCreation', () => {
    it('should validate successful request', () => {
      const result = service.validateAssemblyCreation(
        mockValidRequest,
        [mockExistingAssembly],
        [mockElementInfo1, mockElementInfo2]
      );

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should fail validation for empty name', () => {
      const invalidRequest = { ...mockValidRequest, name: '' };
      const result = service.validateAssemblyCreation(
        invalidRequest,
        [mockExistingAssembly],
        [mockElementInfo1, mockElementInfo2]
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Assembly name is required');
    });

    it('should fail validation for long name', () => {
      const invalidRequest = { ...mockValidRequest, name: 'a'.repeat(101) };
      const result = service.validateAssemblyCreation(
        invalidRequest,
        [mockExistingAssembly],
        [mockElementInfo1, mockElementInfo2]
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Assembly name is too long (max 100 characters)');
    });

    it('should fail validation for duplicate name', () => {
      const duplicateRequest = { ...mockValidRequest, name: 'Existing Assembly' };
      const result = service.validateAssemblyCreation(
        duplicateRequest,
        [mockExistingAssembly],
        [mockElementInfo1, mockElementInfo2]
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('An assembly named "Existing Assembly" already exists');
    });

    it('should fail validation for no elements', () => {
      const invalidRequest = { ...mockValidRequest, elementIds: [] };
      const result = service.validateAssemblyCreation(
        invalidRequest,
        [mockExistingAssembly],
        [mockElementInfo1, mockElementInfo2]
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('At least one element must be selected');
    });

    it('should warn about elements in other assemblies', () => {
      const conflictRequest = { ...mockValidRequest, elementIds: ['ext3', 'ext1'] };
      const result = service.validateAssemblyCreation(
        conflictRequest,
        [mockExistingAssembly],
        [mockElementInfo1, mockElementInfo2]
      );

      expect(result.valid).toBe(true); // Warnings don't make it invalid
      expect(result.warnings).toContain('1 element(s) are already assigned to other assemblies');
    });

    it('should warn about mixed domains', () => {
      const ductElement = { ...mockElementInfo2, domain: DomainType.Duct };
      const result = service.validateAssemblyCreation(
        mockValidRequest,
        [mockExistingAssembly],
        [mockElementInfo1, ductElement]
      );

      expect(result.valid).toBe(true);
      expect(result.warnings).toContain('Selected elements span multiple domains');
    });

    it('should warn about disconnected elements', () => {
      const disconnectedElement1 = { ...mockElementInfo1, connections: [] };
      const disconnectedElement2 = { ...mockElementInfo2, connections: [] };
      const result = service.validateAssemblyCreation(
        mockValidRequest,
        [mockExistingAssembly],
        [disconnectedElement1, disconnectedElement2]
      );

      expect(result.valid).toBe(true);
      expect(result.warnings).toContain('Elements may not be connected');
    });
  });

  describe('generateAssemblyName', () => {
    it('should generate name for pipe domain', () => {
      const name = service.generateAssemblyName(DomainType.Pipe, 3);
      expect(name).toMatch(/^PIPE-[A-Z0-9]{4}$/);
    });

    it('should generate name for duct domain', () => {
      const name = service.generateAssemblyName(DomainType.Duct, 2);
      expect(name).toMatch(/^DUCT-[A-Z0-9]{4}$/);
    });

    it('should generate name for electrical domain', () => {
      const name = service.generateAssemblyName(DomainType.Electrical, 1);
      expect(name).toMatch(/^ELEC-[A-Z0-9]{4}$/);
    });

    it('should generate default name for unknown domain', () => {
      const name = service.generateAssemblyName(DomainType.None, 1);
      expect(name).toMatch(/^ASSEMBLY-[A-Z0-9]{4}$/);
    });
  });

  describe('generateSequentialName', () => {
    it('should generate sequential name', () => {
      const existingAssemblies = [
        { ...mockExistingAssembly, name: 'PIPE-001' },
        { ...mockExistingAssembly, name: 'PIPE-002' },
      ] as IFabItem[];

      const name = service.generateSequentialName(DomainType.Pipe, existingAssemblies);
      expect(name).toBe('PIPE-003');
    });

    it('should generate sequential name with path', () => {
      const existingAssemblies = [
        { ...mockExistingAssembly, name: 'PIPE-FLOOR1-001' },
        { ...mockExistingAssembly, name: 'PIPE-FLOOR1-002' },
      ] as IFabItem[];

      const name = service.generateSequentialName(DomainType.Pipe, existingAssemblies, ['FLOOR1']);
      expect(name).toBe('PIPE-FLOOR1-003');
    });

    it('should start at 001 when no existing assemblies', () => {
      const name = service.generateSequentialName(DomainType.Pipe, []);
      expect(name).toBe('PIPE-001');
    });
  });

  describe('generateSuggestions', () => {
    it('should return empty suggestions for no elements', () => {
      const result = service.generateSuggestions([], DomainType.Pipe, []);
      expect(result).toEqual([]);
    });

    it('should return empty suggestions when all elements are in assemblies', () => {
      const result = service.generateSuggestions([mockElementInfo1, mockElementInfo2], DomainType.Pipe, [
        {
          ...mockExistingAssembly,
          itemIds: ['ext1', 'ext2'],
        } as IFabItem,
      ]);
      expect(result).toEqual([]);
    });

    it('should generate suggestions for available elements', () => {
      const result = service.generateSuggestions([mockElementInfo1, mockElementInfo2], DomainType.Pipe, [
        mockExistingAssembly,
      ]);

      expect(result).toHaveLength(1);
      expect(result[0].elementIds).toEqual(['ext1', 'ext2']);
      expect(result[0].confidence).toBeGreaterThan(0);
      expect(result[0].reason).toBeDefined();
      expect(result[0].preview).toBeDefined();
    });

    it('should calculate confidence correctly', () => {
      const result = service.generateSuggestions([mockElementInfo1, mockElementInfo2], DomainType.Pipe, [
        mockExistingAssembly,
      ]);

      // Base confidence (50) + parts bonus (2*5=10) + connectivity bonus (20) = 80
      expect(result[0].confidence).toBeCloseTo(80, 0);
    });
  });

  describe('getOverallDimensions', () => {
    it('should return zero dimensions for empty elements', () => {
      const result = service.getOverallDimensions([]);
      expect(result.length).toBe(0);
      expect(result.width).toBe(0);
      expect(result.height).toBe(0);
      expect(result.center).toEqual(AlgXYZ.Zero);
    });

    it('should calculate dimensions correctly', () => {
      const result = service.getOverallDimensions([mockElementInfo1, mockElementInfo2]);

      expect(result.length).toBe(12); // max x - min x
      expect(result.width).toBe(2); // max y - min y
      expect(result.height).toBe(2); // max z - min z
      expect(result.center.x).toBe(6); // (0 + 12) / 2
      expect(result.center.y).toBe(1); // (0 + 2) / 2
      expect(result.center.z).toBe(1); // (0 + 2) / 2
    });
  });

  describe('formatDimension', () => {
    it('should format dimensions in imperial units', () => {
      // 304.8 mm = 12 inches = 1 foot
      const result = service.formatDimension(304.8, 'imperial');
      expect(result).toBe('1\' 0"');
    });

    it('should format dimensions in metric units (mm)', () => {
      const result = service.formatDimension(500, 'metric');
      expect(result).toBe('500 mm');
    });

    it('should format dimensions in metric units (m)', () => {
      const result = service.formatDimension(2500, 'metric');
      expect(result).toBe('2.5 m');
    });
  });

  describe('error handling and edge cases', () => {
    it('should handle null or undefined connections gracefully', () => {
      const elementWithNullConnections = {
        ...mockElementInfo1,
        connections: undefined,
      };

      expect(() => {
        service.generatePreview([elementWithNullConnections], DomainType.Pipe);
      }).not.toThrow();
    });

    it('should handle elements with zero weight', () => {
      const elementWithZeroWeight = { ...mockElementInfo1, weight: 0 };
      const result = service.generatePreview([elementWithZeroWeight], DomainType.Pipe);
      expect(result.estimatedWeight).toBe(0);
    });

    it('should handle validation with null element IDs', () => {
      const requestWithNullIds = { ...mockValidRequest, elementIds: undefined as any };
      const result = service.validateAssemblyCreation(requestWithNullIds, [mockExistingAssembly], [mockElementInfo1]);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('At least one element must be selected');
    });
  });

  describe('private method testing through public interface', () => {
    it('should test getDomainPrefix through generateAssemblyName', () => {
      // Test all domain types
      const pipePrefix = service.generateAssemblyName(DomainType.Pipe, 1);
      const ductPrefix = service.generateAssemblyName(DomainType.Duct, 1);
      const elecPrefix = service.generateAssemblyName(DomainType.Electrical, 1);
      const nonePrefix = service.generateAssemblyName(DomainType.None, 1);

      expect(pipePrefix).toContain('PIPE-');
      expect(ductPrefix).toContain('DUCT-');
      expect(elecPrefix).toContain('ELEC-');
      expect(nonePrefix).toContain('ASSEMBLY-');
    });

    it('should test calculateConfidence through generateSuggestions', () => {
      // Test with different group sizes and connectivity
      const singleElement = [mockElementInfo1];
      const multipleElements = [mockElementInfo1, mockElementInfo2];

      const singleResult = service.generateSuggestions(singleElement, DomainType.Pipe, []);
      const multipleResult = service.generateSuggestions(multipleElements, DomainType.Pipe, []);

      expect(singleResult[0].confidence).toBeGreaterThan(50);
      expect(multipleResult[0].confidence).toBeGreaterThanOrEqual(singleResult[0].confidence);
    });

    it('should test getGroupReason through generateSuggestions', () => {
      const result = service.generateSuggestions([mockElementInfo1, mockElementInfo2], DomainType.Pipe, []);

      expect(result[0].reason).toBe('Connected pipe run with fittings');
    });
  });
});
