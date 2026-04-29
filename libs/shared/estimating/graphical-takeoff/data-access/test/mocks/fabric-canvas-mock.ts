export default class FabricCanvasMock {
  static getCanvas() {
    const eventHandler = new Map<string, Function[]>();

    const canvas = {
      _objects: [],
      viewportTransform: [1, 0, 0, 1, 0, 0],
      absolutePan: jest.fn().mockName('canvas.absolutePan'),
      add: jest.fn().mockName('canvas.add'),
      bringForward: jest.fn().mockName('canvas.bringForward'),
      bringToFront: jest.fn().mockName('canvas.bringToFront'),
      clear: jest.fn().mockName('canvas.clear'),
      discardActiveObject: jest.fn().mockName('canvas.discardActiveObject'),
      dispose: jest.fn().mockName('canvas.dispose'),
      fire: jest
        .fn()
        .mockName('canvas.fire')
        .mockImplementation((eventType, args) => {
          if (eventHandler.has(eventType)) {
            eventHandler.get(eventType).forEach((handler) => handler(args));
          }
        }),
      forEachObject: () => {},
      getActiveObject: jest
        .fn()
        .mockName('canvas.getActiveObject')
        .mockImplementation(() => {}),
      getActiveObjects: jest
        .fn()
        .mockName('canvas.getActiveObjects')
        .mockImplementation(() => []),
      getCenter: jest
        .fn()
        .mockName('canvas.getCenter')
        .mockImplementation(() => ({ top: 0, left: 0 })),
      getHeight: jest.fn().mockName('canvas.getHeight'),
      getObjects: jest.fn().mockName('canvas.getObjects'),
      getPointer: jest.fn().mockName('canvas.getPointer'),
      getSelectionElement: jest.fn().mockName('canvas.getSelectionElement'),
      getVpCenter: jest.fn().mockName('canvas.getVpCenter'),
      getWidth: jest.fn().mockName('canvas.getWidth'),
      getZoom: jest.fn().mockName('canvas.getZoom'),
      on: jest
        .fn()
        .mockName('canvas.on')
        .mockImplementation((eventType, handler) => {
          if (!eventHandler.has(eventType)) {
            eventHandler.set(eventType, []);
          }
          eventHandler.get(eventType).push(handler);
        }),
      relativePan: jest.fn().mockName('canvas.relativePan'),
      remove: jest.fn().mockName('canvas.remove'),
      requestRenderAll: jest.fn().mockName('canvas.requestRenderAll'),
      requestSetPosition: jest.fn().mockName('canvas.requestSetPosition'),
      searchPossibleTarget: jest.fn().mockName('canvas.searchPossibleTarget'),
      sendBackwards: jest.fn().mockName('canvas.sendBackwards'),
      sendToBack: jest.fn().mockName('canvas.sendToBack'),
      setActiveObject: jest.fn().mockName('canvas.setActiveObject'),
      setBackgroundImage: jest.fn().mockName('canvas.setBackgroundImage'),
      setDimensions: jest.fn().mockName('canvas.setDimensions'),
      setCanvasPanZoom: jest.fn().mockName('canvas.setCanvasPanZoom'),
      setHeight: jest.fn().mockName('canvas.setHeight'),
      setPosition: jest.fn().mockName('canvas.setPosition'),
      setWidth: jest.fn().mockName('canvas.setWidth'),
      setZoom: jest.fn().mockName('canvas.setZoom'),
      zoomToPoint: jest.fn().mockName('canvas.zoomToPoint'),
      cancelSelection: jest.fn().mockName('canvas.cancelSelection'),
      getCanvasPanZoom: jest.fn().mockName('canvas.getCanvasPanZoom'),
      Canvas: function () {},
      freeDrawingBrush: {
        color: 'black',
      },
    };
    canvas.clear.mockImplementation(() => {
      canvas._objects.length = 0;
    });
    canvas.add.mockImplementation((obj) => {
      canvas._objects.push(obj);
    });
    canvas.getObjects.mockImplementation(() => canvas._objects);
    return canvas as any as fabric.MepCanvas;
  }
}
