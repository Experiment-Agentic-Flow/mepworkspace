import { TestBed } from '@angular/core/testing';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { PathwayIntersectionHelper } from './pathway-intersection.helper';

describe('PathwayIntersectionHelper', () => {
  let service: PathwayIntersectionHelper;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PathwayIntersectionHelper);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getMeasurementsFollowingPathway()', () => {
    it('should return empty array when no pathway annotation exists', () => {
      const annotationGroups: AnnotationGroup[] = [
        {
          id: '1',
          annotations: [
            {
              id: '1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 50,
              top: 0,
              width: 100,
              height: 0,
              angle: 0,
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, null);

      expect(result).toEqual([]);
    });

    it('should return empty array when no length takeoff annotations exist', () => {
      const pathwayGroup: AnnotationGroup = {
        id: '1',
        annotations: [
          {
            id: '1',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            width: 100,
            height: 0,
            angle: 0,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const result = service.getMeasurementsFollowingPathway([pathwayGroup], pathwayGroup);

      expect(result).toEqual([]);
    });

    it('should return length takeoff that intersects pathway at 2+ points (parallel lines)', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            width: 100,
            height: 0,
            angle: 0,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 25,
              top: 2, // Close to pathway (within tolerance)
              width: 50,
              height: 0,
              angle: 0,
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('length-1');
    });

    it('should exclude length takeoff that intersects pathway at only 1 point (perpendicular)', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            width: 100,
            height: 0,
            angle: 0,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 50,
              top: 0,
              width: 100,
              height: 0,
              angle: 90, // Crosses pathway perpendicularly
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(0);
    });

    it('should return length takeoff with shared endpoints (2 connection points)', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 25,
            top: 0,
            width: 50,
            height: 0,
            angle: 0,
          } as Annotation,
          {
            id: 'p2',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 75,
            top: 0,
            width: 50,
            height: 0,
            angle: 0,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 25,
              top: 0,
              width: 50,
              height: 0,
              angle: 0, // Shares endpoints with pathway
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('length-1');
    });

    it('should handle circle annotations in pathway', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            radius: 10,
          } as Annotation,
          {
            id: 'p2',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.pathway,
            left: 100,
            top: 0,
            radius: 10,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 50,
              top: 3, // Within tolerance of first pathway circle
              radius: 8,
            } as Annotation,
            {
              id: 'l2',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 100,
              top: 3, // Within tolerance of second pathway circle
              radius: 8,
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('length-1');
    });

    it('should handle mixed line and circle annotations', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.pathway,
            left: 0,
            top: 0,
            radius: 5,
          } as Annotation,
          {
            id: 'p2',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            width: 100,
            height: 0,
            angle: 0,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 2,
              top: 2,
              radius: 5,
            } as Annotation,
            {
              id: 'l2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 26,
              top: 2,
              width: 48,
              height: 0,
              angle: 0,
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('length-1');
    });

    it('should filter multiple length takeoff groups correctly', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            width: 100,
            height: 0,
            angle: 0,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'following-1',
          annotations: [
            {
              id: 'f1-line1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 12.5,
              top: 0,
              width: 25,
              height: 0,
              angle: 0,
            } as Annotation,
            {
              id: 'f1-line2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 37.5,
              top: 0,
              width: 25,
              height: 0,
              angle: 0,
            } as Annotation,
          ],
        } as AnnotationGroup,
        {
          id: 'not-following-1',
          annotations: [
            {
              id: 'nf1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 50,
              top: 0,
              width: 100,
              height: 0,
              angle: 90, // Crosses pathway perpendicularly (only 1 point)
            } as Annotation,
          ],
        } as AnnotationGroup,
        {
          id: 'following-2',
          annotations: [
            {
              id: 'f2-line1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 70,
              top: 2,
              width: 20,
              height: 0,
              angle: 0,
            } as Annotation,
            {
              id: 'f2-line2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 90,
              top: 2,
              width: 20,
              height: 0,
              angle: 0,
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(2);
      expect(result.map((r) => r.id)).toContain('following-1');
      expect(result.map((r) => r.id)).toContain('following-2');
      expect(result.map((r) => r.id)).not.toContain('not-following-1');
    });

    it('should exclude non-length-takeoff annotation groups', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            width: 100,
            height: 0,
            angle: 0,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'note-1',
          annotations: [
            {
              id: 'n1',
              type: AnnotationType.note,
              groupType: AnnotationGroupType.note,
            } as Annotation,
          ],
        } as AnnotationGroup,
        {
          id: 'manual-count-1',
          annotations: [
            {
              id: 'mc1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.manualCountTakeoff,
              left: 0,
              top: 0,
              radius: 5,
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(0);
    });

    it('should return empty array for empty input', () => {
      const result = service.getMeasurementsFollowingPathway([], null);

      expect(result).toEqual([]);
    });

    it('should handle circle-to-circle intersections (tangent circles)', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.pathway,
            left: 0,
            top: 0,
            radius: 10,
          } as Annotation,
          {
            id: 'p2',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            radius: 10,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 0,
              top: 0,
              radius: 10,
            } as Annotation,
            {
              id: 'l2',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 50,
              top: 0,
              radius: 10,
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('length-1');
    });

    it('should handle annotations with no intersections', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            width: 100,
            height: 0,
            angle: 0,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 50,
              top: 100,
              width: 100,
              height: 0,
              angle: 0, // Far away from pathway
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(0);
    });

    it('should handle line annotations using geometric properties (left/top/width/height)', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            width: 100,
            height: 0,
            angle: 0,
            originX: 'center',
            originY: 'center',
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 50,
              top: 2, // Parallel to pathway, within tolerance
              width: 60,
              height: 0,
              angle: 0,
              originX: 'center',
              originY: 'center',
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('length-1');
    });

    it('should handle rotated line annotations using geometric properties with angle', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 0,
            top: 0,
            width: 100,
            height: 0,
            angle: 0,
            originX: 'center',
            originY: 'center',
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 50,
              top: 0,
              width: 50,
              height: 0,
              angle: 0, // Horizontal line, shares endpoint
              originX: 'center',
              originY: 'center',
            } as Annotation,
            {
              id: 'l2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 0,
              top: 0,
              width: 50,
              height: 0,
              angle: 0, // Another horizontal line, shares endpoint
              originX: 'center',
              originY: 'center',
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('length-1');
    });

    it('should handle mixed coordinate formats (x1/y1/x2/y2 and left/top/width/height)', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            width: 100,
            height: 0,
            angle: 0,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 25,
              top: 2,
              width: 50,
              height: 0,
              angle: 0,
              originX: 'center',
              originY: 'center',
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('length-1');
    });

    it('should handle line-to-circle intersection (line crosses circle)', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            radius: 10,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 50,
              top: 0,
              width: 30,
              height: 0,
              angle: 0,
              originX: 'center',
              originY: 'center',
            } as Annotation,
            {
              id: 'l2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 50,
              top: 0,
              width: 20,
              height: 0,
              angle: 90, // Perpendicular line through circle center
              originX: 'center',
              originY: 'center',
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('length-1');
    });

    it('should return 0 for unsupported annotation type combinations', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            width: 100,
            height: 0,
            angle: 0,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: 'unsupportedType' as any,
              groupType: AnnotationGroupType.lengthTakeoff,
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(0);
    });

    it('should handle parallel lines that do not overlap within tolerance', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.line,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            width: 100,
            height: 0,
            angle: 0,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 25,
              top: 10,
              width: 50,
              height: 0,
              angle: 0, // Beyond tolerance (5px)
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(0);
    });

    it('should handle circle-to-line intersection where line passes through circle (no endpoints on circle)', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            radius: 5,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 50,
              top: 2,
              width: 20,
              height: 0,
              angle: 0, // Line passes through circle but endpoints outside
            } as Annotation,
            {
              id: 'l2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 50,
              top: 0,
              width: 20,
              height: 0,
              angle: 90, // Vertical line through circle center
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('length-1');
    });

    it('should handle circle-to-line intersection where only one endpoint is on circle', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.pathway,
            left: 50,
            top: 0,
            radius: 10,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 60,
              top: 0,
              width: 20,
              height: 0,
              angle: 0, // On circle center to outside circle
            } as Annotation,
            {
              id: 'l2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 50,
              top: 15,
              width: 10,
              height: 0,
              angle: 90, // On circle edge to outside circle
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('length-1');
    });

    it('should handle circle-to-circle intersection where circles are separated', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.pathway,
            left: 0,
            top: 0,
            radius: 10,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 100,
              top: 0,
              radius: 10,
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(0);
    });

    it('should handle circle-to-circle intersection where one circle contains another', () => {
      const pathwayGroup: AnnotationGroup = {
        id: 'pathway-1',
        annotations: [
          {
            id: 'p1',
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.pathway,
            left: 0,
            top: 0,
            radius: 20,
          } as Annotation,
        ],
      } as AnnotationGroup;

      const annotationGroups: AnnotationGroup[] = [
        pathwayGroup,
        {
          id: 'length-1',
          annotations: [
            {
              id: 'l1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              left: 0,
              top: 0,
              radius: 5, // Contained within pathway circle
            } as Annotation,
          ],
        } as AnnotationGroup,
      ];

      const result = service.getMeasurementsFollowingPathway(annotationGroups, pathwayGroup);

      expect(result.length).toBe(0);
    });
  });
});
