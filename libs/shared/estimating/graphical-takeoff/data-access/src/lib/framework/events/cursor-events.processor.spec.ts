import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  CANVAS_CALLBACK_NAME,
  DecorationSpecialTypes,
  FabricReviewCircle,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { MOUSE_EVENT_BUTTON, REVIEW_COLOR } from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import { ContextInfo, ContextProcessor } from './context.processor';
import { CursorEventsProcessor } from './cursor-events.processor';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import Utilities from '../core/utilities';

describe('CursorEventsProcessor', () => {
  let subject: CursorEventsProcessor;

  let autocountApi: AutocountApi;
  let contextProcessor: ContextProcessor;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;

  let mouseEvent: MouseEvent;
  let windowEvent: MouseEvent;
  let target;

  beforeEach(() => {
    autocountApi = MockService(AutocountApi, {
      updateSelectedMatches: jest.fn(),
    });

    contextProcessor = MockService(ContextProcessor);
    spyOnAllFunctions(contextProcessor);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasTool() {
        return signal(undefined);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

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

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    CallbackInvoker.invoke = () => {};

    jest.spyOn(CallbackInvoker, 'invoke');

    subject = TestBed.configureTestingModule({
      providers: [
        { provide: AutocountApi, useValue: autocountApi },
        { provide: ContextProcessor, useValue: contextProcessor },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(CursorEventsProcessor);
  });

  describe('onContextMenu', () => {
    it('should build and return context info', () => {
      const contextInfo = {
        activeRun: true,
      } as ContextInfo;
      contextProcessor.buildContextInfo = jest.fn().mockReturnValue(contextInfo);

      const result = subject.onContextMenu(mouseEvent);

      expect(contextProcessor.buildContextInfo).toHaveBeenCalled();
      const pointer = jest.spyOn(contextProcessor, 'buildContextInfo').mock.lastCall[0];
      expect(pointer.x).toBe(444);
      expect(pointer.y).toBe(555);

      expect(result).toBe(contextInfo);
    });

    it('should set the canvasClickPoint to be the ActiveCanvas pointer', () => {
      contextProcessor.buildContextInfo = jest.fn().mockReturnValue({});

      const result = subject.onContextMenu(mouseEvent);

      expect(jest.spyOn(ActiveCanvas.canvas, 'getPointer').mock.calls[0]).toEqual([mouseEvent]);
      expect(result.canvasClickPoint).toEqual(ActiveCanvas.canvas.getPointer(mouseEvent));
    });
  });

  describe('onMouseDown', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      subject.onMouseDown(mouseEvent, target);
    });

    it('should not invoke CallbackInvoker if is not ReviewOnDrawingInProgress', () => {
      mouseEvent = {
        button: MOUSE_EVENT_BUTTON.left,
      } as MouseEvent;

      const target: any = {
        selected: true,
        set() {},
      };

      subject.onMouseDown(mouseEvent, target);

      expect(jest.spyOn(CallbackInvoker, 'invoke')).not.toHaveBeenCalled();
    });

    [
      [MOUSE_EVENT_BUTTON.middle],
      [MOUSE_EVENT_BUTTON.right],
      [MOUSE_EVENT_BUTTON.fourth],
      [MOUSE_EVENT_BUTTON.fifth],
    ].forEach((mouseButton) => {
      it('should not invoke CallbackInvoker for other mouse events than mouse button left', () => {
        mouseEvent = {
          button: mouseButton,
        } as any as MouseEvent;

        const target: any = {
          selected: true,
          counted: false,
          set() {},
        };

        subject.onMouseDown(mouseEvent, target);

        expect(jest.spyOn(CallbackInvoker, 'invoke')).not.toHaveBeenCalled();
      });
    });

    it('should not invoke CallbackInvoker if annotation is counted', () => {
      mouseEvent = {
        button: MOUSE_EVENT_BUTTON.left,
      } as MouseEvent;

      const target: any = {
        counted: true,
      };

      subject.onMouseDown(mouseEvent, target);

      expect(jest.spyOn(CallbackInvoker, 'invoke')).not.toHaveBeenCalled();
    });

    [null, undefined].forEach((target) => {
      it('should not invoke CallbackInvoker without annotation', () => {
        mouseEvent = {
          button: MOUSE_EVENT_BUTTON.left,
        } as MouseEvent;

        subject.onMouseDown(mouseEvent, target);

        expect(jest.spyOn(CallbackInvoker, 'invoke')).not.toHaveBeenCalled();
      });
    });

    [false, true].forEach((selected) => {
      it(`should update match selection from ${selected} to ${!selected}`, () => {
        mouseEvent = {
          button: MOUSE_EVENT_BUTTON.left,
        } as MouseEvent;

        const target = {
          searchId: 'test-search-id',
          className: 'match1',
          selected: selected,
          groupType: MiscFabricGroupType.reviewCircle,
          set: jest.fn() as any,
        } as FabricReviewCircle;

        subject.onMouseDown(mouseEvent, target);

        expect(autocountApi.updateSelectedMatches).toHaveBeenCalledWith([
          {
            searchId: 'test-search-id',
            className: 'match1',
            selected: !selected,
          },
        ]);
      });
    });

    [false, true].forEach((selected) => {
      it('should set base fill color consistent with selected status', () => {
        mouseEvent = {
          button: MOUSE_EVENT_BUTTON.left,
        } as MouseEvent;

        const target: any = {
          selected: selected,
          groupType: MiscFabricGroupType.reviewCircle,
          set: jest.fn().mockName('set'),
        };

        subject.onMouseDown(mouseEvent, target);

        expect(target.set).toHaveBeenCalledWith(
          selected === true ? { baseFill: REVIEW_COLOR.fillRed } : { baseFill: REVIEW_COLOR.fillGreen }
        );
      });
    });
  });

  describe('onMouseUp', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      subject.onMouseUp(mouseEvent);
    });
  });

  describe('onMouseOver', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      subject.onMouseOver(mouseEvent, target);
    });

    it('should invoke callback if mouse is over linkedView and run is not in progress', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const target = { groupType: AnnotationGroupType.linkedView };
      const coords = new fabric.Point(mouseEvent.offsetX, mouseEvent.offsetY);
      const args = {
        name: CANVAS_CALLBACK_NAME.displayTooltipCallBack,
        type: 'notify',
        data: {
          tooltipInfo: {
            object: target,
            display: true,
            coords,
          },
        },
      };
      subject.onMouseOver(mouseEvent, target);
      expect(CallbackInvoker.invoke as jest.Mock).toHaveBeenCalledWith(args);
    });

    it('should not invoke callback if mouse is over linkedView and run is progress', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.arrow }));
      const target = {
        specialType: DecorationSpecialTypes.linkDecoration,
        groupType: AnnotationGroupType.linkedView,
      };
      subject.onMouseOver(mouseEvent, target);
      expect(jest.spyOn(CallbackInvoker, 'invoke')).not.toHaveBeenCalled();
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
        subject.onMouseUp(mouseEvent);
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
        subject.onMouseUp(mouseEvent);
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
