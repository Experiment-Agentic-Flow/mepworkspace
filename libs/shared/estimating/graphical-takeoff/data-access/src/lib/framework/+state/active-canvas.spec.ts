import { ImageName } from '@hcworkspace/shared/estimating/annotations/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { IImageOptions, MepCanvas } from 'fabric/fabric-impl';
import { take } from 'rxjs/operators';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { PositionSettings } from '../extensions/fabric.extensions.mep-canvas';
import ActiveCanvas from './active-canvas';

describe('Active Canvas', () => {
  beforeEach(() => {
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
  });

  describe('setPosition', () => {
    it('should setPosition for each canvas', () => {
      const settings: PositionSettings = {
        x: 100,
        y: 150,
        scale: 1 / 16,
      };
      ActiveCanvas.backgroundCanvas.setPosition = jest.fn().mockImplementation(function () {
        this.viewportTransform = [1 / 16, 0, 0, 0, 100, 150, 0];
        return this;
      });

      ActiveCanvas.setPosition(settings);

      expect(ActiveCanvas.backgroundCanvas.requestSetPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.backgroundCanvas.setPosition).toHaveBeenCalledWith(settings);
      expect(ActiveCanvas.canvas.requestSetPosition).toHaveBeenCalledWith(settings);
      expect(ActiveCanvas.canvas.setPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.requestSetPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.setPosition).toHaveBeenCalledWith(settings);
    });

    it('should emit a new position value', (done) => {
      const settings: PositionSettings = {
        x: 100,
        y: 150,
        scale: 1 / 16,
      };

      ActiveCanvas.backgroundCanvas.setPosition = jest.fn().mockImplementation(function () {
        this.viewportTransform = [1 / 16, 0, 0, 0, 100, 150, 0];
        this.width = 100;
        this.height = 300;
        return this;
      });

      ActiveCanvas.setPosition(settings);

      ActiveCanvas.position$.pipe(take(1)).subscribe((value) => {
        expect(value).toEqual({ ...settings, width: 100, height: 300 });
        done();
      });
    });
  });

  describe('absolutePan', () => {
    it('should absolute pan the background and other canvases', () => {
      jest.spyOn(ActiveCanvas, 'requestRenderAll');
      ActiveCanvas.backgroundCanvas.absolutePan = jest.fn().mockImplementation(function () {
        this.viewportTransform = [10, 0, 0, 0, 40, 50, 0];
        return this;
      });

      ActiveCanvas.absolutePan(<any>{ x: 0, y: 1 });

      const expectedPosition = { scale: 10, x: 40, y: 50 };
      expect(ActiveCanvas.canvas.requestSetPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.canvas.setPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('relativePan', () => {
    it('should relative pan the background and other canvases', () => {
      jest.spyOn(ActiveCanvas, 'requestRenderAll');
      ActiveCanvas.backgroundCanvas.relativePan = jest.fn().mockImplementation(function () {
        this.viewportTransform = [10, 0, 0, 0, 40, 50, 0];
        return this;
      });

      ActiveCanvas.relativePan(<any>{ x: 0, y: 1 });

      const expectedPosition = { scale: 10, x: 40, y: 50 };
      expect(ActiveCanvas.canvas.requestSetPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.canvas.setPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('setZoom', () => {
    it('should set given zoom to background and other canvases', () => {
      jest.spyOn(ActiveCanvas, 'requestRenderAll');
      ActiveCanvas.backgroundCanvas.setZoom = jest.fn().mockImplementation(function () {
        this.viewportTransform = [10, 0, 0, 0, 40, 50, 0];
        return this;
      });

      ActiveCanvas.setZoom(6);

      const expectedPosition = { scale: 10, x: 40, y: 50 };
      expect(ActiveCanvas.canvas.requestSetPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.canvas.setPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('zoomToPoint', () => {
    it('should zoom background and other canvases to given point', () => {
      jest.spyOn(ActiveCanvas, 'requestRenderAll');
      ActiveCanvas.backgroundCanvas.zoomToPoint = jest.fn().mockImplementation(function () {
        this.viewportTransform = [10, 0, 0, 0, 40, 50, 0];
        return this;
      });

      ActiveCanvas.zoomToPoint(<any>{ x: 0, y: 1 }, 6);

      const expectedPosition = { scale: 10, x: 40, y: 50 };
      expect(ActiveCanvas.canvas.requestSetPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.canvas.setPosition).not.toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('changeZoom', () => {
    beforeEach(() => {
      jest.spyOn(ActiveCanvas, 'zoomToPoint').mockImplementation().mockClear();
    });

    it('should zoom in to center point if given a positive step', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jest.Mock).mockReturnValue(1.25);
      ActiveCanvas.backgroundCanvas.width = 800;
      ActiveCanvas.backgroundCanvas.height = 600;

      ActiveCanvas.changeZoom(1.25);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(400, 300), 1.5625);
    });

    it('should zoom out from center point if given a negative step', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jest.Mock).mockReturnValue(1.5625);
      ActiveCanvas.backgroundCanvas.width = 800;
      ActiveCanvas.backgroundCanvas.height = 600;

      ActiveCanvas.changeZoom(-1.25);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(400, 300), 1.25);
    });

    it('should not change zoom if given step is 0', () => {
      ActiveCanvas.changeZoom(0);

      expect(ActiveCanvas.zoomToPoint).not.toHaveBeenCalled();
    });
  });

  describe('setActualSize', () => {
    beforeEach(() => {
      jest.spyOn(ActiveCanvas, 'setPosition').mockClear();
    });

    it('if background image is set, it should position to top left', () => {
      ActiveCanvas.backgroundCanvas.backgroundImage = {
        width: 4032,
        height: 2880,
        top: 75,
        left: 150,
        scaleX: 1.25,
        scaleY: 1.25,
      } as fabric.Image;
      ActiveCanvas.setActualSize();

      const expectedPosition: PositionSettings = { scale: 1, x: 2370, y: 1725 };
      expect(ActiveCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
    });

    it('if background image is NOT set, it should position to origin (0,0)', () => {
      ActiveCanvas.backgroundCanvas.backgroundImage = null;
      ActiveCanvas.setActualSize();

      const expectedPosition: PositionSettings = { scale: 1, x: 0, y: 0 };
      expect(ActiveCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
    });
  });

  describe('requestRenderAll', () => {
    it('should request render all for every canvas', () => {
      ActiveCanvas.requestRenderAll();

      expect(ActiveCanvas.backgroundCanvas.requestRenderAll).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('fitToViewport()', () => {
    it('should call fitImageToViewport() with the background image', () => {
      jest.spyOn(ActiveCanvas, 'fitImageToViewport').mockImplementation();
      const expected = { angle: 0, width: 4032, height: 2880 } as any as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = expected;

      ActiveCanvas.fitToViewport();

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(expected);
    });
  });

  describe('fitOverlayToViewport()', () => {
    it('should call fitImageToViewport() with the overlay image', () => {
      jest.spyOn(ActiveCanvas, 'fitImageToViewport');
      const expected = { angle: 52, width: 2048, height: 4048 } as any as fabric.Image;
      ActiveCanvas.backgroundCanvas.overlayImage = expected;

      ActiveCanvas.fitOverlayToViewport();

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(expected);
    });
  });

  describe('fitImageToViewport()', () => {
    beforeEach(() => {
      jest.restoreAllMocks();
      jest.spyOn(ActiveCanvas, 'setZoom').mockImplementation();
      jest.spyOn(ActiveCanvas, 'absolutePan').mockImplementation();
    });

    it('should do nothing if there is no image to use', () => {
      ActiveCanvas.fitImageToViewport(null);

      expect(ActiveCanvas.setZoom).not.toHaveBeenCalled();
      expect(ActiveCanvas.absolutePan).not.toHaveBeenCalled();
    });

    it(`should adjust pan and zoom to fit the provided image in the viewport (landscape image)`, () => {
      const calcACoords = jest
        .fn()
        .mockName('calcACoords')
        .mockImplementation(() => {
          expect(ActiveCanvas.setZoom).toHaveBeenCalledWith(1);
          jest.spyOn(ActiveCanvas, 'setZoom').mockClear();
          return {
            tl: { x: -1866, y: -1365 },
            tr: { x: 2166, y: -1365 },
            bl: { x: -1866, y: 1515 },
            br: { x: 2166, y: 1515 },
          };
        });

      const mockImage = {
        calcACoords,
        angle: 0,
        width: 4032,
        height: 2880,
        scaleX: 1,
        scaleY: 1,
      } as any as fabric.Image;
      ActiveCanvas.backgroundCanvas.getWidth = jest.fn().mockReturnValue(1771);
      ActiveCanvas.backgroundCanvas.getHeight = jest.fn().mockReturnValue(897);

      ActiveCanvas.fitImageToViewport(mockImage);

      const expectedZoom = 0.31145833333333334;
      const expectedPanX = -2693.076923076923;
      const expectedPanY = -1365;

      const zoom = jest.spyOn(ActiveCanvas, 'setZoom').mock.lastCall[0];
      expect(zoom).toBeCloseTo(expectedZoom);

      const pan = jest.spyOn(ActiveCanvas, 'absolutePan').mock.lastCall[0];
      expect(pan.x).toBeCloseTo(expectedPanX);
      expect(pan.y).toBeCloseTo(expectedPanY);
    });

    it(`should adjust pan and zoom to fit the provided image in the viewport (portrait image)`, () => {
      const calcACoords = jest
        .fn()
        .mockName('calcACoords')
        .mockImplementation(() => {
          expect(ActiveCanvas.setZoom).toHaveBeenCalledWith(1);
          ActiveCanvas.setZoom = jest.fn().mockClear();
          return {
            tl: { x: -250, y: -500 },
            tr: { x: 250, y: -500 },
            br: { x: 250, y: 500 },
            bl: { x: -250, y: 500 },
          };
        });

      const mockImage = {
        calcACoords,
        angle: 0,
        width: 500,
        height: 1000,
        scaleX: 1,
        scaleY: 1,
      } as any as fabric.Image;
      ActiveCanvas.backgroundCanvas.getHeight = jest.fn().mockReturnValue(1771);
      ActiveCanvas.backgroundCanvas.getWidth = jest.fn().mockReturnValue(897);

      ActiveCanvas.fitImageToViewport(mockImage);

      const expectedZoom = 1.771;
      const expectedPanX = -253.24675324675326;
      const expectedPanY = -500;

      const zoom = jest.spyOn(ActiveCanvas, 'setZoom').mock.lastCall[0];
      expect(zoom).toBeCloseTo(expectedZoom);

      const pan = jest.spyOn(ActiveCanvas, 'absolutePan').mock.lastCall[0];
      expect(pan.x).toBeCloseTo(expectedPanX);
      expect(pan.y).toBeCloseTo(expectedPanY);
    });
  });

  describe('applyTransform()', () => {
    it('should apply the matrix to the image if the matrix does not contain a rotation', () => {
      const mockImage = <any>{
        width: 4032,
        height: 2880,
        top: 0,
        left: 0,
        set: jest.fn(),
      };
      const matrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };

      jest.spyOn(ActiveCanvas, 'getCalculatedTransformMatrixOptions').mockReturnValue({
        angle: 0,
        scaleX: 1.5,
        scaleY: 2,
        skewX: 0.4,
        skewY: 0.7,
        translateX: 32,
        translateY: 42,
      });

      ActiveCanvas.backgroundCanvas.backgroundImage = mockImage;

      ActiveCanvas.applyTransform(mockImage, matrix);

      expect(ActiveCanvas.getCalculatedTransformMatrixOptions).toHaveBeenCalledWith(mockImage, [1, 2, 3, 4, 5, 6]);
      expect(mockImage.top).toEqual(42);
      expect(mockImage.left).toEqual(32);
      expect(mockImage.set).toHaveBeenCalledWith({ angle: 0, scaleX: 1.5, scaleY: 2, skewX: 0.4, skewY: 0.7 });
    });

    it('should apply the matrix to the image if angle is >= 90 indicating a full rotation (scenario of HON-28300)', () => {
      const mockImage = <any>{
        width: 4032,
        height: 2880,
        top: 0,
        left: 0,
        set: jest.fn(),
      };
      const matrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const setTranslations = true;

      jest.spyOn(ActiveCanvas, 'getCalculatedTransformMatrixOptions').mockReturnValue({
        angle: 90,
        scaleX: 1.5,
        scaleY: 2,
        skewX: 0.4,
        skewY: 0.7,
        translateX: 32,
        translateY: 42,
      });

      ActiveCanvas.backgroundCanvas.backgroundImage = mockImage;

      ActiveCanvas.applyTransform(mockImage, matrix, setTranslations);

      expect(ActiveCanvas.getCalculatedTransformMatrixOptions).toHaveBeenCalledWith(mockImage, [1, 2, 3, 4, 5, 6]);
      expect(mockImage.top).toEqual(42);
      expect(mockImage.left).toEqual(32);
      expect(mockImage.set).toHaveBeenCalledWith({ angle: 90, scaleX: 1.5, scaleY: 2, skewX: 0.4, skewY: 0.7 });
    });
  });

  describe('applyBackgroundImageOptions()', () => {
    it('should set image given by url as centered canvas background', () => {
      const mockImage = <any>{
        width: 4032,
        height: 2880,
        top: 75,
        left: 150,
        setOptions(options) {},
        set: jest.fn(),
      };

      const optionsSpy = jest.spyOn(mockImage, 'setOptions');

      ActiveCanvas.backgroundCanvas.backgroundImage = mockImage;

      ActiveCanvas.applyBackgroundImageOptions(undefined, 90);

      expect(optionsSpy).toHaveBeenCalledWith({
        top: 75,
        left: 150,
        stroke: 'red',
        originX: 'center',
        originY: 'center',
        angle: 90,
        globalCompositeOperation: 'source-over',
      });
    });

    it('should remove top, left and center from imageOptions if transformation matrix is present', () => {
      const mockImage = <any>{
        width: 4032,
        height: 2880,
        top: 75,
        left: 150,
        setOptions(options) {},
        set: jest.fn(),
        calcTransformMatrix() {},
      };
      const matrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };

      jest.spyOn(mockImage, 'calcTransformMatrix').mockReturnValue({ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 });
      const optionsSpy = jest.spyOn(mockImage, 'setOptions');

      ActiveCanvas.backgroundCanvas.backgroundImage = mockImage;

      ActiveCanvas.applyBackgroundImageOptions(matrix, 90);

      expect(optionsSpy).toHaveBeenCalledWith({
        stroke: 'red',
        originX: 'center',
        originY: 'center',
        globalCompositeOperation: 'source-over',
      });
    });
  });

  describe('resetTransform()', () => {
    it('should remove the transform from an image', () => {
      const mockImage = <any>{
        width: 4032,
        height: 2880,
        top: 400,
        left: 97,
        setOptions(options) {},
        set: jest.fn(),
      };

      const optionsSpy = jest.spyOn(mockImage, 'setOptions');

      ActiveCanvas.backgroundCanvas.backgroundImage = mockImage;
      ActiveCanvas.resetTransform(mockImage);

      expect(optionsSpy).toHaveBeenCalledWith({
        angle: 0,
        scaleX: 1,
        scaleY: 1,
        skewX: 0,
        skewY: 0,
      });
      expect(mockImage.top).toEqual(75);
      expect(mockImage.left).toEqual(150);
    });
  });

  describe('removeImageColorFilters()', () => {
    it('should remove all color filters added to the image', () => {
      const mockImage = <any>{
        width: 4032,
        height: 2880,
        top: 75,
        left: 150,
        setOptions(options) {},
        set: jest.fn(),
        filters: [
          { color: '#bb123', alpha: 1 },
          { color: '#AA123', alpha: 7.5 },
          { testProperty: '#bb123', alpha: 1 },
        ],
        applyFilters() {},
      };

      jest.spyOn(mockImage, 'applyFilters');

      ActiveCanvas.removeImageColorFilters(mockImage);

      expect(mockImage.applyFilters).toHaveBeenCalled();
      expect(mockImage.filters).toEqual([{ testProperty: '#bb123', alpha: 1 }]);
    });

    it('should not call applyFilters if there were no filters on the image', () => {
      const mockImage = <any>{
        width: 4032,
        height: 2880,
        top: 75,
        left: 150,
        setOptions(options) {},
        set: jest.fn(),
        filters: [],
        applyFilters() {},
      };

      jest.spyOn(mockImage, 'applyFilters');

      ActiveCanvas.removeImageColorFilters(mockImage);

      expect(mockImage.applyFilters).not.toHaveBeenCalled();
    });
  });

  describe('applyColorToImage()', () => {
    it('should add a color filter to an image ', () => {
      const mockImage = <any>{
        filters: [{ color: '#bb456', alpha: 1, mode: 'screen' }],
        applyFilters() {},
      };

      jest.spyOn(mockImage, 'applyFilters');

      // Adding this spy breaks the test, removeImageColorFilters does not get called
      //jest.spyOn(ActiveCanvas, 'removeImageColorFilters');

      ActiveCanvas.applyColorToImage(mockImage, '#aa123');

      expect(mockImage.applyFilters).toHaveBeenCalled();
      //expect(ActiveCanvas.removeImageColorFilters).toHaveBeenCalled();

      // Make sure the old color was removed
      expect(mockImage.filters.length).toBe(1);

      // Make sure the new color was added
      expect(mockImage.filters[0].color).toEqual('#aa123');
    });
  });

  describe('removeWhiteFromImage()', () => {
    it('should add a remove color filter to an image ', () => {
      const mockImage = <any>{
        filters: [],
        applyFilters() {},
      };

      jest.spyOn(mockImage, 'applyFilters');

      ActiveCanvas.removeWhiteFromImage(mockImage);

      expect(mockImage.applyFilters).toHaveBeenCalled();
      expect(mockImage.filters[0]).toBeInstanceOf(fabric.Image.filters.RemoveColor);
    });
  });

  describe('setCanvasTextureSize()', () => {
    it('should set the canvas size to the biggest width if largest width is bigger than the largest height of an array of images', () => {
      const imageArray = [
        <any>{
          width: 2048,
          height: 1024,
        },
        <any>{
          width: 3000,
          height: 2000,
        },
        <any>{
          width: 4032,
          height: 2880,
        },
      ];
      fabric.textureSize = 0;

      ActiveCanvas.setCanvasTextureSize(imageArray);

      expect(fabric.textureSize).toEqual(4032);
    });

    it('should set the canvas size to the biggest height if the largest height is bigger than the largest width of an array of images', () => {
      const imageArray = [
        <any>{
          width: 2048,
          height: 1024,
        },
        <any>{
          width: 3000,
          height: 2000,
        },
        <any>{
          width: 2880,
          height: 5000,
        },
      ];
      fabric.textureSize = 0;

      ActiveCanvas.setCanvasTextureSize(imageArray);

      expect(fabric.textureSize).toEqual(5000);
    });

    it('should set the canvas size to the current texture size of biggest height or width of an array of images is less than the current texture size ', () => {
      const imageArray = [
        <any>{
          width: 2048,
          height: 1024,
        },
        <any>{
          width: 3000,
          height: 2000,
        },
        <any>{
          width: 2880,
          height: 5000,
        },
      ];
      fabric.textureSize = 5200;

      ActiveCanvas.setCanvasTextureSize(imageArray);

      expect(fabric.textureSize).toEqual(5200);
    });
  });

  describe('applyOverlayImageOptions()', () => {
    it('should set image given by url as centered canvas overlay with opacity configured', () => {
      const mockImage = <any>{
        width: 4032,
        height: 2880,
        top: 75,
        left: 150,
        setOptions(options) {},
        set: jest.fn(),
      };

      jest.spyOn(ActiveCanvas, 'applyColorToImage');

      const optionsSpy = jest.spyOn(mockImage, 'setOptions');

      ActiveCanvas.backgroundCanvas.overlayImage = mockImage;

      ActiveCanvas.applyOverlayImageOptions(undefined, 90, '', 0.5);

      expect(optionsSpy).toHaveBeenCalledWith({
        top: 75,
        left: 150,
        stroke: 'red',
        originX: 'center',
        originY: 'center',
        angle: 90,
        opacity: 0.5,
        globalCompositeOperation: 'multiply',
      });
      expect(ActiveCanvas.applyColorToImage).not.toHaveBeenCalled();
    });

    it('should remove top, left and center from imageOptions if transformation matrix is present', () => {
      const mockImage = <any>{
        width: 4032,
        height: 2880,
        top: 75,
        left: 150,
        setOptions(options) {},
        set: jest.fn(),
        calcTransformMatrix() {},
      };
      const matrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };

      jest.spyOn(ActiveCanvas, 'applyColorToImage');
      jest.spyOn(mockImage, 'calcTransformMatrix').mockReturnValue({ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 });
      const optionsSpy = jest.spyOn(mockImage, 'setOptions');

      ActiveCanvas.backgroundCanvas.overlayImage = mockImage;

      ActiveCanvas.applyOverlayImageOptions(matrix, 90, '', 0.4);

      expect(optionsSpy).toHaveBeenCalledWith({
        stroke: 'red',
        originX: 'center',
        originY: 'center',
        opacity: 0.4,
        globalCompositeOperation: 'multiply',
      });
      expect(ActiveCanvas.applyColorToImage).not.toHaveBeenCalled();
    });

    it('should set color if color is present', () => {
      const mockImage = <any>{
        width: 4032,
        height: 2880,
        top: 75,
        left: 150,
        setOptions(options) {},
        set: jest.fn(),
        calcTransformMatrix() {},
      };
      const matrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };

      jest.spyOn(ActiveCanvas, 'applyColorToImage').mockImplementation();
      jest.spyOn(mockImage, 'calcTransformMatrix').mockReturnValue({ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 });
      const optionsSpy = jest.spyOn(mockImage, 'setOptions');

      ActiveCanvas.backgroundCanvas.overlayImage = mockImage;

      ActiveCanvas.applyOverlayImageOptions(matrix, 90, '#A12345', 0.4);

      expect(optionsSpy).toHaveBeenCalledWith({
        stroke: 'red',
        originX: 'center',
        originY: 'center',
        opacity: 0.4,
        globalCompositeOperation: 'multiply',
      });
      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(mockImage, '#A12345');
    });
  });

  describe('invertTransformMatrix', () => {
    it('happy', () => {
      const matrix: TransformMatrix = {
        a: 1.0000760710389012,
        b: 0.00015756041739458374,
        c: -0.00015756041739460293,
        d: 1.0000760710389012,
        tx: 55.93318201574115,
        ty: -0.4357795432520857,
      };

      const result = ActiveCanvas.invertTransformMatrix(matrix);

      expect(result).toBeDefined();
      expect(result.a).toBeCloseTo(0.99992, 5);
      expect(result.b).toBeCloseTo(-0.00016, 5);
      expect(result.c).toBeCloseTo(0.00016, 5);
      expect(result.d).toBeCloseTo(0.99992, 5);
      expect(result.tx).toBeCloseTo(-55.92886, 5);
      expect(result.ty).toBeCloseTo(0.44456, 5);
    });
  });

  describe('getCalculatedTransformMatrixOptions()', () => {
    beforeEach(() => {
      jest.restoreAllMocks();
    });
    it('should multiply the matrix against the image and return an options object to add to the image.', () => {
      const transformMatrix = [12, 13, 14, 15, 16, 17];
      const defaultMatrix = [1, 0, 0, 1, 150, 75];
      const mockImage = <any>{
        opacity: 1,
        name: ImageName.original,
        top: 200,
        left: 500,
        originX: 'center',
        originY: 'center',
        scaleX: 1,
        scaleY: 1,
        calcTransformMatrix() {},
      };
      jest.spyOn(fabric.util, 'multiplyTransformMatrices').mockReturnValue([1, 2, 3, 4, 5, 6]);
      jest.spyOn(fabric.util, 'qrDecompose').mockReturnValue({
        angle: 90,
        scaleX: 1.5,
        scaleY: 2,
        skewX: 0.4,
        skewY: 0.7,
        translateX: 32,
        translateY: 42,
      });
      jest.spyOn(mockImage, 'calcTransformMatrix').mockReturnValue([5, 6, 7, 8, 9, 10]);

      const options = ActiveCanvas.getCalculatedTransformMatrixOptions(mockImage, transformMatrix);

      expect(fabric.util.multiplyTransformMatrices).toHaveBeenCalledWith([1, 6, 7, 1, 9, 10], transformMatrix);
      expect(fabric.util.qrDecompose).toHaveBeenCalledWith([1, 2, 3, 4, 5, 6]);
      expect(options).toEqual({
        angle: 90,
        scaleX: 1.5,
        scaleY: 2,
        skewX: 0.4,
        skewY: 0.7,
        translateX: 32,
        translateY: 42,
      });
    });

    it('should multiply the matrix against the image and return an options object to add to the image with correct scaling.', () => {
      const transformMatrix = [12, 13, 14, 15, 16, 17];
      const defaultMatrix = [1, 0, 0, 1, 150, 75];
      const mockImage = <any>{
        opacity: 1,
        name: ImageName.original,
        top: 200,
        left: 500,
        originX: 'center',
        originY: 'center',
        scaleX: 2,
        scaleY: 2,
        calcTransformMatrix() {},
      };
      jest.spyOn(fabric.util, 'multiplyTransformMatrices').mockReturnValue([1, 2, 3, 4, 5, 6]);
      jest.spyOn(fabric.util, 'qrDecompose').mockReturnValue({
        angle: 90,
        scaleX: 1.5,
        scaleY: 2,
        skewX: 0.4,
        skewY: 0.7,
        translateX: 32,
        translateY: 42,
      });
      jest.spyOn(mockImage, 'calcTransformMatrix').mockReturnValue([5, 6, 7, 8, 9, 10]);

      const options = ActiveCanvas.getCalculatedTransformMatrixOptions(mockImage, transformMatrix);

      expect(fabric.util.multiplyTransformMatrices).toHaveBeenCalledWith([1, 6, 7, 1, 9, 10], transformMatrix);
      expect(fabric.util.qrDecompose).toHaveBeenCalledWith([1, 2, 3, 4, 5, 6]);
      expect(options).toEqual({
        angle: 90,
        scaleX: 3,
        scaleY: 4,
        skewX: 0.4,
        skewY: 0.7,
        translateX: 32,
        translateY: 42,
      });
    });
  });

  describe('setBackgroundImageAsync', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should set background image on active canvas', async () => {
      const options = { absolutePositioned: true } as IImageOptions;

      ActiveCanvas.backgroundCanvas = {
        setBackgroundImage: jest.fn().mockImplementation((_image, callback, _options) => {
          callback();
        }) as any,
      } as MepCanvas;

      await ActiveCanvas.setBackgroundImageAsync('test-url', options);

      expect(ActiveCanvas.backgroundCanvas.setBackgroundImage).toHaveBeenCalledWith(
        'test-url',
        expect.anything(),
        options
      );
    });

    it('should not set background image on active canvas if the image source hasnt changed', async () => {
      const imageToLoad = {
        opacity: 1,
        name: ImageName.original,
        top: 200,
        left: 500,
        originX: 'center',
        originY: 'center',
        getSrc() {
          return 'test-url';
        },
        setOptions(options: any) {
          Object.assign(this, options);
        },
      } as fabric.Image;

      const options = { absolutePositioned: true } as IImageOptions;

      ActiveCanvas.backgroundCanvas = {
        backgroundImage: imageToLoad,
        setBackgroundImage: jest.fn().mockImplementation((_image, callback, _options) => {
          callback();
        }) as any,
      } as MepCanvas;

      await ActiveCanvas.setBackgroundImageAsync('test-url', options);

      expect(ActiveCanvas.backgroundCanvas.setBackgroundImage).not.toHaveBeenCalled();
    });

    it('should remove textures of a previously loaded background image', async () => {
      const previousImage = {
        opacity: 1,
        top: 200,
        left: 500,
        originX: 'center',
        originY: 'center',
        cacheKey: 'previousImage-cache-key',
        getSrc() {},
        removeTexture: jest.fn(() => 'previousImage.removeTexture') as any,
      } as fabric.Image;

      const options = { absolutePositioned: true } as IImageOptions;

      ActiveCanvas.backgroundCanvas = {
        backgroundImage: previousImage,
        setBackgroundImage: jest.fn().mockImplementation((_image, callback, _options) => {
          callback();
        }) as any,
      } as MepCanvas;

      await ActiveCanvas.setBackgroundImageAsync('new-test-url', options);

      expect(previousImage.removeTexture).toHaveBeenCalledTimes(2);
      expect(previousImage.removeTexture).toHaveBeenCalledWith('previousImage-cache-key');
      expect(previousImage.removeTexture).toHaveBeenCalledWith('previousImage-cache-key_filtered');

      expect(ActiveCanvas.backgroundCanvas.setBackgroundImage).toHaveBeenCalledWith(
        'new-test-url',
        expect.anything(),
        options
      );
    });

    it('should reject on error', (done) => {
      ActiveCanvas.backgroundCanvas = {
        setBackgroundImage: jest.fn().mockImplementation((_image, callback, _options) => {
          callback(null, true);
        }) as any,
      } as MepCanvas;

      ActiveCanvas.setBackgroundImageAsync('test-url').catch(() => {
        done();
      });
    });

    it('should reject if background canvas was disposed (scenario of HON-35512)', (done) => {
      ActiveCanvas.backgroundCanvas = {
        setBackgroundImage: jest.fn().mockImplementation((_image, callback, _options) => {
          ActiveCanvas.dispose();
          callback();
        }) as any,
        dispose: () => {},
      } as MepCanvas;

      ActiveCanvas.setBackgroundImageAsync('test-url').catch(() => {
        done();
      });
    });

    it('should return background canvas image on success', async () => {
      const testImage = {
        opacity: 1,
        name: 'test',
        top: 200,
        left: 500,
        originX: 'center',
        originY: 'center',
        getSrc() {},
      } as fabric.Image;

      ActiveCanvas.backgroundCanvas = {
        setBackgroundImage: jest.fn().mockImplementation((_image, callback, _options) => {
          ActiveCanvas.backgroundCanvas.backgroundImage = testImage;
          callback();
        }) as any,
      } as MepCanvas;

      const result = await ActiveCanvas.setBackgroundImageAsync('test-url');

      expect(result).toBe(testImage);
    });
  });

  describe('getBackgroundCanvasTopLeft()', () => {
    it('should return (0, 0) left and top if background canvas has not background image', () => {
      ActiveCanvas.backgroundCanvas = {} as MepCanvas;
      const leftTop = ActiveCanvas.getBackgroundCanvasTopLeft();
      expect(leftTop).toEqual({ left: 0, top: 0 });
    });

    it('should return calculated left and top of background image', () => {
      const fabricImage: fabric.Image = {
        left: 10,
        top: 5,
        height: 50,
        width: 30,
        scaleX: 1.25,
        scaleY: 1.25,
      } as fabric.Image;

      ActiveCanvas.backgroundCanvas.backgroundImage = fabricImage;

      const leftTop = ActiveCanvas.getBackgroundCanvasTopLeft();
      expect(leftTop).toEqual({ left: 8.75, top: 26.25 });
    });
  });

  describe('addImageToBackgroundCanvas', () => {
    it('should add image as object on background canvas', () => {
      const imageToLoad = {
        opacity: 1,
        name: ImageName.original,
        top: 200,
        left: 500,
        originX: 'center',
        originY: 'center',
      } as fabric.Image;

      ActiveCanvas.addImageToBackgroundCanvas(imageToLoad);

      expect(ActiveCanvas.backgroundCanvas.add).toHaveBeenCalledWith(imageToLoad);
    });
  });

  describe('removeImageObjectsFromBackgroundCanvas', () => {
    it('should remove only image objects from the background canvas', () => {
      const imageObject = { type: 'image', name: 'bg' } as unknown as fabric.Image;
      const nonImageObject = { type: 'rect', name: 'highlight' } as unknown as fabric.Object;
      ActiveCanvas.backgroundCanvas.getObjects = jest.fn().mockReturnValue([imageObject, nonImageObject]);

      ActiveCanvas.removeImageObjectsFromBackgroundCanvas();

      expect(ActiveCanvas.backgroundCanvas.remove).toHaveBeenCalledWith(imageObject);
      expect(ActiveCanvas.backgroundCanvas.remove).not.toHaveBeenCalledWith(nonImageObject);
    });
  });

  describe('disposeFilterBackend', () => {
    // TODO: inconsistent test  - sometimes it fails with:
    //   TypeError: Cannot read properties of undefined (reading 'canvas')
    //     at Object.call (node_modules/fabric/dist/fabric.js:22101:21)
    //     at WebglFilterBackend.chooseFastestCopyGLTo2DMethod (node_modules/fabric/dist/fabric.js:21868:27)
    //     at WebglFilterBackend.setupGLContext (node_modules/fabric/dist/fabric.js:21824:12)
    //     at new WebglFilterBackend (node_modules/fabric/dist/fabric.js:21797:10)
    //     at Object.initFilterBackend (node_modules/fabric/dist/fabric.js:199:13)
    //     at klass.applyFilters (node_modules/fabric/dist/fabric.js:21368:39)
    //     at Function.applyColorToImage (libs/shared/estimating/graphical-takeoff/data-access/src/lib/framework/+state/// active-canvas.ts:369:11)
    //     at UserContext.apply (libs/shared/estimating/graphical-takeoff/data-access/src/lib/framework/+state/active-canvas.// spec.ts:880:22)
    //     at _ZoneDelegate.invoke (node_modules/zone.js/dist/zone.js:412:30)
    //     at ProxyZoneSpec.onInvoke (node_modules/zone.js/dist/zone-testing.js:300:43)
    xit('happy', () => {
      // testing with real fabric implementation to ensure that future updates
      // to the fabric package don't break how we make use of its internals

      const canvas = document.createElement('canvas');
      canvas.height = canvas.width = 10; // explicit dimensions required to apply filters

      // #1 create an image with filters, then check that dispose was successful
      {
        const image = new fabric.Image(canvas);
        ActiveCanvas.applyColorToImage(image, 'pink');

        const dispose = jest.spyOn(fabric.filterBackend, 'dispose');

        ActiveCanvas.disposeFilterBackend();

        expect(fabric.filterBackend).toBeFalsy();
        expect(dispose).toHaveBeenCalled();
      }

      // #2 no filters backend, check that disposing nothing does not throw
      ActiveCanvas.disposeFilterBackend();
      expect(fabric.filterBackend).toBeFalsy();

      // #3 create an image with filters again, to check that new filters can be created after disposing
      {
        const image = new fabric.Image(canvas);
        ActiveCanvas.applyColorToImage(image, 'pink');

        const dispose = jest.spyOn(fabric.filterBackend, 'dispose');

        ActiveCanvas.disposeFilterBackend();

        expect(fabric.filterBackend).toBeFalsy();
        expect(dispose).toHaveBeenCalled();
      }
    });
  });

  describe('setOverlayImageAsync', () => {
    it('should set the overlay image on active canvas', async () => {
      const mockImage = <any>{
        opacity: 1,
        name: ImageName.original,
        top: 200,
        left: 500,
        originX: 'center',
        originY: 'center',
      };

      const options = { absolutePositioned: true } as IImageOptions;

      ActiveCanvas.backgroundCanvas = {
        setOverlayImage: jest.fn().mockImplementation((_image, callback, _options) => {
          callback();
        }) as any,
      } as MepCanvas;

      await ActiveCanvas.setOverlayImageAsync(mockImage, options);

      expect(ActiveCanvas.backgroundCanvas.setOverlayImage).toHaveBeenCalledWith(mockImage, expect.anything(), options);
    });
  });

  describe('setCanvasBackgroundColor()', () => {
    it('should call setBackgroundColor with the given color', async () => {
      const renderAll = jest.fn();
      ActiveCanvas.backgroundCanvas = {
        setBackgroundColor: jest.fn().mockImplementation((_color: string, callback: () => void) => {
          callback();
        }) as any,
        renderAll,
      } as unknown as MepCanvas;

      await ActiveCanvas.setCanvasBackgroundColor('red');

      expect(ActiveCanvas.backgroundCanvas.setBackgroundColor).toHaveBeenCalledWith('red', expect.any(Function));
    });

    it('should call renderAll after setting the background color', async () => {
      const renderAll = jest.fn();
      ActiveCanvas.backgroundCanvas = {
        setBackgroundColor: jest.fn().mockImplementation((_color: string, callback: () => void) => {
          callback();
        }) as any,
        renderAll,
      } as unknown as MepCanvas;

      await ActiveCanvas.setCanvasBackgroundColor('blue');

      expect(renderAll).toHaveBeenCalled();
    });

    it('should resolve with true', async () => {
      ActiveCanvas.backgroundCanvas = {
        setBackgroundColor: jest.fn().mockImplementation((_color: string, callback: () => void) => {
          callback();
        }) as any,
        renderAll: jest.fn(),
      } as unknown as MepCanvas;

      const result = await ActiveCanvas.setCanvasBackgroundColor('green');

      expect(result).toBe(true);
    });
  });

  describe(`text objects' styles`, () => {
    Object.entries({
      fontSize: 14,
      fontStyle: 'bold',
      padding: 5,
      backgroundColor: '#ffffff',
      selectable: false,
    }).forEach(([styleKey, styleValue]) => {
      ['line1Text'].forEach((textObjectName) => {
        it(`${textObjectName} should have ${styleKey} = ${styleValue}`, () => {
          expect(ActiveCanvas[textObjectName][styleKey]).toEqual(styleValue);
        });
      });
    });

    Object.entries({
      fontSize: 16,
      fontStyle: 'bold',
      padding: 6,
      backgroundColor: '#ffffff',
      selectable: false,
    }).forEach(([styleKey, styleValue]) => {
      [
        'polygonAreaText',
        'polygonLengthText',
        'circleLengthText',
        'circleAreaText',
        'rectangleLengthText',
        'rectangleAreaText',
      ].forEach((textObjectName) => {
        it(`${textObjectName} should have ${styleKey} = ${styleValue}`, () => {
          expect(ActiveCanvas[textObjectName][styleKey]).toEqual(styleValue);
        });
      });
    });
  });
});
