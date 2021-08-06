import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import ActiveTool from '../+state/active-tool';
import CanvasMocks from '../../../test/mocks/canvas-mocks.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Config from '../config/config';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { FabricExtensionsAnnotationCanvas } from '../extensions/fabric.extensions.annotation-canvas';
import CircleTool from './circle';

describe('Circle Tool', () => {
  beforeEach(() => {
    FabricExtensionsAnnotationCanvas.initialize(true);
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
    
    ActiveTool.tool.name = 'circle';
    CircleTool.bindToolCircle();

    spyOn(ActiveCanvas.circleAreaText, 'set');
    spyOn(ActiveCanvas.circleLengthText, 'set');

    spyOn(Calculate, 'setCircleDimensions');

    spyOn(ObjectFactory, 'buildCircle').and.callFake(() => new fabric.Circle());

    spyOn(Utilities, 'setObjectSpecialStyle');
  });

  describe('on mouse:move', () => {
    it('should set text for area', () => {
      (Calculate.setCircleDimensions as jasmine.Spy).and.callFake((circle) => {
        circle.area = 12.34;
      });
      Config.DRAWINGSCALE.scaleType = 'Scaled';
      Config.DRAWINGSCALE.drawingUoM.abbreviation = 'ft';
      Config.area = 'Area';

      CanvasMocks.fireMouseDown(ActiveCanvas.foregroundCanvas, { x: 50 });
      CanvasMocks.fireMouseMove(ActiveCanvas.foregroundCanvas, { x: 25 });

      expect(ActiveCanvas.circleAreaText.set).toHaveBeenCalled();
      const areaTextOptions = (ActiveCanvas.circleAreaText.set as jasmine.Spy).calls.mostRecent().args[0];
      expect(areaTextOptions.text).toBe('Area: 12.34ft');
    });

    it('should set text for perimeter', () => {
      (Calculate.setCircleDimensions as jasmine.Spy).and.callFake((circle) => {
        circle.length = 43.21;
      });
      Config.DRAWINGSCALE.scaleType = 'Scaled';
      Config.DRAWINGSCALE.drawingUoM.abbreviation = 'm';
      Config.perimeter = 'Perimeter';

      CanvasMocks.fireMouseDown(ActiveCanvas.foregroundCanvas, { x: 50 });
      CanvasMocks.fireMouseMove(ActiveCanvas.foregroundCanvas, { x: 25 });

      expect(ActiveCanvas.circleLengthText.set).toHaveBeenCalled();
      const perimeterTextOptions = (ActiveCanvas.circleLengthText.set as jasmine.Spy).calls.mostRecent().args[0];
      expect(perimeterTextOptions.text).toBe('Perimeter: 43.21m');
    });
  });
});
