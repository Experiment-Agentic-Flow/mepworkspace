import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import AnnotationsHelper from '../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import WorkspaceUtil from '../core/utilities.workspace';
import RectangleTool from './rectangle';

describe('RectangleTool', () => {
  let spyResult: any;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let rectangleTool: RectangleTool;
  let canvas: fabric.Canvas;

  beforeEach(() => {
    canvas = FabricCanvasMock.getCanvas();
    (canvas.getPointer as jasmine.Spy).and.callFake((e: MouseEvent) => ({ x: e.clientX + 500, y: e.clientY + 1000 }));

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);
    spyOn(Utilities, 'displayAreaAndPerimeter');
    spyOn(Utilities, 'resetActiveTool');

    workspaceUtil = MockService(WorkspaceUtil);
    spyOn(workspaceUtil, 'getDetailScale').and.returnValue({} as any);

    spyOn(Calculate, 'setRectangleDimensions');

    spyOn(ObjectUtils, 'generateGuid');

    spyOn(ObjectFactory, 'buildRectangle').and.callFake(
      (options: any, top: number, left: number, width: number, height: number) => {
        spyResult.ObjectFactory.buildRectangle.top = top;
        spyResult.ObjectFactory.buildRectangle.left = left;
        spyResult.ObjectFactory.buildRectangle.width = width;
        spyResult.ObjectFactory.buildRectangle.height = height;
        spyResult.ObjectFactory.buildRectangle.isValidSize = jasmine.createSpy('obj.isValidSize');

        return spyResult.ObjectFactory.buildRectangle;
      }
    );

    spyResult = {
      ObjectFactory: {
        buildRectangle: AnnotationsHelper.generateAnnotationObject({
          type: 'rect',
          groupType: AnnotationsConstants.GROUP_TYPE.rectangle,
        }),
      },
    };

    rectangleTool = new RectangleTool(utilities, workspaceUtil);
    rectangleTool.initialize(canvas);

    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.rectangle;
    ActiveMode.mode.name = MODES.select;
    ActiveMode.isPanning = false;
  });

  describe('isActive', () => {
    it('should return false if tool name is not rectangle', () => {
      ActiveTool.tool.name = '';
      const result = rectangleTool.isActive();

      expect(result).toBe(false);
    });

    it('should return false if mode name has value MODES.pan', () => {
      ActiveMode.mode.name = MODES.pan;
      const result = rectangleTool.isActive();

      expect(result).toBe(false);
    });

    it('should return true if tool name is rectangle and mode name is not MODES.pan', () => {
      ActiveTool.tool.name = 'rectangle';
      ActiveMode.mode.name = MODES.select;
      const result = rectangleTool.isActive();

      expect(result).toBe(true);
    });

    it('should return false if ActiveMode.IsPanning is true', () => {
      ActiveMode.isPanning = true;
      const result = rectangleTool.isActive();

      expect(result).toEqual(false);
    });
  });

  describe('onMouseDown', () => {
    it('should add a rectangle object', () => {
      (ObjectUtils.generateGuid as jasmine.Spy).and.returnValue('newGuid');

      rectangleTool.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });

      expect(canvas.getPointer).toHaveBeenCalled();
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalled();
      expect(canvas.add).toHaveBeenCalled();
    });
  });

  describe('onMouseUp', () => {
    it('if drawn rectangle size is NOT valid, it should remove the object and reset the run', () => {
      rectangleTool.onMouseDown({ e: new MouseEvent('test', { clientX: 50, clientY: 100 }) });

      (spyResult.ObjectFactory.buildRectangle.isValidSize as jasmine.Spy).and.returnValue(false);
      rectangleTool.onMouseUp();

      const rectangle = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];
      expect(canvas.remove).toHaveBeenCalledWith(rectangle);

      expect(Utilities.resetActiveTool).not.toHaveBeenCalled();
      (canvas.add as jasmine.Spy).calls.reset();
      rectangleTool.onMouseDown({ e: new MouseEvent('test', { clientX: 10, clientY: 40 }) });
      expect(canvas.add).toHaveBeenCalled(); // mouse down adding to canvas again proves we reset the run correctly
    });

    it('if drawn rectangle size is valid, it should fire "newObjectAdded" with the object scaled', () => {
      rectangleTool.onMouseDown({ e: new MouseEvent('test', { clientX: 50, clientY: 100 }) });

      (spyResult.ObjectFactory.buildRectangle.isValidSize as jasmine.Spy).and.returnValue(true);
      rectangleTool.onMouseUp();

      const rectangle = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];

      expect(rectangle.setCoords).toHaveBeenCalled();
      expect(canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.newObjectAdded, rectangle);
    });
  });

  describe('onMouseMove', () => {
    it('should do nothing if onMouseDown was not called', () => {
      rectangleTool.onMouseMove({ e: new MouseEvent('test') });

      expect(canvas.getPointer).not.toHaveBeenCalled();
      expect(Calculate.setRectangleDimensions).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    describe('if onMouseDown was called', () => {
      it('if alt key is false it should resize rectangle to mouse coord', () => {
        rectangleTool.onMouseDown({ e: new MouseEvent('test', { clientX: 50, clientY: 100 }) });
        rectangleTool.onMouseMove({ e: new MouseEvent('test', { clientX: 70, clientY: 150, altKey: false }) });

        const rectangle = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];
        expect(rectangle.left).toBe(560);
        expect(rectangle.top).toBe(1125);
        expect(Calculate.setRectangleDimensions).toHaveBeenCalledWith(rectangle, 20, 50);
        expect(canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('if alt key is true, it should resize rectangle from mouse coord', () => {
        rectangleTool.onMouseDown({ e: new MouseEvent('test', { clientX: 50, clientY: 100 }) });
        rectangleTool.onMouseMove({ e: new MouseEvent('test', { clientX: 70, clientY: 150, altKey: true }) });

        const rectangle = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];
        expect(rectangle.left).toBe(550);
        expect(rectangle.top).toBe(1100);
        expect(Calculate.setRectangleDimensions).toHaveBeenCalledWith(rectangle, 40, 100);
        expect(canvas.requestRenderAll).toHaveBeenCalled();
      });
    });
  });
});
