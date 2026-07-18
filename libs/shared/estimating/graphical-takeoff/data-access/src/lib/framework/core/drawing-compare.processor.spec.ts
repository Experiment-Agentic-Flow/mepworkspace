import { TestBed } from '@angular/core/testing';
import { AnnotationType, DrawingCompareConfig, ImageName } from '@hcworkspace/shared/estimating/annotations/model';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/drawing-compare/model';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Config from '../config/config';
import { DrawingCompareProcessor } from './drawing-compare.processor';

describe('DrawingCompareProcessor', () => {
  let drawingCompareProcessor: DrawingCompareProcessor;

  beforeEach(() => {
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
    drawingCompareProcessor = TestBed.configureTestingModule({}).inject(DrawingCompareProcessor);
  });

  describe('configureImages()', () => {
    it('should use provided drawing info to generate image configurations', () => {
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const drawingsConfig = {
        originalDrawing: { imagePath: 'blah://location/of/image1.svg', transformMatrix: transformMatrix, rotation: 85 },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      } as DrawingCompareConfig;

      const [originalImageConfig, revisedImageConfig] = drawingCompareProcessor.configureImages(
        drawingsConfig,
        transformMatrix
      );

      expect(originalImageConfig.color).toBe('#A10000');
      expect(originalImageConfig.url).toBe(drawingsConfig.originalDrawing.imagePath);
      expect(originalImageConfig.transformMatrix).toEqual(transformMatrix);
      expect(originalImageConfig.options.opacity).toBe(1);
      expect(originalImageConfig.options.name).toBe('original');
      expect(originalImageConfig.options.top).toBe(0);
      expect(originalImageConfig.options.left).toBe(0);
      expect(originalImageConfig.options.angle).toBe(85);

      expect(revisedImageConfig.color).toBe('#012394');
      expect(revisedImageConfig.url).toBe(drawingsConfig.revisedDrawing.imagePath);
      expect(revisedImageConfig.transformMatrix).toEqual(transformMatrix);
      expect(revisedImageConfig.options.opacity).toBe(1);
      expect(revisedImageConfig.options.name).toBe('revised');
      expect(revisedImageConfig.options.top).toBe(0);
      expect(revisedImageConfig.options.left).toBe(0);
    });

    it('should not set angle if rotation is 0', () => {
      const drawingsConfig = {
        originalDrawing: { imagePath: 'blah://location/of/image1.svg', rotation: 0 },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      } as DrawingCompareConfig;
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      jest.spyOn(drawingCompareProcessor, 'getCanvasCenter').mockReturnValue({ top: 75, left: 150 });

      const [originalImageConfig, revisedImageConfig] = drawingCompareProcessor.configureImages(
        drawingsConfig,
        transformMatrix
      );

      expect(originalImageConfig.options.angle).toBeUndefined();
    });

    it('should use svg urls if both drawings have svg urls', () => {
      const drawingsConfig = {
        originalDrawing: { imagePath: 'original.svg', pngPath: 'original.png' },
        revisedDrawing: { imagePath: 'revised.svg', pngPath: 'revised.png' },
      } as DrawingCompareConfig;

      const [originalImageConfig, revisedImageConfig] = drawingCompareProcessor.configureImages(
        drawingsConfig,
        undefined
      );

      expect(originalImageConfig.url).toBe('original.svg');
      expect(revisedImageConfig.url).toBe('revised.svg');
    });

    it(`should use png urls if the drawings do not have an svg url`, () => {
      const drawingsConfig = {
        originalDrawing: { pngPath: 'original.png' },
        revisedDrawing: { pngPath: 'revised.png' },
      } as DrawingCompareConfig;

      const [originalImageConfig, revisedImageConfig] = drawingCompareProcessor.configureImages(
        drawingsConfig,
        undefined
      );

      expect(originalImageConfig.url).toBe('original.png');
      expect(revisedImageConfig.url).toBe('revised.png');
    });
  });

  describe('loadImage()', () => {
    beforeEach(() => {
      jest.restoreAllMocks();
    });

    it('should fetch images and apply image settings', async () => {
      const imageConfig = <any>{
        url: 'blah://location/of/image1.svg',
        color: '#A10000',
        options: {
          name: 'original',
        },
      };
      const optionsSpy = jest.spyOn(fabric.Image.prototype, 'setOptions');
      const setSrcSpy = jest
        .spyOn(fabric.Image.prototype as any, 'setSrc')
        .mockImplementation((src: any, callback: any, options: any) => {
          callback();
          return;
        });

      const resultImage = await drawingCompareProcessor.loadImage(imageConfig);

      expect(optionsSpy).toHaveBeenCalledWith({ name: 'original' });
      expect(setSrcSpy.mock.calls[0][0]).toEqual('blah://location/of/image1.svg');
      expect(setSrcSpy.mock.calls[0][2]).toEqual({ crossOrigin: 'anonymous' });
      ['lockRotation', 'lockScalingX', 'lockScalingY', 'lockMovementX', 'lockMovementY'].forEach((attr) => {
        expect(resultImage[attr]).toBe(true);
      });
      expect(resultImage.hasControls).toBe(false);
      expect(resultImage.selectable).toBe(false);
      expect(resultImage.name).toBe('original');
    });

    it('should fetch an image and apply image settings', async () => {
      const transforms = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const imageConfig = <any>{
        url: 'blah://location/of/image2.svg',
        color: '#012394',
        transformMatrix: transforms,
        options: {
          name: 'revised',
        },
      };
      const optionsSpy = jest.spyOn(fabric.Image.prototype, 'setOptions');
      const setSrcSpy = jest
        .spyOn(fabric.Image.prototype as any, 'setSrc')
        .mockImplementation((src: any, callback: any, options: any) => {
          callback();
          return;
        });
      const resultImage = await drawingCompareProcessor.loadImage(imageConfig);

      expect(optionsSpy).toHaveBeenCalledWith({ name: 'revised' });
      expect(setSrcSpy.mock.calls[0][0]).toEqual('blah://location/of/image2.svg');
      expect(setSrcSpy.mock.calls[0][2]).toEqual({ crossOrigin: 'anonymous' });

      ['lockRotation', 'lockScalingX', 'lockScalingY', 'lockMovementX', 'lockMovementY'].forEach((attr) => {
        expect(resultImage[attr]).toBe(true);
      });
      expect(resultImage.hasControls).toBe(false);
      expect(resultImage.selectable).toBe(false);
      expect(resultImage.name).toBe('revised');
    });

    it('should fetch images and apply image settings, to the original image', async () => {
      const transforms = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const imageConfig = <any>{
        url: 'blah://location/of/image1.svg',
        color: '#A10000',
        transformMatrix: transforms,
        options: {
          name: 'original',
        },
      };
      const optionsSpy = jest.spyOn(fabric.Image.prototype, 'setOptions');
      const setSrcSpy = jest
        .spyOn(fabric.Image.prototype as any, 'setSrc')
        .mockImplementation((src: any, callback: any, options: any) => {
          callback();
          return;
        });

      const resultImage = await drawingCompareProcessor.loadImage(imageConfig);

      expect(optionsSpy).toHaveBeenCalledWith({ name: 'original' });
      expect(setSrcSpy.mock.calls[0][0]).toEqual('blah://location/of/image1.svg');
      expect(setSrcSpy.mock.calls[0][2]).toEqual({ crossOrigin: 'anonymous' });

      ['lockRotation', 'lockScalingX', 'lockScalingY', 'lockMovementX', 'lockMovementY'].forEach((attr) => {
        expect(resultImage[attr]).toBe(true);
      });
      expect(resultImage.hasControls).toBe(false);
      expect(resultImage.selectable).toBe(false);
      expect(resultImage.name).toBe('original');
    });

    it('should fetch images and apply image settings, but not apply transform values to the revised image if transformMatrix are null', async () => {
      const imageConfig = <any>{
        url: 'blah://location/of/image2.svg',
        color: '#012394',
        transformMatrix: null,
        options: {
          name: 'revised',
        },
      };
      const optionsSpy = jest.spyOn(fabric.Image.prototype, 'setOptions');
      const setSrcSpy = jest
        .spyOn(fabric.Image.prototype as any, 'setSrc')
        .mockImplementation((src: any, callback: any, options: any) => {
          callback();
          return;
        });
      const transformSpy = jest.spyOn(fabric.util as any, 'applyTransformToObject');

      const resultImage = await drawingCompareProcessor.loadImage(imageConfig);

      expect(optionsSpy).toHaveBeenCalledWith({ name: 'revised' });
      expect(setSrcSpy.mock.calls[0][0]).toEqual('blah://location/of/image2.svg');
      expect(setSrcSpy.mock.calls[0][2]).toEqual({ crossOrigin: 'anonymous' });

      expect(transformSpy).not.toHaveBeenCalled();
      ['lockRotation', 'lockScalingX', 'lockScalingY', 'lockMovementX', 'lockMovementY'].forEach((attr) => {
        expect(resultImage[attr]).toBe(true);
      });
      expect(resultImage.hasControls).toBe(false);
      expect(resultImage.selectable).toBe(false);
      expect(resultImage.name).toBe('revised');
    });

    it('should return a rejected promise if there is an error', async () => {
      const imageConfig = <any>{
        url: 'blah://location/of/image2.svg',
        color: '#012394',
        transformMatrix: null,
        options: {
          name: 'revised',
        },
      };
      const optionsSpy = jest.spyOn(fabric.Image.prototype, 'setOptions');
      jest.spyOn(fabric.util as any, 'applyTransformToObject');

      expect(drawingCompareProcessor.loadImage(imageConfig)).toReject();
    });
  });

  describe('applyColorToImage()', () => {
    it('should apply a color to the provided image using fabric filter', () => {
      const image = new fabric.Image('');
      image.setOptions({
        top: 75,
        left: 150,
        originX: 'center',
        originY: 'center',
        width: 2300,
        height: 1800,
        opacity: 1,
        name: 'original',
      });
      const filtersSpy = jest.spyOn(fabric.Image.prototype, 'applyFilters').mockImplementation();

      drawingCompareProcessor.applyColorToImage(image, '#A10000');

      expect(filtersSpy).toHaveBeenCalled();
      expect((image.filters[0] as any).color).toBe('#A10000');
      expect(image.filters.length).toBe(1);
    });
  });

  describe('addImageToCanvas()', () => {
    it('should add image to the background canvas', () => {
      const image = new fabric.Image('');
      image.setOptions({
        top: 75,
        left: 150,
        originX: 'center',
        originY: 'center',
        width: 2300,
        height: 1800,
        opacity: 1,
        name: 'original',
      });

      drawingCompareProcessor.addImageToCanvas(image);

      expect(ActiveCanvas.backgroundCanvas.add).toHaveBeenCalledWith(image);
    });
  });

  describe('hideImage()', () => {
    [{ opacity: 0.42, name: 'frodo' }, { opacity: 0.42 }, null].forEach((imageObject) => {
      it(`should do nothing if there is no matching canvas image (image is: ${JSON.stringify(imageObject)})`, () => {
        const image = <any>{ opacity: 0.42, name: 'frodo' };
        ActiveCanvas.backgroundCanvas.getObjects = jest.fn().mockReturnValue([image]);

        drawingCompareProcessor.hideImage(ImageName.revised);

        expect(ActiveCanvas.backgroundCanvas.getObjects).toHaveBeenCalled();
        expect(image.opacity).toBe(0.42);
      });
    });

    it('should find the specified image in the canvas objects and set it to hidden', () => {
      const originalImage = <any>{ opacity: 1, name: ImageName.original };
      const revisedImage = <any>{ opacity: 1, name: ImageName.revised };
      ActiveCanvas.backgroundCanvas.getObjects = jest.fn().mockReturnValue([originalImage, revisedImage]);

      drawingCompareProcessor.hideImage(ImageName.original);

      expect(ActiveCanvas.backgroundCanvas.getObjects).toHaveBeenCalled();
      expect(originalImage.opacity).toBe(0);
    });
  });

  describe('hideAnnotations()', () => {
    it(`should not hide annotations if name values do not match`, () => {
      const objects = [{ opacity: 0.42, name: 'frodo' }, { opacity: 0.42 }, null];
      ActiveCanvas.foregroundCanvas.getObjects = jest.fn().mockReturnValue(objects);

      drawingCompareProcessor.hideAnnotations(ManualAlignStep.step1);

      expect(ActiveCanvas.foregroundCanvas.getObjects).toHaveBeenCalled();
      expect(objects[0].opacity).toBe(0.42);
      expect(objects[1].opacity).toBe(0.42);
    });

    it('should find the specified annotations in the canvas objects and set them to hidden', () => {
      const objects = [
        { opacity: 1, name: ManualAlignStep.step1 },
        { opacity: 1, name: ManualAlignStep.step2 },
      ];
      ActiveCanvas.foregroundCanvas.getObjects = jest.fn().mockReturnValue(objects);

      drawingCompareProcessor.hideAnnotations(ManualAlignStep.step1);

      expect(ActiveCanvas.foregroundCanvas.getObjects).toHaveBeenCalled();
      expect(objects[0].opacity).toBe(0);
      expect(objects[1].opacity).toBe(1);
    });
  });

  describe('removeAllAnnotations()', () => {
    it(`should not remove annotations if name values do not match`, () => {
      const objects = <any>[{ opacity: 0.42, name: 'frodo' }, { opacity: 0.42 }, null];
      ActiveCanvas.foregroundCanvas._objects = [...objects];
      ActiveCanvas.foregroundCanvas.getObjects = jest.fn().mockReturnValue([...ActiveCanvas.foregroundCanvas._objects]);
      ActiveCanvas.foregroundCanvas.remove = jest.fn().mockImplementation((obj: any) => {
        const i = ActiveCanvas.foregroundCanvas._objects.findIndex((canvasObj) => canvasObj === obj);
        ActiveCanvas.foregroundCanvas._objects.splice(i);
      });

      drawingCompareProcessor.removeAllAnnotations();

      expect(ActiveCanvas.foregroundCanvas.getObjects).toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.remove).not.toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas._objects.length).toBe(3);
    });

    it('should remove all annotations that were added during manual alignment', () => {
      const objects = <any>[
        { opacity: 1, name: ManualAlignStep.step1 },
        { opacity: 1, name: ManualAlignStep.step2 },
      ];
      ActiveCanvas.foregroundCanvas._objects = [...objects];
      ActiveCanvas.foregroundCanvas.getObjects = jest.fn().mockReturnValue([...ActiveCanvas.foregroundCanvas._objects]);
      ActiveCanvas.foregroundCanvas.remove = jest.fn().mockImplementation((obj: any) => {
        const i = ActiveCanvas.foregroundCanvas._objects.findIndex((canvasObj) => canvasObj === obj);
        ActiveCanvas.foregroundCanvas._objects.splice(i);
      });

      drawingCompareProcessor.removeAllAnnotations();

      expect(ActiveCanvas.foregroundCanvas.getObjects).toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.remove).toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas._objects.length).toBe(0);
    });
  });

  describe('removeAllImages()', () => {
    it(`should not remove images if name values do not match`, () => {
      const objects = <any>[{ opacity: 0.42, name: 'frodo' }, { opacity: 0.42 }, null];
      ActiveCanvas.backgroundCanvas._objects = [...objects];
      ActiveCanvas.backgroundCanvas.getObjects = jest.fn().mockReturnValue([...ActiveCanvas.backgroundCanvas._objects]);
      ActiveCanvas.backgroundCanvas.remove = jest.fn().mockImplementation((obj: any) => {
        const i = ActiveCanvas.backgroundCanvas._objects.findIndex((canvasObj) => canvasObj === obj);
        ActiveCanvas.backgroundCanvas._objects.splice(i);
      });

      drawingCompareProcessor.removeAllImages();

      expect(ActiveCanvas.backgroundCanvas.getObjects).toHaveBeenCalled();
      expect(ActiveCanvas.backgroundCanvas.remove).not.toHaveBeenCalled();
      expect(ActiveCanvas.backgroundCanvas._objects.length).toBe(3);
    });

    it('should remove and dispose of all images that were added during manual alignment', () => {
      const objects = [
        { opacity: 1, name: ImageName.revised, dispose: jest.fn().mockName('dispose') as any },
        { opacity: 0, name: ImageName.revisedNoTransformations, dispose: jest.fn().mockName('dispose') as any },
        { opacity: 1, name: ImageName.original, dispose: jest.fn().mockName('dispose') as any },
      ] as fabric.Image[];
      ActiveCanvas.backgroundCanvas._objects = [...objects];
      ActiveCanvas.backgroundCanvas.getObjects = jest.fn().mockReturnValue([...ActiveCanvas.backgroundCanvas._objects]);
      ActiveCanvas.backgroundCanvas.remove = jest.fn().mockImplementation((obj: any) => {
        const i = ActiveCanvas.backgroundCanvas._objects.findIndex((canvasObj) => canvasObj === obj);
        ActiveCanvas.backgroundCanvas._objects.splice(i);
      });

      drawingCompareProcessor.removeAllImages();

      expect(ActiveCanvas.backgroundCanvas.getObjects).toHaveBeenCalled();
      expect(ActiveCanvas.backgroundCanvas.remove).toHaveBeenCalledWith(objects[0]);
      expect(ActiveCanvas.backgroundCanvas.remove).toHaveBeenCalledWith(objects[1]);
      expect(ActiveCanvas.backgroundCanvas.remove).toHaveBeenCalledWith(objects[2]);
      expect(objects[0].dispose).toHaveBeenCalled();
      expect(objects[1].dispose).toHaveBeenCalled();
      expect(objects[2].dispose).toHaveBeenCalled();
      expect(ActiveCanvas.backgroundCanvas._objects.length).toBe(0);
    });
  });

  describe('getImageObject()', () => {
    it('should find the specified image in the canvas objects and return it', () => {
      const originalImage = <any>{ opacity: 1, name: ImageName.original };
      const revisedImage = <any>{ opacity: 1, name: ImageName.revised };
      ActiveCanvas.backgroundCanvas.getObjects = jest.fn().mockReturnValue([originalImage, revisedImage]);

      const result = drawingCompareProcessor.getImageObject(ImageName.original);

      expect(ActiveCanvas.backgroundCanvas.getObjects).toHaveBeenCalled();
      expect(result.opacity).toBe(1);
      expect(result.name).toBe(ImageName.original);
    });
  });

  describe('getCanvasCenter()', () => {
    it('should return the center values of the canvas', () => {
      const centerSpy = jest.spyOn(ActiveCanvas.backgroundCanvas, 'getCenter');

      const result = drawingCompareProcessor.getCanvasCenter();

      expect(centerSpy).toHaveBeenCalled();
      expect(result.top).toBe(0);
      expect(result.left).toBe(0);
    });
  });

  describe('resetRevisedImage()', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });
    it('should return a cloned version of the revised image with transformations removed', () => {
      const revisedImage = new fabric.Image(undefined);
      revisedImage.setOptions({
        top: 0,
        left: 0,
        opacity: 0,
        name: ImageName.revised,
      });

      const getImageSpy = jest.spyOn(drawingCompareProcessor, 'getImageObject').mockReturnValue(revisedImage);
      const transformSpy = jest.spyOn(fabric.util as any, 'applyTransformToObject');
      const centerSpy = jest.spyOn(drawingCompareProcessor, 'getCanvasCenter').mockReturnValue({ top: 75, left: 150 });

      const result = drawingCompareProcessor.resetRevisedImage();

      expect(getImageSpy).toHaveBeenCalledWith(ImageName.revised);
      expect(centerSpy).toHaveBeenCalled();
      expect(transformSpy.mock.calls[0][1]).toEqual([1, 0, 0, 1, 0, 0]);

      expect(result.opacity).toBe(1);
      expect(result.name).toBe(ImageName.revisedNoTransformations);
      expect(result.top).toBe(75);
      expect(result.left).toBe(150);
    });

    it('should do nothing if the revised image is not found', () => {
      const getImageSpy = jest.spyOn(drawingCompareProcessor, 'getImageObject').mockReturnValue(null);
      const transformSpy = jest.spyOn(fabric.util as any, 'applyTransformToObject');
      const centerSpy = jest.spyOn(drawingCompareProcessor, 'getCanvasCenter').mockReturnValue({ top: 75, left: 150 });

      const result = drawingCompareProcessor.resetRevisedImage();

      expect(getImageSpy).toHaveBeenCalledWith(ImageName.revised);
      expect(centerSpy).not.toHaveBeenCalled();
      expect(transformSpy).not.toHaveBeenCalled();
    });
  });

  describe('getManualAlignImage()', () => {
    beforeEach(() => {
      jest.restoreAllMocks();
    });

    it('should resolve with an image configured with properties and background image center when background image exists', async () => {
      const imagePath = 'blah://location/of/manual.svg';
      const mockImg = new fabric.Image(undefined);
      const fromURLSpy = jest
        .spyOn(fabric.Image, 'fromURL')
        .mockImplementation((url: any, callback: any, options: any) => {
          callback(mockImg);
        });
      ActiveCanvas.backgroundCanvas.backgroundImage = { top: 200, left: 300 } as fabric.Image;

      const result = await drawingCompareProcessor.getManualAlignImage(imagePath);

      expect(fromURLSpy).toHaveBeenCalledWith(imagePath, expect.any(Function), { crossOrigin: 'anonymous' });
      expect(result.opacity).toBe(0.6);
      expect(result.top).toBe(200);
      expect(result.left).toBe(300);
      expect(result.originX).toBe('center');
      expect(result.originY).toBe('center');
      expect((result as any).globalCompositeOperation).toBe('multiply');
      expect(result.selectable).toBe(true);
      expect((result as any).hasBorders).toBe(true);
      expect(result.lockRotation).toBe(false);
      expect((result as any).hasRotatingPoint).toBe(true);
      expect((result as any).type).toBe(AnnotationType.connectImage);
    });

    it('should use default center values when no background image exists', async () => {
      const imagePath = 'blah://location/of/manual.svg';
      const mockImg = new fabric.Image(undefined);
      jest.spyOn(fabric.Image, 'fromURL').mockImplementation((url: any, callback: any, options: any) => {
        callback(mockImg);
      });
      ActiveCanvas.backgroundCanvas.backgroundImage = null;

      const result = await drawingCompareProcessor.getManualAlignImage(imagePath);

      expect(result.top).toBe(Config.DEFAULT_CENTER_TOP);
      expect(result.left).toBe(Config.DEFAULT_CENTER_LEFT);
    });

    it('should reject with an error when the image fails to load', async () => {
      const imagePath = 'blah://location/of/failing.svg';
      jest.spyOn(fabric.Image, 'fromURL').mockImplementation((url: any, callback: any, options: any) => {
        callback(null);
      });

      await expect(drawingCompareProcessor.getManualAlignImage(imagePath)).rejects.toThrow('Image failed to load');
    });
  });
});
