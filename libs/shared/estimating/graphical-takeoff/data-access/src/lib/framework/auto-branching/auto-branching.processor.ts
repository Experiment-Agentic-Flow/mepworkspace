import { inject, Injectable, NgZone } from '@angular/core';
import { Point } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import init, { findOrthogonalPath } from '@hcworkspace/shared/estimating/graphical-takeoff/wasm';
import { Logger } from '@hcworkspace/shared/utilities/logger';

@Injectable({
  providedIn: 'root',
})
export class AutoBranchingProcessor {
  private readonly logger = inject(Logger);
  private readonly ngZone = inject(NgZone);

  async generateRoutesPerStartPoints(
    startPointsCoords: Point[],
    endpointCoords: Point,
    pathways: { id: string; segments: { start: Point; end: Point }[] }[],
    avoidanceAreas: Point[][]
  ) {
    await init({ module_or_path: '/assets/estimation/sgto_bg.wasm' });

    const beforeTimestamp = performance.now();

    const routesPerStartPoint: {
      pathwayId: string;
      points: Point[];
      length: number;
      startPointCoords: Point;
      distanceToPathway: number;
    }[][] = [];

    const pathwayData = pathways.map((pathway) => {
      const closestEnd = this.getClosestPointOnPathwaySegments(endpointCoords, pathway.segments);
      const fromClosestPointToEnd = this.findOrthogonalPath(closestEnd.point, endpointCoords, avoidanceAreas);
      return {
        ...pathway,
        closestEnd,
        fromClosestPointToEnd,
      };
    });

    startPointsCoords.forEach((startPointCoords) => {
      const pathwayRoutes: {
        pathwayId: string;
        points: Point[];
        length: number;
        startPointCoords: Point;
        distanceToPathway: number;
      }[] = [];
      pathwayData.forEach((pathway) => {
        const { path, distance, distanceToPathway } = this.getPathwayRoutesAndDistances(
          startPointCoords,
          pathway.segments,
          pathway.closestEnd,
          pathway.fromClosestPointToEnd,
          avoidanceAreas
        );
        pathwayRoutes.push({
          pathwayId: pathway.id,
          points: path,
          length: distance,
          startPointCoords,
          distanceToPathway,
        });
      });

      const orthogonalFromStartToEnd = this.findOrthogonalPath(startPointCoords, endpointCoords, avoidanceAreas);

      routesPerStartPoint.push([
        ...pathwayRoutes,
        {
          pathwayId: undefined,
          points: orthogonalFromStartToEnd,
          length: this.getPathDistance(orthogonalFromStartToEnd),
          startPointCoords,
          distanceToPathway: undefined,
        },
      ]);
    });

    this.ngZone.runOutsideAngular(() => {
      const durationMs = Math.ceil(performance.now() - beforeTimestamp);
      setTimeout(() => {
        const perceivedDurationMs = Math.ceil(performance.now() - beforeTimestamp);
        this.logger.track('autoBranchingGenerate', {
          startPointCount: startPointsCoords.length,
          pathwayCount: pathways.length,
          avoidanceAreaCount: avoidanceAreas.length,
          durationMs,
          perceivedDurationMs,
        });
      }, 1);
    });

    return {
      allRoutes: routesPerStartPoint,
      smallestDistanceRoutes: this.getSmallestDistanceRoutes(routesPerStartPoint, endpointCoords),
    };
  }

  private getSmallestDistanceRoutes(
    allRoutes: {
      pathwayId: string;
      points: Point[];
      length: number;
      startPointCoords: Point;
      distanceToPathway: number;
    }[][],
    endpointCoords: Point
  ) {
    return allRoutes.map((routesPerStartPoint) => {
      const orthogonalRoute = routesPerStartPoint.find((route) => !route.pathwayId);
      const startPoint = routesPerStartPoint[0].startPointCoords;
      const distance = this.getDistanceBetweenPoints(startPoint, endpointCoords);

      const bestPathwayRoute = routesPerStartPoint
        .filter((route) => route.pathwayId)
        .reduce((best, current) => {
          if (!best || current.distanceToPathway < best.distanceToPathway) {
            return current;
          }
          return best;
        }, null);

      // If a pathway is closer to the start than the endpoint, use the pathway
      if (bestPathwayRoute && bestPathwayRoute.distanceToPathway < distance) {
        return bestPathwayRoute;
      }

      // Otherwise, use the direct route
      return orthogonalRoute;
    });
  }

