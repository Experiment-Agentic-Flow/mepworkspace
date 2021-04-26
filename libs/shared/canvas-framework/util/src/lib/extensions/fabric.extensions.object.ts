import { fabric } from 'fabric';

export class FabricExtensionsObject {
  static initialize() {
    fabric.Object.prototype.originX = fabric.Object.prototype.originY = 'center';

    fabric.Object.prototype.toObject = (function (toObject) {
      return function (propertiesToInclude?: string[]) {
        propertiesToInclude = (propertiesToInclude || []).concat([
          'adder',
          'area',
          'baseFill',
          'baseStroke',
          'baseStrokeDashArray',
          'baseVertexStroke',
          'connectionIds',
          'counted',
          'detailScale',
          'detailScaleMultiplier',
          'drawingId',
          'elevation',
          'groupId',
          'groupType',
          'hidden',
          'id',
          'isIsometric',
          'isoLength',
          'length',
          'line1Id',
          'line2Id',
          'lineEnding',
          'linePattern',
          'linkedView',
          'locked',
          'multiDrawingLink',
          'ordinal',
          'picklistId',
          'rawLength',
          'relatedVertexId',
          'searchId',
          'supportHover',
          'svgPath',
          'systemId',
          'takeoffId',
          'userId',
          'userName',
          'version',
          'workspaceId',
        ]);
        return toObject.apply(this, [propertiesToInclude]);
      };
    })(fabric.Object.prototype.toObject);

    fabric.Object.prototype.resizeToScale = function (this: fabric.Object) {
      switch (this.type) {
        case 'circle': {
          const obj = this as fabric.Circle;
          obj.radius *= obj.scaleX;
          obj.scaleX = 1;
          obj.scaleY = 1;
          break;
        }
        case 'ellipse': {
          const obj = this as fabric.Ellipse;
          obj.rx *= obj.scaleX;
          obj.ry *= obj.scaleY;
          obj.width = obj.rx * 2;
          obj.height = obj.ry * 2;
          obj.scaleX = 1;
          obj.scaleY = 1;
          break;
        }
        case 'polygon':
        case 'polyline': {
          const obj = this as fabric.Polyline;
          const points = obj.get('points');
          for (let i = 0; i < points.length; i++) {
            const p = points[i];
            p.x *= obj.scaleX;
            p.y *= obj.scaleY;
          }
          obj.scaleX = 1;
          obj.scaleY = 1;
          obj.width = obj.getBoundingBox().width;
          obj.height = obj.getBoundingBox().height;
          break;
        }
        case 'triangle':
        case 'line':
        case 'rect': {
          this.width *= this.scaleX;
          this.height *= this.scaleY;
          this.scaleX = 1;
          this.scaleY = 1;
        }
        default:
          break;
      }
    };

    fabric.Object.prototype.getBoundingBox = function () {
      let minX: number;
      let minY: number;
      let maxX: number;
      let maxY: number;
      switch (this.type) {
        case 'polygon':
        case 'polyline':
          const points = this.get('points');

          for (let i = 0; i < points.length; i++) {
            if (typeof minX == undefined) {
              minX = points[i].x;
            } else if (points[i].x < minX) {
              minX = points[i].x;
            }
            if (typeof minY == undefined) {
              minY = points[i].y;
            } else if (points[i].y < minY) {
              minY = points[i].y;
            }
            if (typeof maxX == undefined) {
              maxX = points[i].x;
            } else if (points[i].x > maxX) {
              maxX = points[i].x;
            }
            if (typeof maxY == undefined) {
              maxY = points[i].y;
            } else if (points[i].y > maxY) {
              maxY = points[i].y;
            }
          }
          break;
        default:
          minX = this.left;
          minY = this.top;
          maxX = this.left + this.width;
          maxY = this.top + this.height;
      }
      return {
        topLeft: new fabric.Point(minX, minY),
        bottomRight: new fabric.Point(maxX, maxY),
        width: maxX - minX,
        height: maxY - minY,
      };
    };
  }
}

declare global {
  namespace fabric {
    interface Object {
      /**
       * Resizes an object that has been scaled (e.g. by manipulating the handles), setting scale to 1 and
       * recalculating bounding box where necessary
       */
      resizeToScale(): void;
      getBoundingBox(): {
        topLeft: fabric.Point;
        bottomRight: fabric.Point;
        width: number;
        height: number;
      };
    }
  }
}
