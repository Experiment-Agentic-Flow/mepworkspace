import { ScaleType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationObjectStyler, AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import AnnotationsHelper from '../../../test/annotations/annotations-helper.spec';
import CanvasMocks from '../../../test/mocks/canvas-mocks.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Config from '../config/config';
import { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import WorkspaceUtil from '../core/utilities.workspace';
import { FabricExtensionsAnnotationCanvas } from '../extensions/fabric.extensions.annotation-canvas';
import RectangleTool from './rectangle';

describe('RectangleTool', () => {
  let annotationObjectStyler: AnnotationObjectStyler;
  let spyResult: any;
  let workspaceUtil: WorkspaceUtil;

  beforeEach(() => {
    FabricExtensionsAnnotationCanvas.initialize(true);
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.rectangle;
    ActiveMode.mode.name = MODES.select;

    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);

    workspaceUtil = MockService(WorkspaceUtil);

    RectangleTool.bindToolRectangle(annotationObjectStyler, workspaceUtil);

    spyResult = {
      ObjectFactory: {
        buildRectangle: AnnotationsHelper.generateAnnotationObject({
          type: 'rect',
          groupType: AnnotationsConstants.GROUP_TYPE.rectangle,
        }),
      },
    };

    spyOn(ActiveCanvas.rectangleAreaText, 'set');
    spyOn(ActiveCanvas.rectangleLengthText, 'set');

    spyOn(Calculate, 'setRectangleDimensions');

    spyOn(ObjectFactory, 'buildRectangle').and.callFake(
      (options: any, top: number, left: number, width: number, height: number) => {
        spyResult.ObjectFactory.buildRectangle.top = top;
        spyResult.ObjectFactory.buildRectangle.left = left;
        spyResult.ObjectFactory.buildRectangle.width = width;
        spyResult.ObjectFactory.buildRectangle.height = height;

        return spyResult.ObjectFactory.buildRectangle;
      }
    );

    spyOn(Utilities, 'displayAreaAndPerimeter').and.callThrough();

    spyOn(workspaceUtil, 'getDetailScale').and.returnValue({} as any);
  });

  describe('on mouse:move', () => {
    it('should set text for area', () => {
      (Calculate.setRectangleDimensions as jasmine.Spy).and.callFake((rectangle, width, height) => {
        spyResult.ObjectFactory.buildRectangle.area = rectangle.area = 12.34;
        spyResult.ObjectFactory.buildRectangle.length = rectangle.length = 43.21;
        spyResult.ObjectFactory.buildRectangle.width = rectangle.width = width;
        spyResult.ObjectFactory.buildRectangle.height = rectangle.height = height;
      });
      Config.DRAWINGSCALE.scaleType = ScaleType.Metric;
      Config.DRAWINGSCALE.drawingUoM.abbreviation = 'ft';
      Config.area = 'Area';

      CanvasMocks.fireMouseDown(ActiveCanvas.foregroundCanvas, { x: 50, y: 27 });
      CanvasMocks.fireMouseMove(ActiveCanvas.foregroundCanvas, { x: 55, y: 37 });

      expect(ActiveCanvas.rectangleAreaText.set).toHaveBeenCalled();
      const areaTextOptions = (ActiveCanvas.rectangleAreaText.set as jasmine.Spy).calls.mostRecent().args[0];
      expect(areaTextOptions.text).toBe('Area: 12.34ft');

      expect(Utilities.displayAreaAndPerimeter).toHaveBeenCalledWith(spyResult.ObjectFactory.buildRectangle);
    });

    it('should set text for perimeter', () => {
      (Calculate.setRectangleDimensions as jasmine.Spy).and.callFake((rectangle, width, height) => {
        spyResult.ObjectFactory.buildRectangle.area = rectangle.area = 12.34;
        spyResult.ObjectFactory.buildRectangle.length = rectangle.length = 43.21;
        spyResult.ObjectFactory.buildRectangle.width = rectangle.width = width;
        spyResult.ObjectFactory.buildRectangle.height = rectangle.height = height;
      });
      Config.DRAWINGSCALE.scaleType = ScaleType.Metric;
      Config.DRAWINGSCALE.drawingUoM.abbreviation = 'm';
      Config.perimeter = 'Perimeter';

      CanvasMocks.fireMouseDown(ActiveCanvas.foregroundCanvas, { x: 50, y: 27 });
      CanvasMocks.fireMouseMove(ActiveCanvas.foregroundCanvas, { x: 55, y: 37 });

      expect(ActiveCanvas.rectangleLengthText.set).toHaveBeenCalled();
      const perimeterTextOptions = (ActiveCanvas.rectangleLengthText.set as jasmine.Spy).calls.mostRecent().args[0];
      expect(perimeterTextOptions.text).toBe('Perimeter: 43.21m');

      expect(Utilities.displayAreaAndPerimeter).toHaveBeenCalledWith(spyResult.ObjectFactory.buildRectangle);
    });
  });
});
