import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ViewerIntegrationService, ViewerElementInfo } from './viewer-integration.service';
import { AssemblyFacade } from '../../+state/assembly/assembly.facade';
import { DomainType } from '../../models/assembly.model';
import { provideMockStore } from '@ngrx/store/testing';

describe('ViewerIntegrationService', () => {
  let service: ViewerIntegrationService;
  let assemblyFacade: jest.Mocked<AssemblyFacade>;

  beforeEach(() => {
    const assemblyFacadeMock = {
      setSelectedElements: jest.fn(),
      allAssemblies$: of([]),
    };

    TestBed.configureTestingModule({
      providers: [
        ViewerIntegrationService,
        provideMockStore({}),
        { provide: AssemblyFacade, useValue: assemblyFacadeMock },
      ],
    });

    service = TestBed.inject(ViewerIntegrationService);
    assemblyFacade = TestBed.inject(AssemblyFacade) as jest.Mocked<AssemblyFacade>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getConnectedElements', () => {
    it('should return array with just selected ID when no viewer is set', async () => {
      const result = await service.getConnectedElements('element-1');
      expect(result).toEqual(['element-1']);
    });

    it('should return array with just selected ID when element info cannot be retrieved', async () => {
      // Set up a mock viewer
      const mockViewer = {
        getModels: jest.fn().mockReturnValue([]),
        getObjectProperties: jest.fn().mockResolvedValue(null),
        getObjectBounds: jest.fn().mockResolvedValue(null),
      };
      service.setViewerInstance(mockViewer, 'test-model');

      const result = await service.getConnectedElements('element-1');
      expect(result).toContain('element-1');
    });
  });

  describe('boundingBoxesIntersect (private method tested via getConnectedElements)', () => {
    it('should detect intersecting bounding boxes', () => {
      // Access the private method through reflection for testing
      const boundingBoxesIntersect = (service as any).boundingBoxesIntersect.bind(service);

      const box1 = {
        min: { x: 0, y: 0, z: 0 },
        max: { x: 10, y: 10, z: 10 },
      };
      const box2 = {
        min: { x: 5, y: 5, z: 5 },
        max: { x: 15, y: 15, z: 15 },
      };

      expect(boundingBoxesIntersect(box1, box2, 0)).toBe(true);
    });

    it('should detect non-intersecting bounding boxes', () => {
      const boundingBoxesIntersect = (service as any).boundingBoxesIntersect.bind(service);

      const box1 = {
        min: { x: 0, y: 0, z: 0 },
        max: { x: 10, y: 10, z: 10 },
      };
      const box2 = {
        min: { x: 20, y: 20, z: 20 },
        max: { x: 30, y: 30, z: 30 },
      };

      expect(boundingBoxesIntersect(box1, box2, 0)).toBe(false);
    });

    it('should use tolerance to detect nearby bounding boxes', () => {
      const boundingBoxesIntersect = (service as any).boundingBoxesIntersect.bind(service);

      const box1 = {
        min: { x: 0, y: 0, z: 0 },
        max: { x: 10, y: 10, z: 10 },
      };
      const box2 = {
        min: { x: 10.4, y: 0, z: 0 },
        max: { x: 20, y: 10, z: 10 },
      };

      // Should not intersect without tolerance
      expect(boundingBoxesIntersect(box1, box2, 0)).toBe(false);
      // Should intersect with tolerance of 0.5
      expect(boundingBoxesIntersect(box1, box2, 0.5)).toBe(true);
    });
  });

  describe('extractConnectedIds (private method)', () => {
    it('should extract connected IDs from string property', () => {
      const extractConnectedIds = (service as any).extractConnectedIds.bind(service);

      const props = {
        connectedId: 'element-2',
      };

      const result = extractConnectedIds(props);
      expect(result).toContain('element-2');
    });

    it('should extract connected IDs from comma-separated string', () => {
      const extractConnectedIds = (service as any).extractConnectedIds.bind(service);

      const props = {
        connectedIds: 'element-2,element-3,element-4',
      };

      const result = extractConnectedIds(props);
      expect(result).toContain('element-2');
      expect(result).toContain('element-3');
      expect(result).toContain('element-4');
    });

    it('should extract connected IDs from array property', () => {
      const extractConnectedIds = (service as any).extractConnectedIds.bind(service);

      const props = {
        connectedIds: ['element-2', 'element-3'],
      };

      const result = extractConnectedIds(props);
      expect(result).toContain('element-2');
      expect(result).toContain('element-3');
    });
  });

  describe('extractSystemName (private method)', () => {
    it('should extract system name from properties', () => {
      const extractSystemName = (service as any).extractSystemName.bind(service);

      const props = {
        systemName: 'Domestic Hot Water',
      };

      const result = extractSystemName(props);
      expect(result).toBe('Domestic Hot Water');
    });

    it('should return null when no system name found', () => {
      const extractSystemName = (service as any).extractSystemName.bind(service);

      const props = {
        otherProperty: 'value',
      };

      const result = extractSystemName(props);
      expect(result).toBeNull();
    });
  });

  describe('inferDomain', () => {
    it('should infer Pipe domain from pipe category', () => {
      const inferDomain = (service as any).inferDomain.bind(service);

      const props = {
        category: 'Pipe Fittings',
      };

      const result = inferDomain(props);
      expect(result).toBe(DomainType.Pipe);
    });

    it('should infer Duct domain from duct category', () => {
      const inferDomain = (service as any).inferDomain.bind(service);

      const props = {
        category: 'Duct Fittings',
      };

      const result = inferDomain(props);
      expect(result).toBe(DomainType.Duct);
    });

    it('should infer Electrical domain from conduit category', () => {
      const inferDomain = (service as any).inferDomain.bind(service);

      const props = {
        category: 'Conduit Fittings',
      };

      const result = inferDomain(props);
      expect(result).toBe(DomainType.Electrical);
    });

    it('should return None for unknown category', () => {
      const inferDomain = (service as any).inferDomain.bind(service);

      const props = {
        category: 'Structural Framing',
      };

      const result = inferDomain(props);
      expect(result).toBe(DomainType.None);
    });
  });
});
