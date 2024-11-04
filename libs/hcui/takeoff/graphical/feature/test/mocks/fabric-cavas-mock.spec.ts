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
        add: jest.fn(),
        clear: jest.fn(),
        discardActiveObject: jest.fn(),
        fire: jest.fn().mockImplementation((eventType, args) => {
          if (eventHandler.has(eventType)) {
            eventHandler.get(eventType).forEach((handler) => handler(args));
          }
        }),
        getActiveObjects: jest.fn().mockImplementation(() => []),
        getActiveObject: jest.fn().mockImplementation(() => {}),
        getObjects: jest.fn(),
        getPointer: jest.fn(),
        remove: jest.fn(),
        setActiveObject: jest.fn(),
        setHeight: jest.fn(),
        setWidth: jest.fn(),
        on: (eventType, handler) => {
          if (!eventHandler.has(eventType)) {
            eventHandler.set(eventType, []);
          }
          eventHandler.get(eventType).push(handler);
        },
        requestRenderAll: jest.fn(),
        Canvas: function () {},
      };
      canvas.clear.mockImplementation(() => {
        canvas._objects.length = 0;
      });
      canvas.add.mockImplementation((obj) => {
        canvas._objects.push(obj);
      });
      canvas.getObjects.mockImplementation(() => canvas._objects);
      return canvas;
    }
  }