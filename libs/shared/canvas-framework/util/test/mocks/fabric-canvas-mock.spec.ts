export default class FabricCanvasMock {
  static getCanvas() {
    const eventHandler = new Map<string, Function[]>();

    const canvas = {
      _objects: [],
      add: jasmine.createSpy('canvas.add'),
      clear: jasmine.createSpy('canvas.clear'),
      discardActiveObject: jasmine.createSpy('canvas.discardActiveObject'),
      fire: jasmine.createSpy('canvas.fire').and.callFake((eventType, args) => {
        if (eventHandler.has(eventType)) {
          eventHandler.get(eventType).forEach((handler) => handler(args));
        }
      }),
      forEachObject: () => {},
      getActiveObjects: jasmine.createSpy('canvas.getActiveObjects').and.callFake(() => []),
      getActiveObject: jasmine.createSpy('canvas.getActiveObject').and.callFake(() => {}),
      getObjects: jasmine.createSpy('canvas.getObjects'),
      getPointer: jasmine.createSpy('canvas.getPointer'),
      getSelectionElement: jasmine.createSpy('canvas.getSelectionElement'),
      getVpCenter: jasmine.createSpy('canvas.getVpCenter'),
      remove: jasmine.createSpy('canvas.remove'),
      setActiveObject: jasmine.createSpy('canvas.setActiveObject'),
      searchPossibleTarget: jasmine.createSpy('canvas.searchPossibleTarget'),
      setHeight: jasmine.createSpy('canvas.setHeight'),
      setWidth: jasmine.createSpy('canvas.setWidth'),
      on: jasmine.createSpy('canvas.on').and.callFake((eventType, handler) => {
        if (!eventHandler.has(eventType)) {
          eventHandler.set(eventType, []);
        }
        eventHandler.get(eventType).push(handler);
      }),
      requestRenderAll: jasmine.createSpy('canvas.requestRenderAll'),
      Canvas: function () {},
    };
    canvas.clear.and.callFake(() => {
      canvas._objects.length = 0;
    });
    canvas.add.and.callFake((obj) => {
      canvas._objects.push(obj);
    });
    canvas.getObjects.and.callFake(() => canvas._objects);
    return (canvas as any) as fabric.AnnotationCanvas;
  }
}
