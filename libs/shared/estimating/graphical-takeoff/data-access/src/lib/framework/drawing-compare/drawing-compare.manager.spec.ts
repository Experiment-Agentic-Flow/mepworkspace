import { TestBed } from '@angular/core/testing';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import ActiveCanvas from '../+state/active-canvas';
import { DrawingCompareProcessor } from '../core/drawing-compare.processor';
import { KeyboardEventsHandler } from '../events/keyboard-events.handler';
import { ManualAlignKeyboardEventsHandler } from '../events/manual-align-keyboard-events.handler';
import { DrawingCompareManager } from './drawing-compare.manager';

describe('DrawingCompareManager', () => {
  let manager: DrawingCompareManager;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let drawingCompareProcessor: DrawingCompareProcessor;
  let keyboardEventsHandler: KeyboardEventsHandler;
  let manualAlignKeyboardEventsHandler: ManualAlignKeyboardEventsHandler;

  beforeEach(() => {
    jest.restoreAllMocks();

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      loadedDrawingId$: of('drawing-id-1'),
      whenCanvasManagerIsInitialized: jest.fn(),
      calculateCanvasViewPort: jest.fn(),
    });

    drawingCompareProcessor = MockService(DrawingCompareProcessor, {
      getManualAlignImage: jest.fn(),
    });

    keyboardEventsHandler = MockService(KeyboardEventsHandler, {
      toggleListeningToKeyboardEvents: jest.fn(),
    });

    manualAlignKeyboardEventsHandler = MockService(ManualAlignKeyboardEventsHandler, {
      bind: jest.fn(),
      unbind: jest.fn(),
    });

    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    (ActiveCanvas.canvas as any).off = jest.fn().mockName('canvas.off');
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    jest.spyOn(ActiveCanvas, 'fitToViewport').mockImplementation();
    jest.spyOn(ActiveCanvas, 'zoomToPoint').mockImplementation();
    jest.spyOn(ActiveCanvas, 'relativePan').mockImplementation();
    jest.spyOn(ActiveCanvas, 'fitImageToViewport').mockImplementation();
    jest.spyOn(ActiveCanvas, 'requestRenderAll').mockImplementation();
    jest.spyOn(ActiveCanvas, 'setCanvasBackgroundColor').mockResolvedValue(true);
    jest.spyOn(ActiveCanvas, 'applyColorToImage').mockImplementation();
    jest.spyOn(ActiveCanvas, 'removeImageColorFilters').mockImplementation();
    jest.spyOn(ActiveCanvas, 'setOverlayImageAsync').mockResolvedValue(undefined);
    jest.spyOn(ActiveCanvas, 'applyOverlayImageOptions').mockImplementation();
    jest.spyOn(ActiveCanvas, 'setCanvasTextureSize').mockImplementation();
    jest.spyOn(ActiveCanvas, 'invertTransformMatrix').mockReturnValue(null);

    TestBed.configureTestingModule({
      providers: [
        DrawingCompareManager,
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: DrawingCompareProcessor, useValue: drawingCompareProcessor },
        { provide: KeyboardEventsHandler, useValue: keyboardEventsHandler },
        { provide: ManualAlignKeyboardEventsHandler, useValue: manualAlignKeyboardEventsHandler },
      ],
    });

    manager = TestBed.inject(DrawingCompareManager);
  });

  // ---------------------------------------------------------------------------
  // activeOverlayColor$
  // ---------------------------------------------------------------------------

  describe('activeOverlayColor$', () => {
    it('should emit null initially', (done) => {
      manager.activeOverlayColor$.subscribe((v) => {
        expect(v).toBeNull();
        done();
      });
    });

    it('should emit the color set via setActiveOverlayColor', (done) => {
      manager.setActiveOverlayColor('#ff0000');
      manager.activeOverlayColor$.subscribe((v) => {
        expect(v).toBe('#ff0000');
        done();
      });
    });

    it('should emit null when setActiveOverlayColor is called with null', (done) => {
      manager.setActiveOverlayColor('#ff0000');
      manager.setActiveOverlayColor(null);
      manager.activeOverlayColor$.subscribe((v) => {
        expect(v).toBeNull();
        done();
      });
    });

    it('should emit a falsy value when setActiveOverlayColor is called with undefined', (done) => {
      manager.setActiveOverlayColor('#ff0000');
      manager.setActiveOverlayColor(undefined);
      manager.activeOverlayColor$.subscribe((v) => {
        expect(v).toBeFalsy();
        done();
      });
    });
  });

  // ---------------------------------------------------------------------------
  // manualAlignTransform$
  // ---------------------------------------------------------------------------

  describe('manualAlignTransform$', () => {
    it('should emit null initially', (done) => {
      manager.manualAlignTransform$.subscribe((v) => {
        expect(v).toBeNull();
        done();
      });
    });

    it('should emit a value after setManualAlignTransform is called', (done) => {
      const transform = { offsetX: 10, offsetY: 20, rotation: 45, width: 100, height: 200 };
      manager.setManualAlignTransform(transform);
      manager.manualAlignTransform$.subscribe((v) => {
        expect(v).toEqual(transform);
        done();
      });
    });

    it('should emit null when setManualAlignTransform is called with null', (done) => {
      manager.setManualAlignTransform({ offsetX: 1, offsetY: 2, rotation: 0, width: 50, height: 50 });
      manager.setManualAlignTransform(null);
      manager.manualAlignTransform$.subscribe((v) => {
        expect(v).toBeNull();
        done();
      });
    });
  });

  // ---------------------------------------------------------------------------
  // backgroundFilterFunc$
  // ---------------------------------------------------------------------------

  describe('backgroundFilterFunc$', () => {
    it('should emit a function that removes filters and applies color when an overlay color is set', (done) => {
      const mockImage = {} as fabric.Image;
      manager.setActiveOverlayColor('#abcdef');
      manager.backgroundFilterFunc$.subscribe((fn) => {
        fn(mockImage);
        expect(ActiveCanvas.removeImageColorFilters).toHaveBeenCalledWith(mockImage);
        expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(mockImage, '#abcdef');
        done();
      });
    });

    it('should emit a function that only removes filters when no overlay color is set', (done) => {
      manager.setActiveOverlayColor(null);
      manager.backgroundFilterFunc$.subscribe((fn) => {
        const mockImage = {} as fabric.Image;
        fn(mockImage);
        expect(ActiveCanvas.removeImageColorFilters).toHaveBeenCalledWith(mockImage);
        expect(ActiveCanvas.applyColorToImage).not.toHaveBeenCalled();
        done();
      });
    });
  });

  // ---------------------------------------------------------------------------
  // setCanvasBackgroundColor
  // ---------------------------------------------------------------------------

  describe('setCanvasBackgroundColor()', () => {
    it('should delegate to ActiveCanvas.setCanvasBackgroundColor with the given color', async () => {
      (sharedGraphicalTakeoffFacade.whenCanvasManagerIsInitialized as jest.Mock).mockImplementation((callback) => {
        callback();
      });

      await manager.setCanvasBackgroundColor('#111111');

      expect(ActiveCanvas.setCanvasBackgroundColor).toHaveBeenCalledWith('#111111');
    });
  });

  // ---------------------------------------------------------------------------
  // fitAndCenterImage
  // ---------------------------------------------------------------------------

  describe('fitAndCenterImage()', () => {
    it('should call ActiveCanvas.fitToViewport', () => {
      manager.fitAndCenterImage();
      expect(ActiveCanvas.fitToViewport).toHaveBeenCalled();
    });
  });

  // ---------------------------------------------------------------------------
  // adjustViewportForPanel
  // ---------------------------------------------------------------------------

  describe('adjustViewportForPanel()', () => {
    it('should do nothing when backgroundCanvas is null/undefined', () => {
      (ActiveCanvas as any).backgroundCanvas = null;
      manager.adjustViewportForPanel(300);
      expect(ActiveCanvas.zoomToPoint).not.toHaveBeenCalled();
      expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();
    });

    it('should zoom to center using current zoom multiplied by the default factor (0.80)', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jest.Mock).mockReturnValue(2.0);
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(1000);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(800);

      manager.adjustViewportForPanel(300);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(500, 400), 1.6);
      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(150, 0));
    });

    it('should zoom using a custom zoomFactor when provided', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jest.Mock).mockReturnValue(1.0);
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(800);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(600);

      manager.adjustViewportForPanel(200, 0.5);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(400, 300), 0.5);
      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(100, 0));
    });

    it('should pan by half the panelWidth horizontally and 0 vertically', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jest.Mock).mockReturnValue(1.0);
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(1200);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(900);

      manager.adjustViewportForPanel(400);

      const panCall = (ActiveCanvas.relativePan as jest.Mock).mock.calls[0][0];
      expect(panCall.x).toBe(200);
      expect(panCall.y).toBe(0);
    });
  });

  // ---------------------------------------------------------------------------
  // normalizeManualAlignRotation
  // ---------------------------------------------------------------------------

  describe('normalizeManualAlignRotation()', () => {
    it('should return rotation modulo 360', () => {
      expect(manager.normalizeManualAlignRotation(400)).toBe(40);
    });

    it('should return 0 for a multiple of 360', () => {
      expect(manager.normalizeManualAlignRotation(360)).toBe(0);
    });

    it('should convert -0 to 0', () => {
      expect(manager.normalizeManualAlignRotation(-360)).toBe(0);
    });

    it('should preserve negative rotations that are not -0', () => {
      expect(manager.normalizeManualAlignRotation(-90)).toBe(-90);
    });

    it('should round to the nearest degree', () => {
      expect(manager.normalizeManualAlignRotation(90.6)).toBe(91);
    });
  });

  // ---------------------------------------------------------------------------
  // emitManualAlignTransform
  // ---------------------------------------------------------------------------

  describe('emitManualAlignTransform()', () => {
    it('should do nothing when manualAlignImage is null', () => {
      manager.manualAlignImage = null;
      const spy = jest.spyOn(manager, 'setManualAlignTransform');
      manager.emitManualAlignTransform();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should emit computed transform relative to canvas center', (done) => {
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(1000);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(800);

      manager.manualAlignImage = {
        left: 600,
        top: 450,
        angle: 45,
        width: 200,
        height: 100,
        scaleX: 2,
        scaleY: 3,
      } as unknown as fabric.Image;

      manager.emitManualAlignTransform();

      manager.manualAlignTransform$.subscribe((v) => {
        expect(v).toEqual({
          offsetX: 100, // 600 - 1000/2
          offsetY: 50, // 450 - 800/2
          rotation: 45,
          width: 400, // 200 * 2
          height: 300, // 100 * 3
        });
        done();
      });
    });

    it('should default scaleX/scaleY to 1 when undefined', (done) => {
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(0);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(0);

      manager.manualAlignImage = {
        left: 0,
        top: 0,
        angle: 0,
        width: 300,
        height: 150,
        scaleX: undefined,
        scaleY: undefined,
      } as unknown as fabric.Image;

      manager.emitManualAlignTransform();

      manager.manualAlignTransform$.subscribe((v) => {
        expect(v.width).toBe(300);
        expect(v.height).toBe(150);
        done();
      });
    });
  });

  // ---------------------------------------------------------------------------
  // bindManualAlignKeyboardEvents
  // ---------------------------------------------------------------------------

  describe('bindManualAlignKeyboardEvents()', () => {
    it('should bind the manual align keyboard handler and enable keyboard listening', () => {
      manager.bindManualAlignKeyboardEvents();
      expect(manualAlignKeyboardEventsHandler.bind).toHaveBeenCalled();
      expect(keyboardEventsHandler.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(true);
    });
  });

  // ---------------------------------------------------------------------------
  // bindManualAlignTransformEvents
  // ---------------------------------------------------------------------------

  describe('bindManualAlignTransformEvents()', () => {
    it('should register object:moving, object:rotating, and object:scaling handlers on the canvas', () => {
      manager.bindManualAlignTransformEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('object:moving', expect.any(Function));
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('object:rotating', expect.any(Function));
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('object:scaling', expect.any(Function));
    });

    it('should call emitManualAlignTransform when canvas fires object:moving', () => {
      jest.spyOn(manager, 'emitManualAlignTransform').mockImplementation();
      manager.bindManualAlignTransformEvents();
      (ActiveCanvas.canvas.fire as jest.Mock)('object:moving', {});
      expect(manager.emitManualAlignTransform).toHaveBeenCalled();
    });
  });

  // ---------------------------------------------------------------------------
  // removeManualAlignImage
  // ---------------------------------------------------------------------------

  describe('removeManualAlignImage()', () => {
    it('should unbind keyboard events and disable keyboard listening', () => {
      manager.removeManualAlignImage();
      expect(manualAlignKeyboardEventsHandler.unbind).toHaveBeenCalled();
      expect(keyboardEventsHandler.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(false);
    });

    it('should remove and dispose the image when one exists', () => {
      const mockImg = {
        dispose: jest.fn(),
      } as unknown as fabric.Image;
      manager.manualAlignImage = mockImg;
      manager.bindManualAlignTransformEvents();

      manager.removeManualAlignImage();

      expect(ActiveCanvas.canvas.off).toHaveBeenCalledWith('object:moving', expect.any(Function));
      expect(ActiveCanvas.canvas.off).toHaveBeenCalledWith('object:rotating', expect.any(Function));
      expect(ActiveCanvas.canvas.off).toHaveBeenCalledWith('object:scaling', expect.any(Function));
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(mockImg);
      expect(mockImg.dispose).toHaveBeenCalled();
      expect(manager.manualAlignImage).toBeNull();
    });

    it('should reset manualAlignInitialTransform and emit null transform', () => {
      manager.manualAlignInitialTransform = [1, 0, 0, 1, 10, 20];
      manager.removeManualAlignImage();
      expect(manager.manualAlignInitialTransform).toBeNull();
    });

    it('should clear the active overlay color', (done) => {
      manager.setActiveOverlayColor('#ff0000');
      manager.removeManualAlignImage();
      manager.activeOverlayColor$.subscribe((v) => {
        expect(v).toBeNull();
        done();
      });
    });

    it('should request canvas render after cleanup', () => {
      manager.removeManualAlignImage();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should not throw when manualAlignImage is null', () => {
      manager.manualAlignImage = null;
      expect(() => manager.removeManualAlignImage()).not.toThrow();
    });
  });

  // ---------------------------------------------------------------------------
  // setOverlayImage
  // ---------------------------------------------------------------------------

  describe('setOverlayImage()', () => {
    const buildOverlayCanvas = () => {
      const bgImg = { opacity: 1 } as fabric.Image;
      const overlayImg = { dispose: jest.fn() } as unknown as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = bgImg;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImg;
      return { bgImg, overlayImg };
    };

    it('should dispose the existing overlay image before loading a new one', async () => {
      const { overlayImg } = buildOverlayCanvas();

      await manager.setOverlayImage({
        overlayDrawingPath: '/path/to/revised.svg',
        invertOverlayMatrix: false,
      });

      expect((overlayImg as any).dispose).toHaveBeenCalled();
    });

    it('should call setOverlayImageAsync with the provided path', async () => {
      buildOverlayCanvas();

      await manager.setOverlayImage({
        overlayDrawingPath: '/path/to/revised.svg',
        invertOverlayMatrix: false,
      });

      expect(ActiveCanvas.setOverlayImageAsync).toHaveBeenCalledWith('/path/to/revised.svg', {
        crossOrigin: 'anonymous',
        globalCompositeOperation: 'multiply',
      });
    });

    it('should set the activeImage opacity to the provided activeOpacity', async () => {
      const { bgImg } = buildOverlayCanvas();

      await manager.setOverlayImage({
        overlayDrawingPath: '/path',
        invertOverlayMatrix: false,
        activeOpacity: 0.5,
      });

      expect(bgImg.opacity).toBe(0.5);
    });

    it('should default the activeImage opacity to 1.0 when not provided', async () => {
      const { bgImg } = buildOverlayCanvas();

      await manager.setOverlayImage({
        overlayDrawingPath: '/path',
        invertOverlayMatrix: false,
      });

      expect(bgImg.opacity).toBe(1.0);
    });

    it('should apply overlay image options with the provided overlayRotation', async () => {
      buildOverlayCanvas();

      await manager.setOverlayImage({
        overlayDrawingPath: '/path',
        invertOverlayMatrix: false,
        overlayRotation: 90,
        overlayColor: '#aaa',
        overlayOpacity: 0.7,
      });

      expect(ActiveCanvas.applyOverlayImageOptions).toHaveBeenCalledWith(undefined, 90, '#aaa', 0.7);
    });

    it('should default overlayOpacity to 1.0 and overlayRotation to 0 when not provided', async () => {
      buildOverlayCanvas();

      await manager.setOverlayImage({
        overlayDrawingPath: '/path',
        invertOverlayMatrix: false,
      });

      expect(ActiveCanvas.applyOverlayImageOptions).toHaveBeenCalledWith(undefined, 0, undefined, 1.0);
    });

    it('should invert the overlay matrix when invertOverlayMatrix is true', async () => {
      buildOverlayCanvas();
      const overlayMatrix: any = { a: 1, b: 0, c: 0, d: 1, tx: 10, ty: 20 };
      const invertedMatrix: any = { a: 1, b: 0, c: 0, d: 1, tx: -10, ty: -20 };
      (ActiveCanvas.invertTransformMatrix as jest.Mock).mockReturnValue(invertedMatrix);

      await manager.setOverlayImage({
        overlayDrawingPath: '/path',
        invertOverlayMatrix: true,
        overlayMatrix,
      });

      expect(ActiveCanvas.invertTransformMatrix).toHaveBeenCalledWith(overlayMatrix);
      expect(ActiveCanvas.applyOverlayImageOptions).toHaveBeenCalledWith(invertedMatrix, 0, undefined, 1.0);
    });

    it('should set the active overlay color from the activeColor option', (done) => {
      buildOverlayCanvas();

      manager
        .setOverlayImage({
          overlayDrawingPath: '/path',
          invertOverlayMatrix: false,
          activeColor: '#123456',
        })
        .then(() => {
          manager.activeOverlayColor$.subscribe((v) => {
            expect(v).toBe('#123456');
            done();
          });
        });
    });

    it('should call requestRenderAll after setup', async () => {
      buildOverlayCanvas();
      await manager.setOverlayImage({ overlayDrawingPath: '/path', invertOverlayMatrix: false });
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  // ---------------------------------------------------------------------------
  // removeOverlayImage
  // ---------------------------------------------------------------------------

  describe('removeOverlayImage()', () => {
    it('should dispose and remove the overlay image when present', () => {
      const overlayImg = { dispose: jest.fn() } as unknown as fabric.Image;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImg;

      manager.removeOverlayImage();

      expect((overlayImg as any).dispose).toHaveBeenCalled();
      expect(ActiveCanvas.backgroundCanvas.overlayImage).toBeNull();
    });

    it('should not throw when there is no overlay image', () => {
      ActiveCanvas.backgroundCanvas.overlayImage = null;
      expect(() => manager.removeOverlayImage()).not.toThrow();
    });

    it('should clear the active overlay color', (done) => {
      const overlayImg = { dispose: jest.fn() } as unknown as fabric.Image;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImg;
      manager.setActiveOverlayColor('#ff0000');

      manager.removeOverlayImage();

      manager.activeOverlayColor$.subscribe((v) => {
        expect(v).toBeNull();
        done();
      });
    });
    it('should reset background image opacity to default after removing overlay', () => {
      const overlayImg = { opacity: 0.5 } as unknown as fabric.Image;
      (ActiveCanvas.backgroundCanvas as any).backgroundImage = overlayImg;

      manager.removeOverlayImage();

      expect(overlayImg.opacity).toBe(1.0);
    });
  });

  // ---------------------------------------------------------------------------
  // setBackgroundImageColor
  // ---------------------------------------------------------------------------

  describe('setBackgroundImageColor()', () => {
    it('should delegate to setActiveOverlayColor', (done) => {
      manager.setBackgroundImageColor('#aabbcc');
      manager.activeOverlayColor$.subscribe((v) => {
        expect(v).toBe('#aabbcc');
        done();
      });
    });
  });

  // ---------------------------------------------------------------------------
  // setManualAlignImageDimensions
  // ---------------------------------------------------------------------------

  describe('setManualAlignImageDimensions()', () => {
    it('should do nothing when manualAlignImage is null', () => {
      manager.manualAlignImage = null;
      expect(() => manager.setManualAlignImageDimensions(100, 200)).not.toThrow();
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('should do nothing when image width is 0', () => {
      manager.manualAlignImage = {
        width: 0,
        height: 100,
        scaleX: 1,
        scaleY: 1,
        setCoords: jest.fn(),
      } as unknown as fabric.Image;
      manager.setManualAlignImageDimensions(50, 50);
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('should do nothing when image height is 0', () => {
      manager.manualAlignImage = {
        width: 100,
        height: 0,
        scaleX: 1,
        scaleY: 1,
        setCoords: jest.fn(),
      } as unknown as fabric.Image;
      manager.setManualAlignImageDimensions(50, 50);
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('should update scaleX and scaleY proportionally and call setCoords', () => {
      const img = { width: 200, height: 100, scaleX: 1, scaleY: 1, setCoords: jest.fn() } as unknown as fabric.Image;
      manager.manualAlignImage = img;
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(0);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(0);

      manager.setManualAlignImageDimensions(400, 50);

      expect(img.scaleX).toBe(2);
      expect(img.scaleY).toBe(0.5);
      expect(img.setCoords).toHaveBeenCalled();
    });

    it('should request canvas render and emit updated transform', () => {
      const img = {
        width: 100,
        height: 100,
        scaleX: 1,
        scaleY: 1,
        setCoords: jest.fn(),
        left: 0,
        top: 0,
        angle: 0,
      } as unknown as fabric.Image;
      manager.manualAlignImage = img;
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(0);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(0);

      manager.setManualAlignImageDimensions(200, 200);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  // ---------------------------------------------------------------------------
  // setManualAlignImageRotation
  // ---------------------------------------------------------------------------

  describe('setManualAlignImageRotation()', () => {
    it('should do nothing when manualAlignImage is null', () => {
      manager.manualAlignImage = null;
      expect(() => manager.setManualAlignImageRotation(45)).not.toThrow();
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('should set the normalized rotation angle and call setCoords', () => {
      const img = {
        angle: 0,
        setCoords: jest.fn(),
        left: 0,
        top: 0,
        width: 100,
        height: 100,
        scaleX: 1,
        scaleY: 1,
      } as unknown as fabric.Image;
      manager.manualAlignImage = img;
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(0);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(0);

      manager.setManualAlignImageRotation(450);

      expect(img.angle).toBe(90); // 450 % 360 = 90
      expect(img.setCoords).toHaveBeenCalled();
    });

    it('should request canvas render after rotation update', () => {
      const img = {
        angle: 0,
        setCoords: jest.fn(),
        left: 0,
        top: 0,
        width: 100,
        height: 100,
        scaleX: 1,
        scaleY: 1,
      } as unknown as fabric.Image;
      manager.manualAlignImage = img;
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(0);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(0);

      manager.setManualAlignImageRotation(30);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  // ---------------------------------------------------------------------------
  // computeManualAlignTransformMatrix
  // ---------------------------------------------------------------------------

  describe('computeManualAlignTransformMatrix()', () => {
    it('should return the identity matrix when manualAlignInitialTransform is null', () => {
      manager.manualAlignInitialTransform = null;
      expect(manager.computeManualAlignTransformMatrix()).toEqual({ a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 });
    });

    it('should return the identity matrix when manualAlignImage is null and no img argument is given', () => {
      manager.manualAlignInitialTransform = [1, 0, 0, 1, 10, 20];
      manager.manualAlignImage = null;
      expect(manager.computeManualAlignTransformMatrix()).toEqual({ a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 });
    });

    it('should return identity when initial equals current (no transform applied)', () => {
      const identity: [number, number, number, number, number, number] = [1, 0, 0, 1, 0, 0];
      manager.manualAlignInitialTransform = [...identity];

      const img = {
        calcTransformMatrix: jest.fn().mockReturnValue([...identity]),
      } as unknown as fabric.Image;

      const result = manager.computeManualAlignTransformMatrix(img);

      expect(result.a).toBeCloseTo(1);
      expect(result.b).toBeCloseTo(0);
      expect(result.c).toBeCloseTo(0);
      expect(result.d).toBeCloseTo(1);
      expect(result.tx).toBeCloseTo(0);
      expect(result.ty).toBeCloseTo(0);
    });

    it('should compute the delta transform when image was translated from initial position', () => {
      const initial: [number, number, number, number, number, number] = [1, 0, 0, 1, 10, 20];
      const current: [number, number, number, number, number, number] = [1, 0, 0, 1, 30, 50];
      manager.manualAlignInitialTransform = [...initial];

      const img = {
        calcTransformMatrix: jest.fn().mockReturnValue([...current]),
      } as unknown as fabric.Image;

      const result = manager.computeManualAlignTransformMatrix(img);

      // delta translation = current - initial = (20, 30)
      expect(result.tx).toBeCloseTo(20);
      expect(result.ty).toBeCloseTo(30);
    });

    it('should use manualAlignImage when no explicit img argument is passed', () => {
      const initial: [number, number, number, number, number, number] = [1, 0, 0, 1, 0, 0];
      const current: [number, number, number, number, number, number] = [1, 0, 0, 1, 5, 5];
      manager.manualAlignInitialTransform = [...initial];

      manager.manualAlignImage = {
        calcTransformMatrix: jest.fn().mockReturnValue([...current]),
      } as unknown as fabric.Image;

      const result = manager.computeManualAlignTransformMatrix();
      expect(result.tx).toBeCloseTo(5);
      expect(result.ty).toBeCloseTo(5);
    });
  });

  // ---------------------------------------------------------------------------
  // setManualAlignImageColor
  // ---------------------------------------------------------------------------

  describe('setManualAlignImageColor()', () => {
    it('should apply color and request canvas render when manualAlignImage is set', () => {
      const img = {} as fabric.Image;
      manager.manualAlignImage = img;

      manager.setManualAlignImageColor('#ff0000');

      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(img, '#ff0000');
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should do nothing when manualAlignImage is null', () => {
      manager.manualAlignImage = null;

      expect(() => manager.setManualAlignImageColor('#ff0000')).not.toThrow();
      expect(ActiveCanvas.applyColorToImage).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });
  });

  // ---------------------------------------------------------------------------
  // setOverlayImageColor
  // ---------------------------------------------------------------------------

  describe('setOverlayImageColor()', () => {
    it('should apply color and request render when an overlay image exists', () => {
      const overlayImg = {} as fabric.Image;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImg;

      manager.setOverlayImageColor('#00ff00');

      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(overlayImg, '#00ff00');
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should do nothing when there is no overlay image', () => {
      ActiveCanvas.backgroundCanvas.overlayImage = null;

      expect(() => manager.setOverlayImageColor('#00ff00')).not.toThrow();
      expect(ActiveCanvas.applyColorToImage).not.toHaveBeenCalled();
    });

    it('should do nothing when backgroundCanvas is null', () => {
      (ActiveCanvas as any).backgroundCanvas = null;

      expect(() => manager.setOverlayImageColor('#00ff00')).not.toThrow();
      expect(ActiveCanvas.applyColorToImage).not.toHaveBeenCalled();
    });
  });

  // ---------------------------------------------------------------------------
  // addManualAlignImageToCanvas
  // ---------------------------------------------------------------------------

  describe('addManualAlignImageToCanvas()', () => {
    const makeOverlayImage = () =>
      ({
        bringToFront: jest.fn(),
        setCoords: jest.fn(),
        calcTransformMatrix: jest.fn().mockReturnValue([1, 0, 0, 1, 0, 0]),
        width: 800,
        height: 600,
        left: 50,
        top: 50,
        angle: 0,
        scaleX: 1,
        scaleY: 1,
      }) as unknown as fabric.Image;

    beforeEach(() => {
      jest.spyOn(ActiveCanvas.canvas, 'setActiveObject').mockImplementation();
    });

    it('should add the overlay image to the canvas', async () => {
      const overlayImage = makeOverlayImage();
      const activeImage = { width: 600 } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = activeImage;
      (drawingCompareProcessor.getManualAlignImage as jest.Mock).mockResolvedValue(overlayImage);
      (sharedGraphicalTakeoffFacade as any).loadedDrawingId$ = of('drawing-id');

      await manager.addManualAlignImageToCanvas('/path/to/image.svg');

      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(overlayImage);
    });

    it('should set the canvas texture size including the active background image', async () => {
      const overlayImage = makeOverlayImage();
      const activeImage = { width: 600 } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = activeImage;
      (drawingCompareProcessor.getManualAlignImage as jest.Mock).mockResolvedValue(overlayImage);
      (sharedGraphicalTakeoffFacade as any).loadedDrawingId$ = of('drawing-id');

      await manager.addManualAlignImageToCanvas('/path/to/image.svg');

      expect(ActiveCanvas.setCanvasTextureSize).toHaveBeenCalledWith([activeImage, overlayImage]);
    });

    it('should set the canvas texture size with only the overlay image when there is no active image', async () => {
      const overlayImage = makeOverlayImage();
      ActiveCanvas.backgroundCanvas.backgroundImage = null;
      (drawingCompareProcessor.getManualAlignImage as jest.Mock).mockResolvedValue(overlayImage);
      (sharedGraphicalTakeoffFacade as any).loadedDrawingId$ = of('drawing-id');

      await manager.addManualAlignImageToCanvas('/path/to/image.svg');

      expect(ActiveCanvas.setCanvasTextureSize).toHaveBeenCalledWith([overlayImage]);
    });

    it('should apply color to the overlay image', async () => {
      const overlayImage = makeOverlayImage();
      ActiveCanvas.backgroundCanvas.backgroundImage = null;
      (drawingCompareProcessor.getManualAlignImage as jest.Mock).mockResolvedValue(overlayImage);
      (sharedGraphicalTakeoffFacade as any).loadedDrawingId$ = of('drawing-id');

      await manager.addManualAlignImageToCanvas('/path/to/image.svg', '#ff0000');

      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(overlayImage, '#ff0000');
    });

    it('should set the original image background color as active overlay color', async () => {
      const overlayImage = makeOverlayImage();
      ActiveCanvas.backgroundCanvas.backgroundImage = null;
      (drawingCompareProcessor.getManualAlignImage as jest.Mock).mockResolvedValue(overlayImage);
      (sharedGraphicalTakeoffFacade as any).loadedDrawingId$ = of('drawing-id');

      await manager.addManualAlignImageToCanvas('/img', '#0000ff', '#abcdef');

      manager.activeOverlayColor$.subscribe((c) => {
        expect(c).toBe('#abcdef');
      });
    });

    it('should fit overlay to viewport when overlay image is wider than active image', async () => {
      const overlayImage = { ...makeOverlayImage(), width: 1200 } as unknown as fabric.Image;
      const activeImage = { width: 600 } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = activeImage;
      (drawingCompareProcessor.getManualAlignImage as jest.Mock).mockResolvedValue(overlayImage);
      (sharedGraphicalTakeoffFacade as any).loadedDrawingId$ = of('drawing-id');

      await manager.addManualAlignImageToCanvas('/img');

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(overlayImage);
    });

    it('should fit active image to viewport when it is wider than the overlay image', async () => {
      const overlayImage = makeOverlayImage(); // width = 800
      const activeImage = { width: 1200 } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = activeImage;
      (drawingCompareProcessor.getManualAlignImage as jest.Mock).mockResolvedValue(overlayImage);
      (sharedGraphicalTakeoffFacade as any).loadedDrawingId$ = of('drawing-id');

      await manager.addManualAlignImageToCanvas('/img');

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(activeImage);
    });

    it('should fit overlay to viewport when there is no active image', async () => {
      const overlayImage = makeOverlayImage();
      ActiveCanvas.backgroundCanvas.backgroundImage = null;
      (drawingCompareProcessor.getManualAlignImage as jest.Mock).mockResolvedValue(overlayImage);
      (sharedGraphicalTakeoffFacade as any).loadedDrawingId$ = of('drawing-id');

      await manager.addManualAlignImageToCanvas('/img');

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(overlayImage);
    });

    it('should snapshot the initial transform matrix and store the image reference', async () => {
      const overlayImage = makeOverlayImage();
      const initialMatrix = [2, 0, 0, 2, 5, 10];
      (overlayImage.calcTransformMatrix as jest.Mock).mockReturnValue(initialMatrix);
      ActiveCanvas.backgroundCanvas.backgroundImage = null;
      (drawingCompareProcessor.getManualAlignImage as jest.Mock).mockResolvedValue(overlayImage);
      (sharedGraphicalTakeoffFacade as any).loadedDrawingId$ = of('drawing-id');

      await manager.addManualAlignImageToCanvas('/img');

      expect(manager.manualAlignInitialTransform).toEqual(initialMatrix);
      expect(manager.manualAlignImage).toBe(overlayImage);
    });

    it('should bind keyboard events and transform event listeners', async () => {
      const overlayImage = makeOverlayImage();
      ActiveCanvas.backgroundCanvas.backgroundImage = null;
      (drawingCompareProcessor.getManualAlignImage as jest.Mock).mockResolvedValue(overlayImage);
      (sharedGraphicalTakeoffFacade as any).loadedDrawingId$ = of('drawing-id');
      jest.spyOn(manager, 'bindManualAlignKeyboardEvents');
      jest.spyOn(manager, 'bindManualAlignTransformEvents');

      await manager.addManualAlignImageToCanvas('/img');

      expect(manager.bindManualAlignKeyboardEvents).toHaveBeenCalled();
      expect(manager.bindManualAlignTransformEvents).toHaveBeenCalled();
    });

    it('should call calculateCanvasViewPort on the facade', async () => {
      const overlayImage = makeOverlayImage();
      ActiveCanvas.backgroundCanvas.backgroundImage = null;
      (drawingCompareProcessor.getManualAlignImage as jest.Mock).mockResolvedValue(overlayImage);
      (sharedGraphicalTakeoffFacade as any).loadedDrawingId$ = of('drawing-id');

      await manager.addManualAlignImageToCanvas('/img');

      expect(sharedGraphicalTakeoffFacade.calculateCanvasViewPort).toHaveBeenCalled();
    });
  });
});
