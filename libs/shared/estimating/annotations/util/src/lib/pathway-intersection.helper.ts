import { Injectable } from '@angular/core';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
} from '@hcworkspace/shared/estimating/annotations/model';

@Injectable({ providedIn: 'root' })
export class PathwayIntersectionHelper {
  public getMeasurementsFollowingPathway(
    annotationGroups: AnnotationGroup[],
    pathwayGroup: AnnotationGroup
  ): AnnotationGroup[] {
    if (!pathwayGroup) {
      return [];
    }

    const annotationGroupsExcludingPathway = annotationGroups.filter(
      (group) => group.id !== pathwayGroup.id && group.annotations?.[0]?.groupType === AnnotationGroupType.lengthTakeoff
    );

    // only consider groups that have at least one segment  parallel and overlapping with pathway
    const groupsFollowingPathway = annotationGroupsExcludingPathway.filter((group) =>
      this.doesGroupFollowPathway(group, pathwayGroup)
    );

    return groupsFollowingPathway;
  }

  /**
   * Checks if any segment in the measurement group is parallel and overlapping with any pathway segment.
   * This is used as a precondition to filter out non-parallel measurements before expensive intersection checks.
   */
  private doesGroupFollowPathway(group: AnnotationGroup, pathwayGroup: AnnotationGroup): boolean {
    // Check all combinations of line segments between the two groups
    for (const annotation of group.annotations) {
      if (annotation.type !== AnnotationType.line) {
        continue; // Only check line segments for parallelism
      }

      const line1 = this.getLineCoordinates(annotation);

      for (const pathwayAnnotation of pathwayGroup.annotations) {
        if (pathwayAnnotation.type !== AnnotationType.line) {
          continue;
        }

        const line2 = this.getLineCoordinates(pathwayAnnotation);
        const distTolerance = pathwayAnnotation.strokeWidth / 2 || 10;

        if (this.areLinesParallelAndOverlapping(line1, line2, distTolerance)) {
          return true; // Found at least one parallel overlapping segment
        }
      }
    }

    return false; // No parallel overlapping segments found
  }

  /**
   * Calculates line endpoints from annotation geometric properties.
   * Line annotations are stored with center position (left/top), dimensions (width/height),
   * and rotation (angle). This method computes the actual endpoint coordinates.
   */
  private getLineCoordinates(annotation: Annotation): { x1: number; y1: number; x2: number; y2: number } {
    // Annotations use center origin by default
    const centerX = annotation.left;
    const centerY = annotation.top;
    const width = annotation.width;
    const height = annotation.height;
    const angle = annotation.angle || 0;

    // Convert angle to radians
    const angleRad = (angle * Math.PI) / 180;

    // Calculate half-width and half-height
    const halfWidth = width / 2;
    const halfHeight = height / 2;

    // For a line, we calculate the endpoints relative to center
    // Start point is at (-halfWidth, -halfHeight), end point is at (halfWidth, halfHeight)
    // Then rotate by angle and translate to center position
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);

    const x1 = centerX + (-halfWidth * cos - -halfHeight * sin);
    const y1 = centerY + (-halfWidth * sin + -halfHeight * cos);
    const x2 = centerX + (halfWidth * cos - halfHeight * sin);
    const y2 = centerY + (halfWidth * sin + halfHeight * cos);

