import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import CanvasMocks from '../../../test/mocks/canvas-mocks.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import CallbackHandler from '../core/callback-handler';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import { FabricExtensionsAnnotationCanvas } from '../extensions/fabric.extensions.annotation-canvas';
import PointGroupTool from './point-group';

describe('Point Group Tool', () => {
  let spyResults;

  beforeEach(() => {
    spyResults = {
      Selector: {
        getObjectGroup: [{}],
      },
    };

    FabricExtensionsAnnotationCanvas.initialize(true);
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    
    ActiveTool.tool.name = 'pointGroup';
    ActiveKeys.keys.activeCode = -1;
    ActiveMode.mode.name = 'Select';
    PointGroupTool.bindToolPointGroup();

    spyOnAllFunctions(CallbackHandler);

    spyOn(ObjectFactory, 'buildCircle').and.callThrough();

    spyOn(Selector, 'getObjectGroup').and.callFake(() => spyResults.Selector.getObjectGroup);
  });

  function fireEndRun() {
    CanvasMocks.fireEndRun(ActiveCanvas.canvas);
  }

  function fireMouseUp(pointer = {}) {
    CanvasMocks.fireMouseUp(ActiveCanvas.canvas, pointer);
  }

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
      { propName: 'ordinal', expected: 0 },
      { propName: 'fill', expected: undefined },
      { propName: 'baseFill', expected: undefined },
      { propName: 'baseStroke', expected: undefined },
      { propName: 'baseVertexStroke', expected: undefined },
      { propName: 'stroke', expected: undefined },
      { propName: 'vertexStroke', expected: undefined },
      { propName: 'radius', expected: 3 },
      // { propName: 'radius', expected: undefined },
      { propName: 'circleStyle', expected: undefined },
      { propName: 'symbolPointId', expected: undefined },
      { propName: 'opacity', expected: undefined },
      { propName: 'angle', expected: undefined },
      { propName: 'flipX', expected: undefined },
      { propName: 'flipY', expected: undefined },
    ].forEach((testCase) =>
      it(`should reset options.${testCase.propName} to ${testCase.expected}`, function () {
        ActiveTool.tool.groupId = 'testGroupId';
        ActiveTool.tool.isAddition = true;

        const lastPoint = {};
        lastPoint[testCase.propName] = 'testValue';
        spyResults.Selector.getObjectGroup = [lastPoint];

        fireMouseUp();
        const options = getBuildCircleOptions();

        fireEndRun();
        expect(options[testCase.propName]).toEqual(testCase.expected);
      })
    );
  });
});
