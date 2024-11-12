describe('keep jest happy', () => {
  it('it does not like spec files with no tests', () => {
    expect(new FabricCanvasMock()).toBeDefined();
  });
});

export default class FabricCanvasMock {
  static getCanvas() {
    const eventHandler = new Map<string, Function[]>();

    const canvas = {
      _objects: [],
      absolutePan: jasmine.createSpy('canvas.absolutePan'),
      add: jasmine.createSpy('canvas.add'),
      bringForward: jasmine.createSpy('canvas.bringForward'),
      bringToFront: jasmine.createSpy('canvas.bringToFront'),
      clear: jasmine.createSpy('canvas.clear'),
      discardActiveObject: jasmine.createSpy('canvas.discardActiveObject'),
      dispose: jasmine.createSpy('canvas.dispose'),
      fire: jasmine.createSpy('canvas.fire').and.callFake((eventType, args) => {
        if (eventHandler.has(eventType)) {
          eventHandler.get(eventType).forEach((handler) => handler(args));
        }
      }),
      forEachObject: () => { },
      getActiveObject: jasmine.createSpy('canvas.getActiveObject').and.callFake(() => { }),
      getActiveObjects: jasmine.createSpy('canvas.getActiveObjects').and.callFake(() => []),
      getCenter: jasmine.createSpy('canvas.getCenter').and.callFake(() => ({ top: 0, left: 0 })),
      getHeight: jasmine.createSpy('canvas.getHeight'),
      getObjects: jasmine.createSpy('canvas.getObjects'),
      getPointer: jasmine.createSpy('canvas.getPointer'),
      getSelectionElement: jasmine.createSpy('canvas.getSelectionElement'),
      getVpCenter: jasmine.createSpy('canvas.getVpCenter'),
      getWidth: jasmine.createSpy('canvas.getWidth'),
      getZoom: jasmine.createSpy('canvas.getZoom'),
      on: jasmine.createSpy('canvas.on').and.callFake((eventType, handler) => {
        if (!eventHandler.has(eventType)) {
          eventHandler.set(eventType, []);
        }
        eventHandler.get(eventType).push(handler);
      }),
      relativePan: jasmine.createSpy('canvas.relativePan'),
      remove: jasmine.createSpy('canvas.remove'),
      requestRenderAll: jasmine.createSpy('canvas.requestRenderAll'),
      requestSetPosition: jasmine.createSpy('canvas.requestSetPosition'),
      searchPossibleTarget: jasmine.createSpy('canvas.searchPossibleTarget'),
      sendBackwards: jasmine.createSpy('canvas.sendBackwards'),
      sendToBack: jasmine.createSpy('canvas.sendToBack'),
      setActiveObject: jasmine.createSpy('canvas.setActiveObject'),
      setBackgroundImage: jasmine.createSpy('canvas.setBackgroundImage'),
      setDimensions: jasmine.createSpy('canvas.setDimensions'),
      setCanvasPanZoom: jasmine.createSpy('canvas.setCanvasPanZoom'),
      setHeight: jasmine.createSpy('canvas.setHeight'),
      setPosition: jasmine.createSpy('canvas.setPosition'),
      setWidth: jasmine.createSpy('canvas.setWidth'),
      setZoom: jasmine.createSpy('canvas.setZoom'),
      zoomToPoint: jasmine.createSpy('canvas.zoomToPoint'),
      cancelSelection: jasmine.createSpy('canvas.cancelSelection'),
      getCanvasPanZoom: {},
      Canvas: function () { },
    };
    canvas.clear.and.callFake(() => {
      canvas._objects.length = 0;
    });
    canvas.add.and.callFake((obj) => {
      canvas._objects.push(obj);
    });
    canvas.getObjects.and.callFake(() => canvas._objects);
    return (canvas as any) as fabric.MepCanvas;
  }
}