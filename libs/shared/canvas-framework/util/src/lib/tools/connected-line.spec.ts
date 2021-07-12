import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import ActiveTool from '../+state/active-tool';
import CanvasMocks from '../../../test/mocks/canvas-mocks.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import { FabricExtensionsAnnotationCanvas } from '../extensions/fabric.extensions.annotation-canvas';
import ConnectedLineTool from './connected-line';

describe('Connected Line Tool', () => {
  let connectedLineTool: ConnectedLineTool;
  let spyResults;

  beforeEach(() => {
    connectedLineTool = new ConnectedLineTool();
    spyResults = {
      Selector: {
        getObjectGroup: [{}],
      },
    };

    FabricExtensionsAnnotationCanvas.initialize(true);
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    connectedLineTool.initialize(ActiveCanvas.canvas);

    ActiveTool.setDefaultTool();
    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.connectedLine;

    (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.returnValue({ x: 2, y: 3 });

    spyOn(Calculate, 'calculatePolarAngle').and.returnValue({ x2: 0, y2: 0 });
    spyOn(Calculate, 'getScaledLineLengths').and.returnValue({ length: 1, rawLength: 1 });

    spyOn(CallbackHandler, 'invoke');

    spyOn(DataSerializer, 'saveObjects');
    spyOn(DataSerializer, 'serializeAllObjects');

    spyOn(Decoration, 'attach');
    spyOn(Decoration, 'drawLengthText').and.returnValue(new fabric.Text(''));

    spyOn(PolarUtils, 'getPointerOrPolarCoords').and.returnValue({ x: 10, y: 20 });
    spyOn(PolarUtils, 'isPolarActive').and.returnValue(false);

    spyOn(ObjectFactory, 'buildCircle').and.callThrough();

    spyOn(Selector, 'getObjectGroup').and.callFake(() => spyResults.Selector.getObjectGroup);

    spyOn(Utilities, 'getDetailScale').and.returnValue({ workspaceId: '' });
    spyOn(Utilities, 'resetActiveTool');
    spyOn(Utilities, 'setObjectSpecialStyle');
    spyOn(Utilities, 'setObjectsSelectionBehavior');
  });

  /**
   * Returns options argument (0) of ObjectFactory.buildCircle's most recent call.
   */
  function getBuildCircleOptions() {
    return (ObjectFactory.buildCircle as jasmine.Spy).calls.mostRecent().args[0];
  }

  describe('end run (custom:endRun)', function () {
    [
      { propName: 'groupId', expected: '' },
      { propName: 'counted', expected: true },
      { propName: 'takeoffId', expected: null },
      { propName: 'takeoffItem', expected: null },
      { propName: 'industry', expected: undefined },
      { propName: 'layer', expected: undefined },
      { propName: 'layerId', expected: undefined },
      { propName: 'styleId', expected: undefined },
      { propName: 'counted', expected: true },
      { propName: 'ordinal', expected: 0 },
      { propName: 'elevation', expected: 0 },
      { propName: 'fill', expected: undefined },
      { propName: 'baseFill', expected: undefined },
      { propName: 'baseStroke', expected: undefined },
      { propName: 'baseVertexStroke', expected: undefined },
      { propName: 'stroke', expected: undefined },
      { propName: 'strokeWidth', expected: undefined },
      { propName: 'circleStyle', expected: undefined },
      { propName: 'symbolPointId', expected: undefined },
      { propName: 'radius', expected: 1 },
      // { propName: 'radius', expected: undefined },
      { propName: 'vertexStroke', expected: undefined },
      { propName: 'strokeDashArray', expected: undefined },
      { propName: 'opacity', expected: undefined },
      { propName: 'angle', expected: undefined },
      { propName: 'flipX', expected: undefined },
      { propName: 'flipY', expected: undefined },
      { propName: 'detailScaleMultiplier', expected: null },
      { propName: 'workspaceId', expected: '' },
    ].forEach((testCase) =>
      it(`should reset options.${testCase.propName} to ${testCase.expected}`, function () {
        ActiveTool.tool.groupId = 'testGroupId';
        ActiveTool.tool.isAddition = true;

        const lastPoint = {};
        lastPoint[testCase.propName] = 'testValue';
        spyResults.Selector.getObjectGroup = [{}, lastPoint];

        connectedLineTool.onMouseMove({ e: new MouseEvent('test') });
        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });
        const options = getBuildCircleOptions();

        connectedLineTool.endRun({});
        expect(options[testCase.propName]).toEqual(testCase.expected);
      })
    );
  });
});
