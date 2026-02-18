import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  FabricLengthTakeoffAnnotation,
  FabricPathwayAnnotation,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import FabricCanvasMock from '../mocks/fabric-canvas-mock';

export default class AnnotationsHelper {
  static generateAnnotationObjects = {
    connectedLine: AnnotationsHelper.generateAnnotationObjects_connectedLine,
    circles: AnnotationsHelper.generateAnnotationObjects_circles,
    lines: AnnotationsHelper.generateAnnotationObjects_lines,
    connectedPolygon: AnnotationsHelper.generateConnectedPolygon,
    arrow: AnnotationsHelper.generateAnnotationObjects_arrow,
    legend: AnnotationsHelper.generateLegend,
  };

  static generateAnnotations(number, type, groupType, rawShapeExtension?) {
    const annotations = [];

    for (let i = 0; i < number; i++) {
      // TODO: move logic from here to generateAnnotationObjects_circles and generateAnnotationObjects_lines

      const strokeWidth = i % 2 === 0 ? 10 : 14;
      const scaleX = i % 2 === 0 ? undefined : 1;
      const scaleY = i % 2 === 0 ? undefined : 1;
      const length = type === 'line' ? 10 * i : undefined;
      const adder = type === 'circle' && i % 2 === 0 ? 10 * i : undefined;
      const elevation = type === 'circle' ? 10 * (i + 1) : undefined;
      let description =
        i % 5 === 0
          ? 'Heidegger has been influential in research on the relationship between Western philosophy between Western philosophybetween Western philosophybetween Western philosophybetween Western philosophy between Western philosophy'
          : 'HEIDEGGER HAS BEEN INFLUENTIAL IN RESEARCH ON THE RELATIONSHIP BETWEEN WESTERN PHILOSOPHY AND THE HISTORY OF IDEAS IN ISLAM';
      if (i % 3 === 0) {
        description = undefined;
      } else if (i % 2 === 0) {
        description = `Simulacra and Simulation is most known for its discussion of symbols, signs, and how they relate to contemporaneity (simultaneous existences). Baudrillard claims that our current society has replaced all reality and meaning with symbols and signs, and that human experience is a simulation of reality. Moreover, these simulacra are not merely mediations of reality, nor even deceptive mediations of reality; they are not based in a reality nor do they hide a reality, they simply hide that nothing like reality is relevant to our current understanding of our lives. The simulacra that Baudrillard refers to are the significations and symbolism of culture and media that construct perceived reality, the acquired understanding by which our lives and shared existence is and are rendered legible`;
      }

      let rawShapeObject = {
        type: type,
        stroke: '#000000',
        baseStroke: '#000000',
        baseVertexStroke: '#000000',
        strokeWidth: strokeWidth,
        scaleX: 1,
        scaleY: 1,
        fill: '#000000',
        fillRule: 'test',
        startAngle: 0,
        transformMatrix: [0, 0, 0, 0, 0, 0],
        strokeDashArray: [],
        strokeLineCap: {},
        strokeMiterLimit: {},
        circleStyle: 'circleOutline',
        visible: true,
        radius: 5,
      };
      if (type === 'circle') {
        rawShapeObject.radius = i % 2 === 0 ? 10 : 14;
      }
      if (rawShapeExtension) {
        rawShapeObject = Object.assign(rawShapeObject, rawShapeExtension);
      }

      const annotation = {
        version: 20190326,
        type: type,
        groupType: groupType,
        id: 'test',
        groupId: 'testGroupId',
        takeoffId: 'testTakeoff',
        userName: 'Zaphod Beeblebrox',
        length: length,
        locked: false,
        adder: adder,
        elevation: elevation,
        description: description,
        scaleX: scaleX,
        scaleY: scaleY,
        ordinal: i + 1,
        counted: true,
        hidden: false,
        set: function (extension) {
          this.parent = Object.assign(this, extension);
        },
        visible: true,
        ...rawShapeObject,
      };

      annotations.push(annotation);
    }

    return annotations;
  }

  static generateFabricAnnotations_lengthTakeoff(
    numberOfCircles: number,
    options?: {
      groupId?: string;
      extension?;
      circleExtension?;
      lineExtension?;
      idPrefix?: string;
    }
  ) {
    options ||= {};
    const result = this.generateAnnotationObjects_circlesAndLines(
      numberOfCircles,
      AnnotationGroupType.lengthTakeoff,
      options.groupId,
      options.extension,
      options.circleExtension,
      options.lineExtension,
      options.idPrefix
    );
    return result as FabricLengthTakeoffAnnotation[];
  }

