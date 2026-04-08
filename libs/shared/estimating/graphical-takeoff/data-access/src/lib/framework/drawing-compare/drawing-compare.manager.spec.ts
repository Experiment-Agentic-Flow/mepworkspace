import { BehaviorSubject } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { DrawingCompareProcessor } from '../core/drawing-compare.processor';
import { KeyboardEventsHandler } from '../events/keyboard-events.handler';
import { ManualAlignKeyboardEventsHandler } from '../events/manual-align-keyboard-events.handler';
import { DrawingCompareManager } from './drawing-compare.manager';

describe('DrawingCompareManager', () => {
  let manager: DrawingCompareManager;
  let drawingCompareProcessorMock: { getManualAlignImage: jest.Mock };
  let keyboardEventsHandlerMock: { toggleListeningToKeyboardEvents: jest.Mock };
  let manualAlignKeyboardEventsHandlerMock: { bind: jest.Mock; unbind: jest.Mock };
  let loadedDrawingId$: BehaviorSubject<string | null>;
  let facadeMock: {
    whenCanvasManagerIsInitialized: jest.Mock;
    calculateCanvasViewPort: jest.Mock;
    loadedDrawingId$: BehaviorSubject<string | null>;
  };

  let onHandlers: Record<string, () => void>;
  let manualAlignImage: any;

  beforeEach(() => {
    onHandlers = {};
    loadedDrawingId$ = new BehaviorSubject<string | null>('drawing-1');

    drawingCompareProcessorMock = {
      getManualAlignImage: jest.fn(),
    };

    keyboardEventsHandlerMock = {
      toggleListeningToKeyboardEvents: jest.fn(),
    };

    manualAlignKeyboardEventsHandlerMock = {
      bind: jest.fn(),
      unbind: jest.fn(),
    };

    facadeMock = {
      whenCanvasManagerIsInitialized: jest.fn(async (cb: () => Promise<void>) => cb()),
      calculateCanvasViewPort: jest.fn(),
      loadedDrawingId$,
    };

    manualAlignImage = {
      width: 200,
      height: 100,
      scaleX: 1,
      scaleY: 1,
      left: 250,
      top: 150,
      angle: 15,
      calcTransformMatrix: jest.fn(() => [1, 0, 0, 1, 10, 20]),
      bringToFront: jest.fn(),
      setCoords: jest.fn(),
      set: jest.fn(),
      dispose: jest.fn(),
    };

    ActiveCanvas.backgroundCanvas = {
      overlayImage: null,
      backgroundImage: null,
      getZoom: jest.fn(() => 2),
      getWidth: jest.fn(() => 1000),
      getHeight: jest.fn(() => 800),
      requestRenderAll: jest.fn(),
    } as any;

    ActiveCanvas.canvas = {
      add: jest.fn(),
      on: jest.fn((event: string, handler: () => void) => {
        onHandlers[event] = handler;
      }),
      off: jest.fn(),
      remove: jest.fn(),
      setActiveObject: jest.fn(),
      requestRenderAll: jest.fn(),
      controlsAboveOverlay: false,
    } as any;

    jest.spyOn(ActiveCanvas, 'setCanvasBackgroundColor').mockResolvedValue(true);
    jest.spyOn(ActiveCanvas, 'invertTransformMatrix').mockReturnValue({
      a: 9,
      b: 8,
      c: 7,
      d: 6,
      tx: 5,
      ty: 4,
    });
    jest.spyOn(ActiveCanvas, 'setOverlayImageAsync').mockResolvedValue(undefined);
    jest.spyOn(ActiveCanvas, 'setCanvasTextureSize').mockImplementation(jest.fn());
    jest.spyOn(ActiveCanvas, 'applyColorToImage').mockImplementation(jest.fn());
    jest.spyOn(ActiveCanvas, 'removeImageColorFilters').mockImplementation(jest.fn());
    jest.spyOn(ActiveCanvas, 'applyOverlayImageOptions').mockImplementation(jest.fn());
    jest.spyOn(ActiveCanvas, 'requestRenderAll').mockImplementation(jest.fn());
    jest.spyOn(ActiveCanvas, 'fitImageToViewport').mockImplementation(jest.fn());
    jest.spyOn(ActiveCanvas, 'fitToViewport').mockImplementation(jest.fn());
    jest.spyOn(ActiveCanvas, 'zoomToPoint').mockImplementation(jest.fn());
    jest.spyOn(ActiveCanvas, 'relativePan').mockImplementation(jest.fn());

    TestBed.configureTestingModule({
      providers: [
        DrawingCompareManager,
        { provide: DrawingCompareProcessor, useValue: drawingCompareProcessorMock },
        { provide: KeyboardEventsHandler, useValue: keyboardEventsHandlerMock },
        {
          provide: ManualAlignKeyboardEventsHandler,
          useValue: manualAlignKeyboardEventsHandlerMock,
        },
        { provide: SharedGraphicalTakeoffFacade, useValue: facadeMock },
      ],
    });

    manager = TestBed.inject(DrawingCompareManager);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should set canvas background color when canvas manager is initialized', async () => {
    await manager.setCanvasBackgroundColor('#111111');

    expect(facadeMock.whenCanvasManagerIsInitialized).toHaveBeenCalled();
    expect(ActiveCanvas.setCanvasBackgroundColor).toHaveBeenCalledWith('#111111');
  });

  it('should set overlay image with inverted matrix and colors', async () => {
    const disposedOverlay = { dispose: jest.fn() };
    const activeImage = { opacity: 0, width: 100, removeFilters: jest.fn() };
    const overlayImage = { width: 120 };

    (ActiveCanvas.backgroundCanvas as any).overlayImage = disposedOverlay;
    (ActiveCanvas.backgroundCanvas as any).backgroundImage = activeImage;
    (ActiveCanvas.setOverlayImageAsync as jest.Mock).mockImplementation(async () => {
      (ActiveCanvas.backgroundCanvas as any).overlayImage = overlayImage;
    });

    await manager.setOverlayImage({
      overlayDrawingPath: 'overlay.png',
      invertOverlayMatrix: true,
      overlayMatrix: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 },
      overlayColor: '#abcabc',
      activeColor: '#123456',
      overlayOpacity: 0.6,
      activeOpacity: 0.7,
      overlayRotation: 22,
    });

    expect(disposedOverlay.dispose).toHaveBeenCalled();
    expect(ActiveCanvas.invertTransformMatrix).toHaveBeenCalled();
    expect(ActiveCanvas.setOverlayImageAsync).toHaveBeenCalledWith('overlay.png', {
      crossOrigin: 'anonymous',
      globalCompositeOperation: 'multiply',
    });
    expect(activeImage.opacity).toBe(0.7);
    expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(activeImage, '#123456');
    expect(ActiveCanvas.setCanvasTextureSize).toHaveBeenCalledWith([activeImage, overlayImage]);
    expect(ActiveCanvas.applyOverlayImageOptions).toHaveBeenCalledWith(
      { a: 9, b: 8, c: 7, d: 6, tx: 5, ty: 4 },
      22,
      '#abcabc',
      0.6
    );
    expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
  });

  it('should clear active image filters when no active color is provided', async () => {
    const activeImage = { opacity: 0 };
    const overlayImage = { width: 50 };

    (ActiveCanvas.backgroundCanvas as any).backgroundImage = activeImage;
    (ActiveCanvas.setOverlayImageAsync as jest.Mock).mockImplementation(async () => {
      (ActiveCanvas.backgroundCanvas as any).overlayImage = overlayImage;
    });

    await manager.setOverlayImage({
      overlayDrawingPath: 'overlay.png',
      invertOverlayMatrix: false,
      overlayOpacity: undefined,
      activeOpacity: undefined,
    });

    expect(activeImage.opacity).toBe(1);
    expect(ActiveCanvas.removeImageColorFilters).toHaveBeenCalledWith(activeImage);
    expect(ActiveCanvas.applyOverlayImageOptions).toHaveBeenCalledWith(undefined, 0, undefined, 1);
  });

  it('should remove overlay image and active image filters', () => {
    const activeImage = {};
    const overlayImage = { dispose: jest.fn() };
    (ActiveCanvas.backgroundCanvas as any).overlayImage = overlayImage;
    (ActiveCanvas.backgroundCanvas as any).backgroundImage = activeImage;

    manager.removeOverlayImage();

    expect(overlayImage.dispose).toHaveBeenCalled();
    expect((ActiveCanvas.backgroundCanvas as any).overlayImage).toBeNull();
    expect(ActiveCanvas.removeImageColorFilters).toHaveBeenCalledWith(activeImage);
    expect((ActiveCanvas.backgroundCanvas as any).requestRenderAll).toHaveBeenCalled();
    expect((ActiveCanvas.canvas as any).requestRenderAll).toHaveBeenCalled();
  });

  it('should remove overlay image without throwing when only background canvas is initialized', () => {
    const activeImage = {};
    const overlayImage = { dispose: jest.fn() };
    (ActiveCanvas.backgroundCanvas as any).overlayImage = overlayImage;
    (ActiveCanvas.backgroundCanvas as any).backgroundImage = activeImage;
    (ActiveCanvas as any).canvas = undefined;
    (ActiveCanvas as any).foregroundCanvas = undefined;

    expect(() => manager.removeOverlayImage()).not.toThrow();
    expect((ActiveCanvas.backgroundCanvas as any).requestRenderAll).toHaveBeenCalled();
  });

  it('should set background image color when background image exists', () => {
    const backgroundImage = {};
    (ActiveCanvas.backgroundCanvas as any).backgroundImage = backgroundImage;

    manager.setBackgroundImageColor('#fefefe');

    expect(ActiveCanvas.removeImageColorFilters).toHaveBeenCalledWith(backgroundImage);
    expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(backgroundImage, '#fefefe');
    expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
  });

  it('should do nothing when setting background image color without an image', () => {
    (ActiveCanvas.backgroundCanvas as any).backgroundImage = null;

    manager.setBackgroundImageColor('#fefefe');

    expect(ActiveCanvas.applyColorToImage).not.toHaveBeenCalled();
    expect(ActiveCanvas.requestRenderAll).not.toHaveBeenCalled();
  });

  it('should add manual align image and apply both image colors', async () => {
    const activeImage = { width: 500, removeFilters: jest.fn() };
    (ActiveCanvas.backgroundCanvas as any).backgroundImage = activeImage;
    drawingCompareProcessorMock.getManualAlignImage.mockResolvedValue(manualAlignImage);

    const emitted: any[] = [];
    const sub = manager.manualAlignTransform$.subscribe((value) => {
      emitted.push(value);
    });

    await manager.addManualAlignImageToCanvas('image-path', '#222222', '#111111');

    expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(manualAlignImage);
    expect((ActiveCanvas.canvas as any).controlsAboveOverlay).toBe(true);
    expect(ActiveCanvas.setCanvasTextureSize).toHaveBeenCalledWith([activeImage, manualAlignImage]);
    expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(manualAlignImage, '#222222');
    expect(ActiveCanvas.removeImageColorFilters).toHaveBeenCalledWith(activeImage);
    expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(activeImage, '#111111');
    expect(manualAlignImage.bringToFront).toHaveBeenCalled();
    expect(manualAlignImage.setCoords).toHaveBeenCalled();
    expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(manualAlignImage);
    expect(manualAlignKeyboardEventsHandlerMock.bind).toHaveBeenCalled();
    expect(keyboardEventsHandlerMock.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(true);
    expect(facadeMock.calculateCanvasViewPort).toHaveBeenCalled();
    expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(activeImage);
    expect((ActiveCanvas.canvas as any).requestRenderAll).toHaveBeenCalled();

    expect(emitted.at(-1)).toEqual({
      offsetX: -250,
      offsetY: -250,
      rotation: 15,
      width: 200,
      height: 100,
    });

    onHandlers['object:moving']();
    expect(emitted.length).toBeGreaterThan(1);

    sub.unsubscribe();
  });

  it('should fit overlay image to viewport when there is no active image', async () => {
    loadedDrawingId$.next('drawing-2');
    (ActiveCanvas.backgroundCanvas as any).backgroundImage = null;
    drawingCompareProcessorMock.getManualAlignImage.mockResolvedValue(manualAlignImage);

    await manager.addManualAlignImageToCanvas('image-path', '#222222');

    expect(ActiveCanvas.setCanvasTextureSize).toHaveBeenCalledWith([manualAlignImage]);
    expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(manualAlignImage);
  });

  it('should remove manual align image and reset transform stream', async () => {
    const activeImage = {};
    (ActiveCanvas.backgroundCanvas as any).backgroundImage = activeImage;
    drawingCompareProcessorMock.getManualAlignImage.mockResolvedValue(manualAlignImage);

    await manager.addManualAlignImageToCanvas('image-path');

    const emitted: any[] = [];
    const sub = manager.manualAlignTransform$.subscribe((value) => emitted.push(value));

    manager.removeManualAlignImage();

    expect(manualAlignKeyboardEventsHandlerMock.unbind).toHaveBeenCalled();
    expect(keyboardEventsHandlerMock.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(false);
    expect((ActiveCanvas.canvas as any).off).toHaveBeenCalledWith('object:moving', expect.any(Function));
    expect((ActiveCanvas.canvas as any).off).toHaveBeenCalledWith('object:rotating', expect.any(Function));
    expect((ActiveCanvas.canvas as any).off).toHaveBeenCalledWith('object:scaling', expect.any(Function));
    expect((ActiveCanvas.canvas as any).remove).toHaveBeenCalledWith(manualAlignImage);
    expect(manualAlignImage.dispose).toHaveBeenCalled();
    expect(emitted.at(-1)).toBeNull();
    expect(ActiveCanvas.removeImageColorFilters).toHaveBeenCalledWith(activeImage);
    expect((ActiveCanvas.canvas as any).requestRenderAll).toHaveBeenCalled();

    sub.unsubscribe();
  });

  it('should keep remove manual align image safe when there is no manual image', () => {
    (ActiveCanvas.backgroundCanvas as any).backgroundImage = null;

    manager.removeManualAlignImage();

    expect(manualAlignKeyboardEventsHandlerMock.unbind).toHaveBeenCalled();
    expect(keyboardEventsHandlerMock.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(false);
    expect((ActiveCanvas.canvas as any).remove).not.toHaveBeenCalled();
  });

  it('should adjust viewport for side panel when canvas exists', () => {
    manager.adjustViewportForPanel(300, 0.5);

    expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(expect.any(fabric.Point), 1);
    expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(expect.any(fabric.Point));
  });

  it('should skip viewport adjustment when background canvas is missing', () => {
    (ActiveCanvas as any).backgroundCanvas = null;

    manager.adjustViewportForPanel(300, 0.5);

    expect(ActiveCanvas.zoomToPoint).not.toHaveBeenCalled();
    expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();
  });

  it('should fit and center image', () => {
    manager.fitAndCenterImage();

    expect(ActiveCanvas.fitToViewport).toHaveBeenCalled();
  });

  it('should return identity matrix when transform cannot be computed', () => {
    expect(manager.computeManualAlignTransformMatrix()).toEqual({ a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 });
  });

  it('should compute manual align transform matrix for transformed image', async () => {
    const activeImage = { width: 1000 };
    (ActiveCanvas.backgroundCanvas as any).backgroundImage = activeImage;
    drawingCompareProcessorMock.getManualAlignImage.mockResolvedValue(manualAlignImage);

    await manager.addManualAlignImageToCanvas('image-path');

    jest
      .spyOn(fabric.util, 'invertTransform')
      .mockReturnValue([1, 0, 0, 1, -10, -20] as [number, number, number, number, number, number]);
    jest
      .spyOn(fabric.util, 'multiplyTransformMatrices')
      .mockReturnValue([1, 0, 0, 1, 30, 40] as [number, number, number, number, number, number]);

    expect(manager.computeManualAlignTransformMatrix()).toEqual({
      a: 1,
      b: 0,
      c: 0,
      d: 1,
      tx: 30,
      ty: 40,
    });
  });

  it('should set manual align image dimensions and emit new transform', async () => {
    drawingCompareProcessorMock.getManualAlignImage.mockResolvedValue(manualAlignImage);
    (ActiveCanvas.backgroundCanvas as any).backgroundImage = { width: 500 };

    const emitted: any[] = [];
    const sub = manager.manualAlignTransform$.subscribe((value) => emitted.push(value));

    await manager.addManualAlignImageToCanvas('image-path');
    manager.setManualAlignImageDimensions(400, 250);

    expect(manualAlignImage.scaleX).toBe(2);
    expect(manualAlignImage.scaleY).toBe(2.5);
    expect(manualAlignImage.setCoords).toHaveBeenCalled();
    expect((ActiveCanvas.canvas as any).requestRenderAll).toHaveBeenCalled();
    expect(emitted.at(-1)).toMatchObject({ width: 400, height: 250 });

    sub.unsubscribe();
  });

  it('should skip setting dimensions when image is missing size', async () => {
    const imageWithoutSize = {
      width: 0,
      height: 0,
      setCoords: jest.fn(),
      calcTransformMatrix: jest.fn(() => [1, 0, 0, 1, 0, 0]),
      bringToFront: jest.fn(),
      dispose: jest.fn(),
    };

    (ActiveCanvas.backgroundCanvas as any).backgroundImage = { width: 1000 };
    drawingCompareProcessorMock.getManualAlignImage.mockResolvedValue(imageWithoutSize);

    await manager.addManualAlignImageToCanvas('image-path');
    manager.setManualAlignImageDimensions(10, 20);

    expect(imageWithoutSize.setCoords).toHaveBeenCalledTimes(1);
  });

  it('should set manual align image rotation and normalize negative zero', async () => {
    drawingCompareProcessorMock.getManualAlignImage.mockResolvedValue(manualAlignImage);
    (ActiveCanvas.backgroundCanvas as any).backgroundImage = { width: 500 };

    const emitted: any[] = [];
    const sub = manager.manualAlignTransform$.subscribe((value) => emitted.push(value));

    await manager.addManualAlignImageToCanvas('image-path');
    manager.setManualAlignImageRotation(-360);

    expect(manualAlignImage.angle).toBe(0);
    expect(manualAlignImage.setCoords).toHaveBeenCalled();
    expect((ActiveCanvas.canvas as any).requestRenderAll).toHaveBeenCalled();
    expect(emitted.at(-1)).toMatchObject({ rotation: 0 });

    sub.unsubscribe();
  });

  it('should skip manual align rotation when no image exists', () => {
    manager.setManualAlignImageRotation(90);

    expect((ActiveCanvas.canvas as any).requestRenderAll).not.toHaveBeenCalled();
  });
});