  private getPathwayRoutesAndDistances(
    startPointCoords: Point,
    pathwaySegments: { start: Point; end: Point }[],
    closestEnd: { point: Point | null; segmentIndex: number },
    fromClosestPointToEnd: Point[],
    avoidanceAreas: Point[][]
  ) {
    const closestStart = this.getClosestPointOnPathwaySegments(startPointCoords, pathwaySegments);
    const closestPointToStart = closestStart.point;
    const closestPointToEnd = closestEnd.point;
    if (!closestPointToStart || !closestPointToEnd) {
      return {
        path: [],
        distance: Infinity,
        distanceToPathway: Infinity,
      };
    }

    const sameSegment = closestStart.segmentIndex >= 0 && closestStart.segmentIndex === closestEnd.segmentIndex;
    const samePoint = this.distanceSquared(closestPointToStart, closestPointToEnd) <= this.EPSILON_SQ;
    const pathwayPath = samePoint
      ? [closestPointToStart]
      : sameSegment
        ? this.buildSameSegmentPath(closestPointToStart, closestPointToEnd)
        : this.findShortestPathOnPathwaySegments(pathwaySegments, closestStart, closestEnd);
    if (!samePoint && !sameSegment && pathwayPath.length < 2) {
      return {
        path: [],
        distance: Infinity,
        distanceToPathway: Infinity,
      };
    }

    const fromStartToClosestPoint = this.findOrthogonalPath(startPointCoords, closestPointToStart, avoidanceAreas);

    const pathwayRoute = [...fromStartToClosestPoint, ...pathwayPath.slice(1), ...fromClosestPointToEnd.slice(1)];
    const pathwayRouteDistance = this.getPathDistance(pathwayRoute);

    return {
      path: pathwayRoute,
      distance: pathwayRouteDistance,
      distanceToPathway: this.getPathDistance(fromStartToClosestPoint),
    };
  }

