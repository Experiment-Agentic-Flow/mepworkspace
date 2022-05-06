import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { ActiveCanvasService } from '../+state/active.canvas.service';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants, { MODES, MOUSE_EVENT_BUTTONS, REVIEW_COLOR } from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import { ContextInfo, ContextProcessor } from './context.processor';
import { CursorEventsProcessor } from './cursor-events.processor';
import { using } from 'jasmine-test-cases';
import ActiveRun from '../+state/active-run';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { DecorationSpecialTypes } from '../models/decoration-special-types';

describe('CursorEventsProcessor', () => {
  let subject: CursorEventsProcessor;

  let contextProcessor: ContextProcessor;
  let activeCanvasService: ActiveCanvasService;

  let mouseEvent: MouseEvent;
  let windowEvent: MouseEvent;
  let target;

  beforeEach(() => {
    contextProcessor = MockService(ContextProcessor);
    spyOnAllFunctions(contextProcessor);

    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);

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
    ActiveMode.mode.name = MODES.select;

    CallbackHandler.invoke = () => {};

    spyOn(CallbackHandler, 'invoke');

    subject = TestBed.configureTestingModule({
      providers: [
        {
          provide: ContextProcessor,
          useValue: contextProcessor,
        },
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

    it('should set the canvasClickPoint to be the ActiveCanas pointer', () => {
      (contextProcessor.buildContextInfo as jasmine.Spy).and.returnValue({});

      const result = subject.onContextMenu(mouseEvent);

      expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(mouseEvent);
      expect(result.canvasClickPoint).toEqual(ActiveCanvas.canvas.getPointer(mouseEvent));
    });

    it('should cancel pan if returning context info', fakeAsync(() => {
      (contextProcessor.buildContextInfo as jasmine.Spy).and.returnValue({});

      subject.onContextMenu(mouseEvent);

      expect(ActiveCanvas.canvas.fire).not.toHaveBeenCalledWith('pan:cancelled');
      tick();
      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith('pan:cancelled');
    }));

    it('should NOT cancel pan if NOT returning context info', fakeAsync(() => {
      (contextProcessor.buildContextInfo as jasmine.Spy).and.returnValue(null);

      subject.onContextMenu(mouseEvent);
      tick();

      expect(ActiveCanvas.canvas.fire).not.toHaveBeenCalledWith('pan:cancelled');
    }));

    it('should NOT return context info if run type is polygonWorkspace, or highlighterLine or areaAnnotation or connectedPolygon', fakeAsync(() => {
      const contextInfo = {
        activeRun: true,
        runType: 'polygonWorkspace'
      } as ContextInfo;
      (contextProcessor.buildContextInfo as jasmine.Spy).and.returnValue(contextInfo);
      mouseEvent = { ...mouseEvent, preventDefault() { } }
      const result = subject.onContextMenu(mouseEvent);
      tick();

      expect(contextProcessor.buildContextInfo).toHaveBeenCalled();
      expect(result).toBeUndefined();
    }));
  });

  describe('onMouseDown', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      subject.onMouseDown(mouseEvent, target);
    });

    it('should not invoke CallbackHandler if is not ReviewOnDrawingInProgress', () => {
      mouseEvent = {
        button: MOUSE_EVENT_BUTTONS.left,
      } as MouseEvent;

      const target: any = {
        selected: true,
        set() {},
      };

      const canvasService = TestBed.inject(ActiveCanvasService);
      spyOnProperty(canvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(false);
      subject.onMouseDown(mouseEvent, target);

      expect(CallbackHandler.invoke as jasmine.Spy).not.toHaveBeenCalled();
    });

    using
      .cases(
        [MOUSE_EVENT_BUTTONS.middle],
        [MOUSE_EVENT_BUTTONS.right],
        [MOUSE_EVENT_BUTTONS.fourth],
        [MOUSE_EVENT_BUTTONS.fifth]
      )
      .it('should not invoke CallbackHandler for other mouse events than mouse button left', (mouseButton) => {
        mouseEvent = {
          button: mouseButton,
        } as MouseEvent;

        const target: any = {
          selected: true,
          counted: false,
          set() {},
        };

        const canvasService = TestBed.inject(ActiveCanvasService);
        spyOnProperty(canvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(true);
        subject.onMouseDown(mouseEvent, target);

        expect(CallbackHandler.invoke as jasmine.Spy).not.toHaveBeenCalled();
      });

    it('should not invoke CallbackHandler if annotation is counted', () => {
      mouseEvent = {
        button: MOUSE_EVENT_BUTTONS.left,
      } as MouseEvent;

      const target: any = {
        counted: true,
      };

      const canvasService = TestBed.inject(ActiveCanvasService);
      spyOnProperty(canvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(false);
      subject.onMouseDown(mouseEvent, target);

      expect(CallbackHandler.invoke as jasmine.Spy).not.toHaveBeenCalled();
    });

    using.cases([null], [undefined]).it('should not invoke CallbackHandler without annotation', (target) => {
      mouseEvent = {
        button: MOUSE_EVENT_BUTTONS.left,
      } as MouseEvent;

      const canvasService = TestBed.inject(ActiveCanvasService);
      spyOnProperty(canvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(true);
      subject.onMouseDown(mouseEvent, target);

      expect(CallbackHandler.invoke as jasmine.Spy).not.toHaveBeenCalled();
    });

    using
      .cases([false], [true])
      .it('should invoke updateAnnotationReviewCallback with select status changed', (selected) => {
        mouseEvent = {
          button: MOUSE_EVENT_BUTTONS.left,
        } as MouseEvent;

        const target: any = {
          selected: selected,
          set() {},
        };

        const canvasService = TestBed.inject(ActiveCanvasService);
        spyOnProperty(canvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(true);
        subject.onMouseDown(mouseEvent, target);

        target.selected = !selected;
        const args = {
          name: Constants.CALLBACK.updateAnnotationReviewCallback,
          type: 'notify',
          data: { target },
        };
        expect(CallbackHandler.invoke as jasmine.Spy).toHaveBeenCalledWith(args);
      });

    using.cases([false], [true]).it('should set base fill color consistent with selected status', (selected) => {
      mouseEvent = {
        button: MOUSE_EVENT_BUTTONS.left,
      } as MouseEvent;

      const target: any = {
        selected: selected,
        set: jasmine.createSpy('set'),
      };

      const canvasService = TestBed.inject(ActiveCanvasService);
      spyOnProperty(canvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(true);
      subject.onMouseDown(mouseEvent, target);

      expect(target.set).toHaveBeenCalledWith(
        selected === true ? { baseFill: REVIEW_COLOR.red } : { baseFill: REVIEW_COLOR.green }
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
      ActiveRun.inProgress = false;
      const target = {specialType: DecorationSpecialTypes.linkDecoration, groupType: AnnotationsConstants.GROUP_TYPE.linkedView};
      const coords = new fabric.Point(mouseEvent.offsetX, mouseEvent.offsetY)
      const args = {
        name: Constants.CALLBACK.displayTooltipCallBack,
        type: 'notify',
        data: {
          tooltipInfo: {
            object: target,
            display: true,
            coords
          }
        },
      };
      subject.onMouseOver(mouseEvent, target);
      expect(CallbackHandler.invoke as jasmine.Spy).toHaveBeenCalledWith(args);
    });

    it('should not invoke callback if mouse is over linkedView and run is progress', () => {
      ActiveRun.inProgress = true;
      const target = {specialType: DecorationSpecialTypes.linkDecoration, groupType: AnnotationsConstants.GROUP_TYPE.linkedView};
      subject.onMouseOver(mouseEvent, target);
      expect(CallbackHandler.invoke as jasmine.Spy).not.toHaveBeenCalled();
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

      expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(windowEvent);
      expect(ActiveCanvas.canvas.getPointer).not.toHaveBeenCalledWith(mouseEvent);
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

      expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(windowEvent);
      expect(ActiveCanvas.canvas.getPointer).not.toHaveBeenCalledWith(mouseEvent);
    });
  });

  function it_shouldRegisterMostRecentMouseEvent(callback: Function) {
    it('should register most recent mouse event', () => {
      callback();

      subject.getMostRecentPointer();
      expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(mouseEvent);

      (ActiveCanvas.canvas.getPointer as jasmine.Spy).calls.reset();

      subject.getLastCanvasPointer();
      expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(mouseEvent);
    });
  }

  function shouldGetLastCanvasPointer(callback: Function) {
    (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.returnValues(null, { x: 56, y: 78 });

    callback();

    const lastPoint = subject.getLastCanvasPointer();

    expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(mouseEvent);
    expect(lastPoint.x).toBe(56);
    expect(lastPoint.y).toBe(78);

    expect(ActiveCanvas.canvas.getVpCenter).not.toHaveBeenCalled();
  }

  function shouldGetCenterCanvasPointer(callback: Function) {
    (ActiveCanvas.canvas.getVpCenter as jasmine.Spy).and.callFake(() => ({ x: 12, y: 34 }));

    callback();

    const canvasPointer = subject.getLastCanvasPointer();

    expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(windowEvent);
    expect(ActiveCanvas.canvas.getVpCenter).toHaveBeenCalled();
    expect(canvasPointer.x).toEqual(12);
    expect(canvasPointer.y).toEqual(34);
  }
});
