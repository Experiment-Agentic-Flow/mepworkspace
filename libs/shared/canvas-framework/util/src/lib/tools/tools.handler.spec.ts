import { Canvas } from 'fabric/fabric-impl';
import Constants from '../config/constants';
import { AnnotationTool } from './tool.annotation';
import { AnnotationToolsHandler } from './tools.handler';

describe('AnnotationToolsHandler', () => {
  let subject: AnnotationToolsHandler;
  let canvas: Canvas;
  let tool: AnnotationTool;
  beforeEach(() => {
    subject = new AnnotationToolsHandler();

    canvas = {
      on: jasmine.createSpy('canvas.on'),
    } as any;
    tool = {
      initialize: jasmine.createSpy('tool.initialize'),
      isActive: jasmine.createSpy('tool.isActive'),
    } as any;
  });

  describe('bindTools()', () => {
    it('should bind each given tool to the given canvas', () => {
      spyOn(subject, 'bindTool');
      const tools = [{ id: 0 }, { id: 1 }, { id: 2 }] as any[];

      subject.bindTools(canvas, tools);

      expect(subject.bindTool).toHaveBeenCalledWith(canvas, tools[0]);
      expect(subject.bindTool).toHaveBeenCalledWith(canvas, tools[1]);
      expect(subject.bindTool).toHaveBeenCalledWith(canvas, tools[2]);
    });
  });

  describe('bindTool()', () => {
    it('should initialize given tool with given canvas', () => {
      subject.bindTool(canvas, tool);
      expect(tool.initialize).toHaveBeenCalledWith(canvas);
    });

    (
      [
        ['mouse:down', 'onMouseDown'],
        ['mouse:up', 'onMouseUp'],
        ['mouse:move', 'onMouseMove'],
        ['key:down', 'onKeyDown'],
        ['key:up', 'onKeyUp'],
        [Constants.EVENTS.undoInRun, 'undoInRun'],
        [Constants.EVENTS.endRun, 'endRun'],
        [Constants.EVENTS.cancelRun, 'cancelRun'],
        ['object:modified', 'onObjectModified'],
        [Constants.EVENTS.setElevation, 'setElevation'],
        ['path:created', 'onPathCreated'],
      ] as [string, string][]
    ).forEach(([eventName, handlerName]) => {
      it(`if tool defines the ${handlerName} method, it should register it on canvas "${eventName}"`, () => {
        let isActive: boolean;
        (tool.isActive as jasmine.Spy).and.callFake(() => isActive);
        tool[handlerName] = jasmine.createSpy(handlerName);

        subject.bindTool(canvas, tool);

        expect(canvas.on).toHaveBeenCalledWith(eventName, jasmine.anything());
        const handler = (canvas.on as jasmine.Spy).calls.mostRecent().args[1];

        const arg = { foo: 'bar' };
        isActive = false;
        handler(arg);
        expect(tool[handlerName]).not.toHaveBeenCalled();
        expect(tool.isActive).toHaveBeenCalledWith(handlerName);
        isActive = true;
        handler(arg);
        expect(tool[handlerName]).toHaveBeenCalledWith(arg);
      });
    });
  });
});
