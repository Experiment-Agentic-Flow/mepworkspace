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

    const groupsFollowingPathway = annotationGroupsExcludingPathway.filter((group) =>
      this.doesGroupFollowPathway(group, pathwayGroup)
    );

    return groupsFollowingPathway;
  }

  /**
   * Determines if an annotation group follows/intersects with a pathway annotation group.
   * A group is considered to follow the pathway if it has at least 2 intersection points with the pathway.
   */
  private doesGroupFollowPathway(group: AnnotationGroup, pathwayGroup: AnnotationGroup): boolean {
    const tolerance = 5; // pixel tolerance for intersection detection

    // Count total intersection points between the group and pathway
    let intersectionCount = 0;

    for (const annotation of group.annotations) {
      for (const pathwayAnnotation of pathwayGroup.annotations) {
        const intersections = this.countAnnotationIntersections(annotation, pathwayAnnotation, tolerance);
        intersectionCount += intersections;

        // Early return if we've found at least 2 intersection points
        if (intersectionCount >= 2) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Counts the number of intersection points between two annotations.
   * Returns the count of distinct intersection points found.
   */
  private countAnnotationIntersections(
    annotation: Annotation,
    pathwayAnnotation: Annotation,
    tolerance: number
  ): number {
    // Handle line-to-line intersection
    if (annotation.type === AnnotationType.line && pathwayAnnotation.type === AnnotationType.line) {
      const line1 = this.getLineCoordinates(annotation);
      const line2 = this.getLineCoordinates(pathwayAnnotation);
      return this.countLineToLineIntersections(line1, line2, tolerance);
    }

    // Handle circle-to-line intersection
    if (annotation.type === AnnotationType.circle && pathwayAnnotation.type === AnnotationType.line) {
      const line = this.getLineCoordinates(pathwayAnnotation);
      return this.countCircleToLineIntersections(
        { x: annotation.left, y: annotation.top, radius: annotation.radius },
        line,
        tolerance
      );
    }

    // Handle line-to-circle intersection
    if (annotation.type === AnnotationType.line && pathwayAnnotation.type === AnnotationType.circle) {
      const line = this.getLineCoordinates(annotation);
      return this.countCircleToLineIntersections(
        { x: pathwayAnnotation.left, y: pathwayAnnotation.top, radius: pathwayAnnotation.radius },
        line,
        tolerance
      );
    }

    // Handle circle-to-circle intersection
    if (annotation.type === AnnotationType.circle && pathwayAnnotation.type === AnnotationType.circle) {
      return this.countCircleToCircleIntersections(
        { x: annotation.left, y: annotation.top, radius: annotation.radius },
        { x: pathwayAnnotation.left, y: pathwayAnnotation.top, radius: pathwayAnnotation.radius },
        tolerance
      );
    }

    return 0;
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
   * Counts intersection points between two line segments.
   * Checks endpoints first, then checks for line segment intersection.
   */
  private countLineToLineIntersections(
    line1: { x1: number; y1: number; x2: number; y2: number },
    line2: { x1: number; y1: number; x2: number; y2: number },
    tolerance: number
  ): number {
    let count = 0;

    // Check if endpoints are close to each other (these are potential connection points)
    if (this.getDistance(line1.x1, line1.y1, line2.x1, line2.y1) <= tolerance) count++;
    if (this.getDistance(line1.x1, line1.y1, line2.x2, line2.y2) <= tolerance) count++;
    if (this.getDistance(line1.x2, line1.y2, line2.x1, line2.y1) <= tolerance) count++;
    if (this.getDistance(line1.x2, line1.y2, line2.x2, line2.y2) <= tolerance) count++;

    // If we have 2+ endpoint connections, return that count (no need to check further)
    if (count >= 2) {
      return count;
    }

    // Check for actual line segment intersection using parametric equations
    const denominator = (line2.y2 - line2.y1) * (line1.x2 - line1.x1) - (line2.x2 - line2.x1) * (line1.y2 - line1.y1);

    if (denominator === 0) {
      // Lines are parallel, check if they overlap
      // If parallel lines overlap along their length, count as 2 points (start and end of overlap)
      const distance1 = this.getDistanceFromPointToLine(line1.x1, line1.y1, line2);
      const distance2 = this.getDistanceFromPointToLine(line1.x2, line1.y2, line2);

      if (distance1 <= tolerance && distance2 <= tolerance) {
        return 2; // Lines run parallel along each other
      }
      return 0;
    }

    const ua =
      ((line2.x2 - line2.x1) * (line1.y1 - line2.y1) - (line2.y2 - line2.y1) * (line1.x1 - line2.x1)) / denominator;
    const ub =
      ((line1.x2 - line1.x1) * (line1.y1 - line2.y1) - (line1.y2 - line1.y1) * (line1.x1 - line2.x1)) / denominator;

    // Check if intersection occurs within both line segments (this is a single crossing point)
    if (ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1) {
      return 1; // Single intersection point (perpendicular crossing)
    }

    return 0;
  }

  /**
   * Counts intersection points between a circle and a line segment.
   * A circle can intersect a line at 0, 1, or 2 points.
   */
  private countCircleToLineIntersections(
    circle: { x: number; y: number; radius: number },
    line: { x1: number; y1: number; x2: number; y2: number },
    tolerance: number
  ): number {
    // Check if line endpoints are inside or on the circle
    const dist1 = this.getDistance(circle.x, circle.y, line.x1, line.y1);
    const dist2 = this.getDistance(circle.x, circle.y, line.x2, line.y2);

    let count = 0;
    if (dist1 <= circle.radius + tolerance) count++;
    if (dist2 <= circle.radius + tolerance) count++;

    // If both endpoints are near the circle, we have at least 2 intersection points
    if (count >= 2) {
      return count;
    }

    // Check if the line passes through the circle
    const distance = this.getDistanceFromPointToLine(circle.x, circle.y, line);

    if (distance <= circle.radius + tolerance) {
      // Line intersects the circle, but we need to determine how many points
      // If only one endpoint is on the circle, the line enters/exits once more
      if (count === 1) {
        return 2; // One endpoint on circle + one intersection = 2 points
      }
      // If no endpoints are on the circle but line passes through, it could intersect twice
      return count + 1; // At least one intersection point
    }

    return count;
  }

  /**
   * Counts intersection points between two circles.
   * Two circles can intersect at 0, 1, or 2 points, or be tangent.
   */
  private countCircleToCircleIntersections(
    circle1: { x: number; y: number; radius: number },
    circle2: { x: number; y: number; radius: number },
    tolerance: number
  ): number {
    const distance = this.getDistance(circle1.x, circle1.y, circle2.x, circle2.y);
    const radiusSum = circle1.radius + circle2.radius;
    const radiusDiff = Math.abs(circle1.radius - circle2.radius);

    // Circles are separate or one contains the other
    if (distance > radiusSum + tolerance || distance < radiusDiff - tolerance) {
      return 0;
    }

    // Circles are tangent (touch at one point)
    if (Math.abs(distance - radiusSum) <= tolerance || Math.abs(distance - radiusDiff) <= tolerance) {
      return 1;
    }

    // Circles intersect at two points
    if (distance < radiusSum && distance > radiusDiff) {
      return 2;
    }

    return 0;
  }

  /**
   * Calculates the shortest distance from a point to a line segment
   */
  private getDistanceFromPointToLine(
    px: number,
    py: number,
    line: { x1: number; y1: number; x2: number; y2: number }
  ): number {
    const lineLength = this.getDistance(line.x1, line.y1, line.x2, line.y2);

    if (lineLength === 0) {
      return this.getDistance(px, py, line.x1, line.y1);
    }

    // Calculate projection of point onto line
    const t = Math.max(
      0,
      Math.min(
        1,
        ((px - line.x1) * (line.x2 - line.x1) + (py - line.y1) * (line.y2 - line.y1)) / (lineLength * lineLength)
      )
    );

    const projectionX = line.x1 + t * (line.x2 - line.x1);
    const projectionY = line.y1 + t * (line.y2 - line.y1);

    return this.getDistance(px, py, projectionX, projectionY);
  }

  /**
   * Calculates Euclidean distance between two points in 2D space.
   * Uses the Pythagorean theorem: distance = √((x₂ - x₁)² + (y₂ - y₁)²)
   * @returns The straight-line distance between points (x1, y1) and (x2, y2)
   */
  private getDistance(x1: number, y1: number, x2: number, y2: number): number {
    return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
  }
}
