import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import AnnotationsHelper from '../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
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

describe('ConnectedLineTool', () => {
  let connectedLineTool: ConnectedLineTool;
  let spyResults;

  beforeEach(() => {
    connectedLineTool = new ConnectedLineTool();
    spyResults = {
      Selector: {
        getObjectGroup: [
          AnnotationsHelper.generateAnnotationObjects_circles(1, { ordinal: 1 })[0],
          AnnotationsHelper.generateAnnotationObjects_lines(1, { ordinal: 2 })[0],
          AnnotationsHelper.generateAnnotationObjects_circles(1, { ordinal: 3 })[0],
        ],
      },
      ObjectFactory: {
        buildCircle: AnnotationsHelper.generateAnnotationObjects_circles(1)[0],
        buildLine: AnnotationsHelper.generateAnnotationObjects_lines(1)[0],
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

    spyOn(ObjectFactory, 'buildCircle').and.callFake(() => spyResults.ObjectFactory.buildCircle);
    spyOn(ObjectFactory, 'buildLine').and.callFake(() => spyResults.ObjectFactory.buildLine);

    spyOn(ObjectUtils, 'generateGuid').and.returnValue('newTestGuid');
    spyOn(ObjectUtils, 'destroy');

    spyOn(PolarUtils, 'getPointerOrPolarCoords').and.returnValue({ x: 10, y: 20 });
    spyOn(PolarUtils, 'isPolarActive').and.returnValue(false);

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

  describe('getDefaultOptions()', function () {
    [
      { propName: 'groupId', expected: '' },
      { propName: 'counted', expected: true },
      { propName: 'takeoffId', expected: undefined },
      { propName: 'takeoffItem', expected: undefined },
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
      { propName: 'radius', expected: undefined },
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

        connectedLineTool.endRun({});
        const options = connectedLineTool.getDefaultOptions();

        expect(options[testCase.propName]).toEqual(testCase.expected);
      })
    );
  });

  describe('cancelRun', () => {
    let event: MouseEvent;
    beforeEach(() => {
      event = new MouseEvent('test');
    });

    it('should destroy the canvas objects', () => {
      connectedLineTool.onMouseUp({ e: event });
      connectedLineTool.onMouseMove({ e: event });
      connectedLineTool.onMouseUp({ e: event });

      connectedLineTool.cancelRun();

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(3);
    });

    [true, false].forEach((external) => {
      it('should invoke cancelRunCallBack', () => {
        connectedLineTool.onMouseUp({ e: event });

        (ActiveCanvas.canvas.requestRenderAll as jasmine.Spy).calls.reset();
        (CallbackHandler.invoke as jasmine.Spy).calls.reset();

        connectedLineTool.cancelRun(external);

        expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);

        expect(CallbackHandler.invoke).toHaveBeenCalledWith({
          name: Constants.CALLBACK.cancelRunCallBack,
          type: 'notify',
          data: { external: external, groupId: 'newTestGuid' },
        });

        expect(CallbackHandler.invoke).toHaveBeenCalledBefore(Utilities.resetActiveTool as jasmine.Spy);
      });
    });

    it('on Addition should remove conections for start addtion point', () => {
      ActiveTool.tool.isAddition = true;

      connectedLineTool.onMouseMove({ e: event });
      connectedLineTool.onMouseUp({ e: event });

      connectedLineTool.cancelRun();

      expect(spyResults.Selector.getObjectGroup[2].removeConnection).toHaveBeenCalled();
      expect(ObjectUtils.destroy).toHaveBeenCalledWith(spyResults.ObjectFactory.buildLine);
      expect(ObjectUtils.destroy).toHaveBeenCalledWith(spyResults.ObjectFactory.buildCircle);
    });

    it('should reset adderMode', () => {
      ActiveCanvas.adderMode = true;

      connectedLineTool.cancelRun();

      expect(ActiveCanvas.adderMode).toBeFalsy();
    });
  });

  describe('isActive', () => {
    it('should return true if active tool is higlighter line', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.connectedLine;
      const result = connectedLineTool.isActive();
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT higlighter line', () => {
      ActiveTool.tool.name = 'not_' + AnnotationsConstants.GROUP_TYPE.connectedLine;
      const result = connectedLineTool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('endRun', () => {
    it('should not call saveObjects if these are not set', () => {
      connectedLineTool.endRun({});

      expect(DataSerializer.saveObjects).not.toHaveBeenCalled();
    });

    it('should save a valid run', () => {
      connectedLineTool.onMouseUp({ e: new MouseEvent('upTest') });
      connectedLineTool.onMouseMove({ e: new MouseEvent('upTest') });
      connectedLineTool.onMouseUp({ e: new MouseEvent('upTest') });

      const addedObjects = ActiveRun.run;

      connectedLineTool.endRun({});

      expect(DataSerializer.saveObjects).toHaveBeenCalledWith(addedObjects, {
        isNew: true,
        unCount: false,
        notify: true,
        context: null,
        runEnded: true,
      });
    });
  });
});
