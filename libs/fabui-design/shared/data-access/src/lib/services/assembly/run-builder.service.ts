/**
 * Run Builder Service
 *
 * Analyzes connected MEP elements and builds "runs" - connected sequences
 * of pipes, ducts, or conduits that can be grouped into assemblys.
 *
 * Adapted from Connect2Fab RunBuilderTool with improvements.
 */

import { Injectable } from '@angular/core';
import { AlgXYZ, XYZ } from '../../util/geometry';
import { BaseMath } from '../../util/geometry/base-math';
import {
  DomainType,
  PartConnection,
  PartInfo,
  PartType,
  ProfileType,
} from '../../models/assembly.model';

// ============================================
// TYPES
// ============================================

export type RunEndType = 'none' | 'end' | 'curve';

export interface RunConnection {
  index: number;
  point: XYZ;
  direction: XYZ;
  profileType: ProfileType;
  connectedId: string | undefined;
  endType: RunEndType;
  width: number;
  height: number;
}

export interface RunPartInfo {
  connections: RunConnection[];
  id: string;
  externalId: string;
  domain: DomainType;
  partType: PartType;
}

export interface RunConn {
  element: RunElement;
  connection: RunConnection;
  connected?: RunConn;
}

export interface RunElement {
  partInfo: RunPartInfo;
  mainConns: RunConn[];
  branchConns: RunConn[];
}

export interface RunBranch {
  firstElement: RunBranchElement;
}

export interface RunBranchElement {
  partInfo: RunPartInfo;
  connected: (RunBranchElement | RunBranch)[];
}

export interface StartedElement {
  element: RunElement;
  firstCon?: RunConn;
  priority: number;
}

/**
 * Result of run analysis
 */
export interface RunAnalysisResult {
  /** Groups of connected parts (each group is a potential assembly) */
  connectedGroups: PartInfo[][];
  /** Branch structure for complex analysis */
  branches: RunBranch[][];
  /** Total part count */
  totalParts: number;
}

// ============================================
// SERVICE
// ============================================

@Injectable({ providedIn: 'root' })
export class RunBuilderService {
  /**
   * Analyze parts and identify connected runs
   */
  analyzeRuns(parts: PartInfo[]): RunAnalysisResult {
    if (!parts || parts.length === 0) {
      return { connectedGroups: [], branches: [], totalParts: 0 };
    }

    // Convert to RunPartInfo format
    const runPartInfos = this.convertToRunPartInfos(parts);

    // Get runs
    const branches = this.getRuns(runPartInfos);

    // Extract connected groups
    const connectedGroups = this.extractConnectedGroups(runPartInfos);

    return {
      connectedGroups,
      branches,
      totalParts: parts.length,
    };
  }

  /**
   * Convert PartInfo to RunPartInfo
   */
  private convertToRunPartInfos(parts: PartInfo[]): RunPartInfo[] {
    return parts.map((part) => ({
      id: part.id,
      externalId: part.externalId,
      domain: part.domain,
      partType: part.partType,
      connections: part.connections.map((conn) => ({
        index: conn.index,
        point: conn.point,
        direction: conn.direction,
        profileType: conn.profileType,
        connectedId: conn.connectedId,
        endType: this.getEndType(conn),
        width: conn.width,
        height: conn.height,
      })),
    }));
  }

  /**
   * Determine the end type of a connection
   */
  private getEndType(conn: PartConnection): RunEndType {
    if (!conn.connectedId) {
      return 'end';
    }
    return 'none';
  }

  /**
   * Get all runs from part infos
   */
  getRuns(infos: RunPartInfo[]): RunBranch[][] {
    const result: RunBranch[][] = [];
    for (const elements of this.getElementsGroups(infos)) {
      result.push(this.getRun(elements));
    }
    return result;
  }

