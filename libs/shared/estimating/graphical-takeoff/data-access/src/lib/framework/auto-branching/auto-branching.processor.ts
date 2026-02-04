import { Injectable } from '@angular/core';
import { Point } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

@Injectable({
  providedIn: 'root',
})
export class AutoBranchingProcessor {
  generateRoutesPerStartPoints(
    startPointsCoords: Point[],
    endpointCoords: Point,
    pathways: { id: string; segments: { start: Point; end: Point }[] }[],
    avoidanceAreas: Point[][]
  ) {
    const routesPerStartPoint: {
      pathwayId: string;
      points: Point[];
      length: number;
      startPointCoords: Point;
      distanceToPathway: number;
    }[][] = [];

    startPointsCoords.forEach((startPointCoords) => {
      const pathwayRoutes: {
        pathwayId: string;
        points: Point[];
        length: number;
        startPointCoords: Point;
        distanceToPathway: number;
      }[] = [];
      pathways.forEach((pathway) => {
        const { path, distance, distanceToPathway } = this.getPathwayRoutesAndDistances(
          startPointCoords,
          pathway.segments,
          endpointCoords,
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
    endpointCoords: Point,
    avoidanceAreas: Point[][]
  ) {
    const closestStart = this.getClosestPointOnPathwaySegments(startPointCoords, pathwaySegments);
    const closestEnd = this.getClosestPointOnPathwaySegments(endpointCoords, pathwaySegments);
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

    const fromClosestPointToEnd = this.findOrthogonalPath(closestPointToEnd, endpointCoords, avoidanceAreas);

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
    // Get the "base" nodes: start, end, and the (inflated) corners of all obstacles.
    // These are the primary points of interest.
    const baseNodes = this.buildNodes(a, b, avoidanceAreas);

    // Create a compact "search grid" using unique X/Y coordinates from base nodes.
    const xs = Array.from(new Set(baseNodes.map((n) => n.x)));
    const ys = Array.from(new Set(baseNodes.map((n) => n.y)));
    const gridNodes: Point[] = [];
    xs.forEach((x) => {
      ys.forEach((y) => {
        gridNodes.push({ x, y });
      });
    });

    const startKey = this.pointKey(a);
    const endKey = this.pointKey(b);
    const filteredNodes = [...baseNodes, ...gridNodes].filter((node) => {
      const key = this.pointKey(node);
      if (key === startKey || key === endKey) {
        return true;
      }
      return !this.isPointInsideOrOnAnyPolygon(node, avoidanceAreas);
    });

    // Combine all nodes and deduplicate.
    const keyToPoint = new Map<string, Point>();
    filteredNodes.forEach((node) => {
      const key = this.pointKey(node);
      if (!keyToPoint.has(key)) {
        keyToPoint.set(key, node);
      }
    });

    // --- 2. Build Graph Edges (Adjacency List) ---

    // The graph's edges will be stored in a Map.
    // Key: string (from node's key)
    // Value: Array of { to: string (to node's key), dist: number }
    const edges = new Map<string, { to: string; dist: number }[]>();
    let edgeCount = 0;

    const addEdge = (p: Point, q: Point) => {
      if (this.blocksAnyPolygon(p, q, avoidanceAreas)) {
        return;
      }
      const k1 = this.pointKey(p);
      const k2 = this.pointKey(q);
      const dist = Math.abs(p.x - q.x) + Math.abs(p.y - q.y);
      if (!edges.has(k1)) {
        edges.set(k1, []);
      }
      if (!edges.has(k2)) {
        edges.set(k2, []);
      }
      edges.get(k1)!.push({ to: k2, dist });
      edges.get(k2)!.push({ to: k1, dist });
      edgeCount++;
    };

    const nodes = Array.from(keyToPoint.values());
    const nodesByX = new Map<number, Point[]>();
    const nodesByY = new Map<number, Point[]>();

    nodes.forEach((node) => {
      if (!nodesByX.has(node.x)) {
        nodesByX.set(node.x, []);
      }
      if (!nodesByY.has(node.y)) {
        nodesByY.set(node.y, []);
      }
      nodesByX.get(node.x)!.push(node);
      nodesByY.get(node.y)!.push(node);
    });

    nodesByX.forEach((list) => {
      list.sort((p, q) => p.y - q.y);
      for (let i = 0; i < list.length - 1; i++) {
        addEdge(list[i], list[i + 1]);
      }
    });

    nodesByY.forEach((list) => {
      list.sort((p, q) => p.x - q.x);
      for (let i = 0; i < list.length - 1; i++) {
        addEdge(list[i], list[i + 1]);
      }
    });

    // --- 3. Run Dijkstra's Shortest Path Algorithm ---

    // We now have a graph (allNodes, edges). We want the shortest path from 'a' to 'b'.
    const dist = new Map<string, number>(); // Shortest distance from 'a' to this node
    const prev = new Map<string, string | null>(); // Previous node in the shortest path
    const unvisited = new Set<string>(); // All nodes we haven't processed yet

    // Initialize all nodes
    for (const k of keyToPoint.keys()) {
      dist.set(k, Infinity);
      prev.set(k, null);
      unvisited.add(k);
    }

    // The distance from the start node 'a' to itself is 0.
    dist.set(startKey, 0);

    while (unvisited.size > 0) {
      // Find the unvisited node with the smallest known distance
      let u: string | null = null;
      let minKnownDist = Infinity;
      for (const k of unvisited) {
        const d = dist.get(k)!;
        if (d < minKnownDist) {
          minKnownDist = d;
          u = k;
        }
      }

      // If 'u' is null, it means the remaining nodes are unreachable.
      // If the min distance is Infinity, same thing.
      if (!u || minKnownDist === Infinity) {
        break;
      }

      // We've found the next node to process. Remove it from the unvisited set.
      unvisited.delete(u);

      // If we've reached our destination 'b', we can stop.
      if (u === endKey) {
        break;
      }

      // "Relax" all neighbors of 'u'
      for (const { to: v, dist: edgeDistance } of edges.get(u) || []) {
        if (!unvisited.has(v)) continue; // Skip if already visited

        // Calculate the distance to 'v' *through* 'u'
        const altPathDist = dist.get(u)! + edgeDistance;

        // If this alternate path is shorter than any we've found so far...
        if (altPathDist < dist.get(v)!) {
          // ...update the shortest distance and mark 'u' as the predecessor.
          dist.set(v, altPathDist);
          prev.set(v, u);
        }
      }
    }

    // --- 4. Reconstruct and Clean the Path ---

    const path: Point[] = [];
    let u: string | null = endKey;

    // Work backward from the destination 'b' using the 'prev' map.
    while (u) {
      path.unshift(keyToPoint.get(u)!); // Add to the *front* of the path array
      u = prev.get(u) || null;
    }

    // At this point, 'path' might be [a, p1, p2, b].
    // If a, p1, and p2 are all on the same line, p1 is redundant.
    // This optional cleanup step removes such redundant points.
    const cleanPath: Point[] = [];
    for (let i = 0; i < path.length; i++) {
      if (i > 0 && i < path.length - 1) {
        const p = path[i - 1]; // previous
        const q = path[i]; // current
        const r = path[i + 1]; // next

        // If p, q, and r are collinear (all share an x or all share a y),
        // then q is a redundant "bend" and can be skipped.
        const isCollinearX = p.x === q.x && q.x === r.x;
        const isCollinearY = p.y === q.y && q.y === r.y;

        if (isCollinearX || isCollinearY) {
          continue; // Skip adding 'q' to the clean path
        }
      }
      cleanPath.push(path[i]);
    }

    // --- 5. Format and Return the Result ---

    // If path[0] isn't 'a', it means no path was found.
    if (cleanPath.length === 0 || this.pointKey(cleanPath[0]) !== startKey) {
      return []; // No path found
    }

    // A path was found. Return it and its distance.
    return cleanPath;
  }

  /**
   * Builds the initial set of "base" nodes.
   * This includes the start, end, and "inflated" corners of all avoidance areas.
   */
  private buildNodes(startPoint: Point, endPoint: Point, avoidanceAreas: Point[][]): Point[] {
    // A margin is added to the avoidance rectangles to ensure the path
    // doesn't hug their edges exactly.
    const margin = 10;
    const nodes: Point[] = [startPoint, endPoint];

    // Iterate over each polygon avoidance area
    for (const area of avoidanceAreas) {
      if (!area.length) {
        continue; // Skip if this area has no points
      }

      // For each vertex in the polygon, add four "inflated" nodes
      // around it. This creates a "safety cloud" for the pathfinder.
      for (const v of area) {
        nodes.push(
          { x: v.x - margin, y: v.y - margin }, // Top-Left
          { x: v.x + margin, y: v.y - margin }, // Top-Right
          { x: v.x + margin, y: v.y + margin }, // Bottom-Right
          { x: v.x - margin, y: v.y + margin } // Bottom-Left
        );
      }
    }

    return nodes;
  }

  /**
   * Creates a unique string key for a point object.
   * Used for Map keys.
   */
  private pointKey(p: Point): string {
    return `${p.x},${p.y}`;
  }

  /**
   * Checks if a line segment between p1 and p2 is blocked by ANY avoidance polygon.
   * This is the function you will call from inside 'findPath'.
   */
  private blocksAnyPolygon(p1: Point, p2: Point, avoidanceAreas: Point[][]): boolean {
    // 1. Calculate the "shrunk" segment
    const v = { x: p2.x - p1.x, y: p2.y - p1.y };
    const len = Math.sqrt(v.x * v.x + v.y * v.y);

    // If the segment is just a point (or near-zero), it can't be blocked.
    if (len < this.EPSILON) {
      return false;
    }

    const uv = { x: v.x / len, y: v.y / len };

    // Create new endpoints "shrunk" inwards by EPSILON
    const p1_shrunk: Point = {
      x: p1.x + uv.x * this.EPSILON,
      y: p1.y + uv.y * this.EPSILON,
    };
    const p2_shrunk: Point = {
      x: p2.x - uv.x * this.EPSILON,
      y: p2.y - uv.y * this.EPSILON,
    };

    // 2. Check if this new "shrunk" segment intersects any polygon
    return avoidanceAreas.some((area) => this.polygonIntersectsSegment(p1_shrunk, p2_shrunk, area));
  }

  /**
   * Checks if a line segment (p1, p2) intersects with a polygon.
   */
  private polygonIntersectsSegment(p1: Point, p2: Point, area: Point[]): boolean {
    if (area.length < 3) {
      return false; // Not a valid polygon
    }

    // 1. Check if the segment's midpoint is inside the polygon.
    // This catches segments that are fully contained.
    const midPoint: Point = {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2,
    };
    if (this.isPointInPolygon(midPoint, area)) {
      return true;
    }

    // 2. Check if the "shrunk" segment crosses any of the polygon's edges.
    const n = area.length;
    for (let i = 0; i < n; i++) {
      const edgeStart = area[i];
      const edgeEnd = area[(i + 1) % n]; // Wrap around to the first point

      if (this.doSegmentsIntersect(p1, p2, edgeStart, edgeEnd)) {
        return true;
      }
    }

    return false;
  }

  private isPointInsideOrOnAnyPolygon(point: Point, areas: Point[][]): boolean {
    return areas.some((area) => this.isPointInsideOrOnPolygon(point, area));
  }

  private isPointInsideOrOnPolygon(point: Point, area: Point[]): boolean {
    if (this.isPointOnPolygonEdge(point, area)) {
      return true;
    }

    return this.isPointInPolygon(point, area);
  }

  private isPointOnPolygonEdge(point: Point, area: Point[]): boolean {
    const n = area.length;
    for (let i = 0; i < n; i++) {
      const edgeStart = area[i];
      const edgeEnd = area[(i + 1) % n];
      if (this.onSegment(edgeStart, point, edgeEnd)) {
        return true;
      }
    }
    return false;
  }

  /**
   * HELPER: Checks if a point is inside a polygon using the ray-casting algorithm.
   */
  private isPointInPolygon(point: Point, polygon: Point[]): boolean {
    let isInside = false;
    const n = polygon.length;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const vi = polygon[i];
      const vj = polygon[j];

      const intersect =
        vi.y > point.y !== vj.y > point.y && point.x < ((vj.x - vi.x) * (point.y - vi.y)) / (vj.y - vi.y) + vi.x;

      if (intersect) {
        isInside = !isInside;
      }
    }
    return isInside;
  }

  /**
   * HELPER: Checks if line segment 'p1q1' and 'p2q2' intersect.
   */
  private doSegmentsIntersect(p1: Point, q1: Point, p2: Point, q2: Point): boolean {
    const o1 = this.getOrientation(p1, q1, p2);
    const o2 = this.getOrientation(p1, q1, q2);
    const o3 = this.getOrientation(p2, q2, p1);
    const o4 = this.getOrientation(p2, q2, q1);

    // General case
    if (o1 !== o2 && o3 !== o4) {
      return true;
    }

    // Special Cases (collinear)
    if (o1 === 0 && this.onSegment(p1, p2, q1)) return true;
    if (o2 === 0 && this.onSegment(p1, q2, q1)) return true;
    if (o3 === 0 && this.onSegment(p2, p1, q2)) return true;
    if (o4 === 0 && this.onSegment(p2, q1, q2)) return true;

    return false;
  }

  /**
   * HELPER: Finds orientation of ordered triplet (p, q, r).
   * 0 -> Collinear, 1 -> Clockwise, 2 -> Counterclockwise
   */
  private getOrientation(p: Point, q: Point, r: Point): number {
    const val = (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
    if (Math.abs(val) < this.EPSILON) return 0; // Collinear
    return val > 0 ? 1 : 2; // Clockwise or Counterclockwise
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
