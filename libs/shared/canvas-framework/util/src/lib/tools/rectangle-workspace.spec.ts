import {
  AnnotationObjectStyler,
  AnnotationsConstants,
  ObjectUtils,
  StyleConstants,
} from '@hcworkspace/shared/estimating/annotations/util';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Config from '../config/config';
import { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import RectangleWorkspaceTool from './rectangle-workspace';

describe('RectangleWorkspaceTool', () => {
  let subject: RectangleWorkspaceTool;
  let annotationObjectStyler: AnnotationObjectStyler;
  let canvas: fabric.Canvas;
  let utilities: Utilities;

  beforeEach(() => {
    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);
    (annotationObjectStyler.convertHexToRGBA as jasmine.Spy).and.callFake((hex, o) => `(${hex},${o})`);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);
    spyOn(Utilities, 'resetActiveTool');

    spyOn(Calculate, 'setRectangleDimensions');

    spyOn(ObjectFactory, 'buildRectangleWorkspace').and.callFake((options, top, left) =>
      Object.assign(
        {
          type: 'rectangleWorkspace',
          top,
          left,
          set: function (props) {
            return Object.assign(this, props);
          },
          isValidSize: jasmine.createSpy('obj.isValidSize'),
          setCoords: jasmine.createSpy('obj.setCoords'),
        },
        options
      )
    );

    spyOn(ObjectUtils, 'generateGuid');

    canvas = FabricCanvasMock.getCanvas();
    (canvas.getPointer as jasmine.Spy).and.callFake((e: MouseEvent) => ({ x: e.clientX + 1000, y: e.clientY + 4000 }));

    ActiveMode.isPanning = false;
    ActiveMode.mode.name = MODES.select;

    subject = new RectangleWorkspaceTool(annotationObjectStyler, utilities);
    const proto = Object.getPrototypeOf(subject);
    spyOn(proto, 'endWorkspaceRun');
    subject.initialize(canvas);
  });

  afterEach(() => {
    ActiveTool.properties.baseFill = '#084a91';
  });

  describe('onMouseDown', () => {
    it('should add a rectangle workspace object', () => {
      (ObjectUtils.generateGuid as jasmine.Spy).and.returnValue('newTestId');
      ActiveTool.properties.baseFill = '#abc';
      StyleConstants.STYLE_OPTIONS.fillOpacity = 0.1;

      subject.onMouseDown({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });

      expect(annotationObjectStyler.convertHexToRGBA).toHaveBeenCalledOnceWith('#abc', 0.1);
      expect(canvas.add).toHaveBeenCalledWith(
        jasmine.objectContaining({
          type: 'rectangleWorkspace',
          left: 1100,
          top: 4400,
          groupId: 'newTestId',
          groupType: 'rectangleWorkspace',
          label: 'Workspace',
          fontSize: '20',
          fill: '(#abc,0.1)',
        })
      );
    });
  });

  describe('onMouseUp', () => {
    it('if mouse down was not handled before, it should do nothing', () => {
      subject.onMouseUp();

      expect(canvas.getPointer).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(Object.getPrototypeOf(subject).endWorkspaceRun).not.toHaveBeenCalled();
    });

    describe('if mouse down was handled before', () => {
      it('if drawn rectangle size is NOT valid, it should remove the rectangle and reset the run', () => {
        subject.onMouseDown({ e: new MouseEvent('test', { clientX: 10, clientY: 40 }) });
        const rectangle = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];

        (rectangle.isValidSize as jasmine.Spy).and.returnValue(false);
        subject.onMouseUp();

        expect(canvas.remove).toHaveBeenCalledWith(rectangle);
        expect(canvas.requestRenderAll).toHaveBeenCalled();
        expect(Object.getPrototypeOf(subject).endWorkspaceRun).not.toHaveBeenCalled();

        expect(Utilities.resetActiveTool).not.toHaveBeenCalled();
        (canvas.add as jasmine.Spy).calls.reset();
        subject.onMouseDown({ e: new MouseEvent('test', { clientX: 10, clientY: 40 }) });
        expect(canvas.add).toHaveBeenCalled(); // mouse down adding to canvas again proves we reset the run correctly
      });

      it('if drawn rectangle size is valid, should end workspace run with the rectangle scaled', () => {
        Config.DRAWINGSCALE = {
          id: 'defaultscale',
          name: 'noScaleText',
          scaleType: ScaleType.NoScale,
          screenLength: 1,
          screenUoM: {
            id: 'defaultuom1',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false,
          },
          drawingLength: 10,
          drawingUoM: {
            id: 'defaultuom2',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false,
          },
        };
        subject.onMouseDown({ e: new MouseEvent('test', { clientX: 10, clientY: 40 }) });
        const rectangle = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];

        (rectangle.isValidSize as jasmine.Spy).and.returnValue(true);
        subject.onMouseUp();

        expect(canvas.remove).not.toHaveBeenCalled();
        expect(rectangle.detailScale).toEqual(Config.DRAWINGSCALE);
        expect(rectangle.setCoords).toHaveBeenCalled();
        expect(Object.getPrototypeOf(subject).endWorkspaceRun).toHaveBeenCalledWith(rectangle);
      });
    });
  });

  describe('onMouseMove', () => {
    it('if mouse down was not handled before, it should do nothing', () => {
      subject.onMouseMove({ e: new MouseEvent('test') });

      expect(canvas.getPointer).not.toHaveBeenCalled();
      expect(Calculate.setRectangleDimensions).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('if mouse up was handled, it should do nothing', () => {
      subject.onMouseDown({ e: new MouseEvent('test') });
      subject.onMouseUp();
      (canvas.getPointer as jasmine.Spy).calls.reset();
      (Calculate.setRectangleDimensions as jasmine.Spy).calls.reset();
      (canvas.requestRenderAll as jasmine.Spy).calls.reset();

      subject.onMouseMove({ e: new MouseEvent('test') });

      expect(canvas.getPointer).not.toHaveBeenCalled();
      expect(Calculate.setRectangleDimensions).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    describe('if handling between mouse down and mouse up', () => {
      it('if alt key is NOT held, it should resize rectangle to mouse coord', () => {
        subject.onMouseDown({ e: new MouseEvent('test', { clientX: 10, clientY: 40 }) });

        subject.onMouseMove({ e: new MouseEvent('test', { clientX: 20, clientY: 90, altKey: false }) });

        const rectangle = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];
        expect(Calculate.setRectangleDimensions).toHaveBeenCalledWith(rectangle, 10, 50);
        expect(rectangle.left).toBe(1015);
        expect(rectangle.top).toBe(4065);
        expect(canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('if alt key is held, it should resize rectangle from mouse coord', () => {
        subject.onMouseDown({ e: new MouseEvent('test', { clientX: 10, clientY: 40 }) });

        subject.onMouseMove({ e: new MouseEvent('test', { clientX: 20, clientY: 90, altKey: true }) });

        const rectangle = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];
        expect(Calculate.setRectangleDimensions).toHaveBeenCalledWith(rectangle, 20, 100);
        expect(rectangle.left).toBe(1010);
        expect(rectangle.top).toBe(4040);
        expect(canvas.requestRenderAll).toHaveBeenCalled();
      });
    });
  });

  describe('isActive', () => {
    it('should return true if active tool is rectangle workspace', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.rectangleWorkspace;
      const result = subject.isActive();
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT rectangle workspace', () => {
      ActiveTool.tool.name = 'not' + AnnotationsConstants.GROUP_TYPE.rectangleWorkspace;
      const result = subject.isActive();
      expect(result).toBe(false);
    });
  });
});
