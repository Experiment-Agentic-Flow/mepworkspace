import {
  AnnotationObjectStyler,
  AnnotationsConstants,
  ObjectUtils,
  StyleConstants,
} from '@hcworkspace/shared/estimating/annotations/util';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import Constants, { MODES } from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import HighlighterTool from './highlighter';

describe('HighlighterTool', () => {
  let annotationObjectStyler: AnnotationObjectStyler;
  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let highlighterTool: HighlighterTool;

  beforeEach(() => {
    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);
    (annotationObjectStyler.convertHexToRGBA as jasmine.Spy).and.callFake((hex, opacity) => `rgba(${hex},${opacity})`);

    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    highlighterTool = new HighlighterTool(annotationObjectStyler, dataSerializer, utilities);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
    highlighterTool.initialize(ActiveCanvas.foregroundCanvas);

    ActiveTool.setDefaultTool();
    ActiveMode.mode.name = MODES.select;
    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.highlighter;
    ActiveMode.isPanning = false;

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    spyOn(ObjectFactory, 'buildHighlighterPath').and.callFake((path, options) => Object.assign(path, options));
    spyOn(ObjectUtils, 'generateGuid').and.returnValue('newTestGuid');
  });

  describe('isActive', () => {
    it('should return true if active tool is free hand highlighter', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.highlighter;
      const result = highlighterTool.isActive();
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT free hand highlighter', () => {
      ActiveTool.tool.name = 'not_' + AnnotationsConstants.GROUP_TYPE.highlighter;
      const result = highlighterTool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('getDefaultOptions', () => {
    it('should get default options', () => {
      const defaultOptions = highlighterTool.getDefaultOptions();

      expect(defaultOptions).toEqual({
        groupId: '',
        groupType: AnnotationsConstants.GROUP_TYPE.highlighter,
      });
    });
  });

  describe('onKeyDown()', () => {
    beforeEach(() => {
      spyOn(highlighterTool, 'cancelRun');
      spyOn(highlighterTool, 'endRun');
    });

    it('should cancel run if key is Escape', () => {
      highlighterTool.onKeyDown({ which: Constants.KEY_CODES.Escape });
      expect(highlighterTool.cancelRun).toHaveBeenCalledWith({ isExternal: false });
    });

    it('should end run if key is Enter', () => {
      highlighterTool.onKeyDown({ which: Constants.KEY_CODES.Enter });
      expect(highlighterTool.endRun).toHaveBeenCalledWith();
      expect(highlighterTool.cancelRun).not.toHaveBeenCalled();
    });

    it('should do nothing for other keys', () => {
      highlighterTool.onKeyDown({ which: 'unknown' });

      expect(highlighterTool.endRun).not.toHaveBeenCalled();
      expect(highlighterTool.cancelRun).not.toHaveBeenCalled();
    });
  });

  describe('cancelRun()', () => {
    it('should remove pending objects', () => {
      const path: fabric.Path = <any>{
        type: 'path',
        groupType: AnnotationsConstants.GROUP_TYPE.highlighter,
      };
      highlighterTool.onPathCreated({ path });

      const objectsToRemove = [...ActiveRun.run];

      const result = highlighterTool.cancelRun({ isExternal: true });

      expect(ActiveCanvas.foregroundCanvas.remove).toHaveBeenCalledWith(...objectsToRemove);
      expect(ActiveCanvas.foregroundCanvas.requestRenderAll).toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.remove).toHaveBeenCalledBefore(
        ActiveCanvas.foregroundCanvas.requestRenderAll as jasmine.Spy
      );

      expect(result).toEqual({ isExternal: true });
    });
  });

  describe('endRun()', () => {
    it('should save the path', () => {
      const path: fabric.Path = <any>{
        type: 'path',
        groupType: AnnotationsConstants.GROUP_TYPE.highlighter,
      };
      highlighterTool.onPathCreated({ path });

      const objectsToSave = [...ActiveRun.run];

      highlighterTool.endRun();

      expect(ActiveCanvas.foregroundCanvas.requestRenderAll).toHaveBeenCalled();

      expect(dataSerializer.saveObjects).toHaveBeenCalledWith(objectsToSave, {
        isNew: true,
        unCount: false,
        notify: false,
        context: null,
      });
      expect(dataSerializer.saveObjects).toHaveBeenCalledBefore(
        ActiveCanvas.foregroundCanvas.requestRenderAll as jasmine.Spy
      );
    });
  });

  describe('onMouseUp()', () => {
    it('should set drawing mode = false on canvas', () => {
      ActiveCanvas.foregroundCanvas.isDrawingMode = true;

      highlighterTool.onMouseUp();

      expect(ActiveCanvas.foregroundCanvas.isDrawingMode).toBe(false);
    });

    it('should do nothing on drawing mode = false', () => {
      ActiveCanvas.foregroundCanvas.isDrawingMode = false;

      highlighterTool.onMouseUp();

      expect(ActiveCanvas.foregroundCanvas.isDrawingMode).toBe(false);
    });
  });

  describe('onMouseMove()', () => {
    describe('on canvas.isDrawingMode = false', () => {
      let initialActiveToolProperties;

      beforeEach(() => {
        ActiveCanvas.foregroundCanvas.isDrawingMode = false;
        ActiveCanvas.foregroundCanvas.freeDrawingBrush = {} as fabric.BaseBrush;
        initialActiveToolProperties = { ...ActiveTool.properties };
      });

      afterEach(() => {
        expect(ActiveCanvas.foregroundCanvas.isDrawingMode).toBe(true);
        ActiveTool.properties = initialActiveToolProperties;
      });

      it('should set the color as ActiveTool.properties.highlighterStroke on canvas.freeDrawingBrush', () => {
        ActiveTool.properties.highlighterStroke = 'abc';

        highlighterTool.onMouseMove();

        expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.color).toEqual(
          `rgba(abc,${StyleConstants.STYLE_OPTIONS.highlighterOpacity})`
        );
      });

      it('should set the color as ActiveTool.properties.baseStroke on canvas.freeDrawingBrush', () => {
        ActiveTool.properties.highlighterStroke = null;
        ActiveTool.properties.baseStroke = 'abc';

        highlighterTool.onMouseMove();

        expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.color).toEqual(
          `rgba(abc,${StyleConstants.STYLE_OPTIONS.highlighterOpacity})`
        );
      });

      it('should set the width as ActiveTool.properties.strokeWidth on canvas.freeDrawingBrush', () => {
        ActiveTool.properties.strokeWidth = 15;

        highlighterTool.onMouseMove();

        expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.width).toEqual(15);
      });

      it('should set the width = 10 on canvas.freeDrawingBrush when ActiveTool.properties.strokeWidth < 10', () => {
        ActiveTool.properties.strokeWidth = 5;

        highlighterTool.onMouseMove();

        expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.width).toEqual(10);
      });
    });

    describe('on canvas.isDrawingMode = true', () => {
      it('should no nothing', () => {
        ActiveCanvas.foregroundCanvas.isDrawingMode = true;

        highlighterTool.onMouseMove();

        expect(ActiveCanvas.foregroundCanvas.isDrawingMode).toBe(true);
      });
    });
  });

  describe('onPathCreated()', () => {
    it('should build the path', () => {
      const pathObject: fabric.Path = <any>{
        type: 'path',
        groupType: AnnotationsConstants.GROUP_TYPE.highlighter,
      };
      highlighterTool.onPathCreated({ path: pathObject });

      const path = ActiveRun.run[0];
      expect(path).toEqual(Object.assign(pathObject, { dirty: true, groupId: 'newTestGuid' }));

      expect(ObjectFactory.buildHighlighterPath).toHaveBeenCalledWith(pathObject, {
        groupId: 'newTestGuid',
        groupType: AnnotationsConstants.GROUP_TYPE.highlighter,
      });
    });
  });
});
