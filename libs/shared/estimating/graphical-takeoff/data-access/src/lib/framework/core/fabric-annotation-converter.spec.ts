import { TestBed } from '@angular/core/testing';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  AreaTakeoffAnnotation,
  ArrowAnnotation,
  AutoCountTakeoffAnnotation,
  CircleAnnotation,
  CircleStyle,
  DimensionAnnotation,
  DimensionLineAnnotation,
  DimensionVertexAnnotation,
  FreehandHighlighterAnnotation,
  LengthTakeoffAnnotation,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
  LineHighlighterAnnotation,
  LinkedView,
  LinkedViewAnnotation,
  ManualCountTakeoffAnnotation,
  NoteAnnotation,
  PenAnnotation,
  PolygonAnnotation,
  PolygonWorkspaceAnnotation,
  RectangleAnnotation,
  RectangularWorkspaceAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import {
  FabricAreaTakeoffAnnotation,
  FabricArrowCircleAnnotation,
  FabricArrowLineAnnotation,
  FabricArrowTriangleAnnotation,
  FabricAutoCountTakeoffAnnotation,
  FabricCircleAnnotation,
  FabricDimensionLineAnnotation,
  FabricDimensionVertexAnnotation,
  FabricFreehandHighlighterAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  FabricLineHighlighterCircleAnnotation,
  FabricLineHighlighterLineAnnotation,
  FabricLinkedViewAnnotation,
  FabricManualCountTakeoffAnnotation,
  FabricNoteAnnotation,
  FabricPenAnnotation,
  FabricPolygonAnnotation,
  FabricPolygonWorkspaceAnnotation,
  FabricRectangleAnnotation,
  FabricRectangularWorkspaceAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { FabricExtensionsAmorphousVertex } from '../extensions/fabric.extensions.amorphous-vertex';
import { FabricExtensionsLinkedView } from '../extensions/fabric.extensions.linked-view';
import { FabricExtensionsObject } from '../extensions/fabric.extensions.object';
import { FabricExtensionsPolygonWorkspace } from '../extensions/fabric.extensions.polygon-workspace';
import { FabricExtensionsRectangleWorkspace } from '../extensions/fabric.extensions.rectangle-workspace';
import { FabricExtensionsStickyNote } from '../extensions/fabric.extensions.sticky-note';
import { SvgRenderer } from '../renderers/svg-renderer';
import { FabricAnnotationConverter } from './fabric-annotation-converter';

describe('FabricAnnotationConverter', () => {
  let fabricAnnotationConverter: FabricAnnotationConverter;
  let annotationObjectInfo: AnnotationObjectInfo;
  let logger: Logger;
  let svgRenderer: SvgRenderer;

  FabricExtensionsObject.initialize();
  FabricExtensionsAmorphousVertex.initialize();
  FabricExtensionsStickyNote.initialize();
  FabricExtensionsPolygonWorkspace.initialize();
  FabricExtensionsRectangleWorkspace.initialize();

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    logger = MockService(Logger);
    spyOnAllFunctions(logger);

    svgRenderer = MockService(SvgRenderer);
    spyOnAllFunctions(svgRenderer);

    new FabricExtensionsLinkedView(svgRenderer).initialize();

    fabricAnnotationConverter = TestBed.configureTestingModule({
      providers: [
        FabricAnnotationConverter,
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: Logger, useValue: logger },
        { provide: SvgRenderer, useValue: svgRenderer },
      ],
    }).inject(FabricAnnotationConverter);
  });

  describe('fromAnnotationGroups', () => {
    describe('areaTakeoff', () => {
      it('should convert to fabric area takeoff annotation correctly', () => {
        const groupId = 'group-1';
        const annotationId = 'ann-1';
        const userId = 'user-1';
        const annotationGroup: AnnotationGroup<AreaTakeoffAnnotation> = {
          customDescription: 'custom desc',
          description: 'desc',
          detailScaleMultiplier: 2,
          drawingId: 'drawing-1',
          estimateId: 'estimate-1',
          estimateLineItemId: 'takeoff-1',
          id: groupId,
          multiPageId: 'multi-1',
          order: 5,
          sourceName: 'source-A',
          subJobId: 'subJob-1',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Jane Doe' },
          workspaceId: 'workspace-1',
          annotations: [
            {
              angle: 0,
              area: 123.456,
              baseFill: '#abcdef',
              baseStroke: '#000000',
              baseStrokeDashArray: [4, 2],
              baseVertexStroke: '#111111',
              counted: true,
              drawingId: 'drawing-1',
              groupId,
              groupType: AnnotationGroupType.areaTakeoff,
              height: 200,
              hidden: false,
              id: annotationId,
              isIsometric: false,
              layerId: 'layer-1',
              left: 50,
              length: 300,
              locked: false,
              opacity: 0.9,
              originX: 'left',
              originY: 'top',
              points: [
                { x: 0, y: 0 },
                { x: 100, y: 0 },
                { x: 100, y: 50 },
                { x: 0, y: 50 },
              ],
              rawLength: 310,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 2,
              styleId: 'style-1',
              takeoffId: 'takeoff-1',
              top: 75,
              type: AnnotationType.polygon,
              version: 1,
              visible: true,
              width: 100,
            },
          ],
        };

        // act
        const result = fabricAnnotationConverter.fromAnnotationGroups([annotationGroup]);

        // assert
        expect(result).toHaveLength(1);
        const fabricObj = result[0] as FabricAreaTakeoffAnnotation;
        expect(fabricObj.type).toBe('polygon');
        expect(fabricObj.groupId).toBe(groupId);
        expect(fabricObj.id).toBe(annotationId);
        expect(fabricObj.points).toHaveLength(4);
        expect(fabricObj.area).toBeCloseTo(123.456, 5);
        expect(fabricObj.length).toBe(300);
        expect(fabricObj.rawLength).toBe(310);
        expect(fabricObj.baseFill).toBe('#abcdef');
        expect(fabricObj.baseStrokeDashArray).toEqual([4, 2]);
        expect(fabricObj.scaleX).toBe(1);
        expect(fabricObj.scaleY).toBe(1);
        expect(fabricObj.detailScaleMultiplier).toBe(2);
        expect(fabricObj.customDescription).toBe('custom desc');
        expect(fabricObj.userId).toBe(userId);
        expect(fabricObj.userName).toBe('Jane Doe');
      });
    });

    describe('arrow', () => {
      it('should convert to fabric arrow annotation correctly', () => {
        const groupId = 'arrow-group';
        const triangleId = 'tri-1';
        const lineId = 'line-1';
        const circleId = 'cir-1';
        const userId = 'user-arrow';
        const group: AnnotationGroup<ArrowAnnotation> = {
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 1,
          drawingId: 'drawing-A',
          estimateId: 'estimate-A',
          estimateLineItemId: undefined,
          id: groupId,
          multiPageId: 'mp-2',
          order: 7,
          sourceName: 'src-arrow',
          subJobId: 'subJob-A',
          totalIsoLength: undefined,
          user: { id: userId, name: 'John Smith' },
          workspaceId: 'ws-arrow',
          annotations: [
            {
              type: AnnotationType.triangle,
              angle: 0,
              baseFill: '#ff0000',
              baseStroke: '#010203',
              baseStrokeDashArray: [2, 1],
              baseVertexStroke: '#222222',
              connectionIds: [{ attach: 'start', lineId: 'line-xyz' }],
              drawingId: 'drawing-A',
              groupId,
              groupType: AnnotationGroupType.arrow,
              height: 10,
              hidden: false,
              id: triangleId,
              isIsometric: false,
              layerId: 'layer-arrow',
              left: 5,
              locked: false,
              opacity: 1,
              ordinal: 1,
              originX: 'left',
              originY: 'top',
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 1,
              styleId: 'style-arrow',
              top: 6,
              version: 1,
              visible: true,
              width: 8,
            },
            {
              type: AnnotationType.line,
              angle: 0,
              baseStroke: '#030201',
              baseStrokeDashArray: [5, 3],
              drawingId: 'drawing-A',
              groupId,
              groupType: AnnotationGroupType.arrow,
              height: 0,
              hidden: false,
              id: lineId,
              isIsometric: false,
              layerId: 'layer-arrow',
              left: 0,
              length: 20,
              locked: false,
              opacity: 1,
              ordinal: 2,
              originX: 'left',
              originY: 'top',
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 2,
              styleId: 'style-arrow',
              top: 0,
              version: 1,
              visible: true,
              width: 0,
              x1: 0,
              y1: 0,
              x2: 20,
              y2: 0,
            },
            {
              type: AnnotationType.circle,
              angle: 0,
              baseFill: '#00ff00',
              baseStroke: '#0a0b0c',
              baseVertexStroke: '#333333',
              circleStyle: CircleStyle.circle,
              connectionIds: [{ attach: 'end', lineId: 'line-xyz' }],
              drawingId: 'drawing-A',
              groupId,
              groupType: AnnotationGroupType.arrow,
              height: 10,
              hidden: false,
              id: circleId,
              isIsometric: false,
              layerId: 'layer-arrow',
              left: 25,
              locked: false,
              opacity: 1,
              ordinal: 3,
              originX: 'left',
              originY: 'top',
              radius: 5,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 1,
              styleId: 'style-arrow',
              symbolPointId: 'sym-1',
              top: 5,
              version: 1,
              visible: true,
              width: 10,
            },
          ],
        };

        // act
        const result = fabricAnnotationConverter.fromAnnotationGroups([group]);

        // assert
        expect(result).toHaveLength(3);
        const triangle = result.find((r) => r.id === triangleId) as FabricArrowTriangleAnnotation;
        const line = result.find((r) => r.id === lineId) as FabricArrowLineAnnotation;
        const circle = result.find((r) => r.id === circleId) as FabricArrowCircleAnnotation;
        expect(triangle.type).toBe(AnnotationType.triangle);
        expect(line.type).toBe(AnnotationType.line);
        expect(circle.type).toBe(AnnotationType.circle);
        expect(triangle.ordinal).toBe(1);
        expect(line.ordinal).toBe(2);
        expect(circle.ordinal).toBe(3);
        expect(circle.radius).toBe(5);
        expect(line.strokeWidth).toBe(2);
        expect(triangle.baseFill).toBe('#ff0000');
        expect(line.baseStrokeDashArray).toEqual([5, 3]);
        expect(circle.circleStyle).toBe('circle');
        expect(circle.symbolPointId).toBe('sym-1');
      });
    });

    describe('autoCount takeoff', () => {
      it('should convert to fabric autoCount takeoff annotations correctly', () => {
        const groupId = 'ac-group';
        const userId = 'user-ac';
        const annotationId1 = 'ac-1';
        const annotationId2 = 'ac-2';
        const group: AnnotationGroup<AutoCountTakeoffAnnotation> = {
          customDescription: 'auto count desc',
          description: 'auto count',
          detailScaleMultiplier: 1.5,
          drawingId: 'drawing-AC',
          estimateId: 'estimate-AC',
          estimateLineItemId: 'takeoff-AC',
          id: groupId,
          multiPageId: 'mp-ac',
          order: 3,
          sourceName: 'src-ac',
          subJobId: 'subJob-ac',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Alice' },
          workspaceId: 'ws-ac',
          annotations: [
            {
              type: AnnotationType.circle,
              angle: 0,
              area: 0,
              baseFill: '#111111',
              baseStroke: '#222222',
              baseVertexStroke: '#333333',
              circleStyle: CircleStyle.circleOutline,
              counted: true,
              drawingId: 'drawing-AC',
              groupId,
              groupType: AnnotationGroupType.autoCountTakeoff,
              height: 20,
              hidden: false,
              id: annotationId1,
              isIsometric: false,
              layerId: 'layer-ac',
              left: 15,
              length: 0,
              locked: false,
              opacity: 1,
              ordinal: 1,
              originX: 'left',
              originY: 'top',
              radius: 10,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 2,
              styleId: 'style-ac',
              symbolPointId: 'sym-ac-1',
              takeoffId: 'takeoff-AC',
              top: 25,
              version: 1,
              visible: true,
              width: 20,
              pointText: '1',
              pointTextBackground: '#ffffff',
              pointTextColor: '#000000',
            },
            {
              type: AnnotationType.circle,
              angle: 0,
              area: 0,
              baseFill: '#444444',
              baseStroke: '#555555',
              baseVertexStroke: '#666666',
              circleStyle: CircleStyle.circleOutline,
              counted: false,
              drawingId: 'drawing-AC',
              groupId,
              groupType: AnnotationGroupType.autoCountTakeoff,
              height: 22,
              hidden: false,
              id: annotationId2,
              isIsometric: false,
              layerId: 'layer-ac',
              left: 50,
              length: 0,
              locked: false,
              opacity: 0.9,
              ordinal: 2,
              originX: 'left',
              originY: 'top',
              radius: 11,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 1,
              styleId: 'style-ac',
              symbolPointId: 'sym-ac-2',
              takeoffId: 'takeoff-AC',
              top: 60,
              version: 1,
              visible: true,
              width: 22,
              pointText: '2',
              pointTextBackground: '#ffffff',
              pointTextColor: '#000000',
            },
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([group]);

        // Assert
        expect(result).toHaveLength(2);
        const first = result.find((r) => r.id === annotationId1) as FabricAutoCountTakeoffAnnotation;
        const second = result.find((r) => r.id === annotationId2) as FabricAutoCountTakeoffAnnotation;
        expect(first.groupType).toBe(AnnotationGroupType.autoCountTakeoff);
        expect(second.groupType).toBe(AnnotationGroupType.autoCountTakeoff);
        expect(first.circleStyle).toBe(CircleStyle.circleOutline);
        expect(second.circleStyle).toBe(CircleStyle.circleOutline);
        expect(first.symbolPointId).toBe('sym-ac-1');
        expect(second.symbolPointId).toBe('sym-ac-2');
        expect(first.counted).toBe(true);
        expect(second.counted).toBe(false);
        expect(first.pointText).toBe('1');
        expect(second.pointText).toBe('2');
        expect(first.ordinal).toBe(1);
        expect(second.ordinal).toBe(2);
        expect(first.radius).toBe(10);
        expect(second.radius).toBe(11);
        expect(first.takeoffId).toBe('takeoff-AC');
        expect(second.takeoffId).toBe('takeoff-AC');
      });
    });

    describe('circle', () => {
      it('should convert to fabric circle annotation correctly', () => {
        const groupId = 'circle-group-1';
        const annotationId = 'circle-ann-1';
        const userId = 'user-circle';
        const radius = 12;
        const annotationGroup: AnnotationGroup<CircleAnnotation> = {
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 1.25,
          drawingId: 'drawing-C',
          estimateId: 'estimate-C',
          estimateLineItemId: undefined,
          id: groupId,
          multiPageId: 'mp-circle',
          order: 10,
          sourceName: 'src-circle',
          subJobId: 'subJob-circle',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Circle User' },
          workspaceId: 'ws-circle',
          annotations: [
            {
              type: AnnotationType.circle,
              angle: 0,
              area: Math.PI * radius * radius * 1.25,
              baseFill: '#123456',
              baseStroke: '#654321',
              baseVertexStroke: '#abcdef',
              drawingId: 'drawing-C',
              groupId,
              groupType: AnnotationGroupType.circle,
              height: radius * 2,
              hidden: false,
              id: annotationId,
              isIsometric: false,
              layerId: 'layer-circle',
              left: 40,
              length: 2 * Math.PI * radius * 1.25,
              locked: false,
              opacity: 0.85,
              originX: 'left',
              originY: 'top',
              radius,
              rawLength: 2 * Math.PI * radius,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 3,
              styleId: 'style-circle',
              top: 75,
              version: 1,
              visible: true,
              width: radius * 2,
            },
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([annotationGroup]);

        // Assert
        expect(result).toHaveLength(1);
        const circle = result[0] as FabricCircleAnnotation;
        expect(circle.type).toBe(AnnotationType.circle);
        expect(circle.groupId).toBe(groupId);
        expect(circle.id).toBe(annotationId);
        expect(circle.radius).toBe(radius);
        expect(circle.area).toBeCloseTo(Math.PI * radius * radius * 1.25, 5);
        expect(circle.length).toBeCloseTo(2 * Math.PI * radius * 1.25, 5);
        expect(circle.rawLength).toBeCloseTo(2 * Math.PI * radius, 5);
        expect(circle.detailScaleMultiplier).toBe(1.25);
        expect(circle.baseFill).toBe('#123456');
        expect(circle.baseStroke).toBe('#654321');
        expect(circle.baseVertexStroke).toBe('#abcdef');
        expect(circle.userId).toBe(userId);
        expect(circle.userName).toBe('Circle User');
        expect(circle.opacity).toBe(0.85);
        expect(circle.strokeWidth).toBe(3);
      });
    });

    describe('dimension', () => {
      it('should convert to fabric dimension annotations correctly', () => {
        const groupId = 'dimension-group-1';
        const lineId = 'dimension-line-1';
        const vertexId = 'dimension-vertex-1';
        const userId = 'user-dimension';
        const annotationGroup: AnnotationGroup<DimensionAnnotation> = {
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 1.1,
          drawingId: 'drawing-D',
          estimateId: 'estimate-D',
          estimateLineItemId: undefined,
          id: groupId,
          multiPageId: 'mp-dim',
          order: 4,
          sourceName: 'src-dimension',
          subJobId: 'subJob-dimension',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Dimension User' },
          workspaceId: 'ws-dimension',
          annotations: [
            {
              type: AnnotationType.line,
              angle: 0,
              baseStroke: '#101010',
              baseStrokeDashArray: [3, 2],
              drawingId: 'drawing-D',
              groupId,
              groupType: AnnotationGroupType.dimension,
              height: 0,
              hidden: false,
              id: lineId,
              isIsometric: false,
              layerId: 'layer-dimension',
              left: 0,
              length: 50,
              locked: false,
              opacity: 1,
              originX: 'left',
              originY: 'top',
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 2,
              styleId: 'style-dimension',
              top: 0,
              version: 1,
              visible: true,
              width: 0,
              x1: 0,
              y1: 0,
              x2: 50,
              y2: 0,
            } as DimensionLineAnnotation,
            {
              type: AnnotationType.amorphousVertex,
              angle: 0,
              baseStroke: '#202020',
              connectionIds: [{ attach: 'end', lineId }],
              drawingId: 'drawing-D',
              groupId,
              groupType: AnnotationGroupType.dimension,
              height: 10,
              hidden: false,
              id: vertexId,
              isIsometric: false,
              layerId: 'layer-dimension',
              left: 55,
              lineEnding: 'arrow',
              locked: false,
              opacity: 0.9,
              originX: 'left',
              originY: 'top',
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 1,
              styleId: 'style-dimension',
              top: 5,
              version: 1,
              visible: true,
              width: 10,
            } as DimensionVertexAnnotation,
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([annotationGroup]);

        // Assert
        expect(result).toHaveLength(2);
        const line = result.find((r) => r.id === lineId) as FabricDimensionLineAnnotation;
        const vertex = result.find((r) => r.id === vertexId) as FabricDimensionVertexAnnotation;
        expect(line.type).toBe(AnnotationType.line);
        expect(vertex.type).toBe(AnnotationType.amorphousVertex);
        expect(line.baseStrokeDashArray).toEqual([3, 2]);
        expect(vertex.lineEnding).toBe('arrow');
        expect(vertex.connectionIds).toEqual([{ attach: 'end', lineId }]);
        expect(line.groupId).toBe(groupId);
        expect(vertex.groupId).toBe(groupId);
        expect(line.detailScaleMultiplier).toBe(1.1);
        expect(vertex.detailScaleMultiplier).toBe(1.1);
        expect(line.userId).toBe(userId);
        expect(vertex.userId).toBe(userId);
        expect(line.userName).toBe('Dimension User');
        expect(vertex.userName).toBe('Dimension User');
        expect(line.length).toBe(50);
        expect(line.x1).toBe(0);
        expect(line.x2).toBe(50);
        expect(vertex.opacity).toBe(0.9);
      });
    });

    describe('freehand highlighter', () => {
      it('should convert to fabric freehand highlighter annotation correctly', () => {
        const groupId = 'fh-group-1';
        const annotationId = 'fh-ann-1';
        const userId = 'user-freehand';
        const pathCommands = [['M', 0, 0], ['L', 5, 0], ['L', 5, 5], ['L', 0, 5], ['Z']];
        const highlighterPath = JSON.stringify(pathCommands);
        const annotationGroup: AnnotationGroup<FreehandHighlighterAnnotation> = {
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 0.8,
          drawingId: 'drawing-FH',
          estimateId: 'estimate-FH',
          estimateLineItemId: undefined,
          id: groupId,
          multiPageId: 'mp-fh',
          order: 9,
          sourceName: 'src-freehand',
          subJobId: 'subJob-freehand',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Freehand User' },
          workspaceId: 'ws-freehand',
          annotations: [
            {
              type: AnnotationType.path,
              angle: 0,
              baseStroke: '#ffcc00',
              drawingId: 'drawing-FH',
              groupId,
              groupType: AnnotationGroupType.freehandHighlighter,
              height: 5,
              hidden: false,
              highlighterPath,
              id: annotationId,
              isIsometric: false,
              layerId: 'layer-freehand',
              left: 20,
              locked: false,
              opacity: 0.75,
              originX: 'left',
              originY: 'top',
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 4,
              styleId: 'style-freehand',
              top: 30,
              version: 1,
              visible: true,
              width: 5,
            },
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([annotationGroup]);

        // Assert
        expect(result).toHaveLength(1);
        const fh = result[0] as FabricFreehandHighlighterAnnotation;
        expect(fh.type).toBe(AnnotationType.path);
        expect(fh.groupId).toBe(groupId);
        expect(fh.id).toBe(annotationId);
        expect(fh.detailScaleMultiplier).toBe(0.8);
        expect(fh.userId).toBe(userId);
        expect(fh.userName).toBe('Freehand User');
        expect(fh.baseStroke).toBe('#ffcc00');
        expect(fh.opacity).toBe(0.75);
        expect(fh.strokeWidth).toBe(4);
        expect(Array.isArray(fh.path)).toBe(true);
        expect(fh.path.length).toBe(pathCommands.length);
      });
    });

    describe('length takeoff', () => {
      it('should convert to fabric length takeoff annotations correctly', () => {
        const groupId = 'length-group-1';
        const circleId = 'length-circle-1';
        const lineId = 'length-line-1';
        const circleId2 = 'length-circle-2';
        const userId = 'user-length';
        const radius = 6;
        const annotationGroup: AnnotationGroup<LengthTakeoffAnnotation> = {
          customDescription: 'length custom',
          description: 'length desc',
          detailScaleMultiplier: 1.3,
          drawingId: 'drawing-LT',
          estimateId: 'estimate-LT',
          estimateLineItemId: 'takeoff-LT',
          id: groupId,
          multiPageId: 'mp-length',
          order: 11,
          sourceName: 'src-length',
          subJobId: 'subJob-length',
          totalIsoLength: 999,
          user: { id: userId, name: 'Length User' },
          workspaceId: 'ws-length',
          annotations: [
            {
              type: AnnotationType.circle,
              angle: 0,
              adder: 2,
              area: 0,
              baseFill: '#112233',
              baseStroke: '#223344',
              baseVertexStroke: '#334455',
              circleStyle: CircleStyle.circleOutline,
              connectionIds: [{ attach: 'start', lineId }],
              counted: true,
              drawingId: 'drawing-LT',
              elevation: 5,
              groupId,
              groupType: AnnotationGroupType.lengthTakeoff,
              height: radius * 2,
              hidden: false,
              id: circleId,
              isIsometric: false,
              layerId: 'layer-length',
              left: 40,
              length: 2 * Math.PI * radius,
              locked: false,
              multiDrawingLink: {
                linkRevisionId: 'rev-2',
                linkDrawingName: 'Other Drawing',
                linkPointId: 'point-2',
                linkGroupId: 'group-xyz',
                thisRevisionId: 'rev-1',
                thisDrawingName: 'Current Drawing',
                allCounts: [
                  {
                    revisionId: 'rev-1',
                    linkPointId: 'point-1',
                    groupId: groupId,
                    drawingName: 'Current Drawing',
                    length: 120,
                    count: 2,
                    segment: 1,
                  },
                ],
              },
              opacity: 0.8,
              ordinal: 1,
              originX: 'left',
              originY: 'top',
              pointText: 'C1',
              pointTextBackground: '#ffffff',
              pointTextColor: '#000000',
              radius,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 3,
              styleId: 'style-length',
              symbolPointId: 'sym-length-1',
              takeoffId: 'takeoff-LT',
              top: 25,
              version: 1,
              visible: true,
              width: radius * 2,
            } as LengthTakeoffCircleAnnotation,
            {
              type: AnnotationType.line,
              angle: 0,
              baseStroke: '#556677',
              baseStrokeDashArray: [4, 3],
              counted: false,
              drawingId: 'drawing-LT',
              elevation: 10,
              groupId,
              groupType: AnnotationGroupType.lengthTakeoff,
              height: 0,
              hidden: false,
              id: lineId,
              isIsometric: false,
              layerId: 'layer-length',
              left: 10,
              length: 120,
              locked: false,
              opacity: 1,
              ordinal: 2,
              originX: 'left',
              originY: 'top',
              rawLength: 122,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 2,
              styleId: 'style-length',
              takeoffId: 'takeoff-LT',
              top: 10,
              version: 1,
              visible: true,
              width: 0,
              x1: 10,
              y1: 10,
              x2: 130,
              y2: 10,
            } as LengthTakeoffLineAnnotation,
            {
              type: AnnotationType.circle,
              angle: 0,
              adder: undefined,
              area: 0,
              baseFill: '#778899',
              baseStroke: '#8899aa',
              baseVertexStroke: '#99aabb',
              circleStyle: CircleStyle.circleOutline,
              connectionIds: [{ attach: 'end', lineId }],
              counted: false,
              drawingId: 'drawing-LT',
              elevation: 7,
              groupId,
              groupType: AnnotationGroupType.lengthTakeoff,
              height: radius * 2,
              hidden: false,
              id: circleId2,
              isIsometric: false,
              layerId: 'layer-length',
              left: 140,
              length: 2 * Math.PI * radius,
              locked: false,
              opacity: 0.9,
              ordinal: 3,
              originX: 'left',
              originY: 'top',
              pointText: 'C2',
              pointTextBackground: '#ffffff',
              pointTextColor: '#000000',
              radius,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 2,
              styleId: 'style-length',
              symbolPointId: undefined,
              takeoffId: 'takeoff-LT',
              top: 25,
              version: 1,
              visible: true,
              width: radius * 2,
            } as LengthTakeoffCircleAnnotation,
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([annotationGroup]);

        // Assert
        expect(result).toHaveLength(3);
        const circle = result.find((r) => r.id === circleId) as FabricLengthTakeoffCircleAnnotation;
        const line = result.find((r) => r.id === lineId) as FabricLengthTakeoffLineAnnotation;
        const circle2 = result.find((r) => r.id === circleId2) as FabricLengthTakeoffCircleAnnotation;
        expect(circle.type).toBe(AnnotationType.circle);
        expect(line.type).toBe(AnnotationType.line);
        expect(circle2.type).toBe(AnnotationType.circle);
        expect(circle.circleStyle).toBe(CircleStyle.circleOutline);
        expect(circle2.circleStyle).toBe(CircleStyle.circleOutline);
        expect(circle.adder).toBe(2);
        expect(circle.symbolPointId).toBe('sym-length-1');
        expect(circle2.symbolPointId).toBeUndefined();
        expect(circle.pointText).toBe('C1');
        expect(circle2.pointText).toBe('C2');
        expect(circle.counted).toBe(true);
        expect(circle2.counted).toBe(false);
        expect(circle.ordinal).toBe(1);
        expect(line.ordinal).toBe(2);
        expect(circle2.ordinal).toBe(3);
        expect(line.baseStrokeDashArray).toEqual([4, 3]);
        expect(line.rawLength).toBe(122);
        expect(circle.multiDrawingLink?.linkRevisionId).toBe('rev-2');
        expect(circle.multiDrawingLink?.allCounts?.[0]?.length).toBe(120);
        expect(circle.detailScaleMultiplier).toBe(1.3);
        expect(line.detailScaleMultiplier).toBe(1.3);
        expect(circle2.detailScaleMultiplier).toBe(1.3);
        expect(circle.elevation).toBe(5);
        expect(line.elevation).toBe(10);
        expect(circle2.elevation).toBe(7);
        expect(circle.takeoffId).toBe('takeoff-LT');
        expect(line.takeoffId).toBe('takeoff-LT');
        expect(circle2.takeoffId).toBe('takeoff-LT');
        expect(circle.groupType).toBe(AnnotationGroupType.lengthTakeoff);
        expect(line.groupType).toBe(AnnotationGroupType.lengthTakeoff);
        expect(circle2.groupType).toBe(AnnotationGroupType.lengthTakeoff);
        expect(circle.userId).toBe(userId);
        expect(line.userId).toBe(userId);
        expect(circle2.userId).toBe(userId);
        expect(circle.userName).toBe('Length User');
        expect(line.userName).toBe('Length User');
        expect(circle2.userName).toBe('Length User');
      });
    });

    describe('line highlighter', () => {
      it('should convert to fabric line highlighter annotations correctly', () => {
        const groupId = 'lh-group-1';
        const circleId = 'lh-circ-1';
        const lineId = 'lh-line-1';
        const circleId2 = 'lh-circ-2';
        const userId = 'user-line-highlighter';

        const group: AnnotationGroup<LineHighlighterAnnotation> = {
          customDescription: 'line highlighter desc',
          description: 'line highlighter',
          detailScaleMultiplier: 1.25,
          drawingId: 'drawing-LH',
          estimateId: 'estimate-LH',
          estimateLineItemId: undefined,
          id: groupId,
          multiPageId: 'mp-lh',
          order: 11,
          sourceName: 'src-lh',
          subJobId: 'subJob-lh',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Lydia' },
          workspaceId: 'ws-lh',
          annotations: [
            {
              type: AnnotationType.circle,
              angle: 0,
              baseFill: '#aaaaaa',
              baseStroke: '#bbbbbb',
              baseVertexStroke: '#cccccc',
              connectionIds: [{ attach: 'start', lineId }],
              drawingId: 'drawing-LH',
              groupId,
              groupType: AnnotationGroupType.lineHighlighter,
              height: 16,
              hidden: false,
              id: circleId,
              isIsometric: false,
              layerId: 'layer-lh',
              left: 40,
              locked: false,
              opacity: 1,
              originX: 'left',
              originY: 'top',
              radius: 8,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 2,
              styleId: 'style-lh',
              top: 80,
              version: 1,
              visible: true,
              width: 16,
            },
            {
              type: AnnotationType.line,
              angle: 0,
              baseStroke: '#dddddd',
              drawingId: 'drawing-LH',
              groupId,
              groupType: AnnotationGroupType.lineHighlighter,
              height: 0,
              hidden: false,
              id: lineId,
              isIsometric: false,
              layerId: 'layer-lh',
              left: 0,
              length: 25,
              locked: false,
              opacity: 0.95,
              originX: 'left',
              originY: 'top',
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 3,
              styleId: 'style-lh',
              top: 0,
              version: 1,
              visible: true,
              width: 0,
              x1: 40,
              y1: 88,
              x2: 80,
              y2: 88,
            },
            {
              type: AnnotationType.circle,
              angle: 0,
              baseFill: '#ddddaa',
              baseStroke: '#eeeeee',
              baseVertexStroke: '#ffffff',
              connectionIds: [{ attach: 'end', lineId }],
              drawingId: 'drawing-LH',
              groupId,
              groupType: AnnotationGroupType.lineHighlighter,
              height: 16,
              hidden: false,
              id: circleId2,
              isIsometric: false,
              layerId: 'layer-lh',
              left: 80,
              locked: false,
              opacity: 0.9,
              originX: 'left',
              originY: 'top',
              radius: 8,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 2,
              styleId: 'style-lh',
              top: 80,
              version: 1,
              visible: true,
              width: 16,
            },
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([group]);

        // Assert
        expect(result).toHaveLength(3);
        const circle = result.find((r) => r.id === circleId) as FabricLineHighlighterCircleAnnotation;
        const line = result.find((r) => r.id === lineId) as FabricLineHighlighterLineAnnotation;
        const circle2 = result.find((r) => r.id === circleId2) as FabricLineHighlighterCircleAnnotation;
        expect(circle).toBeTruthy();
        expect(line).toBeTruthy();
        expect(circle2).toBeTruthy();
        expect(circle.type).toBe(AnnotationType.circle);
        expect(line.type).toBe(AnnotationType.line);
        expect(circle2.type).toBe(AnnotationType.circle);
        expect(circle.radius).toBe(8);
        expect(circle2.radius).toBe(8);
        expect(line.length).toBe(25);
        expect(circle.connectionIds?.[0]?.lineId).toBe(lineId);
        expect(circle2.connectionIds?.[0]?.lineId).toBe(lineId);
        expect(circle.detailScaleMultiplier).toBe(1.25);
        expect(line.detailScaleMultiplier).toBe(1.25);
        expect(circle2.detailScaleMultiplier).toBe(1.25);
        expect(circle.userId).toBe(userId);
        expect(line.userId).toBe(userId);
        expect(circle2.userId).toBe(userId);
      });
    });

    describe('linked view', () => {
      it('should convert to fabric linked view annotation correctly', () => {
        const groupId = 'lv-group-1';
        const annotationId = 'lv-ann-1';
        const userId = 'user-linked-view';
        const linkedView: LinkedView = {
          linkedViewPartnerDrawingId: 'drawing-partner-1',
          linkedViewPartnerGroupId: 'group-partner-1',
          linkedViewUseRadius: true,
          viewport: { a: 1, b: 0, c: 0, d: 1, tx: 100, ty: 200 },
        };

        const annotationGroup: AnnotationGroup<LinkedViewAnnotation> = {
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 0.9,
          drawingId: 'drawing-LV',
          estimateId: 'estimate-LV',
          estimateLineItemId: undefined,
          id: groupId,
          multiPageId: 'mp-lv',
          order: 13,
          sourceName: 'src-linked-view',
          subJobId: 'subJob-linked-view',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Linked View User' },
          workspaceId: 'ws-linked-view',
          annotations: [
            {
              type: AnnotationType.linkedView,
              angle: 0,
              baseStroke: '#123123',
              drawingId: 'drawing-LV',
              groupId,
              groupType: AnnotationGroupType.linkedView,
              height: 20,
              hidden: false,
              id: annotationId,
              isIsometric: false,
              layerId: 'layer-linked-view',
              left: 75,
              linkedView,
              locked: false,
              opacity: 0.6,
              originX: 'left',
              originY: 'top',
              radius: 10,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 2,
              styleId: 'style-linked-view',
              top: 125,
              version: 1,
              visible: true,
              width: 20,
            },
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([annotationGroup]);

        // Assert
        expect(result).toHaveLength(1);
        const lv = result[0] as FabricLinkedViewAnnotation;
        expect(lv.type).toBe(AnnotationType.linkedView);
        expect(lv.groupType).toBe(AnnotationGroupType.linkedView);
        expect(lv.groupId).toBe(groupId);
        expect(lv.id).toBe(annotationId);
        expect(lv.radius).toBe(10);
        expect(lv.detailScaleMultiplier).toBe(0.9);
        expect(lv.baseStroke).toBe('#123123');
        expect(lv.userId).toBe(userId);
        expect(lv.userName).toBe('Linked View User');
        expect(lv.linkedView.linkedViewPartnerDrawingId).toBe('drawing-partner-1');
        expect(lv.linkedView.linkedViewPartnerGroupId).toBe('group-partner-1');
        expect(lv.linkedView.linkedViewUseRadius).toBe(true);
        expect(lv.linkedView.viewport.tx).toBe(100);
        expect(lv.linkedView.viewport.ty).toBe(200);
        expect(lv.linkedView.viewport.a).toBe(1);
        expect(lv.linkedView.viewport.d).toBe(1);
      });
    });

    describe('manual count', () => {
      it('should convert to fabric manual count takeoff annotations correctly', () => {
        const groupId = 'mc-group-1';
        const circleId1 = 'mc-circ-1';
        const circleId2 = 'mc-circ-2';
        const userId = 'user-manual-count';

        const group: AnnotationGroup<ManualCountTakeoffAnnotation> = {
          customDescription: 'manual count desc',
          description: 'manual count',
          detailScaleMultiplier: 1.4,
          drawingId: 'drawing-MC',
          estimateId: 'estimate-MC',
          estimateLineItemId: 'takeoff-MC',
          id: groupId,
          multiPageId: 'mp-mc',
          order: 14,
          sourceName: 'src-manual-count',
          subJobId: 'subJob-manual-count',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Manual Count User' },
          workspaceId: 'ws-manual-count',
          annotations: [
            {
              type: AnnotationType.circle,
              angle: 0,
              area: 0,
              baseFill: '#aa11aa',
              baseStroke: '#bb22bb',
              baseVertexStroke: '#cc33cc',
              circleStyle: CircleStyle.circleOutline,
              counted: true,
              drawingId: 'drawing-MC',
              endPoint: { name: 'start' },
              groupId,
              groupType: AnnotationGroupType.manualCountTakeoff,
              height: 18,
              hidden: false,
              id: circleId1,
              isIsometric: false,
              layerId: 'layer-mc',
              left: 40,
              length: 0,
              locked: false,
              multiDrawingLink: {
                linkRevisionId: 'rev-2',
                linkDrawingName: 'Other Drawing',
                linkPointId: 'point-2',
                linkGroupId: 'group-xyz',
                thisRevisionId: 'rev-1',
                thisDrawingName: 'Current Drawing',
                allCounts: [
                  {
                    revisionId: 'rev-1',
                    linkPointId: 'point-1',
                    groupId: groupId,
                    drawingName: 'Current Drawing',
                    length: 0,
                    count: 5,
                    segment: 1,
                  },
                ],
              },
              opacity: 0.85,
              ordinal: 1,
              originX: 'left',
              originY: 'top',
              pointText: '1',
              pointTextBackground: '#ffffff',
              pointTextColor: '#000000',
              radius: 9,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 2,
              styleId: 'style-mc',
              symbolPointId: 'sym-mc-1',
              takeoffId: 'takeoff-MC',
              top: 80,
              version: 1,
              visible: true,
              width: 18,
            },
            {
              type: AnnotationType.circle,
              angle: 0,
              area: 0,
              baseFill: '#dd44dd',
              baseStroke: '#ee55ee',
              baseVertexStroke: '#ff66ff',
              circleStyle: CircleStyle.circleOutline,
              counted: false,
              drawingId: 'drawing-MC',
              endPoint: { name: 'end' },
              groupId,
              groupType: AnnotationGroupType.manualCountTakeoff,
              height: 18,
              hidden: false,
              id: circleId2,
              isIsometric: false,
              layerId: 'layer-mc',
              left: 80,
              length: 0,
              locked: false,
              multiDrawingLink: undefined,
              opacity: 0.75,
              ordinal: 2,
              originX: 'left',
              originY: 'top',
              pointText: '2',
              pointTextBackground: '#ffffff',
              pointTextColor: '#000000',
              radius: 9,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 1,
              styleId: 'style-mc',
              symbolPointId: undefined,
              takeoffId: 'takeoff-MC',
              top: 80,
              version: 1,
              visible: true,
              width: 18,
            },
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([group]);

        // Assert
        expect(result).toHaveLength(2);
        const first = result.find((r) => r.id === circleId1) as FabricManualCountTakeoffAnnotation;
        const second = result.find((r) => r.id === circleId2) as FabricManualCountTakeoffAnnotation;
        expect(first.circleStyle).toBe(CircleStyle.circleOutline);
        expect(second.circleStyle).toBe(CircleStyle.circleOutline);
        expect(first.counted).toBe(true);
        expect(second.counted).toBe(false);
        expect(first.ordinal).toBe(1);
        expect(second.ordinal).toBe(2);
        expect(first.pointText).toBe('1');
        expect(second.pointText).toBe('2');
        expect(first.symbolPointId).toBe('sym-mc-1');
        expect(second.symbolPointId).toBeUndefined();
        expect(first.multiDrawingLink?.linkRevisionId).toBe('rev-2');
        expect(second.multiDrawingLink).toBeUndefined();
        expect(first.detailScaleMultiplier).toBe(1.4);
        expect(second.detailScaleMultiplier).toBe(1.4);
        expect(first.userId).toBe(userId);
        expect(second.userId).toBe(userId);
        expect(first.userName).toBe('Manual Count User');
        expect(second.userName).toBe('Manual Count User');
      });
    });

    describe('note', () => {
      it('should convert to fabric note annotations correctly', () => {
        const groupId = 'note-group-1';
        const annotationId = 'note-ann-1';
        const userId = 'user-note';
        const group: AnnotationGroup<NoteAnnotation> = {
          customDescription: 'note custom',
          description: 'note desc',
          detailScaleMultiplier: 0.75,
          drawingId: 'drawing-N',
          estimateId: 'estimate-N',
          estimateLineItemId: undefined,
          id: groupId,
          multiPageId: 'mp-note',
          order: 16,
          sourceName: 'src-note',
          subJobId: 'subJob-note',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Note User' },
          workspaceId: 'ws-note',
          annotations: [
            {
              type: AnnotationType.note,
              angle: 0,
              baseFill: '#ffeeaa',
              baseStroke: '#112233',
              drawingId: 'drawing-N',
              groupId,
              groupType: AnnotationGroupType.note,
              height: 40,
              hidden: false,
              id: annotationId,
              isIsometric: false,
              layerId: 'layer-note',
              left: 120,
              locked: false,
              opacity: 0.65,
              originX: 'left',
              originY: 'top',
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 1,
              styleId: 'style-note',
              text: 'Hello linked note',
              fontFamily: 'Arial',
              fontSize: '14',
              fontWeight: 'bold',
              top: 200,
              version: 1,
              visible: true,
              width: 160,
            },
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([group]);

        // Assert
        expect(result).toHaveLength(1);
        const note = result[0] as FabricNoteAnnotation;
        expect(note.type).toBe(AnnotationType.note);
        expect(note.groupType).toBe(AnnotationGroupType.note);
        expect(note.groupId).toBe(groupId);
        expect(note.id).toBe(annotationId);
        expect(note.text).toBe('Hello linked note');
        expect(note.fontFamily).toBe('Arial');
        expect(note.fontWeight).toBe('bold');
        expect(note.fontSize).toBe(14); // numeric conversion
        expect(note.baseFill).toBe('#ffeeaa');
        expect(note.baseStroke).toBe('#112233');
        expect(note.detailScaleMultiplier).toBe(0.75);
        expect(note.opacity).toBe(0.65);
        expect(note.userId).toBe(userId);
        expect(note.userName).toBe('Note User');
      });
    });

    describe('pen', () => {
      it('should convert to fabric pen annotations correctly', () => {
        const groupId = 'pen-group-1';
        const annotationId = 'pen-ann-1';
        const userId = 'user-pen';
        const pathCommands = JSON.stringify([
          ['M', 10, 10],
          ['L', 30, 40],
          ['L', 50, 60],
        ]);

        const group: AnnotationGroup<PenAnnotation> = {
          customDescription: 'pen custom',
          description: 'pen desc',
          detailScaleMultiplier: 1.25,
          drawingId: 'drawing-P',
          estimateId: 'estimate-P',
          estimateLineItemId: undefined,
          id: groupId,
          multiPageId: 'mp-pen',
          order: 22,
          sourceName: 'src-pen',
          subJobId: 'subJob-pen',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Pen User' },
          workspaceId: 'ws-pen',
          annotations: [
            {
              type: AnnotationType.path,
              angle: 0,
              baseStroke: '#123456',
              drawingId: 'drawing-P',
              groupId,
              groupType: AnnotationGroupType.pen,
              height: 80,
              hidden: false,
              id: annotationId,
              isIsometric: false,
              layerId: 'layer-pen',
              left: 5,
              locked: false,
              opacity: 0.5,
              originX: 'left',
              originY: 'top',
              penPath: pathCommands,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 3,
              styleId: 'style-pen',
              top: 15,
              version: 1,
              visible: true,
              width: 90,
            },
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([group]);

        // Assert
        expect(result).toHaveLength(1);
        const pen = result[0] as FabricPenAnnotation;
        expect(pen.type).toBe(AnnotationType.path);
        expect(pen.groupType).toBe(AnnotationGroupType.pen);
        expect(pen.groupId).toBe(groupId);
        expect(pen.id).toBe(annotationId);
        expect(pen.baseStroke).toBe('#123456');
        expect(pen.strokeWidth).toBe(3);
        expect(pen.opacity).toBe(0.5);
        expect(pen.detailScaleMultiplier).toBe(1.25);
        expect(pen.userId).toBe(userId);
        expect(pen.userName).toBe('Pen User');
        expect(Array.isArray(pen.path)).toBe(true);
        expect(pen.path.length).toBe(3);
        expect(pen.path[0][0]).toBe('M');
      });
    });

    describe('polygon', () => {
      it('should convert to fabric polygon annotations correctly', () => {
        const groupId = 'poly-group-1';
        const annotationId = 'poly-ann-1';
        const userId = 'user-poly';
        const group: AnnotationGroup<PolygonAnnotation> = {
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 2.2,
          drawingId: 'drawing-PG',
          estimateId: 'estimate-PG',
          estimateLineItemId: 'takeoff-PG',
          id: groupId,
          multiPageId: 'mp-polygon',
          order: 33,
          sourceName: 'src-polygon',
          subJobId: 'subJob-polygon',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Polygon User' },
          workspaceId: 'ws-polygon',
          annotations: [
            {
              type: AnnotationType.polygon,
              angle: 0,
              area: 456.789,
              baseFill: '#aa00aa',
              baseStroke: '#112244',
              baseStrokeDashArray: [3, 2],
              baseVertexStroke: '#334455',
              drawingId: 'drawing-PG',
              groupId,
              groupType: AnnotationGroupType.polygon,
              height: 150,
              hidden: false,
              id: annotationId,
              isIsometric: false,
              layerId: 'layer-polygon',
              left: 200,
              length: 120.5,
              locked: false,
              opacity: 0.8,
              originX: 'left',
              originY: 'top',
              points: [
                { x: 0, y: 0 },
                { x: 80, y: 0 },
                { x: 80, y: 60 },
                { x: 40, y: 60 },
                { x: 0, y: 30 },
              ],
              rawLength: 123.9,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 4,
              styleId: 'style-polygon',
              top: 300,
              version: 1,
              visible: true,
              width: 220,
            },
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([group]);

        // Assert
        expect(result).toHaveLength(1);
        const poly = result[0] as FabricPolygonAnnotation;
        expect(poly.type).toBe(AnnotationType.polygon);
        expect(poly.groupType).toBe(AnnotationGroupType.polygon);
        expect(poly.groupId).toBe(groupId);
        expect(poly.id).toBe(annotationId);
        expect(poly.points.length).toBe(5);
        expect(poly.area).toBeCloseTo(456.789, 5);
        expect(poly.length).toBeCloseTo(120.5, 5);
        expect(poly.rawLength).toBeCloseTo(123.9, 5);
        expect(poly.baseFill).toBe('#aa00aa');
        expect(poly.baseStroke).toBe('#112244');
        expect(poly.baseStrokeDashArray).toEqual([3, 2]);
        expect(poly.baseVertexStroke).toBe('#334455');
        expect(poly.strokeWidth).toBe(4);
        expect(poly.opacity).toBe(0.8);
        expect(poly.detailScaleMultiplier).toBe(2.2);
        expect(poly.userId).toBe(userId);
        expect(poly.userName).toBe('Polygon User');
      });
    });

    describe('polygon workspace', () => {
      it('should convert to fabric polygon workspace annotations correctly', () => {
        const groupId = 'poly-ws-group-1';
        const annotationId = 'poly-ws-ann-1';
        const userId = 'user-poly-ws';
        const group: AnnotationGroup<PolygonWorkspaceAnnotation> = {
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 1.9,
          drawingId: 'drawing-PW',
          estimateId: 'estimate-PW',
          estimateLineItemId: undefined,
          id: groupId,
          multiPageId: 'mp-polygon-ws',
          order: 44,
          sourceName: 'src-polygon-ws',
          subJobId: 'subJob-polygon-ws',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Polygon WS User' },
          workspaceId: 'ws-polygon-ws',
          annotations: [
            {
              type: AnnotationType.polygonWorkspace,
              angle: 0,
              baseFill: '#ffaa00',
              baseStroke: '#224466',
              baseStrokeDashArray: [2, 2],
              baseVertexStroke: '#446688',
              detailScale: {
                id: 'scale-1',
                name: 'Large Scale',
                screenLength: 100,
                screenUoM: { id: 'uom-screen', name: 'Inch', abbreviation: 'in', isMetric: false },
                drawingId: 'drawing-PW',
                drawingLength: 240,
                drawingUoM: { id: 'uom-drawing', name: 'Foot', abbreviation: 'ft', isMetric: false },
                order: 1,
                scaleType: 0,
              },
              drawingId: 'drawing-PW',
              groupId,
              groupType: AnnotationGroupType.polygonWorkspace,
              height: 120,
              hidden: false,
              id: annotationId,
              isIsometric: false,
              label: 'Workspace Polygon',
              layerId: 'layer-polygon-ws',
              left: 75,
              locked: false,
              opacity: 0.55,
              originX: 'left',
              originY: 'top',
              points: [
                { x: 0, y: 0 },
                { x: 60, y: 0 },
                { x: 60, y: 40 },
                { x: 30, y: 40 },
                { x: 0, y: 20 },
              ],
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 3,
              styleId: 'style-polygon-ws',
              top: 140,
              version: 1,
              visible: true,
              width: 150,
            },
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([group]);

        // Assert
        expect(result).toHaveLength(1);
        const polyWs = result[0] as FabricPolygonWorkspaceAnnotation;
        expect(polyWs.type).toBe(AnnotationType.polygonWorkspace);
        expect(polyWs.groupType).toBe(AnnotationGroupType.polygonWorkspace);
        expect(polyWs.groupId).toBe(groupId);
        expect(polyWs.id).toBe(annotationId);
        expect(polyWs.points.length).toBe(5);
        expect(polyWs.baseFill).toBe('#ffaa00');
        expect(polyWs.baseStroke).toBe('#224466');
        expect(polyWs.baseStrokeDashArray).toEqual([2, 2]);
        expect(polyWs.baseVertexStroke).toBe('#446688');
        expect(polyWs.strokeWidth).toBe(3);
        expect(polyWs.opacity).toBe(0.55);
        expect(polyWs.label).toBe('Workspace Polygon');
        expect(polyWs.detailScale.name).toBe('Large Scale');
        expect(polyWs.detailScale.screenLength).toBe(100);
        expect(polyWs.detailScale.drawingLength).toBe(240);
        expect(polyWs.detailScaleMultiplier).toBe(1.9);
        expect(polyWs.userId).toBe(userId);
        expect(polyWs.userName).toBe('Polygon WS User');
      });
    });

    describe('rectangle', () => {
      it('should convert to fabric rectangle annotations correctly', () => {
        const groupId = 'rect-group-1';
        const annotationId = 'rect-ann-1';
        const userId = 'user-rect';
        const group: AnnotationGroup<RectangleAnnotation> = {
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 0.6,
          drawingId: 'drawing-R',
          estimateId: 'estimate-R',
          estimateLineItemId: undefined,
          id: groupId,
          multiPageId: 'mp-rect',
          order: 55,
          sourceName: 'src-rect',
          subJobId: 'subJob-rect',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Rectangle User' },
          workspaceId: 'ws-rect',
          annotations: [
            {
              type: AnnotationType.rectangle,
              angle: 0,
              baseFill: '#ffccdd',
              baseStroke: '#334455',
              baseStrokeDashArray: [4, 1],
              baseVertexStroke: '#556677',
              drawingId: 'drawing-R',
              groupId,
              groupType: AnnotationGroupType.rectangle,
              height: 90,
              hidden: false,
              id: annotationId,
              isIsometric: false,
              layerId: 'layer-rect',
              left: 45,
              locked: false,
              opacity: 0.35,
              originX: 'left',
              originY: 'top',
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 5,
              styleId: 'style-rect',
              top: 75,
              version: 1,
              visible: true,
              width: 160,
            },
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([group]);

        // Assert
        expect(result).toHaveLength(1);
        const rect = result[0] as FabricRectangleAnnotation;
        expect(rect.type).toBe(AnnotationType.rectangle);
        expect(rect.groupType).toBe(AnnotationGroupType.rectangle);
        expect(rect.groupId).toBe(groupId);
        expect(rect.id).toBe(annotationId);
        expect(rect.width).toBe(160);
        expect(rect.height).toBe(90);
        expect(rect.baseFill).toBe('#ffccdd');
        expect(rect.baseStroke).toBe('#334455');
        expect(rect.baseStrokeDashArray).toEqual([4, 1]);
        expect(rect.baseVertexStroke).toBe('#556677');
        expect(rect.strokeWidth).toBe(5);
        expect(rect.opacity).toBe(0.35);
        expect(rect.detailScaleMultiplier).toBe(0.6);
        expect(rect.userId).toBe(userId);
        expect(rect.userName).toBe('Rectangle User');
      });
    });

    describe('rectangular workspace', () => {
      it('should convert rectangular workspace annotations correctly', () => {
        const groupId = 'rect-ws-group-1';
        const annotationId = 'rect-ws-ann-1';
        const userId = 'user-rect-ws';
        const group: AnnotationGroup<RectangularWorkspaceAnnotation> = {
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 1.3,
          drawingId: 'drawing-RW',
          estimateId: 'estimate-RW',
          estimateLineItemId: undefined,
          id: groupId,
          multiPageId: 'mp-rect-ws',
          order: 66,
          sourceName: 'src-rect-ws',
          subJobId: 'subJob-rect-ws',
          totalIsoLength: undefined,
          user: { id: userId, name: 'Rect WS User' },
          workspaceId: 'ws-rect-ws',
          annotations: [
            {
              type: AnnotationType.rectangularWorkspace,
              angle: 0,
              baseFill: '#ffeecc',
              baseStroke: '#223344',
              baseStrokeDashArray: [2, 3],
              baseVertexStroke: '#445566',
              detailScale: {
                id: 'scale-rw-1',
                name: 'Workspace Scale',
                screenLength: 50,
                screenUoM: { id: 'uom-screen', name: 'Inch', abbreviation: 'in', isMetric: false },
                drawingId: 'drawing-RW',
                drawingLength: 600,
                drawingUoM: { id: 'uom-drawing', name: 'Foot', abbreviation: 'ft', isMetric: false },
                order: 1,
                scaleType: 0,
              },
              drawingId: 'drawing-RW',
              groupId,
              groupType: AnnotationGroupType.rectangularWorkspace,
              hidden: false,
              id: annotationId,
              isIsometric: false,
              label: 'Rect Workspace',
              layerId: 'layer-rect-ws',
              left: 180,
              locked: false,
              opacity: 0.4,
              originX: 'left',
              originY: 'top',
              width: 240,
              height: 120,
              scaleX: 1,
              scaleY: 1,
              strokeWidth: 4,
              styleId: 'style-rect-ws',
              top: 300,
              version: 1,
              visible: true,
            },
          ],
        };

        // Act
        const result = fabricAnnotationConverter.fromAnnotationGroups([group]);

        // Assert
        expect(result).toHaveLength(1);
        const rectWs = result[0] as FabricRectangularWorkspaceAnnotation;
        expect(rectWs.type).toBe(AnnotationType.rectangularWorkspace);
        expect(rectWs.groupType).toBe(AnnotationGroupType.rectangularWorkspace);
        expect(rectWs.groupId).toBe(groupId);
        expect(rectWs.id).toBe(annotationId);
        expect(rectWs.width).toBe(240);
        expect(rectWs.height).toBe(120);
        expect(rectWs.baseFill).toBe('#ffeecc');
        expect(rectWs.baseStroke).toBe('#223344');
        expect(rectWs.baseStrokeDashArray).toEqual([2, 3]);
        expect(rectWs.baseVertexStroke).toBe('#445566');
        expect(rectWs.strokeWidth).toBe(4);
        expect(rectWs.opacity).toBe(0.4);
        expect(rectWs.label).toBe('Rect Workspace');
        expect(rectWs.detailScale.name).toBe('Workspace Scale');
        expect(rectWs.detailScale.screenLength).toBe(50);
        expect(rectWs.detailScale.drawingLength).toBe(600);
        expect(rectWs.detailScaleMultiplier).toBe(1.3);
        expect(rectWs.userId).toBe(userId);
        expect(rectWs.userName).toBe('Rect WS User');
      });
    });
  });

  describe('toAnnotationGroups', () => {
    describe('fabric area takeoff', () => {
      it('should convert to area takeoff annotation correctly', () => {
        // Arrange
        const groupId = 'grp-area-1';
        const annotationId = 'area-poly-1';
        const userId = 'user-area-rev';

        annotationObjectInfo.getAbsoluteCoords = jest.fn().mockReturnValue({ left: 150, top: 250 });

        const fabricPoly = new fabric.Polygon(
          [new fabric.Point(0, 0), new fabric.Point(100, 0), new fabric.Point(100, 60), new fabric.Point(0, 60)],
          {
            left: 10,
            top: 20,
            width: 100,
            height: 60,
            angle: 0,
            visible: true,
            strokeWidth: 3,
            scaleX: 1,
            scaleY: 1,
            opacity: 0.85,
            originX: 'left',
            originY: 'top',
          }
        ) as FabricAreaTakeoffAnnotation;

        Object.assign(fabricPoly, {
          area: 6000,
          baseFill: '#abcdef',
          baseStroke: '#123456',
          baseStrokeDashArray: [5, 2],
          baseVertexStroke: '#654321',
          counted: true,
          drawingId: 'drawing-area-1',
          estimateId: 'estimate-area-1',
          groupId,
          groupType: AnnotationGroupType.areaTakeoff,
          hidden: false,
          id: annotationId,
          isIsometric: false,
          layerId: 'layer-area',
          length: 320,
          locked: false,
          rawLength: 325,
          styleId: 'style-area',
          takeoffId: 'takeoff-area-1',
          version: 2,
          detailScaleMultiplier: 1.75,
          customDescription: 'custom area',
          description: 'area forward',
          multiPageId: 'mp-area',
          order: 9,
          sourceName: 'src-area',
          subJobId: 'subJob-area',
          totalIsoLength: undefined,
          userId,
          userName: 'Area Reverse User',
          workspaceId: 'ws-area',
        });

        // Act
        const group = fabricAnnotationConverter.toAnnotationGroups([fabricPoly]);

        // Assert
        expect(group).toHaveLength(1);

        const result = group[0] as AnnotationGroup<AreaTakeoffAnnotation>;
        expect(result.id).toBe(groupId);
        expect(result.detailScaleMultiplier).toBe(1.75);
        expect(result.customDescription).toBe('custom area');
        expect(result.description).toBe('area forward');
        expect(result.drawingId).toBe('drawing-area-1');
        expect(result.estimateId).toBe('estimate-area-1');
        expect(result.estimateLineItemId).toBe('takeoff-area-1');
        expect(result.user?.id).toBe(userId);
        expect(result.user?.name).toBe('Area Reverse User');
        expect(result.annotations).toHaveLength(1);

        const annotation = result.annotations[0];
        expect(annotation.groupType).toBe(AnnotationGroupType.areaTakeoff);
        expect(annotation.groupId).toBe(groupId);
        expect(annotation.id).toBe(annotationId);
        expect(annotation.area).toBe(6000);
        expect(annotation.length).toBe(320);
        expect(annotation.rawLength).toBe(325);
        expect(annotation.strokeWidth).toBe(3);
        expect(annotation.styleId).toBe('style-area');
        expect(annotation.takeoffId).toBe('takeoff-area-1');
        expect(annotation.left).toBe(150);
        expect(annotation.top).toBe(250);
        expect(annotation.points).toHaveLength(4);
        expect(annotation.points[0]).toEqual({ x: 0, y: 0 });
        expect(annotation.type).toBe(AnnotationType.polygon);
      });
    });

    describe('fabric circle', () => {
      it('should convert to circle takeoff annotations correctly', () => {
        // Arrange
        const groupId = 'grp-circle-1';
        const annotationId = 'circle-1';
        const userId = 'user-circle-rev';
        const radius = 15;
        annotationObjectInfo.getAbsoluteCoords = jest.fn().mockReturnValue({ left: 400, top: 500 });

        const fabricCircle = new fabric.Circle({
          left: 10,
          top: 20,
          width: radius * 2,
          height: radius * 2,
          angle: 0,
          radius,
          strokeWidth: 2,
          scaleX: 1,
          scaleY: 1,
          opacity: 0.7,
          originX: 'left',
          originY: 'top',
          visible: true,
        }) as FabricCircleAnnotation;

        Object.assign(fabricCircle, {
          area: Math.PI * radius * radius * 2, // scaled (detail scale multiplier not used here; area in object already scaled)
          baseFill: '#112233',
          baseStroke: '#445566',
          baseVertexStroke: '#778899',
          counted: undefined,
          drawingId: 'drawing-circle-1',
          estimateId: 'estimate-circle-1',
          groupId,
          groupType: AnnotationGroupType.circle,
          hidden: false,
          id: annotationId,
          isIsometric: false,
          layerId: 'layer-circle-rev',
          length: 2 * Math.PI * radius * 2,
          locked: false,
          rawLength: 2 * Math.PI * radius,
          styleId: 'style-circle-rev',
          version: 3,
          detailScaleMultiplier: 2,
          customDescription: undefined,
          description: undefined,
          multiPageId: 'mp-circle-rev',
          order: 21,
          sourceName: 'src-circle-rev',
          subJobId: 'subJob-circle-rev',
          totalIsoLength: undefined,
          userId,
          userName: 'Circle Reverse User',
          workspaceId: 'ws-circle-rev',
        });

        // Act
        const groups = fabricAnnotationConverter.toAnnotationGroups([fabricCircle]);

        // Assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<CircleAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.detailScaleMultiplier).toBe(2);
        expect(group.drawingId).toBe('drawing-circle-1');
        expect(group.estimateId).toBe('estimate-circle-1');
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('Circle Reverse User');
        expect(group.annotations).toHaveLength(1);
        const ann = group.annotations[0];
        expect(ann.groupType).toBe(AnnotationGroupType.circle);
        expect(ann.id).toBe(annotationId);
        expect(ann.radius).toBe(radius);
        expect(ann.area).toBeCloseTo(Math.PI * radius * radius * 2, 5);
        expect(ann.length).toBeCloseTo(2 * Math.PI * radius * 2, 5);
        expect(ann.rawLength).toBeCloseTo(2 * Math.PI * radius, 5);
        expect(ann.left).toBe(400);
        expect(ann.top).toBe(500);
        expect(ann.baseFill).toBe('#112233');
        expect(ann.baseStroke).toBe('#445566');
        expect(ann.baseVertexStroke).toBe('#778899');
        expect(ann.strokeWidth).toBe(2);
        expect(ann.type).toBe(AnnotationType.circle);
      });
    });

    describe('fabric linked view', () => {
      it('should convert to linked view annotations correctly', () => {
        // Arrange
        const groupId = 'grp-linked-1';
        const annotationId = 'linked-1';
        const userId = 'user-linked-rev';
        annotationObjectInfo.getAbsoluteCoords = jest.fn().mockReturnValue({ left: 250, top: 350 });

        const fabricLv = new fabric.LinkedView({
          left: 5,
          top: 15,
          width: 20,
          height: 20,
          radius: 10,
          angle: 0,
          strokeWidth: 2,
          scaleX: 1,
          scaleY: 1,
          opacity: 0.6,
          originX: 'left',
          originY: 'top',
          visible: true,
        }) as FabricLinkedViewAnnotation;

        Object.assign(fabricLv, {
          baseStroke: '#123123',
          drawingId: 'drawing-LV-rev',
          estimateId: 'estimate-LV-rev',
          groupId,
          groupType: AnnotationGroupType.linkedView,
          hidden: false,
          id: annotationId,
          isIsometric: false,
          layerId: 'layer-linked-rev',
          locked: false,
          styleId: 'style-linked-rev',
          version: 5,
          detailScaleMultiplier: 0.9,
          customDescription: undefined,
          description: undefined,
          multiPageId: 'mp-linked-rev',
          order: 45,
          sourceName: 'src-linked-rev',
          subJobId: 'subJob-linked-rev',
          totalIsoLength: undefined,
          userId,
          userName: 'Linked Reverse User',
          workspaceId: 'ws-linked-rev',
          linkedView: {
            linkedViewPartnerDrawingId: 'drawing-partner-7',
            linkedViewPartnerGroupId: 'group-partner-9',
            linkedViewUseRadius: true,
            viewport: { a: 1, b: 0, c: 0, d: 1, tx: 123, ty: 456 },
          },
        });

        // Act
        const groups = fabricAnnotationConverter.toAnnotationGroups([fabricLv]);

        // Assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<LinkedViewAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.detailScaleMultiplier).toBe(0.9);
        expect(group.drawingId).toBe('drawing-LV-rev');
        expect(group.estimateId).toBe('estimate-LV-rev');
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('Linked Reverse User');
        expect(group.annotations).toHaveLength(1);
        const ann = group.annotations[0];
        expect(ann.groupType).toBe(AnnotationGroupType.linkedView);
        expect(ann.id).toBe(annotationId);
        expect(ann.radius).toBe(10);
        expect(ann.left).toBe(250); // from mocked absolute coords
        expect(ann.top).toBe(350);
        expect(ann.baseStroke).toBe('#123123');
        expect(ann.styleId).toBe('style-linked-rev');
        expect(ann.linkedView.linkedViewPartnerDrawingId).toBe('drawing-partner-7');
        expect(ann.linkedView.linkedViewPartnerGroupId).toBe('group-partner-9');
        expect(ann.linkedView.linkedViewUseRadius).toBe(true);
        expect(ann.linkedView.viewport.tx).toBe(123);
        expect(ann.linkedView.viewport.ty).toBe(456);
        expect(ann.type).toBe(AnnotationType.linkedView);
      });
    });

    describe('fabric polygon', () => {
      it('should convert to polygon annotations correctly', () => {
        // arrange
        const groupId = 'poly-group-1';
        const userId = 'poly-user-1';
        const polygonId = 'poly-ann-1';

        const fabricObj = new fabric.Polygon(
          [new fabric.Point(0, 0), new fabric.Point(50, 0), new fabric.Point(50, 25), new fabric.Point(0, 25)],
          {
            angle: 0,
            height: 25,
            left: 10,
            opacity: 0.8,
            originX: 'left',
            originY: 'top',
            scaleX: 1,
            scaleY: 1,
            strokeWidth: 3,
            top: 15,
            visible: true,
            width: 50,
          }
        ) as FabricPolygonAnnotation;

        Object.assign(fabricObj, {
          area: 1250.0,
          baseFill: '#112233',
          baseStroke: '#445566',
          baseStrokeDashArray: [6, 3],
          baseVertexStroke: '#778899',
          counted: true,
          customDescription: 'poly custom',
          description: 'poly desc',
          detailScaleMultiplier: 3,
          drawingId: 'drawing-poly',
          estimateId: 'estimate-poly',
          groupId,
          groupType: AnnotationGroupType.polygon,
          hidden: false,
          id: polygonId,
          isIsometric: false,
          layerId: 'layer-poly',
          length: 150,
          locked: false,
          multiPageId: 'mp-poly',
          order: 9,
          rawLength: 155,
          scaleX: 1,
          scaleY: 1,
          sourceName: 'src-poly',
          styleId: 'style-poly',
          subJobId: 'subJob-poly',
          takeoffId: 'takeoff-poly',
          type: AnnotationType.polygon,
          userId,
          userName: 'Poly User',
          version: 1,
          workspaceId: 'workspace-poly',
          width: 50,
        });

        (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockReturnValue({ left: 42, top: 84 });

        // act
        const groups = fabricAnnotationConverter.toAnnotationGroups([fabricObj]);

        // assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<PolygonAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('Poly User');
        expect(group.detailScaleMultiplier).toBe(3);
        expect(group.annotations).toHaveLength(1);
        expect(group.estimateLineItemId).toBeUndefined();
        expect(group.sourceName).toBe('src-poly');
        expect(group.order).toBe(9);
        expect(group.multiPageId).toBe('mp-poly');
        expect(group.workspaceId).toBe('workspace-poly');

        const annotation = group.annotations[0];
        expect(annotation.id).toBe(polygonId);
        expect(annotation.type).toBe(AnnotationType.polygon);
        expect(annotation.groupType).toBe(AnnotationGroupType.polygon);
        expect(annotation.area).toBeCloseTo(1250.0, 5);
        expect(annotation.length).toBe(150);
        expect(annotation.rawLength).toBe(155);
        expect(annotation.points).toHaveLength(4);
        expect(annotation.baseFill).toBe('#112233');
        expect(annotation.baseStroke).toBe('#445566');
        expect(annotation.baseStrokeDashArray).toEqual([6, 3]);
        expect(annotation.baseVertexStroke).toBe('#778899');
        expect(annotation.strokeWidth).toBe(3);
        expect(annotation.left).toBe(42);
        expect(annotation.top).toBe(84);
      });
    });

    describe('fabric polygon workspace', () => {
      it('should convert to polygon workspace annotations correctly', () => {
        const groupId = 'poly-ws-group-1';
        const annId = 'poly-ws-ann-rev-1';
        const userId = 'poly-ws-user-rev-1';

        const fabricObj = new fabric.PolygonWorkspace(
          [
            new fabric.Point(0, 0),
            new fabric.Point(80, 0),
            new fabric.Point(80, 50),
            new fabric.Point(40, 50),
            new fabric.Point(0, 25),
          ],
          {
            angle: 0,
            height: 50,
            label: 'Workspace Poly Rev',
            left: 15,
            opacity: 0.65,
            originX: 'left',
            originY: 'top',
            scaleX: 1,
            scaleY: 1,
            strokeWidth: 3,
            top: 25,
            visible: true,
            width: 80,
          }
        ) as FabricPolygonWorkspaceAnnotation;

        Object.assign(fabricObj, {
          baseFill: '#ffaacc',
          baseStroke: '#112233',
          baseStrokeDashArray: [4, 2],
          baseVertexStroke: '#334455',
          detailScale: { id: 'scale-abc', name: 'Scale ABC', drawingUoM: { isMetric: false } },
          detailScaleMultiplier: 2.2,
          drawingId: 'drawing-poly-ws-rev',
          estimateId: 'estimate-poly-ws-rev',
          groupId,
          groupType: AnnotationGroupType.polygonWorkspace,
          hidden: false,
          id: annId,
          isIsometric: false,
          layerId: 'layer-poly-ws-rev',
          locked: false,
          multiPageId: 'mp-poly-ws-rev',
          order: 77,
          sourceName: 'src-poly-ws-rev',
          styleId: 'style-poly-ws-rev',
          subJobId: 'subjob-poly-ws-rev',
          type: AnnotationType.polygonWorkspace,
          userId,
          userName: 'Polygon WS Rev User',
          version: 3,
          workspaceId: 'workspace-poly-ws-rev',
        });

        (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockReturnValue({ left: 345, top: 678 });

        // act
        const groups = fabricAnnotationConverter.toAnnotationGroups([fabricObj]);

        // assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<PolygonWorkspaceAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.detailScaleMultiplier).toBe(2.2);
        expect(group.drawingId).toBe('drawing-poly-ws-rev');
        expect(group.estimateId).toBe('estimate-poly-ws-rev');
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('Polygon WS Rev User');
        expect(group.annotations).toHaveLength(1);
        expect(group.estimateLineItemId).toBeUndefined();
        expect(group.sourceName).toBe('src-poly-ws-rev');
        expect(group.order).toBe(77);
        expect(group.multiPageId).toBe('mp-poly-ws-rev');
        expect(group.workspaceId).toBe('workspace-poly-ws-rev');

        const annotation = group.annotations[0];
        expect(annotation.id).toBe(annId);
        expect(annotation.type).toBe(AnnotationType.polygonWorkspace);
        expect(annotation.groupType).toBe(AnnotationGroupType.polygonWorkspace);
        expect(annotation.points.length).toBe(5);
        expect(annotation.label).toBe('Workspace Poly Rev');
        expect(annotation.detailScale?.id).toBe('scale-abc');
        expect(annotation.detailScale?.name).toBe('Scale ABC');
        expect(annotation.baseFill).toBe('#ffaacc');
        expect(annotation.baseStroke).toBe('#112233');
        expect(annotation.baseStrokeDashArray).toEqual([4, 2]);
        expect(annotation.baseVertexStroke).toBe('#334455');
        expect(annotation.strokeWidth).toBe(3);
        expect(annotation.left).toBe(345);
        expect(annotation.top).toBe(678);
      });
    });

    describe('fabric rectangle', () => {
      it('should convert to rectangle annotations correctly', () => {
        // arrange
        const groupId = 'rect-group-1';
        const rectId = 'rect-ann-1';
        const userId = 'rect-user-1';

        const fabricObj = new fabric.Rect({
          angle: 0,
          height: 40,
          left: 5,
          opacity: 0.7,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 4,
          top: 10,
          visible: true,
          width: 80,
        }) as FabricRectangleAnnotation;

        Object.assign(fabricObj, {
          baseFill: '#aa5500',
          baseStroke: '#0044aa',
          baseStrokeDashArray: [3, 2],
          baseVertexStroke: '#00bbcc',
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 2.5,
          drawingId: 'drawing-rect',
          estimateId: 'estimate-rect',
          groupId,
          groupType: AnnotationGroupType.rectangle,
          hidden: false,
          id: rectId,
          isIsometric: false,
          layerId: 'layer-rect',
          locked: false,
          multiPageId: 'mp-rect',
          order: 11,
          scaleX: 1,
          scaleY: 1,
          sourceName: 'src-rect',
          styleId: 'style-rect',
          subJobId: 'subJob-rect',
          takeoffId: 'takeoff-rect',
          type: AnnotationType.rectangle,
          userId,
          userName: 'Rect User',
          version: 1,
          workspaceId: 'workspace-rect',
          width: 80,
        });

        (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockReturnValue({ left: 123, top: 456 });

        // act
        const groups = fabricAnnotationConverter.toAnnotationGroups([fabricObj]);

        // assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<RectangleAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('Rect User');
        expect(group.detailScaleMultiplier).toBe(2.5);
        expect(group.annotations).toHaveLength(1);
        expect(group.estimateLineItemId).toBeUndefined();
        expect(group.sourceName).toBe('src-rect');
        expect(group.order).toBe(11);
        expect(group.multiPageId).toBe('mp-rect');
        expect(group.workspaceId).toBe('workspace-rect');

        const annotation = group.annotations[0];
        expect(annotation.id).toBe(rectId);
        expect(annotation.type).toBe(AnnotationType.rectangle);
        expect(annotation.groupType).toBe(AnnotationGroupType.rectangle);
        expect(annotation.width).toBe(80);
        expect(annotation.height).toBe(40);
        expect(annotation.baseFill).toBe('#aa5500');
        expect(annotation.baseStroke).toBe('#0044aa');
        expect(annotation.baseStrokeDashArray).toEqual([3, 2]);
        expect(annotation.baseVertexStroke).toBe('#00bbcc');
        expect(annotation.strokeWidth).toBe(4);
        expect(annotation.left).toBe(123);
        expect(annotation.top).toBe(456);
      });
    });

    describe('fabric rectangular workspace', () => {
      it('should convert to rectangular workspace annotations correctly', () => {
        // arrange
        const groupId = 'rect-ws-group-1';
        const annId = 'rect-ws-ann-1';
        const userId = 'rect-ws-user-1';

        const fabricObj = new fabric.RectangleWorkspace({
          angle: 0,
          height: 120,
          left: 10,
          opacity: 0.85,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 5,
          top: 20,
          visible: true,
          width: 300,
        }) as FabricRectangularWorkspaceAnnotation;

        Object.assign(fabricObj, {
          baseFill: '#ffeeaa',
          baseStroke: '#112244',
          baseStrokeDashArray: [10, 4],
          baseVertexStroke: '#2266aa',
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 4,
          detailScale: { id: 'scale-99', name: '1:99', drawingUoM: { isMetric: true } },
          drawingId: 'drawing-rect-ws',
          estimateId: 'estimate-rect-ws',
          groupId,
          groupType: AnnotationGroupType.rectangularWorkspace,
          hidden: false,
          id: annId,
          isIsometric: false,
          label: 'Workspace A',
          layerId: 'layer-rect-ws',
          locked: false,
          multiPageId: 'mp-rect-ws',
          order: 13,
          scaleX: 1,
          scaleY: 1,
          sourceName: 'src-rect-ws',
          styleId: 'style-rect-ws',
          subJobId: 'subJob-rect-ws',
          takeoffId: 'takeoff-rect-ws',
          type: AnnotationType.rectangularWorkspace,
          userId,
          userName: 'Rect WS User',
          version: 1,
          workspaceId: 'workspace-rect-ws',
          width: 300,
        });

        (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockReturnValue({ left: 222, top: 444 });

        // act
        const result = fabricAnnotationConverter.toAnnotationGroups([fabricObj]);

        // assert
        expect(result).toHaveLength(1);
        const group = result[0] as AnnotationGroup<RectangularWorkspaceAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('Rect WS User');
        expect(group.detailScaleMultiplier).toBe(4);
        expect(group.annotations).toHaveLength(1);
        expect(group.estimateLineItemId).toBeUndefined();
        expect(group.sourceName).toBe('src-rect-ws');
        expect(group.order).toBe(13);
        expect(group.multiPageId).toBe('mp-rect-ws');
        expect(group.workspaceId).toBe('workspace-rect-ws');

        const annotation = group.annotations[0];
        expect(annotation.id).toBe(annId);
        expect(annotation.type).toBe(AnnotationType.rectangularWorkspace);
        expect(annotation.groupType).toBe(AnnotationGroupType.rectangularWorkspace);
        expect(annotation.width).toBe(300);
        expect(annotation.height).toBe(120);
        expect(annotation.label).toBe('Workspace A');
        expect(annotation.detailScale?.id).toBe('scale-99');
        expect(annotation.detailScale?.name).toBe('1:99');
        expect(annotation.detailScale?.drawingUoM?.isMetric).toBe(true);
        expect(annotation.baseFill).toBe('#ffeeaa');
        expect(annotation.baseStroke).toBe('#112244');
        expect(annotation.baseStrokeDashArray).toEqual([10, 4]);
        expect(annotation.baseVertexStroke).toBe('#2266aa');
        expect(annotation.strokeWidth).toBe(5);
        expect(annotation.left).toBe(222);
        expect(annotation.top).toBe(444);
      });
    });

    describe('fabric arrow', () => {
      it('should convert to arrow annotations correctly', () => {
        const groupId = 'arrow-group-rev-1';
        const triId = 'arrow-tri-rev-1';
        const lineId = 'arrow-line-rev-1';
        const cirId = 'arrow-cir-rev-1';
        const userId = 'arrow-user-rev-1';

        const triangle = new fabric.Triangle({
          angle: 0,
          height: 10,
          left: 0,
          opacity: 1,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 1,
          top: 0,
          visible: true,
          width: 8,
        }) as FabricArrowTriangleAnnotation;

        Object.assign(triangle, {
          baseFill: '#aa0000',
          baseStroke: '#010203',
          baseStrokeDashArray: [2, 1],
          baseVertexStroke: '#220022',
          connectionIds: [{ attach: 'start', lineId }],
          detailScaleMultiplier: 2,
          drawingId: 'drawing-arrow-rev',
          estimateId: 'estimate-arrow-rev',
          groupId,
          groupType: AnnotationGroupType.arrow,
          hidden: false,
          id: triId,
          isIsometric: false,
          layerId: 'layer-arrow-rev',
          length: undefined,
          locked: false,
          multiPageId: 'mp-arrow-rev',
          order: 33,
          ordinal: 1,
          sourceName: 'src-arrow-rev',
          styleId: 'style-arrow-rev',
          subJobId: 'subjob-arrow-rev',
          type: AnnotationType.triangle,
          userId,
          userName: 'Arrow Rev User',
          version: 4,
          workspaceId: 'workspace-arrow-rev',
        });

        const line = new fabric.Line([0, 0, 25, 0], {
          angle: 0,
          left: 0,
          top: 0,
          strokeWidth: 2,
          opacity: 1,
          visible: true,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
        }) as FabricArrowLineAnnotation;

        Object.assign(line, {
          baseStroke: '#030201',
          baseStrokeDashArray: [5, 3],
          detailScaleMultiplier: 2,
          drawingId: 'drawing-arrow-rev',
          estimateId: 'estimate-arrow-rev',
          groupId,
          groupType: AnnotationGroupType.arrow,
          hidden: false,
          id: lineId,
          isIsometric: false,
          layerId: 'layer-arrow-rev',
          length: 25,
          locked: false,
          multiPageId: 'mp-arrow-rev',
          order: 33,
          ordinal: 2,
          sourceName: 'src-arrow-rev',
          styleId: 'style-arrow-rev',
          subJobId: 'subjob-arrow-rev',
          type: AnnotationType.line,
          userId,
          userName: 'Arrow Rev User',
          version: 4,
          workspaceId: 'workspace-arrow-rev',
          x1: 0,
          y1: 0,
          x2: 25,
          y2: 0,
        });

        const circle = new fabric.Circle({
          angle: 0,
          radius: 6,
          height: 12,
          width: 12,
          left: 0,
          top: 0,
          strokeWidth: 1,
          opacity: 1,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          visible: true,
        }) as FabricArrowCircleAnnotation;

        Object.assign(circle, {
          baseFill: '#00aa00',
          baseStroke: '#0a0b0c',
          baseVertexStroke: '#333333',
          circleStyle: CircleStyle.circleOutline,
          connectionIds: [{ attach: 'end', lineId }],
          detailScaleMultiplier: 2,
          drawingId: 'drawing-arrow-rev',
          estimateId: 'estimate-arrow-rev',
          groupId,
          groupType: AnnotationGroupType.arrow,
          hidden: false,
          id: cirId,
          isIsometric: false,
          layerId: 'layer-arrow-rev',
          length: undefined,
          locked: false,
          multiPageId: 'mp-arrow-rev',
          order: 33,
          ordinal: 3,
          sourceName: 'src-arrow-rev',
          styleId: 'style-arrow-rev',
          subJobId: 'subjob-arrow-rev',
          symbolPointId: 'sym-arrow-rev-1',
          type: AnnotationType.circle,
          userId,
          userName: 'Arrow Rev User',
          version: 4,
          workspaceId: 'workspace-arrow-rev',
        });

        (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockImplementation((o: { id: string }) => {
          if (o.id === triId) return { left: 90, top: 200 };
          if (o.id === lineId) return { left: 100, top: 200 };
          if (o.id === cirId) return { left: 120, top: 200 };
          return { left: 0, top: 0 };
        });

        // act
        const groups = fabricAnnotationConverter.toAnnotationGroups([triangle, line, circle]);

        // assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<ArrowAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.detailScaleMultiplier).toBe(2);
        expect(group.drawingId).toBe('drawing-arrow-rev');
        expect(group.estimateId).toBe('estimate-arrow-rev');
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('Arrow Rev User');
        expect(group.annotations).toHaveLength(3);
        expect(group.estimateLineItemId).toBeUndefined();
        expect(group.sourceName).toBe('src-arrow-rev');
        expect(group.order).toBe(33);
        expect(group.multiPageId).toBe('mp-arrow-rev');
        expect(group.workspaceId).toBe('workspace-arrow-rev');

        const triangleAnn = group.annotations.find((a) => a.id === triId)!;
        const lineAnn = group.annotations.find((a) => a.id === lineId)!;
        const circleAnn = group.annotations.find((a) => a.id === cirId)!;
        expect(triangleAnn.type).toBe(AnnotationType.triangle);
        expect(lineAnn.type).toBe(AnnotationType.line);
        expect(circleAnn.type).toBe(AnnotationType.circle);
        expect(triangleAnn.groupType).toBe(AnnotationGroupType.arrow);
        expect(lineAnn.groupType).toBe(AnnotationGroupType.arrow);
        expect(circleAnn.groupType).toBe(AnnotationGroupType.arrow);

        if (triangleAnn.type === AnnotationType.triangle) {
          expect(triangleAnn.ordinal).toBe(1);
          expect(triangleAnn.baseFill).toBe('#aa0000');
          expect(triangleAnn.baseStrokeDashArray).toEqual([2, 1]);
          expect(triangleAnn.connectionIds).toEqual([{ attach: 'start', lineId }]);
          expect(triangleAnn.left).toBe(90);
          expect(triangleAnn.top).toBe(200);
        }
        if (lineAnn.type === AnnotationType.line) {
          expect(lineAnn.ordinal).toBe(2);
          expect(lineAnn.length).toBe(25);
          expect(lineAnn.baseStrokeDashArray).toEqual([5, 3]);
          expect(lineAnn.left).toBe(100);
          expect(lineAnn.top).toBe(200);
        }
        if (circleAnn.type === AnnotationType.circle) {
          expect(circleAnn.ordinal).toBe(3);
          expect(circleAnn.radius).toBe(6);
          expect(circleAnn.circleStyle).toBe(CircleStyle.circleOutline);
          expect(circleAnn.symbolPointId).toBe('sym-arrow-rev-1');
          expect(circleAnn.connectionIds).toEqual([{ attach: 'end', lineId }]);
          expect(circleAnn.left).toBe(120);
          expect(circleAnn.top).toBe(200);
        }
      });
    });

    describe('fabric autocount', () => {
      it('should convert to auto count takeoff annotations correctly', () => {
        const groupId = 'ac-rev-group-2';
        const userId = 'ac-rev-user-2';
        const ann1Id = 'ac-rev-ann-a';
        const ann2Id = 'ac-rev-ann-b';
        const takeoffId = 'takeoff-ac-rev-2';

        const circle1 = new fabric.Circle({
          angle: 0,
          radius: 7,
          height: 14,
          width: 14,
          left: 0,
          top: 0,
          strokeWidth: 2,
          opacity: 0.85,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          visible: true,
        }) as FabricAutoCountTakeoffAnnotation;

        Object.assign(circle1, {
          baseFill: '#101010',
          baseStroke: '#202020',
          baseVertexStroke: '#303030',
          circleStyle: CircleStyle.circleOutline,
          counted: true,
          detailScaleMultiplier: 1.2,
          drawingId: 'drawing-ac-rev-2',
          estimateId: 'estimate-ac-rev-2',
          groupId,
          groupType: AnnotationGroupType.autoCountTakeoff,
          hidden: false,
          id: ann1Id,
          isIsometric: false,
          layerId: 'layer-ac-rev-2',
          length: 44,
          locked: false,
          multiPageId: 'mp-ac-rev-2',
          order: 12,
          ordinal: 1,
          pointText: '1',
          pointTextBackground: '#ffffff',
          pointTextColor: '#000000',
          sourceName: 'src-ac-rev-2',
          styleId: 'style-ac-rev-2',
          subJobId: 'subjob-ac-rev-2',
          symbolPointId: 'sym-ac-rev-a',
          takeoffId,
          type: AnnotationType.circle,
          userId,
          userName: 'AutoCount Rev User 2',
          version: 5,
          workspaceId: 'workspace-ac-rev-2',
        });

        const circle2 = new fabric.Circle({
          angle: 0,
          radius: 9,
          height: 18,
          width: 18,
          left: 0,
          top: 0,
          strokeWidth: 3,
          opacity: 0.75,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          visible: true,
        }) as FabricAutoCountTakeoffAnnotation;

        Object.assign(circle2, {
          baseFill: '#404040',
          baseStroke: '#505050',
          baseVertexStroke: '#606060',
          circleStyle: CircleStyle.circleOutline,
          counted: false,
          detailScaleMultiplier: 1.2,
          drawingId: 'drawing-ac-rev-2',
          estimateId: 'estimate-ac-rev-2',
          groupId,
          groupType: AnnotationGroupType.autoCountTakeoff,
          hidden: false,
          id: ann2Id,
          isIsometric: false,
          layerId: 'layer-ac-rev-2',
          length: 58,
          locked: false,
          multiPageId: 'mp-ac-rev-2',
          order: 12,
          ordinal: 2,
          pointText: '2',
          pointTextBackground: '#ffffff',
          pointTextColor: '#000000',
          sourceName: 'src-ac-rev-2',
          styleId: 'style-ac-rev-2',
          subJobId: 'subjob-ac-rev-2',
          symbolPointId: 'sym-ac-rev-b',
          takeoffId,
          type: AnnotationType.circle,
          userId,
          userName: 'AutoCount Rev User 2',
          version: 5,
          workspaceId: 'workspace-ac-rev-2',
        });

        (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockImplementation((o: { id: string }) => {
          if (o.id === ann1Id) return { left: 210, top: 310 };
          if (o.id === ann2Id) return { left: 225, top: 315 };
          return { left: 0, top: 0 };
        });

        // act
        const groups = fabricAnnotationConverter.toAnnotationGroups([circle1, circle2]);

        // assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<AutoCountTakeoffAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.detailScaleMultiplier).toBe(1.2);
        expect(group.drawingId).toBe('drawing-ac-rev-2');
        expect(group.estimateId).toBe('estimate-ac-rev-2');
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('AutoCount Rev User 2');
        expect(group.annotations).toHaveLength(2);
        expect(group.estimateLineItemId).toBe(takeoffId);
        expect(group.sourceName).toBe('src-ac-rev-2');
        expect(group.order).toBe(12);
        expect(group.multiPageId).toBe('mp-ac-rev-2');
        expect(group.workspaceId).toBe('workspace-ac-rev-2');

        const ann1 = group.annotations.find((a) => a.id === ann1Id)!;
        const ann2 = group.annotations.find((a) => a.id === ann2Id)!;
        expect(ann1.type).toBe(AnnotationType.circle);
        expect(ann2.type).toBe(AnnotationType.circle);
        expect(ann1.groupType).toBe(AnnotationGroupType.autoCountTakeoff);
        expect(ann2.groupType).toBe(AnnotationGroupType.autoCountTakeoff);
        expect(ann1.ordinal).toBe(1);
        expect(ann2.ordinal).toBe(2);
        expect(ann1.counted).toBe(true);
        expect(ann2.counted).toBe(false);
        expect(ann1.pointText).toBe('1');
        expect(ann2.pointText).toBe('2');
        expect(ann1.symbolPointId).toBe('sym-ac-rev-a');
        expect(ann2.symbolPointId).toBe('sym-ac-rev-b');
        expect(ann1.circleStyle).toBe(CircleStyle.circleOutline);
        expect(ann2.circleStyle).toBe(CircleStyle.circleOutline);
        expect(ann1.radius).toBe(7);
        expect(ann2.radius).toBe(9);
        expect(ann1.left).toBe(210);
        expect(ann1.top).toBe(310);
        expect(ann2.left).toBe(225);
        expect(ann2.top).toBe(315);
      });
    });

    describe('fabric dimension', () => {
      it('should convert to dimension annotations correctly', () => {
        const groupId = 'dimension-rev-group-1';
        const lineId = 'dimension-rev-line-1';
        const vertexId = 'dimension-rev-vertex-1';
        const userId = 'dimension-rev-user-1';

        const line = new fabric.Line([0, 0, 50, 0], {
          angle: 0,
          left: 0,
          top: 0,
          strokeWidth: 2,
          opacity: 1,
          visible: true,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
        }) as FabricDimensionLineAnnotation;

        Object.assign(line, {
          baseStroke: '#101010',
          baseStrokeDashArray: [3, 2],
          detailScaleMultiplier: 1.1,
          drawingId: 'drawing-dim-rev',
          estimateId: 'estimate-dim-rev',
          groupId,
          groupType: AnnotationGroupType.dimension,
          hidden: false,
          id: lineId,
          isIsometric: false,
          layerId: 'layer-dim-rev',
          length: 50,
          locked: false,
          multiPageId: 'mp-dim-rev',
          order: 22,
          ordinal: 1,
          sourceName: 'src-dim-rev',
          styleId: 'style-dim-rev',
          subJobId: 'subjob-dim-rev',
          type: AnnotationType.line,
          userId,
          userName: 'Dimension Rev User',
          version: 3,
          workspaceId: 'workspace-dim-rev',
          x1: 0,
          y1: 0,
          x2: 50,
          y2: 0,
        });

        const vertex = new fabric.AmorphousVertex({
          angle: 0,
          left: 0,
          top: 0,
          strokeWidth: 1,
          opacity: 0.9,
          width: 10,
          height: 10,
          visible: true,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          lineEnding: 'arrow',
        }) as FabricDimensionVertexAnnotation;

        Object.assign(vertex, {
          baseStroke: '#202020',
          connectionIds: [{ attach: 'end', lineId }],
          detailScaleMultiplier: 1.1,
          drawingId: 'drawing-dim-rev',
          estimateId: 'estimate-dim-rev',
          groupId,
          groupType: AnnotationGroupType.dimension,
          hidden: false,
          id: vertexId,
          isIsometric: false,
          layerId: 'layer-dim-rev',
          lineEnding: 'arrow',
          locked: false,
          multiPageId: 'mp-dim-rev',
          order: 22,
          ordinal: 2,
          sourceName: 'src-dim-rev',
          styleId: 'style-dim-rev',
          subJobId: 'subjob-dim-rev',
          type: AnnotationType.amorphousVertex,
          userId,
          userName: 'Dimension Rev User',
          version: 3,
          workspaceId: 'workspace-dim-rev',
        });

        (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockImplementation((o: { id: string }) => {
          if (o.id === lineId) return { left: 111, top: 222 };
          if (o.id === vertexId) return { left: 133, top: 244 };
          return { left: 0, top: 0 };
        });

        // Act
        const groups = fabricAnnotationConverter.toAnnotationGroups([line, vertex]);

        // Assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<DimensionAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.detailScaleMultiplier).toBe(1.1);
        expect(group.drawingId).toBe('drawing-dim-rev');
        expect(group.estimateId).toBe('estimate-dim-rev');
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('Dimension Rev User');
        expect(group.annotations).toHaveLength(2);
        expect(group.estimateLineItemId).toBeUndefined();
        expect(group.sourceName).toBe('src-dim-rev');
        expect(group.order).toBe(22);
        expect(group.multiPageId).toBe('mp-dim-rev');
        expect(group.workspaceId).toBe('workspace-dim-rev');

        const lineAnn = group.annotations.find((a) => a.id === lineId)!;
        const vertexAnn = group.annotations.find((a) => a.id === vertexId)!;
        if (lineAnn.type === AnnotationType.line) {
          expect(lineAnn.length).toBe(50);
          expect(lineAnn.baseStrokeDashArray).toEqual([3, 2]);
          expect(lineAnn.left).toBe(111);
          expect(lineAnn.top).toBe(222);
          expect(lineAnn.x1).toBe(0);
          expect(lineAnn.x2).toBe(50);
          expect(lineAnn.y1).toBe(0);
          expect(lineAnn.y2).toBe(0);
        }
        if (vertexAnn.type === AnnotationType.amorphousVertex) {
          expect(vertexAnn.lineEnding).toBe('arrow');
          expect(vertexAnn.connectionIds).toEqual([{ attach: 'end', lineId }]);
          expect(vertexAnn.left).toBe(133);
          expect(vertexAnn.top).toBe(244);
        }
      });
    });

    describe('fabric length', () => {
      it('should convert to length takeoff annotations correctly', () => {
        const groupId = 'length-rev-group-1';
        const startCircleId = 'length-rev-circ-start';
        const lineId = 'length-rev-line-1';
        const endCircleId = 'length-rev-circ-end';
        const userId = 'length-rev-user-1';
        const takeoffId = 'takeoff-length-rev-1';

        const startCircle = new fabric.Circle({
          angle: 0,
          radius: 6,
          height: 12,
          width: 12,
          left: 0,
          top: 0,
          strokeWidth: 2,
          opacity: 0.8,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          visible: true,
        }) as FabricLengthTakeoffCircleAnnotation;

        Object.assign(startCircle, {
          adder: 3,
          baseFill: '#112233',
          baseStroke: '#223344',
          baseVertexStroke: '#334455',
          circleStyle: CircleStyle.circleOutline,
          connectionIds: [{ attach: 'start', lineId }],
          counted: true,
          detailScaleMultiplier: 1.3,
          drawingId: 'drawing-length-rev',
          elevation: 4,
          estimateId: 'estimate-length-rev',
          groupId,
          groupType: AnnotationGroupType.lengthTakeoff,
          hidden: false,
          id: startCircleId,
          isIsometric: false,
          layerId: 'layer-length-rev',
          length: 2 * Math.PI * 6,
          locked: false,
          multiDrawingLink: {
            linkRevisionId: 'rev-2',
            linkDrawingName: 'Other Drawing',
            linkPointId: 'point-2',
            linkGroupId: 'group-xyz',
            thisRevisionId: 'rev-1',
            thisDrawingName: 'Current Drawing',
            allCounts: [
              {
                revisionId: 'rev-1',
                linkPointId: 'point-1',
                groupId: groupId,
                drawingName: 'Current Drawing',
                length: 120,
                count: 2,
                segment: 1,
              },
            ],
          },
          opacity: 0.8,
          ordinal: 1,
          originX: 'left',
          originY: 'top',
          pointText: 'S',
          pointTextBackground: '#ffffff',
          pointTextColor: '#000000',
          radius: 6,
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 2,
          styleId: 'style-length-rev',
          symbolPointId: 'sym-length-rev-start',
          takeoffId,
          top: 0,
          type: AnnotationType.circle,
          userId,
          userName: 'Length Rev User',
          version: 4,
          workspaceId: 'workspace-length-rev',
        });

        const line = new fabric.Line([0, 0, 150, 0], {
          angle: 0,
          left: 0,
          top: 0,
          strokeWidth: 3,
          opacity: 1,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          visible: true,
        }) as FabricLengthTakeoffLineAnnotation;

        Object.assign(line, {
          baseStroke: '#445566',
          baseStrokeDashArray: [4, 3],
          counted: false,
          detailScaleMultiplier: 1.3,
          drawingId: 'drawing-length-rev',
          elevation: 9,
          estimateId: 'estimate-length-rev',
          groupId,
          groupType: AnnotationGroupType.lengthTakeoff,
          hidden: false,
          id: lineId,
          isIsometric: false,
          layerId: 'layer-length-rev',
          length: 150,
          locked: false,
          multiDrawingLink: undefined,
          opacity: 1,
          ordinal: 2,
          originX: 'left',
          originY: 'top',
          rawLength: 152,
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 3,
          styleId: 'style-length-rev',
          takeoffId,
          top: 0,
          type: AnnotationType.line,
          userId,
          userName: 'Length Rev User',
          version: 4,
          workspaceId: 'workspace-length-rev',
          x1: 0,
          y1: 0,
          x2: 150,
          y2: 0,
        });

        const endCircle = new fabric.Circle({
          angle: 0,
          radius: 6,
          height: 12,
          width: 12,
          left: 0,
          top: 0,
          strokeWidth: 2,
          opacity: 0.9,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          visible: true,
        }) as FabricLengthTakeoffCircleAnnotation;

        Object.assign(endCircle, {
          adder: undefined,
          baseFill: '#556677',
          baseStroke: '#667788',
          baseVertexStroke: '#778899',
          circleStyle: CircleStyle.circleOutline,
          connectionIds: [{ attach: 'end', lineId }],
          counted: false,
          detailScaleMultiplier: 1.3,
          drawingId: 'drawing-length-rev',
          elevation: 6,
          estimateId: 'estimate-length-rev',
          groupId,
          groupType: AnnotationGroupType.lengthTakeoff,
          hidden: false,
          id: endCircleId,
          isIsometric: false,
          layerId: 'layer-length-rev',
          length: 2 * Math.PI * 6,
          locked: false,
          multiDrawingLink: undefined,
          opacity: 0.9,
          ordinal: 3,
          originX: 'left',
          originY: 'top',
          pointText: 'E',
          pointTextBackground: '#ffffff',
          pointTextColor: '#000000',
          radius: 6,
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 2,
          styleId: 'style-length-rev',
          symbolPointId: undefined,
          takeoffId,
          top: 0,
          type: AnnotationType.circle,
          userId,
          userName: 'Length Rev User',
          version: 4,
          workspaceId: 'workspace-length-rev',
        });

        (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockImplementation((o: { id: string }) => {
          if (o.id === startCircleId) return { left: 40, top: 80 };
          if (o.id === lineId) return { left: 50, top: 80 };
          if (o.id === endCircleId) return { left: 190, top: 80 };
          return { left: 0, top: 0 };
        });

        // Act
        const groups = fabricAnnotationConverter.toAnnotationGroups([startCircle, line, endCircle]);

        // Assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<LengthTakeoffAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.detailScaleMultiplier).toBe(1.3);
        expect(group.drawingId).toBe('drawing-length-rev');
        expect(group.estimateId).toBe('estimate-length-rev');
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('Length Rev User');
        expect(group.annotations).toHaveLength(3);
        expect(group.estimateLineItemId).toBe(takeoffId);
        expect(group.sourceName).toBeUndefined();
        expect(group.order).toBeUndefined();
        expect(group.multiPageId).toBeUndefined();
        expect(group.workspaceId).toBe('workspace-length-rev');

        const startAnn = group.annotations.find((a) => a.id === startCircleId)!;
        const lineAnn = group.annotations.find((a) => a.id === lineId)!;
        const endAnn = group.annotations.find((a) => a.id === endCircleId)!;

        if (startAnn.type === AnnotationType.circle) {
          expect(startAnn.ordinal).toBe(1);
          expect(startAnn.counted).toBe(true);
          expect(startAnn.adder).toBe(3);
          expect(startAnn.symbolPointId).toBe('sym-length-rev-start');
          expect(startAnn.connectionIds).toEqual([{ attach: 'start', lineId }]);
          expect(startAnn.elevation).toBe(4);
          expect(startAnn.pointText).toBe('S');
          expect(startAnn.left).toBe(40);
          expect(startAnn.top).toBe(80);
          expect(startAnn.multiDrawingLink?.allCounts?.[0]?.length).toBe(120);
        }
        if (lineAnn.type === AnnotationType.line) {
          expect(lineAnn.ordinal).toBe(2);
          expect(lineAnn.length).toBe(150);
          expect(lineAnn.rawLength).toBe(152);
          expect(lineAnn.baseStrokeDashArray).toEqual([4, 3]);
          expect(lineAnn.strokeDashArray).toEqual([4, 3]);
          expect(lineAnn.left).toBe(50);
          expect(lineAnn.top).toBe(80);
          expect(lineAnn.elevation).toBe(9);
          expect(lineAnn.counted).toBe(false);
        }
        if (endAnn.type === AnnotationType.circle) {
          expect(endAnn.ordinal).toBe(3);
          expect(endAnn.counted).toBe(false);
          expect(endAnn.adder).toBeUndefined();
          expect(endAnn.symbolPointId).toBeUndefined();
          expect(endAnn.connectionIds).toEqual([{ attach: 'end', lineId }]);
          expect(endAnn.elevation).toBe(6);
          expect(endAnn.pointText).toBe('E');
          expect(endAnn.left).toBe(190);
          expect(endAnn.top).toBe(80);
        }
      });
    });

    describe('fabric manual count', () => {
      it('should convert to manual count takeoff annotations correctly', () => {
        const groupId = 'mc-rev-group-1';
        const annStartId = 'mc-rev-circ-start';
        const annEndId = 'mc-rev-circ-end';
        const userId = 'mc-rev-user-1';
        const takeoffId = 'takeoff-mc-rev-1';

        const startCircle = new fabric.Circle({
          angle: 0,
          radius: 9,
          height: 18,
          width: 18,
          left: 0,
          top: 0,
          strokeWidth: 2,
          opacity: 0.85,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          visible: true,
        }) as FabricManualCountTakeoffAnnotation;

        Object.assign(startCircle, {
          area: 0,
          baseFill: '#aa11aa',
          baseStroke: '#bb22bb',
          baseVertexStroke: '#cc33cc',
          circleStyle: CircleStyle.circleOutline,
          counted: true,
          customDescription: 'manual count rev desc',
          description: 'manual count rev',
          detailScaleMultiplier: 1.4,
          drawingId: 'drawing-mc-rev',
          endPoint: { name: 'start' },
          estimateId: 'estimate-mc-rev',
          groupId,
          groupType: AnnotationGroupType.manualCountTakeoff,
          hidden: false,
          id: annStartId,
          isIsometric: false,
          layerId: 'layer-mc-rev',
          length: 0,
          locked: false,
          multiDrawingLink: {
            linkRevisionId: 'rev-2',
            linkDrawingName: 'Other Drawing',
            linkPointId: 'point-2',
            linkGroupId: 'group-xyz',
            thisRevisionId: 'rev-1',
            thisDrawingName: 'Current Drawing',
            allCounts: [
              {
                revisionId: 'rev-1',
                linkPointId: 'point-1',
                groupId: groupId,
                drawingName: 'Current Drawing',
                length: 0,
                count: 5,
                segment: 1,
              },
            ],
          },
          opacity: 0.85,
          ordinal: 1,
          originX: 'left',
          originY: 'top',
          pointText: '1',
          pointTextBackground: '#ffffff',
          pointTextColor: '#000000',
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 2,
          styleId: 'style-mc-rev',
          symbolPointId: 'sym-mc-rev-1',
          takeoffId,
          top: 0,
          type: AnnotationType.circle,
          userId,
          userName: 'Manual Count Rev User',
          version: 3,
          workspaceId: 'workspace-mc-rev',
        });

        const endCircle = new fabric.Circle({
          angle: 0,
          radius: 9,
          height: 18,
          width: 18,
          left: 0,
          top: 0,
          strokeWidth: 1,
          opacity: 0.75,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          visible: true,
        }) as FabricManualCountTakeoffAnnotation;

        Object.assign(endCircle, {
          area: 0,
          baseFill: '#dd44dd',
          baseStroke: '#ee55ee',
          baseVertexStroke: '#ff66ff',
          circleStyle: CircleStyle.circleOutline,
          counted: false,
          customDescription: 'manual count rev desc',
          description: 'manual count rev',
          detailScaleMultiplier: 1.4,
          drawingId: 'drawing-mc-rev',
          endPoint: { name: 'end' },
          estimateId: 'estimate-mc-rev',
          groupId,
          groupType: AnnotationGroupType.manualCountTakeoff,
          hidden: false,
          id: annEndId,
          isIsometric: false,
          layerId: 'layer-mc-rev',
          length: 0,
          locked: false,
          multiDrawingLink: undefined,
          opacity: 0.75,
          ordinal: 2,
          originX: 'left',
          originY: 'top',
          pointText: '2',
          pointTextBackground: '#ffffff',
          pointTextColor: '#000000',
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 1,
          styleId: 'style-mc-rev',
          symbolPointId: undefined,
          takeoffId,
          top: 0,
          type: AnnotationType.circle,
          userId,
          userName: 'Manual Count Rev User',
          version: 3,
          workspaceId: 'workspace-mc-rev',
        });

        (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockImplementation((o: { id: string }) => {
          if (o.id === annStartId) return { left: 40, top: 80 };
          if (o.id === annEndId) return { left: 80, top: 80 };
          return { left: 0, top: 0 };
        });

        // Act
        const groups = fabricAnnotationConverter.toAnnotationGroups([startCircle, endCircle]);

        // Assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<ManualCountTakeoffAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.detailScaleMultiplier).toBe(1.4);
        expect(group.drawingId).toBe('drawing-mc-rev');
        expect(group.estimateId).toBe('estimate-mc-rev');
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('Manual Count Rev User');
        expect(group.annotations).toHaveLength(2);
        expect(group.estimateLineItemId).toBe(takeoffId);
        expect(group.sourceName).toBeUndefined();
        expect(group.order).toBeUndefined();
        expect(group.multiPageId).toBeUndefined();
        expect(group.workspaceId).toBe('workspace-mc-rev');

        const startAnn = group.annotations.find((a) => a.id === annStartId)!;
        const endAnn = group.annotations.find((a) => a.id === annEndId)!;

        if (startAnn.type === AnnotationType.circle) {
          expect(startAnn.ordinal).toBe(1);
          expect(startAnn.counted).toBe(true);
          expect(startAnn.circleStyle).toBe(CircleStyle.circleOutline);
          expect(startAnn.symbolPointId).toBe('sym-mc-rev-1');
          expect(startAnn.pointText).toBe('1');
          expect(startAnn.endPoint?.name).toBe('start');
          expect(startAnn.left).toBe(40);
          expect(startAnn.top).toBe(80);
          expect(startAnn.multiDrawingLink?.linkRevisionId).toBe('rev-2');
        }
        if (endAnn.type === AnnotationType.circle) {
          expect(endAnn.ordinal).toBe(2);
          expect(endAnn.counted).toBe(false);
          expect(endAnn.circleStyle).toBe(CircleStyle.circleOutline);
          expect(endAnn.symbolPointId).toBeUndefined();
          expect(endAnn.pointText).toBe('2');
          expect(endAnn.endPoint?.name).toBe('end');
          expect(endAnn.left).toBe(80);
          expect(endAnn.top).toBe(80);
          expect(endAnn.multiDrawingLink).toBeUndefined();
        }
      });
    });

    describe('fabric note', () => {
      it('should convert to note annotations correctly', () => {
        const groupId = 'note-rev-group-1';
        const annotationId = 'note-rev-ann-1';
        const userId = 'note-rev-user';

        const fabricNote = new fabric.StickyNote({
          angle: 0,
          left: 10,
          top: 20,
          opacity: 0.9,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 2,
          height: 100,
          width: 160,
          visible: true,
        }) as FabricNoteAnnotation;

        Object.assign(fabricNote, {
          baseFill: '#ffeedd',
          baseStroke: '#112233',
          baseStrokeDashArray: [3, 1],
          baseVertexStroke: '#445566',
          counted: false,
          customDescription: 'reverse note custom',
          description: 'reverse note desc',
          detailScaleMultiplier: 1.1,
          drawingId: 'drawing-note-rev',
          estimateId: 'estimate-note-rev',
          groupId,
          groupType: AnnotationGroupType.note,
          hidden: false,
          id: annotationId,
          isIsometric: false,
          layerId: 'layer-note-rev',
          length: 0,
          locked: false,
          multiPageId: undefined,
          order: undefined,
          rawLength: 0,
          sourceName: undefined,
          styleId: 'style-note-rev',
          subJobId: undefined,
          takeoffId: undefined,
          text: 'Sample note text',
          fontFamily: 'Arial',
          fontSize: '14px',
          fontWeight: '700',
          userId,
          userName: 'Note User Rev',
          version: 2,
          workspaceId: 'workspace-note-rev',
          type: AnnotationType.note,
        });

        (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockReturnValue({ left: 55, top: 85 });

        // Act
        const groups = fabricAnnotationConverter.toAnnotationGroups([fabricNote]);

        // Assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<NoteAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.detailScaleMultiplier).toBe(1.1);
        expect(group.drawingId).toBe('drawing-note-rev');
        expect(group.estimateId).toBe('estimate-note-rev');
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('Note User Rev');
        expect(group.annotations).toHaveLength(1);
        expect(group.estimateLineItemId).toBeUndefined();
        expect(group.sourceName).toBeUndefined();
        expect(group.order).toBeUndefined();
        expect(group.multiPageId).toBeUndefined();
        expect(group.workspaceId).toBe('workspace-note-rev');

        const ann = group.annotations[0];
        if (ann.type === AnnotationType.note) {
          expect(ann.left).toBe(55);
          expect(ann.top).toBe(85);
          expect(ann.baseFill).toBe('#ffeedd');
          expect(ann.baseStroke).toBe('#112233');
          expect(ann.text).toBe('Sample note text');
          expect(ann.fontFamily).toBe('Arial');
          expect(ann.fontSize).toBe('14px');
          expect(ann.fontWeight).toBe('700');
          expect(ann.styleId).toBe('style-note-rev');
          expect(ann.groupType).toBe(AnnotationGroupType.note);
        }
      });
    });

    describe('fabric freehand highlighter', () => {
      it('should convert to freehand highlighter annotations correctly', () => {
        const groupId = 'fh-rev-group-1';
        const annotationId = 'fh-rev-ann-1';
        const userId = 'fh-rev-user';

        const pathData = [
          ['M', 10, 20],
          ['L', 15, 25],
          ['L', 20, 30],
        ];
        const pathJson = JSON.stringify(pathData);

        const fabricPath = new fabric.Path(pathJson, {
          angle: 0,
          left: 10,
          top: 20,
          opacity: 0.8,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 3,
          height: 40,
          width: 60,
          visible: true,
        }) as FabricFreehandHighlighterAnnotation;

        Object.assign(fabricPath, {
          baseStroke: '#123456',
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 1.25,
          drawingId: 'drawing-fh-rev',
          estimateId: 'estimate-fh-rev',
          groupId,
          groupType: AnnotationGroupType.freehandHighlighter,
          hidden: false,
          id: annotationId,
          isIsometric: false,
          layerId: 'layer-fh-rev',
          length: undefined,
          locked: false,
          multiPageId: undefined,
          order: undefined,
          sourceName: undefined,
          styleId: 'style-fh-rev',
          subJobId: undefined,
          takeoffId: undefined,
          userId,
          userName: 'FH User Rev',
          version: 1,
          workspaceId: 'workspace-fh-rev',
          type: AnnotationType.path,
        });

        (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockReturnValue({ left: 50, top: 70 });

        // Act
        const groups = fabricAnnotationConverter.toAnnotationGroups([fabricPath]);

        // Assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<FreehandHighlighterAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.detailScaleMultiplier).toBe(1.25);
        expect(group.drawingId).toBe('drawing-fh-rev');
        expect(group.estimateId).toBe('estimate-fh-rev');
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('FH User Rev');
        expect(group.annotations).toHaveLength(1);
        expect(group.estimateLineItemId).toBeUndefined();
        expect(group.sourceName).toBeUndefined();
        expect(group.order).toBeUndefined();
        expect(group.multiPageId).toBeUndefined();
        expect(group.workspaceId).toBe('workspace-fh-rev');

        const ann = group.annotations[0];
        if (ann.type === AnnotationType.path) {
          expect(ann.left).toBe(50);
          expect(ann.top).toBe(70);
          expect(ann.baseStroke).toBe('#123456');
          expect(ann.strokeWidth).toBe(3);
          const parsed = JSON.parse(ann.highlighterPath);
          expect(parsed).toEqual(pathData);
          expect(ann.styleId).toBe('style-fh-rev');
          expect(ann.groupType).toBe(AnnotationGroupType.freehandHighlighter);
        }
      });
    });

    describe('fabric line highlighter', () => {
      it('should convert to line highlighter annotations correctly', () => {
        const groupId = 'lh-rev-group-1';
        const circleStartId = 'lh-rev-circ-start';
        const lineId = 'lh-rev-line-1';
        const circleEndId = 'lh-rev-circ-end';
        const userId = 'lh-rev-user';

        const startCircle = new fabric.Circle({
          angle: 0,
          left: 10,
          top: 20,
          opacity: 0.9,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 2,
          height: 30,
          width: 30,
          radius: 15,
          visible: true,
        }) as FabricLineHighlighterCircleAnnotation;

        Object.assign(startCircle, {
          baseFill: '#ffeeaa',
          baseStroke: '#111111',
          baseVertexStroke: '#222222',
          connectionIds: [{ attach: 'start', lineId }],
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 1.3,
          drawingId: 'drawing-lh-rev',
          estimateId: 'estimate-lh-rev',
          groupId,
          groupType: AnnotationGroupType.lineHighlighter,
          hidden: false,
          id: circleStartId,
          isIsometric: false,
          layerId: 'layer-lh-rev',
          length: undefined,
          locked: false,
          multiPageId: undefined,
          order: undefined,
          sourceName: undefined,
          styleId: 'style-lh-rev',
          subJobId: undefined,
          takeoffId: undefined,
          userId,
          userName: 'LH User Rev',
          version: 1,
          workspaceId: 'workspace-lh-rev',
          type: AnnotationType.circle,
        });

        const line = new fabric.Line([10, 20, 190, 20], {
          angle: 0,
          left: 10,
          top: 20,
          opacity: 0.85,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 3,
          height: 0,
          width: 180,
          visible: true,
        }) as FabricLineHighlighterLineAnnotation;

        Object.assign(line, {
          baseStroke: '#333333',
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 1.3,
          drawingId: 'drawing-lh-rev',
          estimateId: 'estimate-lh-rev',
          groupId,
          groupType: AnnotationGroupType.lineHighlighter,
          hidden: false,
          id: lineId,
          isIsometric: false,
          layerId: 'layer-lh-rev',
          length: 180,
          locked: false,
          multiPageId: undefined,
          order: undefined,
          sourceName: undefined,
          styleId: 'style-lh-rev',
          subJobId: undefined,
          takeoffId: undefined,
          userId,
          userName: 'LH User Rev',
          version: 1,
          workspaceId: 'workspace-lh-rev',
          type: AnnotationType.line,
          x1: 10,
          y1: 20,
          x2: 190,
          y2: 20,
        });

        const endCircle = new fabric.Circle({
          angle: 0,
          left: 190,
          top: 20,
          opacity: 0.9,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 2,
          height: 30,
          width: 30,
          radius: 15,
          visible: true,
        }) as FabricLineHighlighterCircleAnnotation;

        Object.assign(endCircle, {
          baseFill: '#ffeeaa',
          baseStroke: '#111111',
          baseVertexStroke: '#222222',
          connectionIds: [{ attach: 'end', lineId }],
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 1.3,
          drawingId: 'drawing-lh-rev',
          estimateId: 'estimate-lh-rev',
          groupId,
          groupType: AnnotationGroupType.lineHighlighter,
          hidden: false,
          id: circleEndId,
          isIsometric: false,
          layerId: 'layer-lh-rev',
          length: undefined,
          locked: false,
          multiPageId: undefined,
          order: undefined,
          sourceName: undefined,
          styleId: 'style-lh-rev',
          subJobId: undefined,
          takeoffId: undefined,
          userId,
          userName: 'LH User Rev',
          version: 1,
          workspaceId: 'workspace-lh-rev',
          type: AnnotationType.circle,
        });

        (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockImplementation((o: { id: string }) => {
          if (o.id === circleStartId) return { left: 10, top: 20 };
          if (o.id === lineId) return { left: 10, top: 20 };
          if (o.id === circleEndId) return { left: 190, top: 20 };
          return { left: 0, top: 0 };
        });

        // Act
        const groups = fabricAnnotationConverter.toAnnotationGroups([startCircle, line, endCircle]);

        // Assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<LineHighlighterAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.detailScaleMultiplier).toBe(1.3);
        expect(group.drawingId).toBe('drawing-lh-rev');
        expect(group.estimateId).toBe('estimate-lh-rev');
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('LH User Rev');
        expect(group.annotations).toHaveLength(3);
        expect(group.estimateLineItemId).toBeUndefined();
        expect(group.sourceName).toBeUndefined();
        expect(group.order).toBeUndefined();
        expect(group.multiPageId).toBeUndefined();
        expect(group.workspaceId).toBe('workspace-lh-rev');

        const startAnn = group.annotations.find((a) => a.id === circleStartId)!;
        const lineAnn = group.annotations.find((a) => a.id === lineId)!;
        const endAnn = group.annotations.find((a) => a.id === circleEndId)!;

        if (startAnn.type === AnnotationType.circle) {
          expect(startAnn.connectionIds).toEqual([{ attach: 'start', lineId }]);
          expect(startAnn.left).toBe(10);
          expect(startAnn.top).toBe(20);
          expect(startAnn.radius).toBe(15);
          expect(startAnn.baseFill).toBe('#ffeeaa');
          expect(startAnn.baseVertexStroke).toBe('#222222');
        }
        if (lineAnn.type === AnnotationType.line) {
          expect(lineAnn.length).toBe(180);
          expect(lineAnn.left).toBe(10);
          expect(lineAnn.top).toBe(20);
          expect(lineAnn.x1).toBe(10);
          expect(lineAnn.y1).toBe(20);
          expect(lineAnn.x2).toBe(190);
          expect(lineAnn.y2).toBe(20);
          expect(lineAnn.baseStroke).toBe('#333333');
        }
        if (endAnn.type === AnnotationType.circle) {
          expect(endAnn.connectionIds).toEqual([{ attach: 'end', lineId }]);
          expect(endAnn.left).toBe(190);
          expect(endAnn.top).toBe(20);
          expect(endAnn.radius).toBe(15);
          expect(endAnn.baseFill).toBe('#ffeeaa');
          expect(endAnn.baseVertexStroke).toBe('#222222');
        }
      });
    });

    describe('fabric pen', () => {
      it('should convert to pen annotations correctly', () => {
        const groupId = 'pen-rev-group-1';
        const annotationId = 'pen-rev-ann-1';
        const userId = 'pen-rev-user';

        const pathData = [
          ['M', 5, 10],
          ['L', 15, 25],
          ['L', 30, 45],
        ];
        const pathJson = JSON.stringify(pathData);

        const fabricPath = new fabric.Path(pathJson, {
          angle: 0,
          left: 5,
          top: 10,
          opacity: 0.6,
          originX: 'left',
          originY: 'top',
          scaleX: 1,
          scaleY: 1,
          strokeWidth: 2,
          height: 40,
          width: 60,
          visible: true,
        }) as FabricPenAnnotation;

        Object.assign(fabricPath, {
          baseStroke: '#abcdef',
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: 1.4,
          drawingId: 'drawing-pen-rev',
          estimateId: 'estimate-pen-rev',
          groupId,
          groupType: AnnotationGroupType.pen,
          hidden: false,
          id: annotationId,
          isIsometric: false,
          layerId: 'layer-pen-rev',
          length: undefined,
          locked: false,
          multiPageId: undefined,
          order: undefined,
          sourceName: undefined,
          styleId: 'style-pen-rev',
          subJobId: undefined,
          takeoffId: undefined,
          userId,
          userName: 'Pen User Rev',
          version: 1,
          workspaceId: 'workspace-pen-rev',
          type: AnnotationType.path,
        });

        (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockReturnValue({ left: 25, top: 35 });

        // Act
        const groups = fabricAnnotationConverter.toAnnotationGroups([fabricPath]);

        // Assert
        expect(groups).toHaveLength(1);
        const group = groups[0] as AnnotationGroup<PenAnnotation>;
        expect(group.id).toBe(groupId);
        expect(group.detailScaleMultiplier).toBe(1.4);
        expect(group.drawingId).toBe('drawing-pen-rev');
        expect(group.estimateId).toBe('estimate-pen-rev');
        expect(group.user?.id).toBe(userId);
        expect(group.user?.name).toBe('Pen User Rev');
        expect(group.annotations).toHaveLength(1);
        expect(group.estimateLineItemId).toBeUndefined();
        expect(group.sourceName).toBeUndefined();
        expect(group.order).toBeUndefined();
        expect(group.multiPageId).toBeUndefined();
        expect(group.workspaceId).toBe('workspace-pen-rev');

        const ann = group.annotations[0];
        if (ann.type === AnnotationType.path) {
          expect(ann.left).toBe(25);
          expect(ann.top).toBe(35);
          expect(ann.groupType).toBe(AnnotationGroupType.pen);
          expect(ann.baseStroke).toBe('#abcdef');
          expect(ann.strokeWidth).toBe(2);
          expect(JSON.parse(ann.penPath)).toEqual(pathData);
          expect(ann.styleId).toBe('style-pen-rev');
        }
      });
    });
  });
});