  /**
   * Group elements by connectivity
   */
  private getElementsGroups(partInfos: RunPartInfo[]): RunElement[][] {
    const result: RunElement[][] = [];
    const mapInfos = this.toMapInfos(partInfos);
    const allRunToolElements = this.getAllRunToolElements(partInfos, mapInfos);
    const mapElements = this.toMapElements(allRunToolElements);

    this.connectElements(allRunToolElements, mapElements);

    const bufElements = [...allRunToolElements];
    const count = 2000;
    let counter = 0;

    while (bufElements.length > 0 && counter < count) {
      const curRun = this.getElementsGroup(bufElements[0], bufElements);
      if (curRun.length > 0) {
        result.push(curRun);
      }
      counter++;
    }

    return result;
  }

  /**
   * Extract connected groups as PartInfo arrays
   */
  private extractConnectedGroups(partInfos: RunPartInfo[]): PartInfo[][] {
    const groups = this.getElementsGroups(partInfos);
    return groups.map((group) =>
      group.map((element) => ({
        id: element.partInfo.id,
        externalId: element.partInfo.externalId,
        domain: element.partInfo.domain,
        partType: element.partInfo.partType,
        connections: element.partInfo.connections.map((conn) => ({
          index: conn.index,
          point: conn.point,
          direction: conn.direction,
          profileType: conn.profileType,
          connectedId: conn.connectedId,
          width: conn.width,
          height: conn.height,
        })),
      }))
    );
  }

  /**
   * Get all run elements from part infos
   */
  private getAllRunToolElements(
    partInfos: RunPartInfo[],
    mapInfos: Map<string, RunPartInfo>
  ): RunElement[] {
    const result: RunElement[] = [];
    partInfos.forEach((info) => {
      const currentElement = this.getRunToolElement(info, mapInfos);
      if (currentElement) {
        result.push(currentElement);
      }
    });
    return result;
  }

  /**
   * Connect elements based on connection IDs
   */
  private connectElements(
    allRunToolElements: RunElement[],
    mapElements: Map<string, RunElement>
  ): void {
    for (const element of allRunToolElements) {
      const allConnections = [...element.mainConns, ...element.branchConns];
      allConnections.forEach((conn) => {
        this.connectConnection(conn, mapElements);
      });
    }
  }

  /**
   * Connect a single connection to its pair
   */
  private connectConnection(
    currentConn: RunConn,
    mapElements: Map<string, RunElement>
  ): void {
    if (
      !currentConn.connected &&
      currentConn.connection.connectedId &&
      mapElements.has(currentConn.connection.connectedId)
    ) {
      const connectedElement = mapElements.get(currentConn.connection.connectedId);

      if (connectedElement) {
        const conns = [...connectedElement.mainConns, ...connectedElement.branchConns];
        const connectedConn = conns.find(
          (t) => t.connection.connectedId === currentConn.element.partInfo.id
        );
        if (connectedConn) {
          currentConn.connected = connectedConn;
          connectedConn.connected = currentConn;
        }
      }
    }
  }

  /**
   * Get a group of connected elements starting from one element
   */
  private getElementsGroup(
    currentElement: RunElement,
    bufElements: RunElement[]
  ): RunElement[] {
    if (!currentElement) {
      return [];
    }

    const bufIndex = bufElements.indexOf(currentElement);
    if (bufIndex === -1) {
      return [];
    }

    bufElements.splice(bufIndex, 1);

    const result: RunElement[] = [currentElement];

    const conns = [...currentElement.mainConns, ...currentElement.branchConns];
    conns.forEach((conn) => {
      if (conn.connected) {
        const elements = this.getElementsGroup(conn.connected.element, bufElements);
        result.push(...elements);
      }
    });

    return result;
  }

  /**
   * Create a RunElement from a part info
   */
  private getRunToolElement(
    partInfo: RunPartInfo,
    mapInfos: Map<string, RunPartInfo>
  ): RunElement {
    const result: RunElement = {
      partInfo,
      mainConns: [],
      branchConns: [],
    };

    const conns = this.getConnections(result, mapInfos);
    result.mainConns.push(...conns.mainConns);
    result.branchConns.push(...conns.branchConns);

    return result;
  }

