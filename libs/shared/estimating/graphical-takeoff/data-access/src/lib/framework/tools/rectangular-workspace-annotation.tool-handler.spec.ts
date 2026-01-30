import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { CanvasTool, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { StyleConstants } from '../config/style-constants';
import { AnnotationSaveProcessor } from '../core/annotation-save-processor';
import { AnnotationObjectStyler } from '../core/annotation.object.styler';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { RectangularWorkspaceAnnotationToolHandler } from './rectangular-workspace-annotation.tool-handler';

describe('RectangleWorkspaceTool', () => {
  let annotationObjectStyler: AnnotationObjectStyler;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let annotationStylesApi: AnnotationStylesApi;
  let calculate: Calculate;
  let canvas: fabric.Canvas;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let tool: RectangularWorkspaceAnnotationToolHandler;
  let utilities: Utilities;

  beforeEach(() => {
    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);
    annotationObjectStyler.convertHexToRGBA = jest.fn().mockImplementation((hex, o) => `(${hex},${o})`);

    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    annotationStylesApi = MockService(AnnotationStylesApi, {
      get activeStyle() {
        return signal({ fillColor: '#084a91' } as Style);
      },
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.rectangularWorkspace } as CanvasTool);
      },
      get loadedDrawingScale() {
        return signal({
          id: 'default-scale',
          name: 'noScaleText',
          scaleType: ScaleType.NoScale,
          screenLength: 1,
          screenUoM: {
            id: 'default-uom1',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false,
          },
          drawingLength: 10,
          drawingUoM: {
            id: 'default-uom2',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false,
          },
        });
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    jest.spyOn(objectFactory, 'buildRectangleWorkspace').mockImplementation((options, top, left) => ({
      type: 'rectangleWorkspace',
      top,
      left,
      set: function (props) {
        return Object.assign(this, props);
      },
      isValidSize: jest.fn().mockName('obj.isValidSize'),
      setCoords: jest.fn().mockName('obj.setCoords'),
      ...options,
    }));

    jest.spyOn(ObjectUtils, 'generateGuid');

    canvas = FabricCanvasMock.getCanvas();
    canvas.getPointer = jest.fn().mockImplementation((e: MouseEvent) => ({ x: e.clientX + 1000, y: e.clientY + 4000 }));

    ActiveMode.isPanning = false;

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectStyler, useValue: annotationObjectStyler },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
        { provide: Calculate, useValue: calculate },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(RectangularWorkspaceAnnotationToolHandler);
    const proto = Object.getPrototypeOf(tool);
    jest.spyOn(proto, 'endWorkspaceRun');
    tool.initialize(canvas);
  });

  describe('onMouseDown', () => {
    it('should add a rectangle workspace object', () => {
      ObjectUtils.generateGuid = jest.fn().mockReturnValue('newTestId');
      jest.spyOn(annotationStylesApi, 'activeStyle').mockReturnValue({ fillColor: '#abc' } as Style);
      StyleConstants.STYLE_OPTIONS.fillOpacity = 0.1;

      tool.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });

      expect(annotationObjectStyler.convertHexToRGBA).toHaveBeenCalledTimes(1);
      expect(annotationObjectStyler.convertHexToRGBA).toHaveBeenCalledWith('#abc', 0.1);
      expect(canvas.add).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'rectangleWorkspace',
          left: 1100,
          top: 4400,
          groupId: 'newTestId',
          groupType: 'rectangleWorkspace',
          fontSize: '20',
          fill: '(#abc,0.1)',
        })
      );
    });
  });

  describe('onMouseUp', () => {
    it('if mouse down was not handled before, it should do nothing', () => {
      tool.onMouseUp();

      expect(canvas.getPointer).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(Object.getPrototypeOf(tool).endWorkspaceRun).not.toHaveBeenCalled();
    });

    describe('if mouse down was handled before', () => {
      it('if drawn rectangle size is NOT valid, it should remove the rectangle and reset the run', () => {
        tool.onMouseDown({ e: new MouseEvent('test', { clientX: 10, clientY: 40 }) });
        const rectangle = jest.spyOn(canvas, 'add').mock.lastCall[0] as any;

        rectangle.isValidSize = jest.fn().mockReturnValue(false);
        tool.onMouseUp();

        expect(canvas.remove).toHaveBeenCalledWith(rectangle);
        expect(canvas.requestRenderAll).toHaveBeenCalled();
        expect(Object.getPrototypeOf(tool).endWorkspaceRun).not.toHaveBeenCalled();

        expect(sharedGraphicalTakeoffFacade.resetActiveTool).not.toHaveBeenCalled();
        canvas.add = jest.fn().mockClear();
        tool.onMouseDown({ e: new MouseEvent('test', { clientX: 10, clientY: 40 }) });
        expect(canvas.add).toHaveBeenCalled(); // mouse down adding to canvas again proves we reset the run correctly
      });

      it('if drawn rectangle size is valid, should end workspace run with the rectangle scaled', () => {
        tool.onMouseDown({ e: new MouseEvent('test', { clientX: 10, clientY: 40 }) });
        const rectangle = jest.spyOn(canvas, 'add').mock.lastCall[0] as any;

        rectangle.isValidSize = jest.fn().mockReturnValue(true);
        tool.onMouseUp();

        expect(canvas.remove).not.toHaveBeenCalled();
        expect(rectangle.detailScale).toEqual(sharedGraphicalTakeoffFacade.loadedDrawingScale());
        expect(rectangle.setCoords).toHaveBeenCalled();
        expect(Object.getPrototypeOf(tool).endWorkspaceRun).toHaveBeenCalledWith(rectangle);
      });
    });
  });

  describe('onMouseMove', () => {
    it('if mouse down was not handled before, it should do nothing', () => {
      tool.onMouseMove({ e: new MouseEvent('test') });

      expect(canvas.getPointer).not.toHaveBeenCalled();
      expect(calculate.setRectangleDimensions).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('if mouse up was handled, it should do nothing', () => {
      tool.onMouseDown({ e: new MouseEvent('test') });
      tool.onMouseUp();
      canvas.getPointer = jest.fn().mockClear();
      calculate.setRectangleDimensions = jest.fn().mockClear();
      canvas.requestRenderAll = jest.fn().mockClear();

      tool.onMouseMove({ e: new MouseEvent('test') });

      expect(canvas.getPointer).not.toHaveBeenCalled();
      expect(calculate.setRectangleDimensions).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    describe('if handling between mouse down and mouse up', () => {
      it('if alt key is NOT held, it should resize rectangle to mouse coord', () => {
        tool.onMouseDown({ e: new MouseEvent('test', { clientX: 10, clientY: 40 }) });

        tool.onMouseMove({ e: new MouseEvent('test', { clientX: 20, clientY: 90, altKey: false }) });

        const rectangle = jest.spyOn(canvas, 'add').mock.lastCall[0];
        expect(calculate.setRectangleDimensions).toHaveBeenCalledWith(rectangle, 10, 50);
        expect(rectangle.left).toBe(1015);
        expect(rectangle.top).toBe(4065);
        expect(canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('if alt key is held, it should resize rectangle from mouse coord', () => {
        tool.onMouseDown({ e: new MouseEvent('test', { clientX: 10, clientY: 40 }) });

        tool.onMouseMove({ e: new MouseEvent('test', { clientX: 20, clientY: 90, altKey: true }) });

        const rectangle = jest.spyOn(canvas, 'add').mock.lastCall[0];
        expect(calculate.setRectangleDimensions).toHaveBeenCalledWith(rectangle, 20, 100);
        expect(rectangle.left).toBe(1010);
        expect(rectangle.top).toBe(4040);
        expect(canvas.requestRenderAll).toHaveBeenCalled();
      });
    });
  });

  describe('isActive', () => {
    it('should return true if active tool is rectangle workspace', () => {
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT rectangle workspace', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const result = tool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('cancelRun', () => {
    it('should reset the tool state', () => {
      tool.cancelRun({ isExternal: true });

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
    });

    it('should remove rectangle from canvas (cancelled between mouse down and mouse up)', () => {
      tool.onMouseDown({ e: new MouseEvent('test', { clientX: 50, clientY: 100 }) });
      const rectangle = jest.spyOn(canvas, 'add').mock.lastCall[0];
      rectangle.canvas = canvas; // simulate rectangle being added to canvas

      tool.cancelRun({ isExternal: false });

      expect(canvas.remove).toHaveBeenCalledWith(rectangle);
      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should not throw if rectangle does not exist (cancelled before mouse down)', () => {
      expect(() => tool.cancelRun({ isExternal: false })).not.toThrow();
    });
  });
});
