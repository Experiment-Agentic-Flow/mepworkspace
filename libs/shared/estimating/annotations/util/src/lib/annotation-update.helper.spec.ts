import { TestBed } from '@angular/core/testing';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationPropertiesToUpdate,
  AnnotationType,
  AreaTakeoffAnnotation,
  ArrowAnnotation,
  AutoCountTakeoffAnnotation,
  CircleAnnotation,
  CircleStyle,
  DimensionAnnotation,
  FreehandHighlighterAnnotation,
  LengthTakeoffAnnotation,
  LineHighlighterAnnotation,
  ManualCountTakeoffAnnotation,
  NoteAnnotation,
  PenAnnotation,
  PolygonAnnotation,
  PolygonWorkspaceAnnotation,
  RectangleAnnotation,
  RectangularWorkspaceAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationUpdateHelper } from './annotation-update.helper';

describe('AnnotationUpdateHelper', () => {
  describe('updateGroup_setProperties', () => {
    const testCases: Record<
      string,
      {
        originalGroup: AnnotationGroup<Annotation>;
        props: AnnotationPropertiesToUpdate;
        expectedGroup: AnnotationGroup<Annotation>;
      }
    > = {
      'Rectangular Workspace': {
        originalGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.rectangularWorkspace,
              groupType: AnnotationGroupType.rectangularWorkspace,
              detailScale: { id: 'old-scale-id' },
              styleId: 'old-style-id',
              baseFill: 'old fill',
              baseVertexStroke: 'old outline',
              baseStrokeDashArray: [1],
              strokeWidth: 1,
              opacity: 0.75,
            },
          ],
        } as AnnotationGroup<RectangularWorkspaceAnnotation>,
        props: {
          styleId: 'new-style-id',
          baseFill: 'new fill',
          baseVertexStroke: 'new outline',
          baseStrokeDashArray: [2, 2],
          strokeWidth: 2,
          opacity: 0.25,
        },
        expectedGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.rectangularWorkspace,
              groupType: AnnotationGroupType.rectangularWorkspace,
              detailScale: { id: 'old-scale-id' },
              styleId: 'new-style-id',
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              baseStrokeDashArray: [2, 2],
              strokeWidth: 2,
              opacity: 0.25,
            },
          ],
        } as AnnotationGroup<RectangularWorkspaceAnnotation>,
      },
      'Polygon Workspace': {
        originalGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.polygonWorkspace,
              groupType: AnnotationGroupType.polygonWorkspace,
              detailScale: { id: 'old-scale-id' },
              styleId: 'old-style-id',
              baseFill: 'old fill',
              baseVertexStroke: 'old outline',
              baseStrokeDashArray: [1],
              strokeWidth: 1,
              opacity: 0.75,
            },
          ],
        } as AnnotationGroup<PolygonWorkspaceAnnotation>,
        props: {
          styleId: 'new-style-id',
          baseFill: 'new fill',
          baseVertexStroke: 'new outline',
          baseStrokeDashArray: [2, 2],
          strokeWidth: 2,
          opacity: 0.25,
        },
        expectedGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.polygonWorkspace,
              groupType: AnnotationGroupType.polygonWorkspace,
              detailScale: { id: 'old-scale-id' },
              styleId: 'new-style-id',
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              baseStrokeDashArray: [2, 2],
              strokeWidth: 2,
              opacity: 0.25,
            },
          ],
        } as AnnotationGroup<PolygonWorkspaceAnnotation>,
      },
      'Area Takeoff': {
        originalGroup: {
          id: 'group-id',
          customDescription: 'old custom description',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.polygon,
              groupType: AnnotationGroupType.areaTakeoff,
              styleId: 'old-style-id',
              baseFill: 'old fill',
              baseVertexStroke: 'old outline',
              baseStrokeDashArray: [1],
              strokeWidth: 1,
              opacity: 0.75,
            },
          ],
        } as AnnotationGroup<AreaTakeoffAnnotation>,
        props: {
          customDescription: 'new custom description',
          styleId: 'new-style-id',
          baseFill: 'new fill',
          baseVertexStroke: 'new outline',
          baseStrokeDashArray: [2, 2],
          strokeWidth: 2,
          opacity: 0.25,
        },
        expectedGroup: {
          id: 'group-id',
          customDescription: 'new custom description',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.polygon,
              groupType: AnnotationGroupType.areaTakeoff,
              styleId: 'new-style-id',
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              baseStrokeDashArray: [2, 2],
              strokeWidth: 2,
              opacity: 0.25,
            },
          ],
        } as AnnotationGroup<AreaTakeoffAnnotation>,
      },
      'Length Takeoff': {
        originalGroup: {
          id: 'group-id',
          customDescription: 'old custom description',
          annotations: [
            {
              id: 'circle1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'start', lineId: 'line1' }],
            },
            {
              id: 'line1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle2',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              connectionIds: [
                { attach: 'end', lineId: 'line1' },
                { attach: 'start', lineId: 'line2' },
              ],
            },
            {
              id: 'line2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle3',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              connectionIds: [
                { attach: 'end', lineId: 'line2' },
                { attach: 'start', lineId: 'line3' },
              ],
            },
            {
              id: 'line3',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle4',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'end', lineId: 'line3' }],
            },
          ],
        } as AnnotationGroup<LengthTakeoffAnnotation>,
        props: {
          customDescription: 'new custom description',
          selectedAnnotationIds: ['circle2', 'circle3'],
          baseFill: 'new fill',
          baseVertexStroke: 'new outline',
          baseStroke: 'new line color',
          baseStrokeDashArray: [2, 2],
          circleStyle: CircleStyle.symbolPoint,
          symbolPointId: 'new-symbol-point-id',
          strokeWidth: 4,
          opacity: 0.25,
          radius: 7,
          pointText: 'new point text',
          pointTextColor: 'new point text color',
          pointTextBackground: 'new point text background',
        },
        expectedGroup: {
          id: 'group-id',
          customDescription: 'new custom description',
          annotations: [
            {
              id: 'circle1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'start', lineId: 'line1' }],
            },
            {
              id: 'line1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              baseStroke: 'new line color',
              baseStrokeDashArray: [2, 2],
              strokeWidth: 4,
              opacity: 0.25,
            },
            {
              id: 'circle2',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              connectionIds: [
                { attach: 'end', lineId: 'line1' },
                { attach: 'start', lineId: 'line2' },
              ],
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              baseStroke: 'new line color',
              circleStyle: CircleStyle.symbolPoint,
              symbolPointId: 'new-symbol-point-id',
              strokeWidth: 4,
              opacity: 0.25,
              radius: 7,
              pointText: 'new point text',
              pointTextColor: 'new point text color',
              pointTextBackground: 'new point text background',
            },
            {
              id: 'line2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              baseStroke: 'new line color',
              baseStrokeDashArray: [2, 2],
              strokeWidth: 4,
              opacity: 0.25,
            },
            {
              id: 'circle3',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              connectionIds: [
                { attach: 'end', lineId: 'line2' },
                { attach: 'start', lineId: 'line3' },
              ],
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              baseStroke: 'new line color',
              circleStyle: CircleStyle.symbolPoint,
              symbolPointId: 'new-symbol-point-id',
              strokeWidth: 4,
              opacity: 0.25,
              radius: 7,
              pointText: 'new point text',
              pointTextColor: 'new point text color',
              pointTextBackground: 'new point text background',
            },
            {
              id: 'line3',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle4',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'end', lineId: 'line3' }],
            },
          ],
        } as AnnotationGroup<LengthTakeoffAnnotation>,
      },
      'Length Takeoff with point text from style': {
        originalGroup: {
          id: 'group-id',
          customDescription: 'old custom description',
          annotations: [
            {
              id: 'circle1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'start', lineId: 'line1' }],
              counted: false,
              pointText: 'old point text',
            },
            {
              id: 'line1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle2',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              connectionIds: [
                { attach: 'end', lineId: 'line1' },
                { attach: 'start', lineId: 'line2' },
              ],
              counted: false,
            },
            {
              id: 'line2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle3',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              connectionIds: [
                { attach: 'end', lineId: 'line2' },
                { attach: 'start', lineId: 'line3' },
              ],
              counted: true,
              pointText: 'old point text',
            },
            {
              id: 'line3',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle4',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'end', lineId: 'line3' }],
              counted: true,
            },
          ],
        } as AnnotationGroup<LengthTakeoffAnnotation>,
        props: {
          customDescription: 'new custom description',
          styleId: 'new-style-id',
          pointText: 'new point text',
        },
        expectedGroup: {
          id: 'group-id',
          customDescription: 'new custom description',
          annotations: [
            {
              id: 'circle1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'new-style-id',
              connectionIds: [{ attach: 'start', lineId: 'line1' }],
              counted: false,
              pointText: 'old point text',
            },
            {
              id: 'line1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'new-style-id',
            },
            {
              id: 'circle2',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'new-style-id',
              connectionIds: [
                { attach: 'end', lineId: 'line1' },
                { attach: 'start', lineId: 'line2' },
              ],
              counted: false,
            },
            {
              id: 'line2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'new-style-id',
            },
            {
              id: 'circle3',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'new-style-id',
              connectionIds: [
                { attach: 'end', lineId: 'line2' },
                { attach: 'start', lineId: 'line3' },
              ],
              counted: true,
              pointText: 'new point text',
            },
            {
              id: 'line3',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'new-style-id',
            },
            {
              id: 'circle4',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              styleId: 'new-style-id',
              connectionIds: [{ attach: 'end', lineId: 'line3' }],
              counted: true,
              pointText: 'new point text',
            },
          ],
        } as AnnotationGroup<LengthTakeoffAnnotation>,
      },
      'Manual Count Takeoff': {
        originalGroup: {
          id: 'group-id',
          customDescription: 'old custom description',
          annotations: [
            {
              id: 'circle1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.manualCountTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle2',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.manualCountTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle3',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.manualCountTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle4',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.manualCountTakeoff,
              styleId: 'old-style-id',
            },
          ],
        } as AnnotationGroup<ManualCountTakeoffAnnotation>,
        props: {
          customDescription: 'new custom description',
          selectedAnnotationIds: ['circle2', 'circle3'],
          baseFill: 'new fill',
          baseVertexStroke: 'new outline',
          circleStyle: CircleStyle.symbolPoint,
          symbolPointId: 'new-symbol-point-id',
          strokeWidth: 4,
          angle: 33,
          opacity: 0.25,
          pointText: 'new point text',
          pointTextColor: 'new point text color',
          pointTextBackground: 'new point text background',
        },
        expectedGroup: {
          id: 'group-id',
          customDescription: 'new custom description',
          annotations: [
            {
              id: 'circle1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.manualCountTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle2',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.manualCountTakeoff,
              styleId: 'old-style-id',
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              circleStyle: CircleStyle.symbolPoint,
              symbolPointId: 'new-symbol-point-id',
              strokeWidth: 4,
              angle: 33,
              opacity: 0.25,
              pointText: 'new point text',
              pointTextColor: 'new point text color',
              pointTextBackground: 'new point text background',
            },
            {
              id: 'circle3',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.manualCountTakeoff,
              styleId: 'old-style-id',
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              circleStyle: CircleStyle.symbolPoint,
              symbolPointId: 'new-symbol-point-id',
              strokeWidth: 4,
              angle: 33,
              opacity: 0.25,
              pointText: 'new point text',
              pointTextColor: 'new point text color',
              pointTextBackground: 'new point text background',
            },
            {
              id: 'circle4',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.manualCountTakeoff,
              styleId: 'old-style-id',
            },
          ],
        } as AnnotationGroup<ManualCountTakeoffAnnotation>,
      },
      'Auto Count Takeoff': {
        originalGroup: {
          id: 'group-id',
          customDescription: 'old custom description',
          annotations: [
            {
              id: 'circle1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.autoCountTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle2',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.autoCountTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle3',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.autoCountTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle4',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.autoCountTakeoff,
              styleId: 'old-style-id',
            },
          ],
        } as AnnotationGroup<AutoCountTakeoffAnnotation>,
        props: {
          customDescription: 'new custom description',
          selectedAnnotationIds: ['circle2', 'circle3'],
          baseFill: 'new fill',
          baseVertexStroke: 'new outline',
          circleStyle: CircleStyle.symbolPoint,
          symbolPointId: 'new-symbol-point-id',
          strokeWidth: 4,
          angle: 33,
          opacity: 0.25,
          pointText: 'new point text',
          pointTextColor: 'new point text color',
          pointTextBackground: 'new point text background',
        },
        expectedGroup: {
          id: 'group-id',
          customDescription: 'new custom description',
          annotations: [
            {
              id: 'circle1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.autoCountTakeoff,
              styleId: 'old-style-id',
            },
            {
              id: 'circle2',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.autoCountTakeoff,
              styleId: 'old-style-id',
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              circleStyle: CircleStyle.symbolPoint,
              symbolPointId: 'new-symbol-point-id',
              strokeWidth: 4,
              angle: 33,
              opacity: 0.25,
              pointText: 'new point text',
              pointTextColor: 'new point text color',
              pointTextBackground: 'new point text background',
            },
            {
              id: 'circle3',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.autoCountTakeoff,
              styleId: 'old-style-id',
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              circleStyle: CircleStyle.symbolPoint,
              symbolPointId: 'new-symbol-point-id',
              strokeWidth: 4,
              angle: 33,
              opacity: 0.25,
              pointText: 'new point text',
              pointTextColor: 'new point text color',
              pointTextBackground: 'new point text background',
            },
            {
              id: 'circle4',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.autoCountTakeoff,
              styleId: 'old-style-id',
            },
          ],
        } as AnnotationGroup<AutoCountTakeoffAnnotation>,
      },
      Polygon: {
        originalGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.polygon,
              groupType: AnnotationGroupType.polygon,
              styleId: 'old-style-id',
              baseFill: 'old fill',
              baseVertexStroke: 'old outline',
              baseStrokeDashArray: [1],
              strokeWidth: 1,
              opacity: 0.75,
            },
          ],
        } as AnnotationGroup<PolygonAnnotation>,
        props: {
          styleId: 'new-style-id',
          baseFill: 'new fill',
          baseVertexStroke: 'new outline',
          baseStrokeDashArray: [2, 2],
          strokeWidth: 2,
          opacity: 0.25,
        },
        expectedGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.polygon,
              groupType: AnnotationGroupType.polygon,
              styleId: 'new-style-id',
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              baseStrokeDashArray: [2, 2],
              strokeWidth: 2,
              opacity: 0.25,
            },
          ],
        } as AnnotationGroup<PolygonAnnotation>,
      },
      Rectangle: {
        originalGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.rectangle,
              groupType: AnnotationGroupType.rectangle,
              styleId: 'old-style-id',
              baseFill: 'old fill',
              baseVertexStroke: 'old outline',
              baseStrokeDashArray: [1],
              strokeWidth: 1,
              opacity: 0.75,
            },
          ],
        } as AnnotationGroup<RectangleAnnotation>,
        props: {
          styleId: 'new-style-id',
          baseFill: 'new fill',
          baseVertexStroke: 'new outline',
          baseStrokeDashArray: [2, 2],
          strokeWidth: 2,
          opacity: 0.25,
        },
        expectedGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.rectangle,
              groupType: AnnotationGroupType.rectangle,
              styleId: 'new-style-id',
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              baseStrokeDashArray: [2, 2],
              strokeWidth: 2,
              opacity: 0.25,
            },
          ],
        } as AnnotationGroup<RectangleAnnotation>,
      },
      Circle: {
        originalGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.circle,
              styleId: 'old-style-id',
              baseFill: 'old fill',
              baseVertexStroke: 'old outline',
              opacity: 0.75,
            },
          ],
        } as AnnotationGroup<CircleAnnotation>,
        props: {
          styleId: 'new-style-id',
          baseFill: 'new fill',
          baseVertexStroke: 'new outline',
          strokeWidth: 2,
          opacity: 0.25,
        },
        expectedGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.circle,
              styleId: 'new-style-id',
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              strokeWidth: 2,
              opacity: 0.25,
            },
          ],
        } as AnnotationGroup<CircleAnnotation>,
      },
      Note: {
        originalGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.note,
              groupType: AnnotationGroupType.note,
              styleId: 'old-style-id',
              baseFill: 'old fill',
              opacity: 0.75,
            },
          ],
        } as AnnotationGroup<NoteAnnotation>,
        props: {
          styleId: 'new-style-id',
          baseFill: 'new fill',
          fontFamily: 'New Font',
          fontSize: '18px',
          fontWeight: 'new font weight',
          opacity: 0.25,
        },
        expectedGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'a-id',
              type: AnnotationType.note,
              groupType: AnnotationGroupType.note,
              styleId: 'new-style-id',
              baseFill: 'new fill',
              fontFamily: 'New Font',
              fontSize: '18px',
              fontWeight: 'new font weight',
              opacity: 0.25,
            },
          ],
        } as AnnotationGroup<NoteAnnotation>,
      },
      Arrow: {
        originalGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'circle',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.arrow,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'start', lineId: 'line', mirrorObjId: 'triangle' }],
            },
            {
              id: 'line',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.arrow,
              styleId: 'old-style-id',
            },
            {
              id: 'triangle',
              type: AnnotationType.triangle,
              groupType: AnnotationGroupType.arrow,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'end', lineId: 'line', mirrorObjId: 'circle' }],
            },
          ],
        } as AnnotationGroup<ArrowAnnotation>,
        props: {
          selectedAnnotationIds: ['triangle', 'circle'],
          baseFill: 'new fill',
          baseVertexStroke: 'new outline',
          baseStroke: 'new line color',
          baseStrokeDashArray: [2, 2],
          strokeWidth: 13,
          opacity: 0.25,
        },
        expectedGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'circle',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.arrow,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'start', lineId: 'line', mirrorObjId: 'triangle' }],
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              baseStroke: 'new line color',
              strokeWidth: 13,
              opacity: 0.25,
            },
            {
              id: 'line',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.arrow,
              styleId: 'old-style-id',
              baseStroke: 'new line color',
              baseStrokeDashArray: [2, 2],
              strokeWidth: 13,
              opacity: 0.25,
            },
            {
              id: 'triangle',
              type: AnnotationType.triangle,
              groupType: AnnotationGroupType.arrow,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'end', lineId: 'line', mirrorObjId: 'circle' }],
              baseFill: 'new fill',
              baseVertexStroke: 'new outline',
              baseStroke: 'new line color',
              baseStrokeDashArray: [2, 2],
              strokeWidth: 13,
              opacity: 0.25,
            },
          ],
        } as AnnotationGroup<ArrowAnnotation>,
      },
      'Line Highlighter': {
        originalGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'circle1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'start', lineId: 'line1' }],
            },
            {
              id: 'line1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
            },
            {
              id: 'circle2',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
              connectionIds: [
                { attach: 'end', lineId: 'line1' },
                { attach: 'start', lineId: 'line2' },
              ],
            },
            {
              id: 'line2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
            },
            {
              id: 'circle3',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
              connectionIds: [
                { attach: 'end', lineId: 'line2' },
                { attach: 'start', lineId: 'line3' },
              ],
            },
            {
              id: 'line3',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
            },
            {
              id: 'circle4',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'end', lineId: 'line3' }],
            },
          ],
        } as AnnotationGroup<LineHighlighterAnnotation>,
        props: {
          selectedAnnotationIds: ['circle2', 'circle3'],
          baseStroke: 'new line color',
          strokeWidth: 4,
          opacity: 0.25,
        },
        expectedGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'circle1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'start', lineId: 'line1' }],
            },
            {
              id: 'line1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
              baseStroke: 'new line color',
              strokeWidth: 4,
              opacity: 0.25,
            },
            {
              id: 'circle2',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
              connectionIds: [
                { attach: 'end', lineId: 'line1' },
                { attach: 'start', lineId: 'line2' },
              ],
              baseStroke: 'new line color',
              strokeWidth: 4,
              opacity: 0.25,
            },
            {
              id: 'line2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
              baseStroke: 'new line color',
              strokeWidth: 4,
              opacity: 0.25,
            },
            {
              id: 'circle3',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
              connectionIds: [
                { attach: 'end', lineId: 'line2' },
                { attach: 'start', lineId: 'line3' },
              ],
              baseStroke: 'new line color',
              strokeWidth: 4,
              opacity: 0.25,
            },
            {
              id: 'line3',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
            },
            {
              id: 'circle4',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'end', lineId: 'line3' }],
            },
          ],
        } as AnnotationGroup<LineHighlighterAnnotation>,
      },
      'Freehand Highlighter': {
        originalGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'path1',
              type: AnnotationType.path,
              groupType: AnnotationGroupType.freehandHighlighter,
              baseStroke: 'old highlighter color',
              opacity: 0.75,
            },
            {
              id: 'path2',
              type: AnnotationType.path,
              groupType: AnnotationGroupType.freehandHighlighter,
              baseStroke: 'old highlighter color',
              opacity: 0.75,
            },
          ],
        } as AnnotationGroup<FreehandHighlighterAnnotation>,
        props: {
          baseFill: 'new fill',
          selectedAnnotationIds: ['path2'],
          baseStroke: 'new highlighter color',
          opacity: 0.25,
        },
        expectedGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'path1',
              type: AnnotationType.path,
              groupType: AnnotationGroupType.freehandHighlighter,
              baseStroke: 'old highlighter color',
              opacity: 0.75,
            },
            {
              id: 'path2',
              type: AnnotationType.path,
              groupType: AnnotationGroupType.freehandHighlighter,
              baseStroke: 'new highlighter color',
              opacity: 0.25,
            },
          ],
        } as AnnotationGroup<FreehandHighlighterAnnotation>,
      },
      Pen: {
        originalGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'path1',
              type: AnnotationType.path,
              groupType: AnnotationGroupType.pen,
              baseStroke: 'old color',
              opacity: 0.75,
            },
            {
              id: 'path2',
              type: AnnotationType.path,
              groupType: AnnotationGroupType.pen,
              baseStroke: 'old color',
              opacity: 0.75,
            },
          ],
        } as AnnotationGroup<PenAnnotation>,
        props: {
          baseFill: 'new fill',
          selectedAnnotationIds: ['path2'],
          baseStroke: 'new color',
          opacity: 0.25,
        },
        expectedGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'path1',
              type: AnnotationType.path,
              groupType: AnnotationGroupType.pen,
              baseStroke: 'old color',
              opacity: 0.75,
            },
            {
              id: 'path2',
              type: AnnotationType.path,
              groupType: AnnotationGroupType.pen,
              baseStroke: 'new color',
              opacity: 0.25,
            },
          ],
        } as AnnotationGroup<PenAnnotation>,
      },
      Dimension: {
        originalGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'vertex1',
              type: AnnotationType.amorphousVertex,
              groupType: AnnotationGroupType.dimension,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'start', lineId: 'line1', mirrorObjId: 'vertex2' }],
            },
            {
              id: 'line1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.dimension,
              styleId: 'old-style-id',
            },
            {
              id: 'vertex2',
              type: AnnotationType.amorphousVertex,
              groupType: AnnotationGroupType.dimension,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'end', lineId: 'line1', mirrorObjId: 'vertex1' }],
            },
          ],
        } as AnnotationGroup<DimensionAnnotation>,
        props: {
          selectedAnnotationIds: ['vertex1', 'vertex2'],
          baseStroke: 'new line color',
          baseStrokeDashArray: [2, 2],
        },
        expectedGroup: {
          id: 'group-id',
          annotations: [
            {
              id: 'vertex1',
              type: AnnotationType.amorphousVertex,
              groupType: AnnotationGroupType.dimension,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'start', lineId: 'line1', mirrorObjId: 'vertex2' }],
              baseStroke: 'new line color',
            },
            {
              id: 'line1',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.dimension,
              styleId: 'old-style-id',
              baseStroke: 'new line color',
              baseStrokeDashArray: [2, 2],
            },
            {
              id: 'vertex2',
              type: AnnotationType.amorphousVertex,
              groupType: AnnotationGroupType.dimension,
              styleId: 'old-style-id',
              connectionIds: [{ attach: 'end', lineId: 'line1', mirrorObjId: 'vertex1' }],
              baseStroke: 'new line color',
            },
          ],
        } as AnnotationGroup<DimensionAnnotation>,
      },
    };

    Object.entries(testCases).forEach(([testName, testCase]) => {
      it(`${testName} - happy`, () => {
        TestBed.inject(AnnotationUpdateHelper).updateGroup_setProperties(testCase.originalGroup, testCase.props);
        expect(testCase.originalGroup).toEqual(testCase.expectedGroup);
      });
    });
  });

  describe('updateGroup_setCircleCounted', () => {
    it('should set counted property for selected length takeoff circles', () => {
      const group = {
        annotations: [
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle1', counted: false },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line1', counted: false },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle2', counted: false },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line2', counted: false },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle3', counted: false },
        ],
      } as AnnotationGroup<LengthTakeoffAnnotation>;

      TestBed.inject(AnnotationUpdateHelper).updateGroup_setCircleCounted(group, ['circle2', 'circle3'], true);

      expect(group.annotations).toEqual([
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle1', counted: false },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line1', counted: false },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle2', counted: true },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line2', counted: false },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle3', counted: true },
      ]);
    });

    it('should set counted property for selected manual count takeoff circles', () => {
      const group = {
        annotations: [
          {
            groupType: AnnotationGroupType.manualCountTakeoff,
            type: AnnotationType.circle,
            id: 'circle1',
            counted: false,
          },
          {
            groupType: AnnotationGroupType.manualCountTakeoff,
            type: AnnotationType.circle,
            id: 'circle2',
            counted: false,
          },
          {
            groupType: AnnotationGroupType.manualCountTakeoff,
            type: AnnotationType.circle,
            id: 'circle3',
            counted: false,
          },
        ],
      } as AnnotationGroup<ManualCountTakeoffAnnotation>;

      TestBed.inject(AnnotationUpdateHelper).updateGroup_setCircleCounted(group, ['circle2', 'circle3'], true);

      expect(group.annotations).toEqual([
        {
          groupType: AnnotationGroupType.manualCountTakeoff,
          type: AnnotationType.circle,
          id: 'circle1',
          counted: false,
        },
        {
          groupType: AnnotationGroupType.manualCountTakeoff,
          type: AnnotationType.circle,
          id: 'circle2',
          counted: true,
        },
        {
          groupType: AnnotationGroupType.manualCountTakeoff,
          type: AnnotationType.circle,
          id: 'circle3',
          counted: true,
        },
      ]);
    });

    it('should set counted property for selected auto count takeoff circles', () => {
      const group = {
        annotations: [
          {
            groupType: AnnotationGroupType.autoCountTakeoff,
            type: AnnotationType.circle,
            id: 'circle1',
            counted: false,
          },
          {
            groupType: AnnotationGroupType.autoCountTakeoff,
            type: AnnotationType.circle,
            id: 'circle2',
            counted: false,
          },
          {
            groupType: AnnotationGroupType.autoCountTakeoff,
            type: AnnotationType.circle,
            id: 'circle3',
            counted: false,
          },
        ],
      } as AnnotationGroup<AutoCountTakeoffAnnotation>;

      TestBed.inject(AnnotationUpdateHelper).updateGroup_setCircleCounted(group, ['circle2', 'circle3'], true);

      expect(group.annotations).toEqual([
        { groupType: AnnotationGroupType.autoCountTakeoff, type: AnnotationType.circle, id: 'circle1', counted: false },
        { groupType: AnnotationGroupType.autoCountTakeoff, type: AnnotationType.circle, id: 'circle2', counted: true },
        { groupType: AnnotationGroupType.autoCountTakeoff, type: AnnotationType.circle, id: 'circle3', counted: true },
      ]);
    });
  });

  describe('updateGroup_setLineCounted', () => {
    it('should set counted property for selected length takeoff lines', () => {
      const group = {
        annotations: [
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle1', counted: false },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line1', counted: false },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle2', counted: false },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line2', counted: false },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle3', counted: false },
        ],
      } as AnnotationGroup<LengthTakeoffAnnotation>;

      TestBed.inject(AnnotationUpdateHelper).updateGroup_setLineCounted(group, ['line2'], true);

      expect(group.annotations).toEqual([
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle1', counted: false },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line1', counted: false },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle2', counted: false },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line2', counted: true },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle3', counted: false },
      ]);
    });
  });

  describe('updateGroup_setAdderOrElevation', () => {
    it('should set adder for selected length takeoff circles', () => {
      const group = {
        annotations: [
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle1', adder: 0 },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line1' },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle2', adder: 0 },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line2' },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle3', adder: 0 },
        ],
      } as AnnotationGroup<LengthTakeoffAnnotation>;

      TestBed.inject(AnnotationUpdateHelper).updateGroup_setAdderOrElevation(group, ['circle2', 'circle3'], 'adder', 4);

      expect(group.annotations).toEqual([
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle1', adder: 0 },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line1' },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle2', adder: 4 },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line2' },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle3', adder: 4 },
      ]);
    });

    it('should set elevation for selected length takeoff circles and lines', () => {
      const group = {
        annotations: [
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle1', elevation: 2 },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line1', elevation: 2 },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle2', elevation: 2 },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line2', elevation: 2 },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle3', elevation: 2 },
        ],
      } as AnnotationGroup<LengthTakeoffAnnotation>;

      TestBed.inject(AnnotationUpdateHelper).updateGroup_setAdderOrElevation(
        group,
        ['circle2', 'line2', 'circle3'],
        'elevation',
        4
      );

      expect(group.annotations).toEqual([
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle1', elevation: 2 },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line1', elevation: 2 },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle2', elevation: 4 },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, id: 'line2', elevation: 4 },
        { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, id: 'circle3', elevation: 4 },
      ]);
    });
  });
});
