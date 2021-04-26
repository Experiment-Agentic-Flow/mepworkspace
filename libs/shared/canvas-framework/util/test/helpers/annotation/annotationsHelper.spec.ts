import FabricCanvasMock from '../../mocks/fabric-canvas-mock.spec';

export default class AnnotationsHelper {
  static generateAnnotationObject(extension?) {
    const obj = {
      id: 'test-id',
      ordinal: 1,
      resizeToScale: function () {},
      set: function (propertySet) {
        Object.assign(this, propertySet);
      },
      setCoords: jasmine.createSpy('fabric.Object.setCoords'),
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
        cloneCallback(Object.assign({}, this));
      },
      toObject: function (_properties) {
        const clone = Object.assign({}, this);
        delete clone.group;
        return clone;
      },
    };

    if (extension) {
      Object.assign(obj, extension);
    }

    return obj;
  }
}
