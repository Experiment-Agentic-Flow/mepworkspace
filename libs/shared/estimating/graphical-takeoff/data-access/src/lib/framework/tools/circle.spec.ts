import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import Config from '../config/config';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import WorkspaceUtil from '../core/utilities.workspace';
import CircleTool from './circle';

describe('Circle Tool', () => {
  let spyResult: any;
  let objectFactory: ObjectFactory;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let circleTool: CircleTool;
  let canvas: fabric.Canvas;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    canvas = FabricCanvasMock.getCanvas();
    (canvas.getPointer as jasmine.Spy).and.callFake((e: MouseEvent) => ({ x: e.clientX + 100, y: e.clientY + 100 }));

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOn(workspaceUtil, 'getDetailScale').and.returnValue({} as any);

    spyOn(ActiveCanvas.circleAreaText, 'set');
    spyOn(ActiveCanvas.circleLengthText, 'set');

    spyOn(Calculate, 'setCircleDimensions');

    spyOn(Utilities, 'displayAreaAndPerimeter').and.callThrough();

    spyOn(ObjectUtils, 'generateGuid').and.returnValue('testGuid');

    spyResult = {
      ObjectFactory: {
        buildCircle: AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationsConstants.GROUP_TYPE.circle,
        })[0],
      },
    };

    (objectFactory.buildCircle as jasmine.Spy).and.callFake(() => spyResult.ObjectFactory.buildCircle);

    circleTool = new CircleTool(objectFactory, workspaceUtil, utilities);
    circleTool.initialize(canvas);

    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.circle;
    ActiveMode.mode.name = MODES.select;
    ActiveMode.isPanning = false;
  });

  describe('isActive', () => {
    it('should return false if tool name is not circle', () => {
      ActiveTool.tool.name = '';
      const result = circleTool.isActive();

      expect(result).toBe(false);
    });

    it('should return false if active mode is pan', () => {
      ActiveMode.mode.name = MODES.pan;
      const result = circleTool.isActive();

      expect(result).toBe(false);
    });

    it('should return true if tool name is circle and mode is not pan', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.circle;
      ActiveMode.mode.name = MODES.select;
      const result = circleTool.isActive();

      expect(result).toBe(true);
    });
  });

  describe('onMouseDown', () => {
    it('should add a circle object', () => {
      circleTool.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 100 }) });
      const circle = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];

      expect(canvas.getPointer).toHaveBeenCalled();
      expect(objectFactory.buildCircle).toHaveBeenCalled();
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(circle);
      expect(canvas.add).toHaveBeenCalledWith(circle);
      expect(circle.setCoords).toHaveBeenCalled();
    });
  });

  describe('onMouseMove', () => {
    it('should do nothing if onMouseDown was not called', () => {
      circleTool.onMouseMove({ e: new MouseEvent('test') });

      expect(canvas.getPointer).not.toHaveBeenCalled();
      expect(Calculate.setCircleDimensions).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('should set text for area', () => {
      (Calculate.setCircleDimensions as jasmine.Spy).and.callFake((circle) => {
        circle.area = 12.34;
        circle.length = 43.21;
      });
      Config.DRAWINGSCALE.scaleType = ScaleType.Metric;
      Config.DRAWINGSCALE.drawingUoM.abbreviation = 'ft';
      Config.area = 'Area';

      circleTool.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 100 }) });
      circleTool.onMouseMove({ e: new MouseEvent('test', { clientX: 150, clientY: 150 }) });

      expect(ActiveCanvas.circleAreaText.set).toHaveBeenCalled();
      const areaTextOptions = (ActiveCanvas.circleAreaText.set as jasmine.Spy).calls.mostRecent().args[0];
      expect(areaTextOptions.text).toBe('Area: 12.34ft');

      expect(Utilities.displayAreaAndPerimeter).toHaveBeenCalledWith(spyResult.ObjectFactory.buildCircle);
    });

    it('should set text for perimeter', () => {
      (Calculate.setCircleDimensions as jasmine.Spy).and.callFake((circle) => {
        circle.area = 12.34;
        circle.length = 43.21;
      });
      Config.DRAWINGSCALE.scaleType = ScaleType.Metric;
      Config.DRAWINGSCALE.drawingUoM.abbreviation = 'm';
      Config.perimeter = 'Perimeter';

      circleTool.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 100 }) });
      circleTool.onMouseMove({ e: new MouseEvent('test', { clientX: 150, clientY: 150 }) });

      expect(ActiveCanvas.circleLengthText.set).toHaveBeenCalled();
      const perimeterTextOptions = (ActiveCanvas.circleLengthText.set as jasmine.Spy).calls.mostRecent().args[0];
      expect(perimeterTextOptions.text).toBe('Perimeter: 43.21m');

      expect(Utilities.displayAreaAndPerimeter).toHaveBeenCalledWith(spyResult.ObjectFactory.buildCircle);
    });
  });

  describe('onMouseUp', () => {
    it('should remove the object if the pointer did not move', () => {
      circleTool.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 100 }) });
      circleTool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 100 }) });

      const circle = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];
      expect(canvas.remove).toHaveBeenCalledWith(circle);
    });

    it('should run with the object scaled if the pointer moved', () => {
      circleTool.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 100 }) });
      circleTool.onMouseUp({ e: new MouseEvent('test', { clientX: 150, clientY: 150 }) });

      const circle = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];

      expect(circle.setCoords).toHaveBeenCalled();
      expect(canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.newObjectAdded, circle);
    });

    it('should do nothing if run has not started', () => {
      circleTool.onMouseUp({ e: new MouseEvent('test', { clientX: 150, clientY: 150 }) });

      expect(canvas.getPointer).not.toHaveBeenCalled();
    });
  });
});