    return { x1, y1, x2, y2 };
  }

  /**
   * Determines if two line segments are parallel and overlapping (partial overlap is acceptable).
   * Lines are parallel if they have the same direction (denominator = 0 in intersection formula).
   * They overlap if the perpendicular distance between them is within tolerance AND
   * they have some projection overlap along their parallel direction.
   */
  private areLinesParallelAndOverlapping(
    line1: { x1: number; y1: number; x2: number; y2: number },
    line2: { x1: number; y1: number; x2: number; y2: number },
    distTolerance: number
  ): boolean {
    // Check if lines are parallel using the intersection denominator
    // The denominator represents the cross product of direction vectors
    const denominator = (line2.y2 - line2.y1) * (line1.x2 - line1.x1) - (line2.x2 - line2.x1) * (line1.y2 - line1.y1);

    // Calculate line lengths to normalize the denominator
    const length1 = Math.hypot(line1.x2 - line1.x1, line1.y2 - line1.y1);
    const length2 = Math.hypot(line2.x2 - line2.x1, line2.y2 - line2.y1);

    // Normalized cross product gives us sin(angle) between the lines
    // Allow for small angle tolerance (e.g., ~3 degrees = sin(3°) ≈ 0.052)
    const angleTolerance = 0.052; // Approximately 3 degrees
    const normalizedCrossProduct = Math.abs(denominator) / (length1 * length2);

    if (normalizedCrossProduct > angleTolerance) {
      return false; // Lines are not parallel within tolerance
    }

    // Lines are parallel, check if they are close enough (perpendicular distance)
    // For parallel lines, the perpendicular distance is constant, so we only need to check one point
    // We'll check the perpendicular distance from line1's start point to the infinite line through line2
    const perpDistance = this.getPerpendicularDistanceToInfiniteLine(line1.x1, line1.y1, line2);

    // If the perpendicular distance is too large, lines are too far apart to overlap
    if (perpDistance > distTolerance) {
      return false;
    }

    // Lines are parallel and close, now check if they have projection overlap along their direction
    // Project all endpoints onto a common axis (we'll use the direction of line2)
    const dx = line2.x2 - line2.x1;
    const dy = line2.y2 - line2.y1;
    const length = Math.hypot(dx, dy);

    if (length === 0) {
      return false; // Degenerate line
    }

    // Normalized direction vector
    const dirX = dx / length;
    const dirY = dy / length;

    // Project all points onto the line2 direction (using line2.x1, line2.y1 as origin)
    const proj1Start = (line1.x1 - line2.x1) * dirX + (line1.y1 - line2.y1) * dirY;
    const proj1End = (line1.x2 - line2.x1) * dirX + (line1.y2 - line2.y1) * dirY;
    const proj2Start = 0; // line2.x1 relative to itself
    const proj2End = length; // line2.x2 projected is just the length

    // Get the ranges of projections
    const min1 = Math.min(proj1Start, proj1End);
    const max1 = Math.max(proj1Start, proj1End);
    const min2 = Math.min(proj2Start, proj2End);
    const max2 = Math.max(proj2Start, proj2End);

    // Check if the ranges overlap (partial overlap is acceptable)
    return max1 >= min2 && max2 >= min1;
  }

  /**
   * Calculates the perpendicular distance from a point to the infinite line passing through two points.
   * Unlike getDistanceFromPointToLine, this doesn't clamp to the segment endpoints.
   */
  private getPerpendicularDistanceToInfiniteLine(
    px: number,
    py: number,
    line: { x1: number; y1: number; x2: number; y2: number }
  ): number {
    const dx = line.x2 - line.x1;
    const dy = line.y2 - line.y1;
    const lineLength = Math.hypot(dx, dy);

    if (lineLength === 0) {
      return this.getDistance(px, py, line.x1, line.y1);
    }

    // Use the formula: distance = |ax + by + c| / sqrt(a² + b²)
    // Where the line is: (y2-y1)x - (x2-x1)y + (x2-x1)y1 - (y2-y1)x1 = 0
    const numerator = Math.abs(dy * (px - line.x1) - dx * (py - line.y1));
    return numerator / lineLength;
  }

  /**
   * Calculates Euclidean distance between two points in 2D space.
   * Uses the Pythagorean theorem: distance = √((x₂ - x₁)² + (y₂ - y₁)²)
   * @returns The straight-line distance between points (x1, y1) and (x2, y2)
   */
  private getDistance(x1: number, y1: number, x2: number, y2: number): number {
    return Math.hypot(x2 - x1, y2 - y1);
  }
}
