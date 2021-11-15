import { ScaleType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationObjectStyler, AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { fabric } from 'fabric';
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
import CircleTool from './circle';

describe('Circle Tool', () => {
  let spyResult: any;
  let annotationObjectStyler: AnnotationObjectStyler;
  let workspaceUtil: WorkspaceUtil;

  beforeEach(() => {
    FabricExtensionsAnnotationCanvas.initialize(true);
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);

    workspaceUtil = MockService(WorkspaceUtil);

    ActiveTool.tool.name = 'circle';
    ActiveMode.mode.name = MODES.select;
    CircleTool.bindToolCircle(annotationObjectStyler, workspaceUtil);

    spyResult = {
      ObjectFactory: {
        buildCircle: AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationsConstants.GROUP_TYPE.circle,
        })[0],
      },
    };

    spyOn(ActiveCanvas.circleAreaText, 'set');
    spyOn(ActiveCanvas.circleLengthText, 'set');

    spyOn(Calculate, 'setCircleDimensions');

    spyOn(ObjectFactory, 'buildCircle').and.callFake(() => spyResult.ObjectFactory.buildCircle);

    spyOn(Utilities, 'displayAreaAndPerimeter').and.callThrough();

    spyOn(workspaceUtil, 'getDetailScale').and.returnValue({} as any);
  });

  describe('on mouse:move', () => {
    it('should set text for area', () => {
      (Calculate.setCircleDimensions as jasmine.Spy).and.callFake((circle) => {
        circle.area = 12.34;
        circle.length = 43.21;
      });
      Config.DRAWINGSCALE.scaleType = ScaleType.Metric;
      Config.DRAWINGSCALE.drawingUoM.abbreviation = 'ft';
      Config.area = 'Area';

      CanvasMocks.fireMouseDown(ActiveCanvas.foregroundCanvas, { x: 50 });
      CanvasMocks.fireMouseMove(ActiveCanvas.foregroundCanvas, { x: 25 });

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

      CanvasMocks.fireMouseDown(ActiveCanvas.foregroundCanvas, { x: 50 });
      CanvasMocks.fireMouseMove(ActiveCanvas.foregroundCanvas, { x: 25 });

      expect(ActiveCanvas.circleLengthText.set).toHaveBeenCalled();
      const perimeterTextOptions = (ActiveCanvas.circleLengthText.set as jasmine.Spy).calls.mostRecent().args[0];
      expect(perimeterTextOptions.text).toBe('Perimeter: 43.21m');

      expect(Utilities.displayAreaAndPerimeter).toHaveBeenCalledWith(spyResult.ObjectFactory.buildCircle);
    });
  });
});
