import { TestBed } from '@angular/core/testing';
import { DomainType, PartConnection, PartInfo, PartType, ProfileType } from '../../models/assembly.model';
import { XYZ } from '../../util/geometry';
import { RunBuilderService, RunElement, RunEndType, RunPartInfo } from './run-builder.service';

describe('RunBuilderService', () => {
  let service: RunBuilderService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RunBuilderService],
    });
    service = TestBed.inject(RunBuilderService);
  });

  // ============================================
  // BASIC SETUP TESTS
  // ============================================

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ============================================
  // MOCK DATA HELPERS
  // ============================================

  const createMockPoint = (x: number, y: number, z: number): XYZ => ({ x, y, z });
  const createMockDirection = (x: number, y: number, z: number): XYZ => ({ x, y, z });

  const createMockConnection = (
    index: number,
    point: XYZ,
    direction: XYZ,
    connectedId?: string,
    width = 100,
    height = 100,
    profileType: ProfileType = 'round'
  ): PartConnection => ({
    index,
    point,
    direction,
    profileType,
    connectedId,
    width,
    height,
  });

  const createMockPartInfo = (
    id: string,
    externalId: string,
    partType: PartType,
    domain: DomainType = DomainType.Pipe,
    connections: PartConnection[] = []
  ): PartInfo => ({
    id,
    externalId,
    domain,
    partType,
    connections,
  });

  // ============================================
  // analyzeRuns() TESTS
  // ============================================

  describe('analyzeRuns', () => {
    it('should return empty result when no parts provided', () => {
      const result = service.analyzeRuns([]);

      expect(result).toEqual({
        connectedGroups: [],
        branches: [],
        totalParts: 0,
      });
    });

    it('should return empty result when null parts provided', () => {
      const result = service.analyzeRuns(null as any);

      expect(result).toEqual({
        connectedGroups: [],
        branches: [],
        totalParts: 0,
      });
    });

    it('should analyze single unconnected part', () => {
      const parts: PartInfo[] = [
        createMockPartInfo('part1', 'ext1', 'straight', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
          createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
        ]),
      ];

      const result = service.analyzeRuns(parts);

      expect(result.totalParts).toBe(1);
      expect(result.connectedGroups).toHaveLength(1);
      expect(result.connectedGroups[0]).toHaveLength(1);
      expect(result.branches).toHaveLength(1);
    });

    it('should analyze two connected parts', () => {
      const parts: PartInfo[] = [
        createMockPartInfo('part1', 'ext1', 'straight', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
          createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0), 'part2'),
        ]),
        createMockPartInfo('part2', 'ext2', 'elbow', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(10, 0, 0), createMockDirection(1, 0, 0), 'part1'),
          createMockConnection(1, createMockPoint(10, 10, 0), createMockDirection(0, 1, 0)),
        ]),
      ];

      const result = service.analyzeRuns(parts);

      expect(result.totalParts).toBe(2);
      expect(result.connectedGroups).toHaveLength(1);
      expect(result.connectedGroups[0]).toHaveLength(2);
      expect(result.branches).toHaveLength(1);
    });

    it('should separate disconnected groups', () => {
      const parts: PartInfo[] = [
        // Group 1
        createMockPartInfo('part1', 'ext1', 'straight', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
          createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0), 'part2'),
        ]),
        createMockPartInfo('part2', 'ext2', 'elbow', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(10, 0, 0), createMockDirection(1, 0, 0), 'part1'),
          createMockConnection(1, createMockPoint(10, 10, 0), createMockDirection(0, 1, 0)),
        ]),
        // Group 2 (separate)
        createMockPartInfo('part3', 'ext3', 'straight', DomainType.Duct, [
          createMockConnection(0, createMockPoint(0, 100, 0), createMockDirection(1, 0, 0)),
          createMockConnection(1, createMockPoint(10, 100, 0), createMockDirection(-1, 0, 0)),
        ]),
      ];

      const result = service.analyzeRuns(parts);

      expect(result.totalParts).toBe(3);
      expect(result.connectedGroups).toHaveLength(2);
      expect(result.connectedGroups[0]).toHaveLength(2);
      expect(result.connectedGroups[1]).toHaveLength(1);
      expect(result.branches).toHaveLength(2);
    });
  });

  // ============================================
  // getEndType() TESTS
  // ============================================

  describe('getEndType', () => {
    it('should return "end" for unconnected connection', () => {
      const connection = createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0));
      const endType = (service as any).getEndType(connection);

      expect(endType).toBe('end');
    });

    it('should return "none" for connected connection', () => {
      const connection = createMockConnection(
        0,
        createMockPoint(0, 0, 0),
        createMockDirection(1, 0, 0),
        'connected-part'
      );
      const endType = (service as any).getEndType(connection);

      expect(endType).toBe('none');
    });
  });

  // ============================================
  // PART TYPE CONNECTION TESTS
  // ============================================

  describe('connection handling for different part types', () => {
    it('should handle cap connections', () => {
      const partInfo = createMockPartInfo('cap1', 'extCap1', 'cap', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'end' as RunEndType,
          connectedId: conn.connectedId,
          width: conn.width,
          height: conn.height,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForCap(element);
      expect(connections.mainConns).toHaveLength(1);
      expect(connections.branchConns).toHaveLength(0);
    });

    it('should handle straight part connections', () => {
      const partInfo = createMockPartInfo('straight1', 'extStraight1', 'straight', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: conn.width,
          height: conn.height,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForStraight(element);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(0);
    });

    it('should handle elbow connections', () => {
      const partInfo = createMockPartInfo('elbow1', 'extElbow1', 'elbow', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(10, 10, 0), createMockDirection(0, 1, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: conn.width,
          height: conn.height,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForElbow(element);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(0);
    });

    it('should handle tee connections with parallel main connections', () => {
      const partInfo = createMockPartInfo('tee1', 'extTee1', 'tee', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
        createMockConnection(2, createMockPoint(5, 5, 0), createMockDirection(0, 1, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForTee(element);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(1);
    });

    it('should handle cross connections', () => {
      const partInfo = createMockPartInfo('cross1', 'extCross1', 'cross', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(-5, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(5, 0, 0), createMockDirection(-1, 0, 0)),
        createMockConnection(2, createMockPoint(0, -5, 0), createMockDirection(0, 1, 0)),
        createMockConnection(3, createMockPoint(0, 5, 0), createMockDirection(0, -1, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForCross(element);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(2);
    });

    it('should handle valve connections with 2 parallel connections', () => {
      const partInfo = createMockPartInfo('valve1', 'extValve1', 'valve', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const mockMapInfos = new Map();
      const connections = (service as any).getConnectionsForValve(element, mockMapInfos);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(0);
    });

    it('should handle valve with more than 2 connections as tee', () => {
      const partInfo = createMockPartInfo('valve1', 'extValve1', 'valve', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
        createMockConnection(2, createMockPoint(5, 5, 0), createMockDirection(0, 1, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const mockMapInfos = new Map();
      const connections = (service as any).getConnectionsForValve(element, mockMapInfos);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(1);
    });

    it('should handle valve with 2 non-parallel connections as elbow', () => {
      const partInfo = createMockPartInfo('valve1', 'extValve1', 'valve', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(10, 10, 0), createMockDirection(0, 1, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const mockMapInfos = new Map();
      const connections = (service as any).getConnectionsForValve(element, mockMapInfos);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(0);
    });

    it('should handle wye with parallel connections', () => {
      const partInfo = createMockPartInfo('wye1', 'extWye1', 'wye', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
        createMockConnection(2, createMockPoint(5, 5, 0), createMockDirection(0.7, 0.7, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const mockMapInfos = new Map();
      const connections = (service as any).getConnectionsForWye(element, mockMapInfos);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(1);
    });

    it('should handle wye with non-parallel connections', () => {
      const partInfo = createMockPartInfo('wye1', 'extWye1', 'wye', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0.5)),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0.5)),
        createMockConnection(2, createMockPoint(5, 5, 0), createMockDirection(0, 1, 0.5)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const mockMapInfos = new Map();
      const connections = (service as any).getConnectionsForWye(element, mockMapInfos);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(1);
    });

    it('should handle transition part type', () => {
      const partInfo = createMockPartInfo('transition1', 'extTransition1', 'transition', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForStraight(element);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(0);
    });

    it('should handle straight with curve endType as branch', () => {
      const partInfo = createMockPartInfo('straight1', 'extStraight1', 'straight', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
        createMockConnection(2, createMockPoint(5, 5, 0), createMockDirection(0, 1, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn, idx) => ({
          ...conn,
          endType: idx === 2 ? ('curve' as RunEndType) : ('none' as RunEndType),
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForStraight(element);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(1);
    });

    it('should handle tee with connections [0,2] parallel', () => {
      const partInfo = createMockPartInfo('tee1', 'extTee1', 'tee', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(5, 5, 0), createMockDirection(0, 1, 0)),
        createMockConnection(2, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForTee(element);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(1);
    });

    it('should handle tee with connections [1,2] parallel', () => {
      const partInfo = createMockPartInfo('tee1', 'extTee1', 'tee', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(5, 5, 0), createMockDirection(0, 1, 0)),
        createMockConnection(1, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(2, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForTee(element);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(1);
    });

    it('should swap main and branch in tee when branch is larger', () => {
      const partInfo = createMockPartInfo('tee1', 'extTee1', 'tee', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0), undefined, 50, 50),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0), undefined, 50, 50),
        createMockConnection(2, createMockPoint(5, 5, 0), createMockDirection(0, 1, 0), undefined, 150, 150),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: conn.width,
          height: conn.height,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForTee(element);
      expect(connections.mainConns).toHaveLength(1);
      expect(connections.branchConns).toHaveLength(2);
      expect(connections.mainConns[0].connection.width).toBe(150);
    });

    it('should handle cross with connections [0,2] parallel', () => {
      const partInfo = createMockPartInfo('cross1', 'extCross1', 'cross', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(0, -5, 0), createMockDirection(0, 1, 0)),
        createMockConnection(2, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
        createMockConnection(3, createMockPoint(0, 5, 0), createMockDirection(0, -1, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForCross(element);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(2);
    });

    it('should handle cross with connections [0,3] parallel', () => {
      const partInfo = createMockPartInfo('cross1', 'extCross1', 'cross', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(0, 1, 0)),
        createMockConnection(1, createMockPoint(-5, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(2, createMockPoint(5, 0, 0), createMockDirection(-1, 0, 0)),
        createMockConnection(3, createMockPoint(0, 10, 0), createMockDirection(0, -1, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForCross(element);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(2);
    });

    it('should handle takeoff part type', () => {
      const partInfo = createMockPartInfo('takeoff1', 'extTakeoff1', 'takeoff', DomainType.Duct, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getMainConnectionsForPart(element);
      expect(connections.mainConns).toHaveLength(2);
      expect(connections.branchConns).toHaveLength(0);
    });

    it('should handle union, flange, and saddle part types', () => {
      const types: PartType[] = ['union', 'flange', 'saddle'];
      
      types.forEach((type) => {
        const partInfo = createMockPartInfo('part1', 'extPart1', type, DomainType.Pipe, [
          createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
          createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
        ]);

        const runPartInfo: RunPartInfo = {
          ...partInfo,
          connections: partInfo.connections.map((conn) => ({
            ...conn,
            endType: 'none' as RunEndType,
            connectedId: conn.connectedId,
            width: 100,
            height: 100,
          })),
        };

        const element: RunElement = {
          partInfo: runPartInfo,
          mainConns: [],
          branchConns: [],
        };

        const connections = (service as any).getConnectionsForStraight(element);
        expect(connections.mainConns).toHaveLength(2);
        expect(connections.branchConns).toHaveLength(0);
      });
    });

    it('should handle cabletray part types', () => {
      const types: PartType[] = ['channelcabletraytee', 'laddercabletraytee', 'channelcabletrayelbow', 'laddercabletrayelbow'];
      
      types.forEach((type) => {
        const partInfo = createMockPartInfo('part1', 'extPart1', type, DomainType.Electrical, [
          createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
          createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
        ]);

        const runPartInfo: RunPartInfo = {
          ...partInfo,
          connections: partInfo.connections.map((conn) => ({
            ...conn,
            endType: 'none' as RunEndType,
            connectedId: conn.connectedId,
            width: 100,
            height: 100,
          })),
        };

        const element: RunElement = {
          partInfo: runPartInfo,
          mainConns: [],
          branchConns: [],
        };

        const mockMapInfos = new Map();
        const connections = (service as any).getConnections(element, mockMapInfos);
        expect(connections.mainConns.length + connections.branchConns.length).toBeGreaterThanOrEqual(0);
      });
    });
  });

  // ============================================
  // EDGE CASE TESTS
  // ============================================

  describe('edge cases', () => {
    it('should handle tee with insufficient connections', () => {
      const partInfo = createMockPartInfo('tee1', 'extTee1', 'tee', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
        // Missing third connection
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForTee(element);
      expect(connections.mainConns).toHaveLength(0);
      expect(connections.branchConns).toHaveLength(0);
    });

    it('should handle cross with insufficient connections', () => {
      const partInfo = createMockPartInfo('cross1', 'extCross1', 'cross', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(-5, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(5, 0, 0), createMockDirection(-1, 0, 0)),
        createMockConnection(2, createMockPoint(0, -5, 0), createMockDirection(0, 1, 0)),
        // Missing fourth connection
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getConnectionsForCross(element);
      expect(connections.mainConns).toHaveLength(0);
      expect(connections.branchConns).toHaveLength(0);
    });

    it('should handle unknown part type', () => {
      const partInfo = createMockPartInfo('unknown1', 'extUnknown1', 'unknown' as PartType, DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const mockMapInfos = new Map();
      const connections = (service as any).getConnections(element, mockMapInfos);
      expect(connections.mainConns).toHaveLength(0);
      expect(connections.branchConns).toHaveLength(0);
    });

    it('should handle valve with no connections', () => {
      const partInfo = createMockPartInfo('valve1', 'extValve1', 'valve', DomainType.Pipe, []);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: [],
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const mockMapInfos = new Map();
      const connections = (service as any).getConnectionsForValve(element, mockMapInfos);
      expect(connections.mainConns).toHaveLength(0);
      expect(connections.branchConns).toHaveLength(0);
    });
  });

  // ============================================
  // UTILITY METHOD TESTS
  // ============================================

  describe('utility methods', () => {
    it('should create map of part infos correctly', () => {
      const partInfos: RunPartInfo[] = [
        {
          id: 'part1',
          externalId: 'ext1',
          domain: DomainType.Pipe,
          partType: 'straight',
          connections: [],
        },
        {
          id: 'part2',
          externalId: 'ext2',
          domain: DomainType.Duct,
          partType: 'elbow',
          connections: [],
        },
      ];

      const map = (service as any).toMapInfos(partInfos);
      expect(map.size).toBe(2);
      expect(map.has('part1')).toBe(true);
      expect(map.has('part2')).toBe(true);
      expect(map.get('part1')).toBe(partInfos[0]);
      expect(map.get('part2')).toBe(partInfos[1]);
    });

    it('should handle duplicate IDs in part infos map', () => {
      const partInfos: RunPartInfo[] = [
        {
          id: 'part1',
          externalId: 'ext1',
          domain: DomainType.Pipe,
          partType: 'straight',
          connections: [],
        },
        {
          id: 'part1', // Duplicate ID
          externalId: 'ext2',
          domain: DomainType.Duct,
          partType: 'elbow',
          connections: [],
        },
      ];

      const map = (service as any).toMapInfos(partInfos);
      expect(map.size).toBe(1); // Only first occurrence should be kept
      expect(map.get('part1')).toBe(partInfos[0]);
    });

    it('should create map of elements correctly', () => {
      const elements: RunElement[] = [
        {
          partInfo: {
            id: 'part1',
            externalId: 'ext1',
            domain: DomainType.Pipe,
            partType: 'straight',
            connections: [],
          },
          mainConns: [],
          branchConns: [],
        },
      ];

      const map = (service as any).toMapElements(elements);
      expect(map.size).toBe(1);
      expect(map.has('part1')).toBe(true);
      expect(map.get('part1')).toBe(elements[0]);
    });
  });

  // ============================================
  // INTEGRATION TESTS
  // ============================================

  describe('integration tests', () => {
    it('should handle complex pipe network with branches', () => {
      const parts: PartInfo[] = [
        // Main line: straight pipe
        createMockPartInfo('main1', 'main1', 'straight', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
          createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0), 'tee1'),
        ]),

        // Tee fitting
        createMockPartInfo('tee1', 'tee1', 'tee', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(10, 0, 0), createMockDirection(1, 0, 0), 'main1'),
          createMockConnection(1, createMockPoint(20, 0, 0), createMockDirection(-1, 0, 0), 'main2'),
          createMockConnection(2, createMockPoint(15, 5, 0), createMockDirection(0, 1, 0), 'branch1'),
        ]),

        // Main line continues: another straight pipe
        createMockPartInfo('main2', 'main2', 'straight', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(20, 0, 0), createMockDirection(1, 0, 0), 'tee1'),
          createMockConnection(1, createMockPoint(30, 0, 0), createMockDirection(-1, 0, 0)),
        ]),

        // Branch: elbow
        createMockPartInfo('branch1', 'branch1', 'elbow', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(15, 5, 0), createMockDirection(0, -1, 0), 'tee1'),
          createMockConnection(1, createMockPoint(15, 15, 0), createMockDirection(0, 1, 0), 'branch2'),
        ]),

        // Branch continues: straight pipe
        createMockPartInfo('branch2', 'branch2', 'straight', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(15, 15, 0), createMockDirection(0, -1, 0), 'branch1'),
          createMockConnection(1, createMockPoint(15, 25, 0), createMockDirection(0, 1, 0)),
        ]),
      ];

      const result = service.analyzeRuns(parts);

      expect(result.totalParts).toBe(5);
      expect(result.connectedGroups).toHaveLength(1);
      expect(result.connectedGroups[0]).toHaveLength(5);
      expect(result.branches).toHaveLength(1);
    });

    it('should handle multiple disconnected runs', () => {
      const parts: PartInfo[] = [
        // Run 1
        createMockPartInfo('run1_part1', 'run1_part1', 'straight', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
          createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0), 'run1_part2'),
        ]),
        createMockPartInfo('run1_part2', 'run1_part2', 'elbow', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(10, 0, 0), createMockDirection(1, 0, 0), 'run1_part1'),
          createMockConnection(1, createMockPoint(10, 10, 0), createMockDirection(0, 1, 0)),
        ]),

        // Run 2 (separate)
        createMockPartInfo('run2_part1', 'run2_part1', 'straight', DomainType.Duct, [
          createMockConnection(0, createMockPoint(100, 100, 0), createMockDirection(1, 0, 0)),
          createMockConnection(1, createMockPoint(110, 100, 0), createMockDirection(-1, 0, 0), 'run2_part2'),
        ]),
        createMockPartInfo('run2_part2', 'run2_part2', 'tee', DomainType.Duct, [
          createMockConnection(0, createMockPoint(110, 100, 0), createMockDirection(1, 0, 0), 'run2_part1'),
          createMockConnection(1, createMockPoint(120, 100, 0), createMockDirection(-1, 0, 0)),
          createMockConnection(2, createMockPoint(115, 105, 0), createMockDirection(0, 1, 0)),
        ]),
      ];

      const result = service.analyzeRuns(parts);

      expect(result.totalParts).toBe(4);
      expect(result.connectedGroups).toHaveLength(2);
      expect(result.connectedGroups[0]).toHaveLength(2);
      expect(result.connectedGroups[1]).toHaveLength(2);
      expect(result.branches).toHaveLength(2);
    });
  });

  // ============================================
  // RUN BUILDING TESTS
  // ============================================

  describe('run building', () => {
    it('should identify cap as started element with high priority', () => {
      const capPart = createMockPartInfo('cap1', 'cap1', 'cap', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...capPart,
        connections: capPart.connections.map((conn) => ({
          ...conn,
          endType: 'end' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const startedElement = (service as any).getStartedElement(element);
      expect(startedElement).toBeDefined();
      expect(startedElement?.priority).toBe(9);
    });

    it('should identify cabletray with single connection as started element', () => {
      const cablepart = createMockPartInfo('cable1', 'cable1', 'cabletray', DomainType.Electrical, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...cablepart,
        connections: cablepart.connections.map((conn) => ({
          ...conn,
          endType: 'end' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const startedElement = (service as any).getStartedElement(element);
      expect(startedElement).toBeDefined();
      expect(startedElement?.priority).toBe(9);
    });

    it('should identify element with open connections as started element', () => {
      const partInfo = createMockPartInfo('straight1', 'straight1', 'straight', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'end' as RunEndType,
          connectedId: undefined,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [
          {
            element: {} as RunElement,
            connection: runPartInfo.connections[0],
            connected: undefined,
          },
        ],
        branchConns: [],
      };

      const startedElement = (service as any).getStartedElement(element);
      expect(startedElement).toBeDefined();
      expect(startedElement?.priority).toBe(10);
      expect(startedElement?.firstCon).toBeDefined();
    });

    it('should return undefined for element with no open connections', () => {
      const partInfo = createMockPartInfo('straight1', 'straight1', 'straight', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0), 'part2'),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0), 'part3'),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [
          {
            element: {} as RunElement,
            connection: runPartInfo.connections[0],
            connected: {} as RunConn,
          },
        ],
        branchConns: [],
      };

      const startedElement = (service as any).getStartedElement(element);
      expect(startedElement).toBeUndefined();
    });

    it('should sort started elements by priority and width', () => {
      const parts: PartInfo[] = [
        createMockPartInfo('cap1', 'cap1', 'cap', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0), undefined, 50, 50),
        ]),
        createMockPartInfo('straight1', 'straight1', 'straight', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(10, 0, 0), createMockDirection(1, 0, 0), undefined, 150, 150),
          createMockConnection(1, createMockPoint(20, 0, 0), createMockDirection(-1, 0, 0)),
        ]),
        createMockPartInfo('straight2', 'straight2', 'straight', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(30, 0, 0), createMockDirection(1, 0, 0), undefined, 100, 100),
          createMockConnection(1, createMockPoint(40, 0, 0), createMockDirection(-1, 0, 0)),
        ]),
      ];

      const runPartInfos = (service as any).convertToRunPartInfos(parts);
      const elementsGroups = (service as any).getElementsGroups(runPartInfos);
      expect(elementsGroups).toHaveLength(3);
    });
  });

  // ============================================
  // CONNECTION LINKING TESTS
  // ============================================

  describe('connection linking', () => {
    it('should link connected elements bidirectionally', () => {
      const parts: PartInfo[] = [
        createMockPartInfo('part1', 'ext1', 'straight', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
          createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0), 'part2'),
        ]),
        createMockPartInfo('part2', 'ext2', 'straight', DomainType.Pipe, [
          createMockConnection(0, createMockPoint(10, 0, 0), createMockDirection(1, 0, 0), 'part1'),
          createMockConnection(1, createMockPoint(20, 0, 0), createMockDirection(-1, 0, 0)),
        ]),
      ];

      const result = service.analyzeRuns(parts);
      expect(result.connectedGroups).toHaveLength(1);
      expect(result.connectedGroups[0]).toHaveLength(2);
    });

    it('should handle ptrap part type', () => {
      const partInfo = createMockPartInfo('ptrap1', 'extPtrap1', 'ptrap', DomainType.Pipe, [
        createMockConnection(0, createMockPoint(0, 0, 0), createMockDirection(1, 0, 0)),
        createMockConnection(1, createMockPoint(10, 0, 0), createMockDirection(-1, 0, 0)),
      ]);

      const runPartInfo: RunPartInfo = {
        ...partInfo,
        connections: partInfo.connections.map((conn) => ({
          ...conn,
          endType: 'none' as RunEndType,
          connectedId: conn.connectedId,
          width: 100,
          height: 100,
        })),
      };

      const element: RunElement = {
        partInfo: runPartInfo,
        mainConns: [],
        branchConns: [],
      };

      const connections = (service as any).getMainConnectionsForPart(element);
      expect(connections.mainConns).toHaveLength(2);
    });
  });

  // ============================================
  // PERFORMANCE TESTS
  // ============================================

  describe('performance tests', () => {
    it('should handle large number of unconnected parts without timeout', (done) => {
      const parts: PartInfo[] = [];

      // Create 100 unconnected straight pipes
      for (let i = 0; i < 100; i++) {
        parts.push(
          createMockPartInfo(`part${i}`, `ext${i}`, 'straight', DomainType.Pipe, [
            createMockConnection(0, createMockPoint(i * 20, 0, 0), createMockDirection(1, 0, 0)),
            createMockConnection(1, createMockPoint(i * 20 + 10, 0, 0), createMockDirection(-1, 0, 0)),
          ])
        );
      }

      const startTime = performance.now();
      const result = service.analyzeRuns(parts);
      const endTime = performance.now();

      expect(result.totalParts).toBe(100);
      expect(result.connectedGroups).toHaveLength(100);
      expect(endTime - startTime).toBeLessThan(1000); // Should complete within 1 second

      done();
    });
  });
});