  /**
   * @deprecated use `generateFabricAnnotations_lengthTakeoff` instead
   */
  static generateAnnotationObjects_connectedLine(
    numberOfCircles: number,
    groupId?: string,
    extension?,
    circleExtension?,
    lineExtension?,
    idPrefix?: string
  ) {
    return this.generateAnnotationObjects_circlesAndLines(
      numberOfCircles,
      AnnotationGroupType.lengthTakeoff,
      groupId,
      extension,
      circleExtension,
      lineExtension,
      idPrefix
    );
  }

  static generateFabricAnnotations_pathway(
    numberOfCircles: number,
    options?: {
      groupId?: string;
      extension?;
      circleExtension?;
      lineExtension?;
      idPrefix?: string;
    }
  ) {
    options ||= {};
    const result = this.generateAnnotationObjects_circlesAndLines(
      numberOfCircles,
      AnnotationGroupType.pathway,
      options.groupId,
      options.extension,
      options.circleExtension,
      options.lineExtension,
      options.idPrefix
    );
    return result as FabricPathwayAnnotation[];
  }

  private static generateAnnotationObjects_circlesAndLines(
    numberOfCircles: number,
    groupType: AnnotationGroupType,
    groupId?: string,
    extension?,
    circleExtension?,
    lineExtension?,
    idPrefix?: string
  ) {
    idPrefix ||= '';
    groupId ||= 'gid';

    const result = [];
    for (let i = 0; i < numberOfCircles; i++) {
      const circleObj = AnnotationsHelper.generateAnnotationObjects_circles(
        1,
        Object.assign(circleExtension || {}, extension)
      )[0];
      circleObj.id = `${idPrefix}circle-id-${i}`;
      circleObj.groupId = groupId;
      circleObj.groupType = groupType;
      circleObj.counted = true;
      circleObj.ordinal = result.length + 1;
      circleObj.left = getRandomInt();
      circleObj.top = getRandomInt();

      circleObj.connections = [];
      circleObj.connectionIds = [];

      const lastLine = result[result.length - 1];
      if (lastLine) {
        circleObj.connections.push({
          attach: 'end',
          line: lastLine,
        });
        circleObj.connectionIds.push({
          attach: 'end',
          lineId: lastLine.id,
        });
        lastLine.x2 = circleObj.left;
        lastLine.y2 = circleObj.top;
        lastLine.rawLength = Math.sqrt(Math.pow(lastLine.x2 - lastLine.x1, 2) + Math.pow(lastLine.y2 - lastLine.y1, 2));
      }

      let lineObj = null;
      if (i !== numberOfCircles - 1) {
        lineObj = AnnotationsHelper.generateAnnotationObjects_lines(
          1,
          Object.assign(lineExtension || {}, extension)
        )[0];
        lineObj.id = `${idPrefix}line-id-${i}`;
        lineObj.groupId = groupId;
        lineObj.groupType = groupType;
        lineObj.counted = true;

        circleObj.connections.push({
          attach: 'start',
          line: lineObj,
        });
        circleObj.connectionIds.push({
          attach: 'start',
          lineId: lineObj.id,
        });
        lineObj.x1 = circleObj.left;
        lineObj.y1 = circleObj.top;
      }

      result.push(circleObj);

      if (lineObj) {
        result.push(lineObj);
        lineObj.ordinal = result.length;
      }
    }
    return result;
  }

  static generateAnnotationObjects_arrow(
    groupId = 'gid',
    extension?,
    circleExtension?,
    lineExtension?,
    triangleExtension?
  ) {
    const baseExtension = Object.assign({ groupId, groupType: 'arrow' }, extension);

    const circle = AnnotationsHelper.generateAnnotationObjects_circles(
      1,
      Object.assign(baseExtension, circleExtension)
    )[0];
    const triangle = AnnotationsHelper.generateAnnotationObjects_triangles(
      1,
      Object.assign(baseExtension, triangleExtension)
    )[0];
    circle.arrow = triangle;
    const line = AnnotationsHelper.generateAnnotationObjects_lines(1, Object.assign(baseExtension, lineExtension))[0];
    circle.line2Id = line.id;
    circle.line2 = line;

    return [triangle, circle, line];
  }

  static generateAnnotationObjects_circles(number: number, extension?) {
    const result = [];
    for (let i = 0; i < number; i++) {
      const obj = AnnotationsHelper.generateAnnotationObject(
        Object.assign(
          {
            circleStyle: 'circle',
            radius: 7,
            strokeWidth: 4,
            id: 'circle-id-' + i,
            ordinal: i + 1,
            description: 'description',
            customDescription: 'customDescription',
          },
          extension
        )
      );

      obj.type = 'circle';

      result.push(obj);
    }
    return result;
  }

  static generateAnnotationObjects_lines(number: number, extension?) {
    const result = [];
    for (let i = 0; i < number; i++) {
      const obj = Object.assign(
        {
          length: 1,
        },
        AnnotationsHelper.generateAnnotationObject(extension)
      );

      obj.type = 'line';
      obj.id = 'line-id-1';

      result.push(obj);
    }
    return result;
  }