  /**
   * Get connections for an element based on its part type
   */
  private getConnections(
    toolElement: RunElement,
    mapInfos: Map<string, RunPartInfo>
  ): { mainConns: RunConn[]; branchConns: RunConn[] } {
    const partType = toolElement.partInfo.partType;

    switch (partType) {
      case 'cap':
        return this.getConnectionsForCap(toolElement);
      case 'straight':
      case 'transition':
      case 'union':
      case 'flange':
      case 'saddle':
        return this.getConnectionsForStraight(toolElement);
      case 'valve':
        return this.getConnectionsForValve(toolElement, mapInfos);
      case 'tee':
      case 'channelcabletraytee':
      case 'laddercabletraytee':
        return this.getConnectionsForTee(toolElement);
      case 'cross':
        return this.getConnectionsForCross(toolElement);
      case 'wye':
        return this.getConnectionsForWye(toolElement, mapInfos);
      case 'elbow':
      case 'channelcabletrayelbow':
      case 'laddercabletrayelbow':
        return this.getConnectionsForElbow(toolElement);
      case 'takeoff':
      case 'ptrap':
      case 'cabletray':
        return this.getMainConnectionsForPart(toolElement);
      default:
        return { mainConns: [], branchConns: [] };
    }
  }

  /**
   * Create RunConn objects from connections
   */
  private getRunToolConnections(
    toolElement: RunElement,
    connections: RunConnection[]
  ): RunConn[] {
    return connections.map((conn) => ({
      element: toolElement,
      connection: conn,
      connected: undefined,
    }));
  }

  private getMainConnectionsForPart(
    toolElement: RunElement
  ): { mainConns: RunConn[]; branchConns: RunConn[] } {
    return {
      mainConns: this.getRunToolConnections(
        toolElement,
        toolElement.partInfo.connections
      ),
      branchConns: [],
    };
  }

  private getConnectionsForStraight(
    toolElement: RunElement
  ): { mainConns: RunConn[]; branchConns: RunConn[] } {
    const mainConnections: RunConnection[] = [];
    const branchConnections: RunConnection[] = [];

    for (const conn of toolElement.partInfo.connections) {
      if (conn.endType === 'curve') {
        branchConnections.push(conn);
      } else {
        mainConnections.push(conn);
      }
    }

    return {
      mainConns: this.getRunToolConnections(toolElement, mainConnections),
      branchConns: this.getRunToolConnections(toolElement, branchConnections),
    };
  }

  private getConnectionsForElbow(
    toolElement: RunElement
  ): { mainConns: RunConn[]; branchConns: RunConn[] } {
    return this.getMainConnectionsForPart(toolElement);
  }

  private getConnectionsForCap(
    toolElement: RunElement
  ): { mainConns: RunConn[]; branchConns: RunConn[] } {
    return this.getMainConnectionsForPart(toolElement);
  }

  private getConnectionsForTee(
    toolElement: RunElement
  ): { mainConns: RunConn[]; branchConns: RunConn[] } {
    let mainConnections: RunConnection[] = [];
    let branchConnections: RunConnection[] = [];

    const conns = toolElement.partInfo.connections;
    if (conns.length < 3) {
      return { mainConns: [], branchConns: [] };
    }

    // Find parallel connections (main run) vs perpendicular (branch)
    if (AlgXYZ.isParallel(conns[0].direction, conns[1].direction)) {
      mainConnections = [conns[0], conns[1]];
      branchConnections = [conns[2]];
    } else if (AlgXYZ.isParallel(conns[0].direction, conns[2].direction)) {
      mainConnections = [conns[0], conns[2]];
      branchConnections = [conns[1]];
    } else if (AlgXYZ.isParallel(conns[1].direction, conns[2].direction)) {
      mainConnections = [conns[1], conns[2]];
      branchConnections = [conns[0]];
    }

    // Check if branch is larger than main (swap if so)
    if (branchConnections.length > 0 && mainConnections.length > 0) {
      const branchWidth = branchConnections[0].width;
      const branchHeight = branchConnections[0].height;

      if (
        BaseMath.isMore(branchWidth, mainConnections[0].width) ||
        BaseMath.isMore(branchHeight, mainConnections[0].height)
      ) {
        const temp = mainConnections;
        mainConnections = branchConnections;
        branchConnections = temp;
      }
    }

    return {
      mainConns: this.getRunToolConnections(toolElement, mainConnections),
      branchConns: this.getRunToolConnections(toolElement, branchConnections),
    };
  }

