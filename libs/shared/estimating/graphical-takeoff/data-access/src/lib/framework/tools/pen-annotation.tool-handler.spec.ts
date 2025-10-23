import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasTool, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Constants from '../config/constants';
import { StyleConstants } from '../config/style-constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import { AnnotationObjectStyler } from '../core/annotation.object.styler';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PenToolHandler } from './pen-annotation.tool-handler';

describe('PenToolHandler', () => {
  let annotationObjectStyler: AnnotationObjectStyler;
  let annotationStylesApi: AnnotationStylesApi;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let tool: PenToolHandler;

  beforeEach(() => {
    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);
    annotationObjectStyler.convertHexToRGBA = jest.fn().mockImplementation((hex, opacity) => `rgba(${hex},${opacity})`);

    annotationStylesApi = MockService(AnnotationStylesApi, {
      get activeStyle() {
        return signal({ fillColor: '#084a91' } as Style);
      },
    });

    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);
    jest.spyOn(annotationSaveProcessor, 'serializeAllObjects').mockImplementation((objects) => objects);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    jest.spyOn(objectFactory, 'buildPenPath').mockImplementation((path, options) => Object.assign(path, options));

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.pen } as CanvasTool);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectStyler, useValue: annotationObjectStyler },
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(PenToolHandler);
    tool.initialize(ActiveCanvas.foregroundCanvas);

    ActiveMode.isPanning = false;

    jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('newTestGuid');
  });

  describe('isActive', () => {
    it('should return true if active tool is pen', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.pen }));
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT pen', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const result = tool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('getDefaultOptions', () => {
    it('should get default options', () => {
      const defaultOptions = tool.getDefaultOptions();

      expect(defaultOptions).toEqual({
        groupId: '',
        groupType: AnnotationGroupType.pen,
      });
    });
  });

  describe('onKeyDown()', () => {
    beforeEach(() => {
      jest.spyOn(tool, 'cancelRun');
      jest.spyOn(tool, 'endRun');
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
        groupType: AnnotationGroupType.pen,
      };
      tool.onPathCreated({ path });

      const objectsToRemove = [...(annotationSaveProcessor.serializeAllObjects as jest.Mock).mock.lastCall[0]];
      expect(sharedGraphicalTakeoffFacade.setCurrentRunAnnotationGroup).toHaveBeenCalledExactlyOnceWith(
        objectsToRemove
      );

      const result = tool.cancelRun({ isExternal: true });

      expect(ActiveCanvas.foregroundCanvas.remove).toHaveBeenCalledWith(...objectsToRemove);
      expect(ActiveCanvas.foregroundCanvas.requestRenderAll).toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.remove).toHaveBeenCalledBefore(
        ActiveCanvas.foregroundCanvas.requestRenderAll as jest.Mock
      );

      expect(result).toEqual({ isExternal: true });
    });
  });

  describe('endRun()', () => {
    it('should save the path', () => {
      const path: fabric.Path = <any>{
        type: 'path',
        groupType: AnnotationGroupType.pen,
      };
      tool.onPathCreated({ path });

      const preEndObjects = [...(annotationSaveProcessor.serializeAllObjects as jest.Mock).mock.lastCall[0]];
      expect(sharedGraphicalTakeoffFacade.setCurrentRunAnnotationGroup).toHaveBeenCalledExactlyOnceWith(preEndObjects);

      tool.endRun();

      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledTimes(1);
      const saveCall = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[0];
      const savedObjects = saveCall[0];
      const saveOptions = saveCall[1];
      expect(savedObjects.length).toBe(1);
      expect(savedObjects[0]).toEqual(
        expect.objectContaining({
          type: 'path',
          groupType: AnnotationGroupType.pen,
          groupId: 'newTestGuid',
          dirty: true,
        })
      );
      expect(saveOptions).toEqual(
        expect.objectContaining({
          isNew: true,
          notify: false,
          context: null,
          actionType: ActionType.createGroup,
        })
      );

      expect(utilities.moveObjectsToMainCanvas).toHaveBeenCalledBefore(
        annotationSaveProcessor.saveAnnotationObjects as jest.Mock
      );

      expect(ActiveCanvas.foregroundCanvas.requestRenderAll).toHaveBeenCalled();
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
      beforeEach(() => {
        ActiveCanvas.foregroundCanvas.isDrawingMode = false;
        ActiveCanvas.foregroundCanvas.freeDrawingBrush = {} as fabric.BaseBrush;
      });

      afterEach(() => {
        expect(ActiveCanvas.foregroundCanvas.isDrawingMode).toBe(true);
      });

      it('should set the color as style.highlighterColor on canvas.freeDrawingBrush', () => {
        jest.spyOn(annotationStylesApi, 'activeStyle').mockImplementation(signal({ lineColor: 'abc' } as Style));

        tool.onMouseMove();

        expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.color).toEqual(
          `rgba(abc,${StyleConstants.STYLE_OPTIONS.penOpacity})`
        );
      });

      it('should set the width as style.strokeWidth on canvas.freeDrawingBrush', () => {
        jest.spyOn(annotationStylesApi, 'activeStyle').mockImplementation(signal({ strokeWidth: 15 } as Style));

        tool.onMouseMove();

        expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.width).toEqual(15);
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
        groupType: AnnotationGroupType.pen,
      };
      tool.onPathCreated({ path: pathObject });

      const path = (annotationSaveProcessor.serializeAllObjects as jest.Mock).mock.lastCall[0][0];
      expect(path).toEqual(Object.assign(pathObject, { dirty: true, groupId: 'newTestGuid' }));

      expect(objectFactory.buildPenPath).toHaveBeenCalledWith(pathObject, {
        groupId: 'newTestGuid',
        groupType: AnnotationGroupType.pen,
      });
    });
  });
});
