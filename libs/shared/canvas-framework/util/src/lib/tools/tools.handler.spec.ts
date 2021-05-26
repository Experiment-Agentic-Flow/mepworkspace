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
      createHandler: jasmine.createSpy('tool.createHandler'),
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

    ([
      ['mouse:up', 'onMouseUp'],
      ['mouse:move', 'onMouseMove'],
      ['key:down', 'onKeyDown'],
      [Constants.EVENTS.endRun, 'endRun'],
      [Constants.EVENTS.cancelRun, 'cancelRun'],
    ] as [string, string][]).forEach(([eventName, handlerName]) => {
      it(`if tool defines the ${handlerName} method, it should register it on canvas "${eventName}"`, () => {
        tool[handlerName] = jasmine.createSpy(handlerName);
        const handler = jasmine.createSpy('handler');
        (tool.createHandler as jasmine.Spy).and.returnValue(handler);

        subject.bindTool(canvas, tool);

        expect(canvas.on).toHaveBeenCalledWith(eventName, handler);
        expect(tool.createHandler).toHaveBeenCalledWith(handlerName);
        expect(handler).not.toHaveBeenCalled();
      });
    });
  });
});
