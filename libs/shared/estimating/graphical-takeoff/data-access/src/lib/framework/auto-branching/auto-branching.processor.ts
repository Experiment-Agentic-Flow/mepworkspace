import { Injectable } from '@angular/core';
import { Point } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

@Injectable({
  providedIn: 'root',
})
export class AutoBranchingProcessor {
  generateRoutesPerStartPoints(
    startPointsCoords: Point[],
    endpointCoords: Point,
    pathways: { id: string; points: Point[] }[],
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
          pathway.points,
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
    pathwayPoints: Point[],
    endpointCoords: Point,
    avoidanceAreas: Point[][]
  ) {
    const closestPointToStart = this.getClosestPointOnPathway(startPointCoords, pathwayPoints);
    const closestPointToEnd = this.getClosestPointOnPathway(endpointCoords, pathwayPoints);
    const pointsInPathway = this.getPointsBetween(closestPointToStart, closestPointToEnd, pathwayPoints);

    const fromStartToClosestPoint = this.findOrthogonalPath(startPointCoords, closestPointToStart, avoidanceAreas);

    const fromClosestPointToEnd = this.findOrthogonalPath(closestPointToEnd, endpointCoords, avoidanceAreas);

    const pathwayRoute = [...fromStartToClosestPoint, ...pointsInPathway, ...fromClosestPointToEnd];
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

  /**
   * Finds the closest point on a pathway (a series of connected segments)
   * to a given starting point.
   *
   * @param startPoint The point to find the closest point to.
   * @param pathwayPoints An array of points defining the segments.
   * @returns The point (x, y) on the pathway closest to startPoint, or null if the pathway is empty.
   */
  private getClosestPointOnPathway(startPoint: Point, pathwayPoints: Point[]): Point | null {
    if (!pathwayPoints || pathwayPoints.length === 0) {
      return null; // No pathway, no closest point
    }

    // If there's only one point, that's the closest
    if (pathwayPoints.length === 1) {
      return pathwayPoints[0];
    }

    // Initialize with the closest point on the *first* segment
    let bestPoint = this.getClosestPointOnSegment(startPoint, pathwayPoints[0], pathwayPoints[1]);
    let minDistanceSq = this.distanceSquared(startPoint, bestPoint);

    // Iterate through the rest of the segments
    for (let i = 1; i < pathwayPoints.length - 1; i++) {
      const segStart = pathwayPoints[i];
      const segEnd = pathwayPoints[i + 1];

      const currentPoint = this.getClosestPointOnSegment(startPoint, segStart, segEnd);
      const currentDistanceSq = this.distanceSquared(startPoint, currentPoint);

      // If this segment's closest point is *closer* than our current best, update it
      if (currentDistanceSq < minDistanceSq) {
        minDistanceSq = currentDistanceSq;
        bestPoint = currentPoint;
      }
    }

    return bestPoint;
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

  /**
   * Gets all points along a pathway that fall between a start and end point,
   * respecting the order from start to end.
   *
   * @param startPoint The starting point on the pathway.
   * @param endPoint The ending point on the pathway.
   * @param polylinePoints The full array of points that defines the pathway.
   * @returns A new array of points representing the "trimmed" path,
   * ordered from startPoint to endPoint.
   */
  private getPointsBetween(startPoint: Point, endPoint: Point, pathwayPoints: Point[]): Point[] {
    const startIndex = this.findSegmentIndex(startPoint, pathwayPoints);
    const endIndex = this.findSegmentIndex(endPoint, pathwayPoints);

    const path: Point[] = [];

    if (startIndex === -1 || endIndex === -1) {
      console.error('Could not find start or end point on the polyline.');
      return [];
    }

    // If start and end are on the same segment, there are no
    // full vertices *between* them.
    if (startIndex === endIndex) {
      return [];
    }

    // Check if we need to traverse forward or backward
    if (startIndex < endIndex) {
      // --- Case 1: Traverse FORWARD ---
      // The internal path is (pathwayPoints[startIndex + 1], ..., pathwayPoints[endIndex])
      for (let i = startIndex + 1; i <= endIndex; i++) {
        path.push(pathwayPoints[i]);
      }
    } else {
      // --- Case 2: Traverse BACKWARD (startIndex > endIndex) ---
      // The internal path is (pathwayPoints[startIndex], ..., pathwayPoints[endIndex + 1])
      for (let i = startIndex; i > endIndex; i--) {
        path.push(pathwayPoints[i]);
      }
    }

    return path;
  }

  /**
   * Finds the index of the segment a point lies on.
   * @param point The point to check.
   * @param polylinePoints The array of points defining the segments.
   * @returns The index 'i' of the segment (from polylinePoints[i] to polylinePoints[i+1])
   * that the point lies on, or -1 if not found.
   */
  private findSegmentIndex(point: Point, polylinePoints: Point[]): number {
    for (let i = 0; i < polylinePoints.length - 1; i++) {
      const b = polylinePoints[i]; // Segment start
      const c = polylinePoints[i + 1]; // Segment end

      // --- 1. Check if the point is on the segment's infinite line ---
      const bc_x = c.x - b.x;
      const bc_y = c.y - b.y;
      const ba_x = point.x - b.x;
      const ba_y = point.y - b.y;

      const lengthSquared = bc_x * bc_x + bc_y * bc_y;

      // Handle segment being just a point
      if (lengthSquared === 0) {
        if (this.distanceSquared(point, b) < this.EPSILON_SQ) {
          return i;
        }
        continue;
      }

      // Project 'point' onto the line
      const dotProduct = ba_x * bc_x + ba_y * bc_y;
      const t = dotProduct / lengthSquared;

      // --- 2. Check if the projection is *on the segment* (0 <= t <= 1) ---
      // We use epsilon for a small margin of error
      if (t < -this.EPSILON || t > 1 + this.EPSILON) {
        continue; // Projection is outside the segment
      }

      // --- 3. Check if the point is *actually on* the line (not just close) ---
      // Find the projected point P
      const p_x = b.x + t * bc_x;
      const p_y = b.y + t * bc_y;

      // Check if the distance from the original point to the projected point is (almost) zero
      if (this.distanceSquared(point, { x: p_x, y: p_y }) < this.EPSILON_SQ) {
        return i; // Found it!
      }
    }
    return -1; // Point was not found on any segment
  }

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

    // Create a "search grid" by adding potential "bend" points.
    // For every pair of base nodes (p, q), we add (p.x, q.y) and (q.x, p.y).
    // This creates a grid of all horizontal and vertical lines that pass
    // through our base nodes, and their intersections are our potential turning points.
    const extraNodes: Point[] = [];
    for (let i = 0; i < baseNodes.length; i++) {
      for (let j = i + 1; j < baseNodes.length; j++) {
        const p = baseNodes[i];
        const q = baseNodes[j];
        extraNodes.push({ x: p.x, y: q.y });
        extraNodes.push({ x: q.x, y: p.y });
      }
    }

    // Combine all nodes into one list and create a quick lookup map.
    const allNodes = [...baseNodes, ...extraNodes];
    const keyToPoint = new Map(allNodes.map((n) => [this.pointKey(n), n]));

    // --- 2. Build Graph Edges (Adjacency List) ---

    // The graph's edges will be stored in a Map.
    // Key: string (from node's key)
    // Value: Array of { to: string (to node's key), dist: number }
    const edges = new Map<string, { to: string; dist: number }[]>();

    for (const n1 of allNodes) {
      for (const n2 of allNodes) {
        if (n1 === n2) continue; // Skip self

        // We only care about rectilinear paths.
        // An edge can ONLY exist if nodes are aligned horizontally or vertically.
        if (n1.x !== n2.x && n1.y !== n2.y) {
          continue;
        }

        // Check if the straight line between n1 and n2 is blocked by any obstacle.
        if (!this.blocksAnyPolygon(n1, n2, avoidanceAreas)) {
          // It's a valid, unblocked, rectilinear edge.
          // The distance is the Manhattan distance (which for aligned points
          // is just the simple length).
          const edgeDistance = Math.abs(n1.x - n2.x) + Math.abs(n1.y - n2.y);
          const k1 = this.pointKey(n1);
          const k2 = this.pointKey(n2);

          if (!edges.has(k1)) {
            edges.set(k1, []);
          }
          edges.get(k1)!.push({ to: k2, dist: edgeDistance });
        }
      }
    }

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
    const startKey = this.pointKey(a);
    const endKey = this.pointKey(b);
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
