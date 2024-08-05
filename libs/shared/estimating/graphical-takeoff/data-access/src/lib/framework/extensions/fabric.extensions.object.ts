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
          'circleStyle',
          'connectFileId',
          'connectionIds',
          'counted',
          'customDescription',
          'description',
          'detailScale',
          'detailScaleMultiplier',
          'drawingId',
          'elevation',
          'groupId',
          'groupType',
          'hidden',
          'id',
          'isIsometric',
          'layerId',
          'length',
          'line1Id',
          'line2Id',
          'lineEnding',
          'linePattern',
          'linkedView',
          'locked',
          'multiDrawingLink',
          'multiPageId',
          'order',
          'ordinal',
          'picklistId',
          'pointText',
          'pointTextBackground',
          'pointTextColor',
          'rawLength',
          'relatedVertexId',
          'searchId',
          'sourceName',
          'styleId',
          'subJobId',
          'supportHover',
          'svgPath',
          'symbolPointId',
          'systemId',
          'takeoffId',
          'totalIsoLength',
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
          resizeToBoundingBox(obj);
          break;
        }
        case 'triangle':
        case 'line':
        case 'rect':
        case 'rectangleWorkspace':
          resizeToBoundingBox(this);
          break;
      }
    };

    fabric.Object.prototype._requestRerender = function () {
      this.dirty = true;
      if (this.canvas) {
        this.canvas.requestRenderAll();
      }
    };

    function resizeToBoundingBox(obj: fabric.Object) {
      obj.width = distanceBetween(obj.aCoords.tr, obj.aCoords.tl) - obj.strokeWidth;
      obj.height = distanceBetween(obj.aCoords.bl, obj.aCoords.tl) - obj.strokeWidth;
      obj.scaleX = 1;
      obj.scaleY = 1;
    }

    function distanceBetween(point1: fabric.Point, point2: fabric.Point) {
      return Math.hypot(point1.x - point2.x, point1.y - point2.y);
    }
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
      _requestRerender(): void;
    }
  }
}