  private getConnectionsForWye(
    toolElement: RunElement,
    mapInfos: Map<string, RunPartInfo>
  ): { mainConns: RunConn[]; branchConns: RunConn[] } {
    const conns = toolElement.partInfo.connections;

    // If any two are parallel, treat like a tee
    if (
      AlgXYZ.isParallel(conns[0].direction, conns[1].direction) ||
      AlgXYZ.isParallel(conns[0].direction, conns[2].direction) ||
      AlgXYZ.isParallel(conns[1].direction, conns[2].direction)
    ) {
      return this.getConnectionsForTee(toolElement);
    }

    // Default: first two are main, third is branch
    return {
      mainConns: this.getRunToolConnections(toolElement, [conns[0], conns[1]]),
      branchConns: this.getRunToolConnections(toolElement, [conns[2]]),
    };
  }

  private getConnectionsForCross(
    toolElement: RunElement
  ): { mainConns: RunConn[]; branchConns: RunConn[] } {
    const mainConnections: RunConnection[] = [];
    const branchConnections: RunConnection[] = [];
    const conns = toolElement.partInfo.connections;

    if (conns.length < 4) {
      return { mainConns: [], branchConns: [] };
    }

    // Find parallel pairs
    if (AlgXYZ.isParallel(conns[0].direction, conns[1].direction)) {
      mainConnections.push(conns[0], conns[1]);
      branchConnections.push(conns[2], conns[3]);
    } else if (AlgXYZ.isParallel(conns[0].direction, conns[2].direction)) {
      mainConnections.push(conns[0], conns[2]);
      branchConnections.push(conns[1], conns[3]);
    } else if (AlgXYZ.isParallel(conns[0].direction, conns[3].direction)) {
      mainConnections.push(conns[0], conns[3]);
      branchConnections.push(conns[1], conns[2]);
    }

    return {
      mainConns: this.getRunToolConnections(toolElement, mainConnections),
      branchConns: this.getRunToolConnections(toolElement, branchConnections),
    };
  }

  private getConnectionsForValve(
    toolElement: RunElement,
    mapInfos: Map<string, RunPartInfo>
  ): { mainConns: RunConn[]; branchConns: RunConn[] } {
    const conns = toolElement.partInfo.connections;

    if (conns.length > 2) {
      return this.getConnectionsForTee(toolElement);
    }

    if (conns.length === 2) {
      if (AlgXYZ.isParallel(conns[0].direction, conns[1].direction)) {
        return this.getConnectionsForStraight(toolElement);
      } else {
        return this.getConnectionsForElbow(toolElement);
      }
    }

    return { mainConns: [], branchConns: [] };
  }

  /**
   * Build run branches from elements
   */
  private getRun(elements: RunElement[]): RunBranch[] {
    const buf = [...elements];
    const started = this.getStartedElements(buf);
    const result: RunBranch[] = [];

    const maxCount = 10000;
    let index = 0;

    while (buf.length > 0 && index < maxCount) {
      index++;
      const first = this.getFirstElement(started.startedElements, started.otherElements);
      if (!first) {
        break;
      }

      const brElement = this.getBranchElement(first.element, buf);
      if (brElement) {
        result.push({ firstElement: brElement });
      }

      started.otherElements = started.otherElements.filter((e) => buf.includes(e));
      started.startedElements = started.startedElements.filter((e) =>
        buf.includes(e.element)
      );
    }

    return result;
  }

