import { AnnotationsConstants } from '../../../src/lib/config/annotation-constants';
import FabricCanvasMock from './../mocks/fabric-canvas-mock.spec';

describe('keep jest happy', () => {
  it('it does not like spec files with no tests', () => {
    expect(new AnnotationsHelper()).toBeDefined();
  });
});

export default class AnnotationsHelper {
  static generateAnnotationObjects = {
    connectedLine: AnnotationsHelper.generateAnnotationObjects_connectedLine,
    lines: AnnotationsHelper.generateAnnotationObjects_lines,
    connectedPolygon: AnnotationsHelper.generateConnectedPolygon,
    arrow: AnnotationsHelper.generateAnnotationObjects_arrow,
  };

  static generateAnnotationObjects_connectedLine(
    numberOfCircles,
    groupId = 'gid',
    extension?,
    circleExtension?,
    lineExtension?
  ) {
    const result = [];
    for (let i = 0; i < numberOfCircles; i++) {
      const circleObj = AnnotationsHelper.generateAnnotationObjects_circles(
        1,
        Object.assign(circleExtension || {}, extension)
      )[0];
      circleObj.id = `circle-id-${i}`;
      circleObj.groupId = groupId;
      circleObj.groupType = 'connectedLine';
      circleObj.counted = true;
      circleObj.ordinal = result.length + 1;
      circleObj.left = getRandomInt();
      circleObj.top = getRandomInt();

      circleObj.connections = [];

      const lastLine = result[result.length - 1];
      if (lastLine) {
        circleObj.connections.push({
          attach: 'end',
          line: lastLine,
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
        lineObj.id = `line-id-${i}`;
        lineObj.groupId = groupId;
        lineObj.groupType = 'connectedLine';
        lineObj.counted = true;

        circleObj.connections.push({
          attach: 'start',
          line: lineObj,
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
      const obj = Object.assign(
        {
          circleStyle: 'circle',
          radius: 7,
          strokeWidth: 4,
        },
        AnnotationsHelper.generateAnnotationObject(extension)
      );

      obj.type = 'circle';
      obj.id = 'circle-id-1';
      obj.ordinal = i;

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
      set: function (property, value) {
        if (typeof value === 'function') {
          this[property] = value;
          return;
        }

        Object.assign(this, property);
      },
      setCoords: jasmine.createSpy('fabric.Object.setCoords').and.callFake((ignoreZoom, skipAbsolute) => {
        if (typeof ignoreZoom === 'function') {
          return ignoreZoom;
        }
      }),
      calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
        tl: { x: 1, y: 1 },
        tr: { x: 2, y: 1 },
        bl: { x: 1, y: 2 },
        br: { x: 2, y: 2 },
      }),
      showDecorations: function () {},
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
        if (this !== window) {
          cloneCallback(Object.assign({}, this));
        }
      },
      toObject: function (properties) {
        if (typeof properties === 'function') {
          return properties;
        }

        const clone = Object.assign({}, this);
        delete clone.group;
        return clone;
      },
      sendToBack: jasmine.createSpy('fabric.Object.sendToBack'),
    };

    if (extension) {
      Object.assign(obj, extension);
    }

    return obj;
  }

  static generateConnectedPolygon() {
    return Object.assign(AnnotationsHelper.generateAnnotationObject(), {
      type: 'polygon',
      groupType: AnnotationsConstants.GROUP_TYPE.connectedPolygon,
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

  static generatePolygonWorkspace() {
    return Object.assign(AnnotationsHelper.generateAnnotationObject(), {
      type: 'polygonWorkspace',
      groupType: AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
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
}

function getRandomInt(max = 100) {
  return Math.floor(Math.random() * Math.floor(max));
}
