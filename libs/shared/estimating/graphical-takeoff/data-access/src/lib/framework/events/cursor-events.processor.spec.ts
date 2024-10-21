import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  CANVAS_CALLBACK_NAME,
  DecorationSpecialTypes,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { using } from 'jasmine-test-cases';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import { MOUSE_EVENT_BUTTON, REVIEW_COLOR } from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import { ContextInfo, ContextProcessor } from './context.processor';
import { CursorEventsProcessor } from './cursor-events.processor';

describe('CursorEventsProcessor', () => {
  let subject: CursorEventsProcessor;

  let contextProcessor: ContextProcessor;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  let mouseEvent: MouseEvent;
  let windowEvent: MouseEvent;
  let target;

  beforeEach(() => {
    contextProcessor = MockService(ContextProcessor);
    spyOnAllFunctions(contextProcessor);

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

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    CallbackInvoker.invoke = () => {};

    spyOn(CallbackInvoker, 'invoke');

    subject = TestBed.configureTestingModule({
      providers: [
        { provide: ContextProcessor, useValue: contextProcessor },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
      ],
    }).inject(CursorEventsProcessor);
  });

  describe('onContextMenu', () => {
    it('should build and return context info', () => {
      const contextInfo = {
        activeRun: true,
      } as ContextInfo;
      (contextProcessor.buildContextInfo as jasmine.Spy).and.returnValue(contextInfo);

      const result = subject.onContextMenu(mouseEvent);

      expect(contextProcessor.buildContextInfo).toHaveBeenCalled();
      const pointer = (contextProcessor.buildContextInfo as jasmine.Spy).calls.mostRecent().args[0];
      expect(pointer.x).toBe(444);
      expect(pointer.y).toBe(555);

      expect(result).toBe(contextInfo);
    });

    it('should set the canvasClickPoint to be the ActiveCanvas pointer', () => {
      (contextProcessor.buildContextInfo as jasmine.Spy).and.returnValue({});

      const result = subject.onContextMenu(mouseEvent);

      expect((ActiveCanvas.canvas.getPointer as jasmine.Spy).calls.argsFor(0)).toEqual([mouseEvent]);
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

      expect(CallbackInvoker.invoke as jasmine.Spy).not.toHaveBeenCalled();
    });

    using
      .cases(
        [MOUSE_EVENT_BUTTON.middle],
        [MOUSE_EVENT_BUTTON.right],
        [MOUSE_EVENT_BUTTON.fourth],
        [MOUSE_EVENT_BUTTON.fifth]
      )
      .it('should not invoke CallbackInvoker for other mouse events than mouse button left', (mouseButton) => {
        mouseEvent = {
          button: mouseButton,
        } as MouseEvent;

        const target: any = {
          selected: true,
          counted: false,
          set() {},
        };

        subject.onMouseDown(mouseEvent, target);

        expect(CallbackInvoker.invoke as jasmine.Spy).not.toHaveBeenCalled();
      });

    it('should not invoke CallbackInvoker if annotation is counted', () => {
      mouseEvent = {
        button: MOUSE_EVENT_BUTTON.left,
      } as MouseEvent;

      const target: any = {
        counted: true,
      };

      subject.onMouseDown(mouseEvent, target);

      expect(CallbackInvoker.invoke as jasmine.Spy).not.toHaveBeenCalled();
    });

    using.cases([null], [undefined]).it('should not invoke CallbackInvoker without annotation', (target) => {
      mouseEvent = {
        button: MOUSE_EVENT_BUTTON.left,
      } as MouseEvent;

      subject.onMouseDown(mouseEvent, target);

      expect(CallbackInvoker.invoke as jasmine.Spy).not.toHaveBeenCalled();
    });

    using
      .cases([false], [true])
      .it('should invoke updateAnnotationReviewCallback with select status changed', (selected) => {
        mouseEvent = {
          button: MOUSE_EVENT_BUTTON.left,
        } as MouseEvent;

        const target: any = {
          selected: selected,
          groupType: MiscFabricGroupType.reviewCircle,
          set() {},
        };

        subject.onMouseDown(mouseEvent, target);

        target.selected = !selected;
        const args = {
          name: CANVAS_CALLBACK_NAME.updateAnnotationReviewCallback,
          type: 'notify',
          data: { target },
        };
        expect(CallbackInvoker.invoke as jasmine.Spy).toHaveBeenCalledWith(args);
      });

    using.cases([false], [true]).it('should set base fill color consistent with selected status', (selected) => {
      mouseEvent = {
        button: MOUSE_EVENT_BUTTON.left,
      } as MouseEvent;

      const target: any = {
        selected: selected,
        groupType: MiscFabricGroupType.reviewCircle,
        set: jasmine.createSpy('set'),
      };

      subject.onMouseDown(mouseEvent, target);

      expect(target.set).toHaveBeenCalledWith(
        selected === true ? { baseFill: REVIEW_COLOR.fillRed } : { baseFill: REVIEW_COLOR.fillGreen }
      );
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
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(signal(undefined));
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
      expect(CallbackInvoker.invoke as jasmine.Spy).toHaveBeenCalledWith(args);
    });

    it('should not invoke callback if mouse is over linkedView and run is progress', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(
        signal({ name: AnnotationGroupType.arrow })
      );
      const target = {
        specialType: DecorationSpecialTypes.linkDecoration,
        groupType: AnnotationGroupType.linkedView,
      };
      subject.onMouseOver(mouseEvent, target);
      expect(CallbackInvoker.invoke as jasmine.Spy).not.toHaveBeenCalled();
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
      spyOnProperty(window, 'event').and.returnValue(windowEvent);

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
      spyOnProperty(window, 'event').and.returnValue(windowEvent);

      (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake((e) => ({
        x: 3000 + e.offsetX,
        y: 4000 + e.offsetY,
      }));

      const result = subject.getLastCanvasPointer();
      expect(result.x).toBe(3344);
      expect(result.y).toBe(4455);

      expect((ActiveCanvas.canvas.getPointer as jasmine.Spy).calls.argsFor(0)).toEqual([windowEvent]);
      expect((ActiveCanvas.canvas.getPointer as jasmine.Spy).calls.argsFor(0)).not.toEqual([mouseEvent]);
    });
  });

  describe('getMostRecentPointer()', () => {
    it('should return fabric pointer from window.event if available', () => {
      spyOnProperty(window, 'event').and.returnValue(windowEvent);
      (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake((e) => ({
        x: 1000 + e.offsetX,
        y: 2000 + e.offsetY,
      }));

      const result = subject.getMostRecentPointer();
      expect(result.x).toBe(1344);
      expect(result.y).toBe(2455);

      expect((ActiveCanvas.canvas.getPointer as jasmine.Spy).calls.argsFor(0)).toEqual([windowEvent]);
      expect((ActiveCanvas.canvas.getPointer as jasmine.Spy).calls.argsFor(0)).not.toEqual([mouseEvent]);
    });
  });

  function it_shouldRegisterMostRecentMouseEvent(callback: Function) {
    it('should register most recent mouse event', () => {
      callback();

      subject.getMostRecentPointer();
      expect((ActiveCanvas.canvas.getPointer as jasmine.Spy).calls.argsFor(1)).toEqual([mouseEvent]);

      (ActiveCanvas.canvas.getPointer as jasmine.Spy).calls.reset();

      subject.getLastCanvasPointer();
      expect((ActiveCanvas.canvas.getPointer as jasmine.Spy).calls.argsFor(1)).toEqual([mouseEvent]);
    });
  }

  function shouldGetLastCanvasPointer(callback: Function) {
    (ActiveCanvas.canvas.getPointer as any).and.returnValues(null, { x: 56, y: 78 });

    callback();

    const lastPoint = subject.getLastCanvasPointer();

    expect((ActiveCanvas.canvas.getPointer as jasmine.Spy).calls.argsFor(1)).toEqual([mouseEvent]);
    expect(lastPoint.x).toBe(56);
    expect(lastPoint.y).toBe(78);

    expect(ActiveCanvas.canvas.getVpCenter).not.toHaveBeenCalled();
  }

  function shouldGetCenterCanvasPointer(callback: Function) {
    (ActiveCanvas.canvas.getVpCenter as jasmine.Spy).and.callFake(() => ({ x: 12, y: 34 }));

    callback();

    const canvasPointer = subject.getLastCanvasPointer();

    expect((ActiveCanvas.canvas.getPointer as jasmine.Spy).calls.argsFor(0)).toEqual([windowEvent]);
    expect(ActiveCanvas.canvas.getVpCenter).toHaveBeenCalled();
    expect(canvasPointer.x).toEqual(12);
    expect(canvasPointer.y).toEqual(34);
  }
});