  /**
   * Find starting elements for run building
   */
  private getStartedElements(elements: RunElement[]): {
    startedElements: StartedElement[];
    otherElements: RunElement[];
  } {
    const result: {
      startedElements: StartedElement[];
      otherElements: RunElement[];
    } = {
      startedElements: [],
      otherElements: [],
    };

    for (const element of elements) {
      const startedElement = this.getStartedElement(element);
      if (startedElement) {
        result.startedElements.push(startedElement);
      } else {
        result.otherElements.push(element);
      }
    }

    // Sort by priority
    result.startedElements.sort((a, b) => {
      if (a.priority !== b.priority) {
        return b.priority - a.priority;
      }
      // Secondary sort by connection size
      if (a.element.mainConns.length > 0 && b.element.mainConns.length > 0) {
        const widthDiff =
          b.element.mainConns[0].connection.width -
          a.element.mainConns[0].connection.width;
        if (!BaseMath.isZero(widthDiff)) {
          return widthDiff;
        }
      }
      return 0;
    });

    return result;
  }

  private getStartedElement(element: RunElement): StartedElement | undefined {
    // Check for open (unconnected) main connections
    const openConns = element.mainConns.filter((x) => !x.connected);
    if (openConns.length > 0) {
      return {
        element,
        firstCon: openConns[0],
        priority: 10,
      };
    }

    // Caps are always starting points
    if (element.partInfo.partType === 'cap') {
      return {
        element,
        firstCon: undefined,
        priority: 9,
      };
    }

    // Single-connection cable trays
    if (
      element.partInfo.partType === 'cabletray' &&
      element.partInfo.connections.length === 1
    ) {
      return {
        element,
        firstCon: undefined,
        priority: 9,
      };
    }

    return undefined;
  }

  private getFirstElement(
    started: StartedElement[],
    buf: RunElement[]
  ): StartedElement | undefined {
    if (started.length > 0) {
      return started.shift();
    }
    if (buf.length > 0) {
      const deleted = buf.shift()!;
      return {
        element: deleted,
        firstCon: deleted.mainConns.length > 0 ? deleted.mainConns[0] : undefined,
        priority: 10,
      };
    }
    return undefined;
  }

  private getBranchElement(
    element: RunElement,
    buf: RunElement[]
  ): RunBranchElement | undefined {
    const bufIndex = buf.indexOf(element);
    if (bufIndex === -1) {
      return undefined;
    }

    buf.splice(bufIndex, 1);

    const result: RunBranchElement = {
      partInfo: element.partInfo,
      connected: [],
    };

    // Follow main connections
    for (const conn of element.mainConns) {
      if (conn.connected) {
        const brElement = this.getBranchElement(conn.connected.element, buf);
        if (brElement) {
          result.connected.push(brElement);
        }
      }
    }

    // Add branches
    for (const conn of element.branchConns) {
      if (conn.connected) {
        const brElement = this.getBranchElement(conn.connected.element, buf);
        if (brElement) {
          result.connected.push({ firstElement: brElement });
        }
      }
    }

    return result;
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  private toMapInfos(partInfos: RunPartInfo[]): Map<string, RunPartInfo> {
    const result = new Map<string, RunPartInfo>();
    partInfos.forEach((info) => {
      if (!result.has(info.id)) {
        result.set(info.id, info);
      }
    });
    return result;
  }

  private toMapElements(elements: RunElement[]): Map<string, RunElement> {
    const result = new Map<string, RunElement>();
    elements.forEach((elem) => {
      if (!result.has(elem.partInfo.id)) {
        result.set(elem.partInfo.id, elem);
      }
    });
    return result;
  }
}