  static generateAnnotationObjects_triangles(number: number, extension?) {
    const result = [];
    for (let i = 0; i < number; i++) {
      const obj = AnnotationsHelper.generateAnnotationObject(extension);

      obj.type = 'triangle';
      obj.id = `triangle-id-${i}`;

      result.push(obj);
    }
    return result;
  }

  static generateAnnotationObject(extension?) {
    const obj = {
      id: 'test-id',
      type: 'object',
      ordinal: 1,
      resizeToScale: function () {},
      set: function (propertySet) {
        Object.assign(this, propertySet);
        return this;
      },
      setCoords: jest.fn().mockName('fabric.Object.setCoords'),
      showDecorations: jest.fn().mockName('fabric.Object.showDecorations'),
      updateDecorations: jest.fn().mockName('fabric.Object.updateDecorations'),
      top: 5,
      left: 5,
      userName: 'Zaphod Beeblebrox',
      visible: true,
      selectable: true,
      canvas: FabricCanvasMock.getCanvas(),
      oCoords: {
        tl: { x: 1, y: 1 },
        tr: { x: 2, y: 1 },
        bl: { x: 1, y: 2 },
        br: { x: 2, y: 2 },
      },
      clone: function (cloneCallback) {
        cloneCallback(Object.assign({}, this));
      },
      toObject: function (_properties) {
        const clone = Object.assign({}, this);
        delete clone.group;
        return clone;
      },
      removeConnection: jest.fn().mockName('fabric.Object.removeConnection'),
      elevation: 0,
    };

    if (extension) {
      Object.assign(obj, extension);
    }

    return obj;
  }

  static generateConnectedPolygon() {
    return Object.assign(AnnotationsHelper.generateAnnotationObject(), {
      type: 'polygon',
      groupType: 'connectedPolygon',
      groupId: 'connectedPolygon_GroupId',
      selectable: true,
      left: 550,
      top: 450,
      height: 95,
      width: 120,
      points: [
        { x: 590, y: 410 },
        { x: 510, y: 430 },
        { x: 530, y: 490 },
        { x: 630, y: 505 },
      ],
      detailScaleMultiplier: 'detailScaleMultiplierTest',
      workspaceId: 'workspaceIdTest',
      initialize: function () {},
      _calcDimensions: function () {},
    });
  }

  static generateLegend() {
    return Object.assign(AnnotationsHelper.generateAnnotationObject(), {
      type: 'legend',
      groupType: MiscFabricGroupType.legend,
      groupId: 'legendGroupId',
      selectable: true,
      left: 550,
      top: 450,
      height: 95,
      width: 120,
      points: [
        { x: 590, y: 410 },
        { x: 510, y: 430 },
        { x: 530, y: 490 },
        { x: 630, y: 505 },
      ],
      initialize: function () {},
      _calcDimensions: function () {},
    });
  }

  static generatePolygonWorkspace() {
    return Object.assign(AnnotationsHelper.generateAnnotationObject(), {
      type: 'polygonWorkspace',
      groupType: AnnotationGroupType.polygonWorkspace,
      groupId: 'polygonWorkspace_GroupId',
      selectable: true,
      left: 550,
      top: 450,
      height: 95,
      width: 120,
      points: [
        { x: 590, y: 410 },
        { x: 510, y: 430 },
        { x: 530, y: 490 },
        { x: 630, y: 505 },
      ],
      label: 'labelPolygonWorkspaceTest',
      fontSize: 'fontSizeTest',
      fontFamily: 'fontFamilyTest',
      fontWeight: 'fontWeightTest',
      initialize: function () {},
      _calcDimensions: function () {},
    });
  }

  static generateRectangleWorkspace() {
    return AnnotationsHelper.generateAnnotationObject(
      Object.assign({
        type: AnnotationType.rectangularWorkspace,
        groupType: AnnotationGroupType.rectangularWorkspace,
        height: 100,
        width: 100,
        aCoords: {
          tl: { x: 100, y: 100 },
          bl: { x: 100, y: 200 },
          br: { x: 200, y: 200 },
          tr: { x: 200, y: 100 },
        },
        getCenterPoint: jest.fn().mockName('fabric.getCenterPoint').mockReturnValue({ x: 150, y: 150 }),
      })
    );
  }

  static generateAnnotationObjects_stickyNotes() {
    return Object.assign(AnnotationsHelper.generateAnnotationObject(), {
      groupId: 'stickyNotes_GroupId',
      groupType: 'stickyNote',
    });
  }
}

function getRandomInt(max = 100) {
  return Math.floor(Math.random() * Math.floor(max));
}
