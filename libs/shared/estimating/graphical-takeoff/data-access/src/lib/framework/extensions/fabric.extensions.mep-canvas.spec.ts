import { TestBed } from '@angular/core/testing';
import { CanvasRenderSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { FabricObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { MepCanvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { FabricExtensionsMepCanvas, PositionSettings } from './fabric.extensions.mep-canvas';

describe('FabricExtensionsMepCanvas', function () {
  let stateService: StateService;
  let renderSettings$: BehaviorSubject<CanvasRenderSettings>;
  beforeEach(() => {
    renderSettings$ = new BehaviorSubject({
      useCaching: false,
      isSkip: false,
      isKeepCaching: false,
      cacheDuration: 500,
    });

    stateService = MockService(StateService);
    stateService.renderSettings$ = renderSettings$;

    const fabricExtensionsAnnotationCanvas = TestBed.configureTestingModule({
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
      ],
    }).inject(FabricExtensionsMepCanvas);
    fabricExtensionsAnnotationCanvas.initialize(true);
  });

  let spyResults;
  let spyTimeouts: Map<number, Function> & { flush?: Function };
  let spyAnimFrames: Map<number, Function> & { flush?: Function };
  beforeEach(function () {
    spyResults = {
      canvas: {
        callSuper: {
          ['_shouldClearSelection']: false,
        },
      },
      fabric: {
        util: {
          requestAnimFrame: 100,
        },
      },
      window: {
        setTimeout: 1000,
      },
    };

    spyTimeouts = new Map();
    spyTimeouts.flush = function () {
      spyTimeouts.forEach((func, id) => {
        // console.log('executing timeout ' + id);
        func();
      });
      spyTimeouts.clear();
    };
    spyAnimFrames = new Map();
    spyAnimFrames.flush = function () {
      spyAnimFrames.forEach((func, id) => {
        // console.log('executing anim frame ' + id);
        func();
      });
      spyAnimFrames.clear();
    };

    jest.spyOn(fabric.util, 'cancelAnimFrame').mockImplementation((animFrameId) => {
      spyAnimFrames.delete(animFrameId);
    });
    jest.spyOn(fabric.util, 'requestAnimFrame').mockImplementation((func) => {
      const id = ++spyResults.fabric.util.requestAnimFrame;
      spyAnimFrames.set(id, func);
      return id;
    });

    jest.spyOn(window, 'clearTimeout').mockImplementation((timeoutId) => {
      spyTimeouts.delete(timeoutId as number);
    });
    jest.spyOn(window, 'setTimeout').mockImplementation(((func) => {
      const id = ++spyResults.window.setTimeout;
      spyTimeouts.set(id, func);
      return id;
    }) as any);
  });

  let htmlCanvasElement: HTMLCanvasElement;
  let canvas: MepCanvas;
  beforeEach(function () {
    htmlCanvasElement = document.createElement('canvas');
    htmlCanvasElement.id = 'test-canvas-for-fabric';
    htmlCanvasElement.width = 321;
    htmlCanvasElement.height = 123;
    document.body.appendChild(htmlCanvasElement);

    canvas = new fabric.MepCanvas(htmlCanvasElement.id);
  });

  afterEach(function () {
    // clear DOM
    canvas?.dispose();

    htmlCanvasElement.remove();
  });

  describe('searchPossibleTarget()', function () {
    it('should be a function', function () {
      expect(typeof canvas.searchPossibleTarget).toBe('function');
    });
  });

  describe('requestRenderAll()', function () {
    describe('if rendering is NOT requested', function () {
      beforeEach(function () {
        canvas.isRendering = 0;
      });

      it('should NOT request render if cache update is requested', function () {
        canvas.isUpdatingRenderAllCache = 1;
        canvas.requestRenderAll();
        expect(fabric.util.requestAnimFrame).not.toHaveBeenCalled();
      });

      it('should request render if cache update is NOT requested', function () {
        canvas.isUpdatingRenderAllCache = 0;
        canvas.requestRenderAll();
        expect(fabric.util.requestAnimFrame).toHaveBeenCalled();
      });
    });

    it('should cancel if canvas is disposed', function () {
      jest.spyOn(canvas, 'cancelRequestedRender');
      canvas.dispose();

      canvas.requestRenderAll();

      expect(canvas.cancelRequestedRender).toHaveBeenCalled();

      // if canvas = null then we don't call again canvas.dispose() in afterEach(...)
      canvas = null;
    });
  });

  describe('cancelRequestedRender()', function () {
    describe('if rendering is requested', function () {
      beforeEach(function () {
        canvas.isRendering = 1;
        fabric.util.cancelAnimFrame = jest.fn().mockReset();
      });

      it('should NOT cancel render if cache update is requested', function () {
        canvas.isUpdatingRenderAllCache = 1;
        canvas.cancelRequestedRender();
        expect(fabric.util.cancelAnimFrame).not.toHaveBeenCalled();
      });

      it('should cancel render even if cache update is requested, but force is truthy', function () {
        canvas.isUpdatingRenderAllCache = 1;
        canvas.cancelRequestedRender(true);
        expect(fabric.util.cancelAnimFrame).toHaveBeenCalled();
      });

      it('should cancel render if cache update is NOT requested', function () {
        canvas.isUpdatingRenderAllCache = 0;
        canvas.cancelRequestedRender();
        expect(fabric.util.cancelAnimFrame).toHaveBeenCalled();
      });
    });
  });

  describe('clear()', function () {
    it('should remove objects from canvas', function () {
      const obj1 = new fabric.Circle() as FabricObject;
      canvas.add(obj1);
      const obj2 = new fabric.Line() as FabricObject;
      canvas.add(obj2);

      canvas.clear();

      expect(obj1.canvas).not.toBeDefined();
      expect(obj2.canvas).not.toBeDefined();
    });
  });

  describe('setCanvasPanZoom()', function () {
    it('should be a function', function () {
      expect(typeof canvas.setCanvasPanZoom).toBe('function');
    });

    it('should set viewport transport with given zoom and pan coords', function () {
      jest.spyOn(canvas, 'setViewportTransform');
      canvas.viewportTransform = [1, 0, 0, 1, 0, 0];

      canvas.setCanvasPanZoom(100, 200, 0.5);

      expect(jest.spyOn(canvas, 'setViewportTransform').mock.calls.length).toBe(1);
      expect(canvas.setViewportTransform).toHaveBeenCalledWith([0.5, 0, 0, 0.5, 100, 200]);
    });
  });

  describe('getCanvasPanZoom()', function () {
    it('should be a function', function () {
      expect(typeof canvas.getCanvasPanZoom).toBe('function');
    });

    it('should return viewport values', function () {
      canvas.viewportTransform = [0.5, 0, 0, 0.5, 100, 200];

      const result = canvas.getCanvasPanZoom();

      expect(result).toEqual({
        zoomValue: 0.5,
        absolutePanX: 100,
        absolutePanY: 200,
      });
    });
  });

  describe('setPosition()', function () {
    beforeEach(function () {
      jest.spyOn(canvas, 'requestRenderAll');
      jest.spyOn(canvas, 'setCanvasPanZoom');
    });

    it('should be a function', function () {
      expect(typeof canvas.setPosition).toBe('function');
    });

    it('should set canvas.positionSettings', function () {
      delete canvas.positionSettings;

      const requestSettings: PositionSettings = {
        scale: 3,
        x: 4,
        y: 5,
      };
      canvas.setPosition(requestSettings);

      expect(canvas.positionSettings).not.toBe(requestSettings);
      expect(canvas.positionSettings).toEqual({
        scale: requestSettings.scale,
        x: requestSettings.x,
        y: requestSettings.y,
      });
    });

    it('should request update of pan zoom and renderAll cache', function () {
      canvas.setPosition({} as PositionSettings);
      expect(canvas.setCanvasPanZoom).toHaveBeenCalledBefore(jest.spyOn(canvas, 'requestRenderAll'));
    });

    it('should request rendering all', function () {
      canvas.setPosition({} as PositionSettings);
      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('requestSetPosition()', function () {
    beforeEach(function () {
      jest.spyOn(canvas, 'requestUpdatePanZoomAndRenderAllCache');
      jest.spyOn(canvas, 'requestRenderAllFromCache');
      jest.spyOn(canvas, 'setPosition');
    });

    describe('if render caching is disabled', function () {
      beforeEach(function () {
        renderSettings$.next({ ...renderSettings$.value, useCaching: false });
      });

      it('should revert to using canvas.setPosition', function () {
        const settings = { scale: 1 } as PositionSettings;

        canvas.requestSetPosition(settings);

        expect(canvas.setPosition).toHaveBeenCalledWith(settings);
        expect(canvas.requestUpdatePanZoomAndRenderAllCache).not.toHaveBeenCalled();
        expect(canvas.requestRenderAllFromCache).not.toHaveBeenCalled();
      });
    });

    describe('if render caching is enabled', function () {
      beforeEach(function () {
        renderSettings$.next({ ...renderSettings$.value, useCaching: true });
      });

      it('should set canvas.positionSettings', function () {
        delete canvas.positionSettings;

        const requestSettings: PositionSettings = {
          scale: 3,
          x: 4,
          y: 5,
        };
        canvas.requestSetPosition(requestSettings);

        expect(canvas.positionSettings).not.toBe(requestSettings);
        expect(canvas.positionSettings).toEqual({
          scale: requestSettings.scale,
          x: requestSettings.x,
          y: requestSettings.y,
        });
      });

      it('should request update of pan zoom and renderAll cache', function () {
        canvas.requestSetPosition({} as PositionSettings);
        expect(canvas.requestUpdatePanZoomAndRenderAllCache).toHaveBeenCalled();
      });

      it('should request rendering of allCache', function () {
        canvas.requestSetPosition({} as PositionSettings);
        expect(canvas.requestRenderAllFromCache).toHaveBeenCalled();
      });
    });

    it('should be a function', function () {
      expect(typeof canvas.requestSetPosition).toBe('function');
    });
  });

  describe('renderAllFromCache()', function () {
    beforeEach(function () {
      jest.spyOn(canvas, 'buildAllCache');
      jest.spyOn(canvas.contextContainer, 'putImageData');

      canvas.positionSettings = {
        scale: 3,
        x: 4,
        y: 5,
      };
    });

    it('should be a function', function () {
      expect(typeof canvas.renderAllFromCache).toBe('function');
    });

    it('should build allCache if it does not exist', function () {
      delete canvas.allCache;
      canvas.renderAllFromCache();
      expect(canvas.buildAllCache).toHaveBeenCalled();
    });

    it('should build allCache if it is dirty', function () {
      canvas.allCache = { dirty: true } as any;
      canvas.renderAllFromCache();
      expect(canvas.buildAllCache).toHaveBeenCalled();
    });

    it('should NOT build cache if it exists and it is NOT dirty', function () {
      canvas.buildAllCache();
      canvas.buildAllCache = jest.fn().mockClear();

      canvas.renderAllFromCache();

      expect(canvas.buildAllCache).not.toHaveBeenCalled();
    });

    it('should clear before put', function () {
      jest.spyOn(canvas.contextContainer, 'clearRect');
      canvas.positionSettings.scale = 1; // only putting if scale===1 (zoom cache not implemented)

      canvas.renderAllFromCache();

      expect(canvas.contextContainer.clearRect).toHaveBeenCalledBefore(
        jest.spyOn(canvas.contextContainer, 'putImageData')
      );
      expect(jest.spyOn(canvas.contextContainer, 'clearRect').mock.calls.length).toBe(1);
      expect(canvas.contextContainer.clearRect).toHaveBeenCalledWith(
        0,
        0,
        Math.ceil(htmlCanvasElement.width / window.devicePixelRatio),
        Math.ceil(htmlCanvasElement.height / window.devicePixelRatio)
      );
    });

    it('should put imageData from cache', function () {
      canvas.positionSettings.scale = 1; // only putting if scale===1 (zoom cache not implemented)

      canvas.buildAllCache();
      canvas.positionSettings.x = 100;
      canvas.allCache.x = 10;
      canvas.positionSettings.y = 200;
      canvas.allCache.y = 25;

      canvas.renderAllFromCache();

      expect(canvas.contextContainer.putImageData).toHaveBeenCalledWith(
        canvas.allCache.imageData,
        90,
        175,
        0,
        0,
        Math.ceil(htmlCanvasElement.width / window.devicePixelRatio),
        Math.ceil(htmlCanvasElement.height / window.devicePixelRatio)
      );
    });

    it('should not put imageData if scale !== 1 (zoom cache not implemented)', function () {
      canvas.positionSettings.scale = 1.5;
      canvas.renderAllFromCache();
      expect(canvas.contextContainer.putImageData).not.toHaveBeenCalled();

      canvas.positionSettings.scale = 0.75;
      canvas.renderAllFromCache();
      expect(canvas.contextContainer.putImageData).not.toHaveBeenCalled();
    });
  });

  describe('buildAllCache()', function () {
    it('should be a function', function () {
      expect(typeof canvas.buildAllCache).toBe('function');
    });

    it('should build allCache if it does not exist', function () {
      jest.spyOn(canvas.contextContainer, 'getImageData').mockReturnValue('test-imageData' as any);
      jest.spyOn(canvas, 'getCanvasPanZoom').mockReturnValue({
        zoomValue: 1,
        absolutePanX: 2,
        absolutePanY: 3,
      });

      delete canvas.allCache;
      canvas.buildAllCache();

      expect(canvas.allCache).toEqual({
        dirty: false,
        imageData: 'test-imageData' as any,
        scale: 1,
        x: 2,
        y: 3,
      });
    });
  });

  describe('requestRenderAllFromCache()', function () {
    beforeEach(function () {
      jest.spyOn(canvas, 'clearContext');
      jest.spyOn(canvas, 'renderAllFromCache').mockReset();
    });

    it('should be a function', function () {
      expect(typeof canvas.requestRenderAllFromCache).toBe('function');
    });

    it('should only request animation frame if another render frame is not already requested', function () {
      fabric.util.requestAnimFrame = jest.fn().mockClear();
      canvas.isRendering = 1;
      canvas.requestRenderAllFromCache();
      expect(fabric.util.requestAnimFrame).not.toHaveBeenCalled();

      canvas.isRendering = 0;
      canvas.requestRenderAllFromCache();
      expect(fabric.util.requestAnimFrame).toHaveBeenCalled();
    });

    it('should remember requested animation frame', function () {
      canvas.requestRenderAllFromCache();

      expect(canvas.isRendering).toEqual(spyResults.fabric.util.requestAnimFrame);
    });

    describe('animation frame', function () {
      beforeEach(function () {
        canvas.positionSettings = {
          scale: 3,
          x: 4,
          y: 5,
        };
        canvas.requestRenderAllFromCache();
      });

      it('should reset remembered frame', function () {
        spyAnimFrames.flush();
        expect(canvas.isRendering).toBe(0);
      });

      it('should skip render and just clear context, if skipping rendering', function () {
        renderSettings$.next({ ...renderSettings$.value, isSkip: true });

        spyAnimFrames.flush();

        expect(canvas.clearContext).toHaveBeenCalledWith(canvas.contextContainer);
        expect(canvas.renderAllFromCache).not.toHaveBeenCalled();
      });

      it('should render all from cache, if NOT skipping rendering', function () {
        renderSettings$.next({ ...renderSettings$.value, isSkip: false });

        spyAnimFrames.flush();

        expect(canvas.renderAllFromCache).toHaveBeenCalled();
      });
    });
  });

  describe('requestUpdatePanZoomAndRenderAllCache()', function () {
    beforeEach(function () {
      jest.spyOn(canvas, 'cancelRequestedRender');
      jest.spyOn(canvas, 'renderAll');
      jest.spyOn(canvas, 'setCanvasPanZoom');
    });

    it('should be a function', function () {
      expect(typeof canvas.requestUpdatePanZoomAndRenderAllCache).toBe('function');
    });

    describe('if timeout is pending', function () {
      beforeEach(function () {
        canvas.isUpdatingRenderAllCache = 7;
      });

      it('should skip target find', function () {
        canvas.skipTargetFind = false;
        canvas.requestUpdatePanZoomAndRenderAllCache();
        expect(canvas.skipTargetFind).toBe(true);

        canvas.skipTargetFind = true;
        canvas.requestUpdatePanZoomAndRenderAllCache();
        expect(canvas.skipTargetFind).toBe(true);
      });

      it('should do nothing, if "renderKeepCaching" is falsy', function () {
        jest.spyOn(window, 'setTimeout').mockClear();
        renderSettings$.next({ ...renderSettings$.value, isKeepCaching: false });

        canvas.requestUpdatePanZoomAndRenderAllCache();

        expect(window.clearTimeout).not.toHaveBeenCalled();
        expect(window.setTimeout).not.toHaveBeenCalled();
      });

      it('should clear pending timeout and set new timeout, if "renderKeepCaching" is truthy', function () {
        renderSettings$.next({ ...renderSettings$.value, isKeepCaching: true });

        canvas.requestUpdatePanZoomAndRenderAllCache();

        expect(window.clearTimeout).toHaveBeenCalledWith(7 as any);
        expect(window.setTimeout).toHaveBeenCalled();
      });
    });

    describe('if timeout is NOT pending', function () {
      beforeEach(function () {
        canvas.isUpdatingRenderAllCache = 0;
      });

      it('should set timeout of "renderCacheMs" ms if in renderSettings', function () {
        renderSettings$.next({ ...renderSettings$.value, cacheDuration: 750 });

        canvas.requestUpdatePanZoomAndRenderAllCache();

        expect(window.setTimeout).toHaveBeenCalled();
        const timeoutMs = jest.spyOn(window, 'setTimeout').mock.lastCall[1];
        expect(timeoutMs).toBe(750);
      });

      const defaultTimeoutMs = 500;
      it(`should set default timeout of ${defaultTimeoutMs} if not in renderSettings`, function () {
        renderSettings$.next({ ...renderSettings$.value, cacheDuration: undefined });

        canvas.requestUpdatePanZoomAndRenderAllCache();

        expect(window.setTimeout).toHaveBeenCalled();
        const timeoutMs = jest.spyOn(window, 'setTimeout').mock.lastCall[1];
        expect(timeoutMs).toBe(defaultTimeoutMs);
      });
    });

    describe('timeout handler', function () {
      beforeEach(function () {
        canvas.requestUpdatePanZoomAndRenderAllCache();
      });

      it('should force cancel pending animation frames', function () {
        spyTimeouts.flush();

        expect(canvas.cancelRequestedRender).toHaveBeenCalledWith(true);
      });

      it('should set cache as dirty if it exists', function () {
        canvas.allCache = { dirty: false } as any;
        spyTimeouts.flush();
        expect(canvas.allCache.dirty).toBe(true);
      });

      it('should request "isRendering" animation frame', function () {
        spyTimeouts.flush();

        expect(fabric.util.requestAnimFrame).toHaveBeenCalled();
        expect(canvas.isRendering).toBe(spyResults.fabric.util.requestAnimFrame - 1);
      });

      describe('animation frame', function () {
        beforeEach(function () {
          spyTimeouts.flush();

          canvas.positionSettings = {
            scale: 3,
            x: 4,
            y: 5,
          };
        });

        it('should reset remembered frame and timeout', function () {
          spyAnimFrames.flush();

          expect(canvas.isRendering).toBe(0);
          expect(canvas.isUpdatingRenderAllCache).toBe(0);
        });

        it('should set canvas pan zoom and render all', function () {
          canvas.positionSettings.x = 111;
          canvas.positionSettings.y = 222;
          canvas.positionSettings.scale = 333;

          spyAnimFrames.flush();

          expect(canvas.setCanvasPanZoom).toHaveBeenCalledBefore(jest.spyOn(canvas, 'renderAll'));
          expect(canvas.setCanvasPanZoom).toHaveBeenCalledWith(
            // canvas.positionSettings
            111,
            222,
            333
          );
        });

        [true, false].forEach((initial_skipTargetFind) =>
          describe(`should reset initial skipTargetFind (to ${initial_skipTargetFind})`, function () {
            beforeEach(function () {
              // reset stuff
              spyTimeouts.flush();
              spyAnimFrames.flush();
              delete canvas._skipTargetFind;

              canvas.skipTargetFind = initial_skipTargetFind;
            });

            [true, false].forEach((renderKeepCaching) =>
              describe(`if renderKeepCaching is ${renderKeepCaching}`, function () {
                beforeEach(function () {
                  renderSettings$.next({ ...renderSettings$.value, isKeepCaching: renderKeepCaching });
                });

                it('happy', function () {
                  canvas.requestUpdatePanZoomAndRenderAllCache();
                  expect(canvas.skipTargetFind).toBe(true);

                  spyTimeouts.flush();
                  expect(canvas.skipTargetFind).toBe(true);

                  spyAnimFrames.flush();
                  expect(canvas.skipTargetFind).toBe(initial_skipTargetFind);
                });

                it('if timeout is requested between timeout and anim frame executions', function () {
                  // for scenario see attached recording #128 of MEPLE-4782

                  canvas.requestUpdatePanZoomAndRenderAllCache();
                  expect(canvas.skipTargetFind).toBe(true);

                  spyTimeouts.flush();
                  expect(canvas.skipTargetFind).toBe(true);

                  canvas.requestUpdatePanZoomAndRenderAllCache();
                  expect(canvas.skipTargetFind).toBe(true);

                  spyAnimFrames.flush();
                  expect(canvas.skipTargetFind).toBe(initial_skipTargetFind);

                  spyTimeouts.flush();
                  expect(canvas.skipTargetFind).toBe(initial_skipTargetFind);

                  spyAnimFrames.flush();
                  expect(canvas.skipTargetFind).toBe(initial_skipTargetFind);
                });

                it('if render animation frame is cancelled between timeout and anim frame executions', function () {
                  canvas.requestUpdatePanZoomAndRenderAllCache();
                  expect(canvas.skipTargetFind).toBe(true);

                  spyTimeouts.flush();
                  expect(canvas.skipTargetFind).toBe(true);

                  fabric.util.cancelAnimFrame(canvas.isRendering);
                  expect(canvas.skipTargetFind).toBe(true);

                  spyAnimFrames.flush();
                  expect(canvas.skipTargetFind).toBe(initial_skipTargetFind);

                  spyTimeouts.flush();
                  expect(canvas.skipTargetFind).toBe(initial_skipTargetFind);

                  spyAnimFrames.flush();
                  expect(canvas.skipTargetFind).toBe(initial_skipTargetFind);
                });
              })
            );
          })
        );
      });
    });
  });

  describe('_shouldClearSelection', function () {
    let arg_e;
    let arg_target;
    beforeEach(function () {
      arg_e = new MouseEvent('test');
      arg_target = { tar: 'get' };

      jest.spyOn(canvas, 'callSuper').mockImplementation((funcName) => spyResults.canvas.callSuper[funcName]);
      jest.spyOn(canvas, '_isSelectionKeyPressed').mockImplementation(() => spyResults.canvas._isSelectionKeyPressed);
    });

    it('should NOT clear selection if selection key is pressed', function () {
      spyResults.canvas._isSelectionKeyPressed = true;

      const result = canvas._shouldClearSelection(arg_e, arg_target);

      expect(result).toBe(false);
      expect(canvas._isSelectionKeyPressed).toHaveBeenCalledWith(arg_e);
    });

    [true, false].forEach((superValue) =>
      it(`should return super (${superValue}) if selection key is NOT pressed`, function () {
        spyResults.canvas._isSelectionKeyPressed = false;
        spyResults.canvas.callSuper['_shouldClearSelection'] = superValue;

        const result = canvas._shouldClearSelection(arg_e, arg_target);

        expect(result).toBe(superValue);
        expect(canvas._isSelectionKeyPressed).toHaveBeenCalledWith(arg_e);
        expect(canvas.callSuper).toHaveBeenCalledWith('_shouldClearSelection', arg_e, arg_target);
      })
    );
  });

  describe('disableGroupSelector', () => {
    it('should be a function', () => {
      expect(typeof canvas.cancelSelection).toBe('function');
    });

    it('should set _groupSelector to null', () => {
      canvas.cancelSelection();

      expect(canvas['_groupSelector']).toBeNull();
    });
  });
});