  private getPathDistance(path: Point[]): number {
    let distance = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const p1 = path[i];
      const p2 = path[i + 1];
      distance += this.getDistanceBetweenPoints(p1, p2);
    }
    return distance;
  }

  private getDistanceBetweenPoints(p1: Point, p2: Point): number {
    return Math.hypot(p2.x - p1.x, p2.y - p1.y);
  }

  private findShortestPathOnPathwaySegments(
    pathwaySegments: { start: Point; end: Point }[],
    startInfo: { point: Point | null; segmentIndex: number },
    endInfo: { point: Point | null; segmentIndex: number }
  ): Point[] {
    if (pathwaySegments.length === 0 || !startInfo.point || !endInfo.point) {
      return [];
    }

    const keyToPoint = new Map<string, Point>();
    const edges = new Map<string, { to: string; dist: number }[]>();
    const normalizedPoints: Point[] = [];
    const normalize = (point: Point) => this.normalizePathwayPoint(point, normalizedPoints);
    const normalizeEndpoint = (point: Point) => this.normalizeEndpointPoint(point, normalizedPoints);
    const segmentPoints = pathwaySegments.map((segment) => [
      normalizeEndpoint(segment.start),
      normalizeEndpoint(segment.end),
    ]);

    for (let i = 0; i < pathwaySegments.length; i++) {
      for (let j = i + 1; j < pathwaySegments.length; j++) {
        const intersections = this.getSegmentIntersectionPoints(
          pathwaySegments[i].start,
          pathwaySegments[i].end,
          pathwaySegments[j].start,
          pathwaySegments[j].end
        );
        intersections.forEach((intersection) => {
          const normalizedIntersection = normalize(intersection);
          segmentPoints[i].push(normalizedIntersection);
          segmentPoints[j].push(normalizedIntersection);
        });

        const a = pathwaySegments[i].start;
        const b = pathwaySegments[i].end;
        const c = pathwaySegments[j].start;
        const d = pathwaySegments[j].end;

        this.attachEndpointIfCloseToSegment(a, c, d, segmentPoints[i], segmentPoints[j], normalize, normalizeEndpoint);
        this.attachEndpointIfCloseToSegment(b, c, d, segmentPoints[i], segmentPoints[j], normalize, normalizeEndpoint);
        this.attachEndpointIfCloseToSegment(c, a, b, segmentPoints[j], segmentPoints[i], normalize, normalizeEndpoint);
        this.attachEndpointIfCloseToSegment(d, a, b, segmentPoints[j], segmentPoints[i], normalize, normalizeEndpoint);

        this.attachEndpointsIfClose(a, c, segmentPoints[i], segmentPoints[j], normalizeEndpoint);
        this.attachEndpointsIfClose(a, d, segmentPoints[i], segmentPoints[j], normalizeEndpoint);
        this.attachEndpointsIfClose(b, c, segmentPoints[i], segmentPoints[j], normalizeEndpoint);
        this.attachEndpointsIfClose(b, d, segmentPoints[i], segmentPoints[j], normalizeEndpoint);
      }
    }

    const normalizedStart = normalize(startInfo.point);
    const normalizedEnd = normalize(endInfo.point);

    keyToPoint.set(this.pointKey(normalizedStart), normalizedStart);
    keyToPoint.set(this.pointKey(normalizedEnd), normalizedEnd);
    if (!edges.has(this.pointKey(normalizedStart))) {
      edges.set(this.pointKey(normalizedStart), []);
    }
    if (!edges.has(this.pointKey(normalizedEnd))) {
      edges.set(this.pointKey(normalizedEnd), []);
    }

    this.addPointOnSegmentPoints({ point: normalizedStart, segmentIndex: startInfo.segmentIndex }, segmentPoints);
    this.addPointOnSegmentPoints({ point: normalizedEnd, segmentIndex: endInfo.segmentIndex }, segmentPoints);

    const addEdge = (p: Point, q: Point) => {
      const k1 = this.pointKey(p);
      const k2 = this.pointKey(q);
      keyToPoint.set(k1, p);
      keyToPoint.set(k2, q);
      const dist = this.getDistanceBetweenPoints(p, q);
      if (!edges.has(k1)) {
        edges.set(k1, []);
      }
      if (!edges.has(k2)) {
        edges.set(k2, []);
      }
      edges.get(k1)!.push({ to: k2, dist });
      edges.get(k2)!.push({ to: k1, dist });
    };

    segmentPoints.forEach((points, index) => {
      const segment = pathwaySegments[index];
      const startPoint = normalizeEndpoint(segment.start);
      const endPoint = normalizeEndpoint(segment.end);
      const dx = endPoint.x - startPoint.x;
      const dy = endPoint.y - startPoint.y;
      const lenSq = dx * dx + dy * dy;

      const uniquePoints = new Map<string, Point>();
      points.forEach((point) => uniquePoints.set(this.pointKey(point), point));
      const ordered = Array.from(uniquePoints.values()).sort((a, b) => {
        if (lenSq < this.EPSILON) {
          return 0;
        }
        const ta = ((a.x - startPoint.x) * dx + (a.y - startPoint.y) * dy) / lenSq;
        const tb = ((b.x - startPoint.x) * dx + (b.y - startPoint.y) * dy) / lenSq;
        return ta - tb;
      });

      for (let i = 0; i < ordered.length - 1; i++) {
        addEdge(ordered[i], ordered[i + 1]);
      }
    });

    const startKey = this.pointKey(normalizedStart);
    const endKey = this.pointKey(normalizedEnd);

    const path = this.runDijkstra(keyToPoint, edges, startKey, endKey);

    return path;
  }

  private addPointOnSegmentPoints(info: { point: Point | null; segmentIndex: number }, segmentPoints: Point[][]) {
    if (!info.point || info.segmentIndex < 0 || info.segmentIndex >= segmentPoints.length) {
      return;
    }

    segmentPoints[info.segmentIndex].push(info.point);
  }

  private normalizePathwayPoint(point: Point, knownPoints: Point[]): Point {
    for (const existing of knownPoints) {
      if (this.distanceSquared(point, existing) <= this.PATHWAY_SNAP_EPS_SQ) {
        return existing;
      }
    }

    knownPoints.push(point);
    return point;
  }

  private normalizeEndpointPoint(point: Point, knownPoints: Point[]): Point {
    for (const existing of knownPoints) {
      if (this.distanceSquared(point, existing) <= this.ENDPOINT_SNAP_EPS_SQ) {
        return existing;
      }
    }

    knownPoints.push(point);
    return point;
  }

  private getSegmentIntersectionPoints(a: Point, b: Point, c: Point, d: Point): Point[] {
    const r = { x: b.x - a.x, y: b.y - a.y };
    const s = { x: d.x - c.x, y: d.y - c.y };
    const rxs = r.x * s.y - r.y * s.x;
    const qpx = c.x - a.x;
    const qpy = c.y - a.y;

    if (Math.abs(rxs) < this.EPSILON) {
      if (Math.abs(qpx * r.y - qpy * r.x) >= this.EPSILON) {
        return [];
      }

      const points: Point[] = [];
      if (this.onSegment(a, c, b)) points.push(c);
      if (this.onSegment(a, d, b)) points.push(d);
      if (this.onSegment(c, a, d)) points.push(a);
      if (this.onSegment(c, b, d)) points.push(b);

      return points;
    }

    const t = (qpx * s.y - qpy * s.x) / rxs;
    const u = (qpx * r.y - qpy * r.x) / rxs;

    if (t < -this.EPSILON || t > 1 + this.EPSILON || u < -this.EPSILON || u > 1 + this.EPSILON) {
      return [];
    }

    return [
      {
        x: a.x + t * r.x,
        y: a.y + t * r.y,
      },
    ];
  }

  private attachEndpointIfCloseToSegment(
    endpoint: Point,
    segStart: Point,
    segEnd: Point,
    endpointSegmentPoints: Point[],
    otherSegmentPoints: Point[],
    normalize: (point: Point) => Point,
    normalizeEndpoint: (point: Point) => Point
  ) {
    const dx = segEnd.x - segStart.x;
    const dy = segEnd.y - segStart.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < this.EPSILON_SQ) {
      return;
    }

    const tRaw = ((endpoint.x - segStart.x) * dx + (endpoint.y - segStart.y) * dy) / lenSq;
    if (tRaw < 0 || tRaw > 1) {
      return;
    }

    const closest = {
      x: segStart.x + tRaw * dx,
      y: segStart.y + tRaw * dy,
    };

    if (this.distanceSquared(endpoint, closest) > this.ENDPOINT_SNAP_EPS_SQ) {
      return;
    }

    if (tRaw < 0.05 || tRaw > 0.95) {
      const endpointTarget = tRaw < 0.5 ? segStart : segEnd;
      if (this.distanceSquared(endpoint, endpointTarget) > this.ENDPOINT_SNAP_EPS_SQ) {
        return;
      }
      const normalized = normalizeEndpoint(endpointTarget);
      endpointSegmentPoints.push(normalized);
      otherSegmentPoints.push(normalized);
      return;
    }

    const normalized = normalize(closest);
    endpointSegmentPoints.push(normalized);
    otherSegmentPoints.push(normalized);
  }

  private attachEndpointsIfClose(
    endpointA: Point,
    endpointB: Point,
    segmentPointsA: Point[],
    segmentPointsB: Point[],
    normalizeEndpoint: (point: Point) => Point
  ) {
    if (this.distanceSquared(endpointA, endpointB) > this.ENDPOINT_SNAP_EPS_SQ) {
      return;
    }

    const normalizedA = normalizeEndpoint(endpointA);
    const normalizedB = normalizeEndpoint(endpointB);

    segmentPointsA.push(normalizedA, normalizedB);
    segmentPointsB.push(normalizedA, normalizedB);
  }

  private getClosestPointOnPathwaySegments(
    target: Point,
    segments: { start: Point; end: Point }[]
  ): { point: Point | null; segmentIndex: number } {
    if (!segments || segments.length === 0) {
      return { point: null, segmentIndex: -1 };
    }

    let closestPoint: Point | null = null;
    let closestSegmentIndex = -1;
    let minDistanceSq = Infinity;

    segments.forEach((segment, index) => {
      const candidate = this.getClosestPointOnSegment(target, segment.start, segment.end);
      const distanceSq = this.distanceSquared(target, candidate);
      if (distanceSq < minDistanceSq) {
        minDistanceSq = distanceSq;
        closestPoint = candidate;
        closestSegmentIndex = index;
      }
    });

    return { point: closestPoint, segmentIndex: closestSegmentIndex };
  }

  private buildSameSegmentPath(startPoint: Point, endPoint: Point): Point[] {
    if (this.distanceSquared(startPoint, endPoint) <= this.EPSILON_SQ) {
      return [startPoint];
    }

    return [startPoint, endPoint];
  }

  private runDijkstra(
    keyToPoint: Map<string, Point>,
    edges: Map<string, { to: string; dist: number }[]>,
    startKey: string,
    endKey: string
  ): Point[] {
    const dist = new Map<string, number>();
    const prev = new Map<string, string | null>();
    const visited = new Set<string>();

    type HeapItem = { key: string; priority: number };
    const heap: HeapItem[] = [];

    const heapSwap = (i: number, j: number) => {
      const temp = heap[i];
      heap[i] = heap[j];
      heap[j] = temp;
    };

    const heapPush = (item: HeapItem) => {
      heap.push(item);
      let index = heap.length - 1;
      while (index > 0) {
        const parentIndex = Math.floor((index - 1) / 2);
        if (heap[parentIndex].priority <= heap[index].priority) {
          break;
        }
        heapSwap(parentIndex, index);
        index = parentIndex;
      }
    };

    const heapPop = (): HeapItem | undefined => {
      if (heap.length === 0) {
        return undefined;
      }
      const root = heap[0];
      const last = heap.pop()!;
      if (heap.length > 0) {
        heap[0] = last;
        let index = 0;
        const length = heap.length;
        while (true) {
          const left = index * 2 + 1;
          const right = left + 1;
          let smallest = index;
          if (left < length && heap[left].priority < heap[smallest].priority) {
            smallest = left;
          }
          if (right < length && heap[right].priority < heap[smallest].priority) {
            smallest = right;
          }
          if (smallest === index) {
            break;
          }
          heapSwap(index, smallest);
          index = smallest;
        }
      }
      return root;
    };

    for (const k of keyToPoint.keys()) {
      dist.set(k, Infinity);
      prev.set(k, null);
    }

    dist.set(startKey, 0);
    heapPush({ key: startKey, priority: 0 });

    while (heap.length > 0) {
      const current = heapPop();
      if (!current) {
        break;
      }
      const u = current.key;
      if (visited.has(u)) {
        continue;
      }
      visited.add(u);
      if (u === endKey) {
        break;
      }

      for (const { to, dist: edgeDistance } of edges.get(u) || []) {
        if (visited.has(to)) continue;
        const altPathDist = dist.get(u)! + edgeDistance;
        if (altPathDist < dist.get(to)!) {
          dist.set(to, altPathDist);
          prev.set(to, u);
          heapPush({ key: to, priority: altPathDist });
        }
      }
    }

    const path: Point[] = [];
    let u: string | null = endKey;

    while (u) {
      const point = keyToPoint.get(u);
      if (!point) {
        break;
      }
      path.unshift(point);
      u = prev.get(u) || null;
    }

    if (path.length === 0 || this.pointKey(path[0]) !== startKey) {
      return [];
    }

    return path;
  }

  /**
   * Finds the closest point on a single line segment (from b to c) to a given point (a).
   * @param a The point to find the closest point to.
   * @param b The start point of the line segment.
   * @param c The end point of the line segment.
   * @returns The closest point on the segment [b, c] to point a.
   */
  private getClosestPointOnSegment(a: Point, b: Point, c: Point): Point {
    // Vector from B to C
    const bc_x = c.x - b.x;
    const bc_y = c.y - b.y;

    // Vector from B to A
    const ba_x = a.x - b.x;
    const ba_y = a.y - b.y;

    // Calculate the squared length of the segment
    const lengthSquared = bc_x * bc_x + bc_y * bc_y;

    // If the segment is just a point, return that point
    if (lengthSquared === 0) {
      return b;
    }

    // Calculate the projection parameter 't'
    // t = (BA · BC) / |BC|^2
    const dotProduct = ba_x * bc_x + ba_y * bc_y;

    // Clamp 't' to be between 0 and 1
    // This is the key step to stay on the *segment*
    const t = Math.max(0, Math.min(1, dotProduct / lengthSquared));

    // Calculate the closest point P using the parameter t
    // P = B + t * (C - B)
    const closestPoint: Point = {
      x: b.x + t * bc_x,
      y: b.y + t * bc_y,
    };

    return closestPoint;
  }

  // A very small number to handle floating-point inaccuracies
  readonly EPSILON = 1e-9;
  readonly EPSILON_SQ = this.EPSILON * this.EPSILON;
  readonly PATHWAY_SNAP_EPS = 8;
  readonly PATHWAY_SNAP_EPS_SQ = this.PATHWAY_SNAP_EPS * this.PATHWAY_SNAP_EPS;
  readonly ENDPOINT_SNAP_EPS = 20;
  readonly ENDPOINT_SNAP_EPS_SQ = this.ENDPOINT_SNAP_EPS * this.ENDPOINT_SNAP_EPS;

  /**
   * Calculates the squared distance between two points.
   * (Faster than regular distance, as it avoids Math.sqrt)
   */
  private distanceSquared(p1: Point, p2: Point): number {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    return dx * dx + dy * dy;
  }

  /**
   * Finds a rectilinear (90-degree turns only) path from point 'a' to point 'b',
   * avoiding a list of rectangular avoidance areas.
   *
   * @param a The starting point.
   * @param b The destination point.
   * @param avoidanceAreas An array of rectangles to navigate around.
   * @returns An array of points representing the path from 'a' to 'b'.
   */
  private findOrthogonalPath(a: Point, b: Point, avoidanceAreas: Point[][]): Point[] {
    try {
      const avoidanceAreasFlat: number[] = [];
      for (const area of avoidanceAreas) {
        for (const pt of area) {
          avoidanceAreasFlat.push(pt.x, pt.y);
        }
      }

      const avoidanceAreasLengths = avoidanceAreas.map((area) => area.length);

      const result = findOrthogonalPath(
        a.x,
        a.y,
        b.x,
        b.y,
        Float32Array.from(avoidanceAreasFlat),
        Int32Array.from(avoidanceAreasLengths)
      );

      const resultPoints: Point[] = [];
      for (let i = 0; i < result.length; i += 2) {
        resultPoints.push({ x: result[i], y: result[i + 1] });
      }
      return resultPoints;
    } catch (error) {
      this.logger.error('Error in findOrthogonalPath:', error);
      return [a, b];
    }
  }

  /**
   * Creates a unique string key for a point object.
   * Used for Map keys.
   */
  private pointKey(p: Point): string {
    return `${p.x},${p.y}`;
  }

  /**
   * HELPER: Checks if point q lies on line segment 'pr' (with tolerance).
   */
  private onSegment(p: Point, q: Point, r: Point): boolean {
    return (
      q.x <= Math.max(p.x, r.x) + this.EPSILON &&
      q.x >= Math.min(p.x, r.x) - this.EPSILON &&
      q.y <= Math.max(p.y, r.y) + this.EPSILON &&
      q.y >= Math.min(p.y, r.y) - this.EPSILON
    );
  }
}
