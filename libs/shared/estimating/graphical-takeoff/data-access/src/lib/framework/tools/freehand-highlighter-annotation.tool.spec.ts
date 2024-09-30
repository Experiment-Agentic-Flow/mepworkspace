import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
import { StyleConstants } from '../config/style-constants';
import { AnnotationObjectStyler } from '../core/annotation.object.styler';
import CallbackInvoker from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { FreehandHighlighterAnnotationToolHandler } from './freehand-highlighter-annotation.tool';

describe('FreehandHighlighterAnnotationToolHandler', () => {
  let annotationObjectStyler: AnnotationObjectStyler;
  let dataSerializer: DataSerializer;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let tool: FreehandHighlighterAnnotationToolHandler;

  beforeEach(() => {
    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);
    (annotationObjectStyler.convertHexToRGBA as jasmine.Spy).and.callFake((hex, opacity) => `rgba(${hex},${opacity})`);

    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    (objectFactory.buildHighlighterPath as jasmine.Spy).and.callFake((path, options) => Object.assign(path, options));

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
    });

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectStyler, useValue: annotationObjectStyler },
        { provide: DataSerializer, useValue: dataSerializer },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(FreehandHighlighterAnnotationToolHandler);
    tool.initialize(ActiveCanvas.foregroundCanvas);

    ActiveTool.setDefaultTool();
    ActiveTool.tool.name = AnnotationGroupType.freehandHighlighter;
    ActiveMode.isPanning = false;

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    spyOn(ObjectUtils, 'generateGuid').and.returnValue('newTestGuid');
  });

  describe('isActive', () => {
    it('should return true if active tool is free hand highlighter', () => {
      ActiveTool.tool.name = AnnotationGroupType.freehandHighlighter;
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT free hand highlighter', () => {
      ActiveTool.tool.name = 'not_' + AnnotationGroupType.freehandHighlighter;
      const result = tool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('getDefaultOptions', () => {
    it('should get default options', () => {
      const defaultOptions = tool.getDefaultOptions();

      expect(defaultOptions).toEqual({
        groupId: '',
        groupType: AnnotationGroupType.freehandHighlighter,
      });
    });
  });

  describe('onKeyDown()', () => {
    beforeEach(() => {
      spyOn(tool, 'cancelRun');
      spyOn(tool, 'endRun');
    });

    it('should cancel run if key is Escape', () => {
      tool.onKeyDown({ which: Constants.KEY_CODES.Escape });
      expect(tool.cancelRun).toHaveBeenCalledWith({ isExternal: false });
    });

    it('should end run if key is Enter', () => {
      tool.onKeyDown({ which: Constants.KEY_CODES.Enter });
      expect(tool.endRun).toHaveBeenCalledWith();
      expect(tool.cancelRun).not.toHaveBeenCalled();
    });

    it('should do nothing for other keys', () => {
      tool.onKeyDown({ which: 'unknown' });

      expect(tool.endRun).not.toHaveBeenCalled();
      expect(tool.cancelRun).not.toHaveBeenCalled();
    });
  });

  describe('cancelRun()', () => {
    it('should remove pending objects', () => {
      const path: fabric.Path = <any>{
        type: 'path',
        groupType: AnnotationGroupType.freehandHighlighter,
      };
      tool.onPathCreated({ path });

      const objectsToRemove = [...ActiveRun.run];

      const result = tool.cancelRun({ isExternal: true });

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
        groupType: AnnotationGroupType.freehandHighlighter,
      };
      tool.onPathCreated({ path });

      const objectsToSave = [...ActiveRun.run];

      tool.endRun();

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

      tool.onMouseUp();

      expect(ActiveCanvas.foregroundCanvas.isDrawingMode).toBe(false);
    });

    it('should do nothing on drawing mode = false', () => {
      ActiveCanvas.foregroundCanvas.isDrawingMode = false;

      tool.onMouseUp();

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

        tool.onMouseMove();

        expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.color).toEqual(
          `rgba(abc,${StyleConstants.STYLE_OPTIONS.highlighterOpacity})`
        );
      });

      it('should set the color as ActiveTool.properties.baseStroke on canvas.freeDrawingBrush', () => {
        ActiveTool.properties.highlighterStroke = null;
        ActiveTool.properties.baseStroke = 'abc';

        tool.onMouseMove();

        expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.color).toEqual(
          `rgba(abc,${StyleConstants.STYLE_OPTIONS.highlighterOpacity})`
        );
      });

      it('should set the width as ActiveTool.properties.strokeWidth on canvas.freeDrawingBrush', () => {
        ActiveTool.properties.strokeWidth = 15;

        tool.onMouseMove();

        expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.width).toEqual(15);
      });

      it('should set the width = 10 on canvas.freeDrawingBrush when ActiveTool.properties.strokeWidth < 10', () => {
        ActiveTool.properties.strokeWidth = 5;

        tool.onMouseMove();

        expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.width).toEqual(10);
      });
    });

    describe('on canvas.isDrawingMode = true', () => {
      it('should no nothing', () => {
        ActiveCanvas.foregroundCanvas.isDrawingMode = true;

        tool.onMouseMove();

        expect(ActiveCanvas.foregroundCanvas.isDrawingMode).toBe(true);
      });
    });
  });

  describe('onPathCreated()', () => {
    it('should build the path', () => {
      const pathObject: fabric.Path = <any>{
        type: 'path',
        groupType: AnnotationGroupType.freehandHighlighter,
      };
      tool.onPathCreated({ path: pathObject });

      const path = ActiveRun.run[0];
      expect(path).toEqual(Object.assign(pathObject, { dirty: true, groupId: 'newTestGuid' }));

      expect(objectFactory.buildHighlighterPath).toHaveBeenCalledWith(pathObject, {
        groupId: 'newTestGuid',
        groupType: AnnotationGroupType.freehandHighlighter,
      });
    });
  });
});
