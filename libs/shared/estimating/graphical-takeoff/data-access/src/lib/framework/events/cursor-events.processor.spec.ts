import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import {
  DecorationSpecialTypes,
  FabricLengthTakeoffAnnotation,
  FabricLinkedViewAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Utilities from '../core/utilities';
import { UncountUtils } from '../core/utilities.uncount';
import { CursorEventsProcessor } from './cursor-events.processor';

describe('CursorEventsProcessor', () => {
  let subject: CursorEventsProcessor;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let utilities: Utilities;
  let annotationObjectInfo: AnnotationObjectInfo;

  let mouseEvent: MouseEvent;
  let windowEvent: MouseEvent;
  let target;

  beforeEach(() => {
    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasTool() {
        return signal(undefined);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    windowEvent = {
      which: 2,
      offsetX: 344,
      offsetY: 455,
    } as MouseEvent;

    mouseEvent = {
      which: 1,
      offsetX: 444,
      offsetY: 555,
    } as MouseEvent;

    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    subject = TestBed.configureTestingModule({
      providers: [
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: Utilities, useValue: utilities },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
      ],
    }).inject(CursorEventsProcessor);
  });

  describe('onMouseDown', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      subject.onMouseDown(mouseEvent, target);
    });
  });
  describe('onMouseUp', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      subject.onMouseUp(mouseEvent, target);
    });

    it('should call setObjectSpecialStyle and saveGroupByObject if isUncountActive is true and isTakeoffType is true', () => {
      jest.spyOn(utilities, 'setObjectSpecialStyle').mockImplementation();
      jest.spyOn(annotationSaveProcessor, 'saveGroupByObject').mockImplementation();
      jest.spyOn(annotationObjectInfo, 'isTakeoffType').mockReturnValue(true);

      target = { counted: false };
      jest.spyOn(UncountUtils, 'isUncountActive').mockReturnValue(true);

      subject.onMouseUp(mouseEvent, target);

      expect(target.counted).toBe(true);
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(target);
      expect(annotationSaveProcessor.saveGroupByObject).toHaveBeenCalledWith(target, {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        runEnded: false,
        actionType: ActionType.includeCount,
      });
    });

    it('should not call setObjectSpecialStyle and saveGroupByObject if isUncountActive is false and isTakeoffType is true', () => {
      jest.spyOn(utilities, 'setObjectSpecialStyle').mockImplementation();
      jest.spyOn(annotationSaveProcessor, 'saveGroupByObject').mockImplementation();
      jest.spyOn(annotationObjectInfo, 'isTakeoffType').mockReturnValue(true);

      target = { counted: false };
      jest.spyOn(UncountUtils, 'isUncountActive').mockReturnValue(false);

      subject.onMouseUp(mouseEvent, target);

      expect(target.counted).toBe(false);
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledTimes(0);
      expect(annotationSaveProcessor.saveGroupByObject).toHaveBeenCalledTimes(0);
    });

    it('should not call setObjectSpecialStyle and saveGroupByObject if isUncountActive is true and isTakeoffType is false', () => {
      jest.spyOn(utilities, 'setObjectSpecialStyle').mockImplementation();
      jest.spyOn(annotationSaveProcessor, 'saveGroupByObject').mockImplementation();
      jest.spyOn(annotationObjectInfo, 'isTakeoffType').mockReturnValue(false);

      target = { counted: false };
      jest.spyOn(UncountUtils, 'isUncountActive').mockReturnValue(true);

      subject.onMouseUp(mouseEvent, target);

      expect(target.counted).toBe(false);
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledTimes(0);
      expect(annotationSaveProcessor.saveGroupByObject).toHaveBeenCalledTimes(0);
    });
  });

  describe('onMouseOver', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      subject.onMouseOver(mouseEvent, target);
    });

    it('should display canvas tooltip if mouse is over linkedView and run is not in progress', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const target: FabricLinkedViewAnnotation = {
        groupType: AnnotationGroupType.linkedView,
        linkedView: {
          linkedViewPartnerDrawingId: 'linkedViewPartnerDrawingId',
          linkedViewPartnerGroupId: 'linkedViewPartnerGroupId',
          viewport: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        },
      } as FabricLinkedViewAnnotation;
      const coords = new fabric.Point(mouseEvent.offsetX, mouseEvent.offsetY);

      subject.onMouseOver(mouseEvent, target);

      expect(sharedGraphicalTakeoffFacade.displayCanvasTooltip).toHaveBeenCalledWith({
        display: true,
        groupType: target.groupType,
        coords,
        linkedView: 'linkedView' in target ? target.linkedView : undefined,
        multiDrawingLink: undefined,
      });
    });
    it('should display canvas tooltip if mouse is over multi-drawing link and run is not in progress', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const target: FabricLengthTakeoffAnnotation = {
        groupType: AnnotationGroupType.lengthTakeoff,
        selectable: true,
        supportHover: true,
        multiDrawingLink: {
          linkDrawingName: 'linkDrawingName',
          linkGroupId: 'linkGroupId',
          linkPointId: 'linkPointId',
          linkRevisionId: 'linkRevisionId',
          thisDrawingName: 'thisDrawingName',
          thisRevisionId: 'thisRevisionId',
          allCounts: [],
        },
      } as FabricLengthTakeoffAnnotation;
      const coords = new fabric.Point(mouseEvent.offsetX, mouseEvent.offsetY);

      subject.onMouseOver(mouseEvent, target);

      expect(sharedGraphicalTakeoffFacade.displayCanvasTooltip).toHaveBeenCalledWith({
        display: true,
        groupType: target.groupType,
        coords,
        linkedView: undefined,
        multiDrawingLink: 'multiDrawingLink' in target ? target.multiDrawingLink : undefined,
      });
    });

    it('should not display canvas tooltip if mouse is over linkedView and run is progress', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.arrow }));
      const target = {
        specialType: DecorationSpecialTypes.linkDecoration,
        groupType: AnnotationGroupType.linkedView,
      };

      subject.onMouseOver(mouseEvent, target);

      expect(sharedGraphicalTakeoffFacade.displayCanvasTooltip).not.toHaveBeenCalled();
    });
  });

  describe('onMouseMove', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      subject.onMouseMove(mouseEvent);
    });
  });

  describe('getLastCanvasPointer()', () => {
    it('should return the last canvas pointer after mouse down', () => {
      shouldGetLastCanvasPointer(() => {
        subject.onMouseDown(mouseEvent, target);
      });
    });

    it('should return the last canvas pointer after mouse up', () => {
      shouldGetLastCanvasPointer(() => {
        subject.onMouseUp(mouseEvent, target);
      });
    });

    it('should return the last canvas pointer after mouse over', () => {
      shouldGetLastCanvasPointer(() => {
        subject.onMouseOver(mouseEvent, target);
      });
    });

    it('should return the last canvas pointer after mouse move', () => {
      shouldGetLastCanvasPointer(() => {
        subject.onMouseMove(mouseEvent);
      });
    });

    it('should return the center canvas pointer after mouse out', () => {
      jest.spyOn(window, 'event', 'get').mockReturnValue(windowEvent);

      shouldGetCenterCanvasPointer(() => {
        subject.onMouseDown(mouseEvent, target);
        subject.onMouseOut();
      });

      shouldGetCenterCanvasPointer(() => {
        subject.onMouseUp(mouseEvent, target);
        subject.onMouseOut();
      });

      shouldGetCenterCanvasPointer(() => {
        subject.onMouseOver(mouseEvent, target);
        subject.onMouseOut();
      });

      shouldGetCenterCanvasPointer(() => {
        subject.onMouseMove(mouseEvent);
        subject.onMouseOut();
      });
    });

    it('should return fabric pointer from window.event if available', () => {
      jest.spyOn(window, 'event', 'get').mockReturnValue(windowEvent);

      jest.spyOn(ActiveCanvas.canvas, 'getPointer').mockImplementation((e) => ({
        x: 3000 + (e as MouseEvent).offsetX,
        y: 4000 + (e as MouseEvent).offsetY,
      }));

      const result = subject.getLastCanvasPointer();
      expect(result.x).toBe(3344);
      expect(result.y).toBe(4455);

      expect(jest.spyOn(ActiveCanvas.canvas, 'getPointer').mock.calls[0]).toEqual([windowEvent]);
      expect(jest.spyOn(ActiveCanvas.canvas, 'getPointer').mock.calls[0]).not.toEqual([mouseEvent]);
    });
  });

  describe('getMostRecentPointer()', () => {
    it('should return fabric pointer from window.event if available', () => {
      jest.spyOn(window, 'event', 'get').mockReturnValue(windowEvent);
      jest.spyOn(ActiveCanvas.canvas, 'getPointer').mockImplementation((e) => ({
        x: 1000 + (e as MouseEvent).offsetX,
        y: 2000 + (e as MouseEvent).offsetY,
      }));

      const result = subject.getMostRecentPointer();
      expect(result.x).toBe(1344);
      expect(result.y).toBe(2455);

      expect(jest.spyOn(ActiveCanvas.canvas, 'getPointer').mock.calls[0]).toEqual([windowEvent]);
      expect(jest.spyOn(ActiveCanvas.canvas, 'getPointer').mock.calls[0]).not.toEqual([mouseEvent]);
    });
  });

  function it_shouldRegisterMostRecentMouseEvent(callback: Function) {
    it('should register most recent mouse event', () => {
      callback();

      subject.getMostRecentPointer();
      expect(jest.spyOn(ActiveCanvas.canvas, 'getPointer').mock.calls[1][0]).toEqual(mouseEvent);

      ActiveCanvas.canvas.getPointer = jest.fn().mockClear();

      subject.getLastCanvasPointer();
      expect(jest.spyOn(ActiveCanvas.canvas, 'getPointer').mock.calls[1][0]).toEqual(mouseEvent);
    });
  }

  function shouldGetLastCanvasPointer(callback: Function) {
    jest.spyOn(ActiveCanvas.canvas, 'getPointer').mockReturnValueOnce(null).mockReturnValueOnce({ x: 56, y: 78 });

    callback();

    const lastPoint = subject.getLastCanvasPointer();

    expect(jest.spyOn(ActiveCanvas.canvas, 'getPointer').mock.calls[1][0]).toEqual(mouseEvent);
    expect(lastPoint.x).toBe(56);
    expect(lastPoint.y).toBe(78);

    expect(ActiveCanvas.canvas.getVpCenter).not.toHaveBeenCalled();
  }

  function shouldGetCenterCanvasPointer(callback: Function) {
    ActiveCanvas.canvas.getVpCenter = jest.fn().mockImplementation(() => ({ x: 12, y: 34 }));

    callback();

    const canvasPointer = subject.getLastCanvasPointer();

    expect(jest.spyOn(ActiveCanvas.canvas, 'getPointer').mock.calls[0]).toEqual([windowEvent]);
    expect(ActiveCanvas.canvas.getVpCenter).toHaveBeenCalled();
    expect(canvasPointer.x).toEqual(12);
    expect(canvasPointer.y).toEqual(34);
  }
});
