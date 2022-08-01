import { TestBed } from '@angular/core/testing';
import ActiveCanvas from '../+state/active-canvas';
import { DrawingCompareProcessor } from './drawing-compare.processor';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import { DrawingCompareConfig, ImageName, ManualAlignStep } from '@hcworkspace/shared/annotations/model';

describe('DrawingCompareProcessor', () => {
  let drawingCompareProcessor: DrawingCompareProcessor;

  beforeEach(() => {
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    drawingCompareProcessor = TestBed.configureTestingModule({}).inject(DrawingCompareProcessor);
  });

  describe('configureImages()', () => {
    it('should use provided drawing info to generate image configurations', () => {
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const drawingsConfig = {
        originalDrawing: { imagePath: 'blah://location/of/image1.svg', transformMatrix: transformMatrix, rotation: 85 },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      } as DrawingCompareConfig;
      const centerSpy = spyOn(drawingCompareProcessor, 'getCanvasCenter').and.returnValue({ top: 75, left: 150 });

      const [originalImageConfig, revisedImageConfig] = drawingCompareProcessor.configureImages(
        drawingsConfig,
        transformMatrix
      );

      expect(centerSpy).toHaveBeenCalled();

      expect(originalImageConfig.color).toBe('#A10000');
      expect(originalImageConfig.url).toBe(drawingsConfig.originalDrawing.imagePath);
      expect(originalImageConfig.transformMatrix).toEqual(transformMatrix);
      expect(originalImageConfig.options.opacity).toBe(1);
      expect(originalImageConfig.options.name).toBe('original');
      expect(originalImageConfig.options.top).toBe(75);
      expect(originalImageConfig.options.left).toBe(150);
      expect(originalImageConfig.options.angle).toBe(85);

      expect(revisedImageConfig.color).toBe('#012394');
      expect(revisedImageConfig.url).toBe(drawingsConfig.revisedDrawing.imagePath);
      expect(revisedImageConfig.transformMatrix).toEqual(transformMatrix);
      expect(revisedImageConfig.options.opacity).toBe(0.65);
      expect(revisedImageConfig.options.name).toBe('revised');
      expect(revisedImageConfig.options.top).toBe(75);
      expect(revisedImageConfig.options.left).toBe(150);
    });

    it('should not set angle if rotation is 0', () => {
      const drawingsConfig = {
        originalDrawing: { imagePath: 'blah://location/of/image1.svg', rotation: 0 },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      } as DrawingCompareConfig;
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      spyOn(drawingCompareProcessor, 'getCanvasCenter').and.returnValue({ top: 75, left: 150 });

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
    it('should fetch images and apply image settings', async () => {
      const imageConfig = <any>{
        url: 'blah://location/of/image1.svg',
        color: '#A10000',
        options: {
          name: 'original',
        },
      };
      const optionsSpy = spyOn(fabric.Image.prototype, 'setOptions').and.callThrough();
      const setSrcSpy = spyOn(fabric.Image.prototype as any, 'setSrc').and.callFake(
        (src: any, callback: any, options: any) => {
          callback();
          return;
        }
      );

      const resultImage = await drawingCompareProcessor.loadImage(imageConfig);

      expect(optionsSpy).toHaveBeenCalledWith({ name: 'original' });
      expect(setSrcSpy.calls.all()[0].args[0]).toEqual('blah://location/of/image1.svg');
      expect(setSrcSpy.calls.all()[0].args[2]).toEqual({ crossOrigin: 'anonymous' });
      ['lockRotation', 'lockScalingX', 'lockScalingY', 'lockMovementX', 'lockMovementY'].forEach((attr) => {
        expect(resultImage[attr]).toBe(true);
      });
      expect(resultImage.hasControls).toBe(false);
      expect(resultImage.selectable).toBe(false);
      expect(resultImage.name).toBe('original');
    });

    it('should fetch images and apply image settings, and apply transform values to the revised image', async () => {
      const transforms = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const imageConfig = <any>{
        url: 'blah://location/of/image2.svg',
        color: '#012394',
        transformMatrix: transforms,
        options: {
          name: 'revised',
        },
      };
      const optionsSpy = spyOn(fabric.Image.prototype, 'setOptions').and.callThrough();
      const setSrcSpy = spyOn(fabric.Image.prototype as any, 'setSrc').and.callFake(
        (src: any, callback: any, options: any) => {
          callback();
          return;
        }
      );
      const transformSpy = spyOn(fabric.util as any, 'applyTransformToObject');

      const resultImage = await drawingCompareProcessor.loadImage(imageConfig);

      expect(optionsSpy).toHaveBeenCalledWith({ name: 'revised' });
      expect(setSrcSpy.calls.all()[0].args[0]).toEqual('blah://location/of/image2.svg');
      expect(setSrcSpy.calls.all()[0].args[2]).toEqual({ crossOrigin: 'anonymous' });

      const { a, b, c, d, tx, ty } = imageConfig.transformMatrix;
      expect(transformSpy.calls.all()[0].args[1]).toEqual([a, b, c, d, tx, ty]);

      ['lockRotation', 'lockScalingX', 'lockScalingY', 'lockMovementX', 'lockMovementY'].forEach((attr) => {
        expect(resultImage[attr]).toBe(true);
      });
      expect(resultImage.hasControls).toBe(false);
      expect(resultImage.selectable).toBe(false);
      expect(resultImage.name).toBe('revised');
    });

    it('should fetch images and apply image settings, and apply transform values to the original image', async () => {
      const transforms = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const imageConfig = <any>{
        url: 'blah://location/of/image1.svg',
        color: '#A10000',
        transformMatrix: transforms,
        options: {
          name: 'original',
        },
      };
      const optionsSpy = spyOn(fabric.Image.prototype, 'setOptions').and.callThrough();
      const setSrcSpy = spyOn(fabric.Image.prototype as any, 'setSrc').and.callFake(
        (src: any, callback: any, options: any) => {
          callback();
          return;
        }
      );
      const transformSpy = spyOn(fabric.util as any, 'applyTransformToObject');

      const resultImage = await drawingCompareProcessor.loadImage(imageConfig);

      expect(optionsSpy).toHaveBeenCalledWith({ name: 'original' });
      expect(setSrcSpy.calls.all()[0].args[0]).toEqual('blah://location/of/image1.svg');
      expect(setSrcSpy.calls.all()[0].args[2]).toEqual({ crossOrigin: 'anonymous' });

      const { a, b, c, d, tx, ty } = imageConfig.transformMatrix;
      expect(transformSpy.calls.all()[0].args[1]).toEqual([a, b, c, d, tx, ty]);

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
      const optionsSpy = spyOn(fabric.Image.prototype, 'setOptions').and.callThrough();
      const setSrcSpy = spyOn(fabric.Image.prototype as any, 'setSrc').and.callFake(
        (src: any, callback: any, options: any) => {
          callback();
          return;
        }
      );
      const transformSpy = spyOn(fabric.util as any, 'applyTransformToObject');

      const resultImage = await drawingCompareProcessor.loadImage(imageConfig);

      expect(optionsSpy).toHaveBeenCalledWith({ name: 'revised' });
      expect(setSrcSpy.calls.all()[0].args[0]).toEqual('blah://location/of/image2.svg');
      expect(setSrcSpy.calls.all()[0].args[2]).toEqual({ crossOrigin: 'anonymous' });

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
      const optionsSpy = spyOn(fabric.Image.prototype, 'setOptions').and.callThrough();
      spyOn(fabric.util as any, 'applyTransformToObject');

      await expectAsync(drawingCompareProcessor.loadImage(imageConfig)).toBeRejected()
    });
  });

  describe('applyColorToImage()', () => {
    it('should apply a color to the provided image using fabric filter', () => {
      const image = new fabric.Image();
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
      const filtersSpy = spyOn(fabric.Image.prototype, 'applyFilters');

      drawingCompareProcessor.applyColorToImage(image, '#A10000');

      expect(filtersSpy).toHaveBeenCalled();
      expect((image.filters[0] as any).color).toBe('#A10000');
      expect(image.filters.length).toBe(1);
    });
  });

  describe('addImageToCanvas()', () => {
    it('should add image to the background canvas', () => {
        const image = new fabric.Image();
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
    [{ opacity: .42, name: 'frodo' }, { opacity: .42 }, null].forEach(imageObject => {
      it(`should do nothing if there is no matching canvas image (image is: ${JSON.stringify(imageObject)})`, () => {
        const image = <any>{ opacity: .42, name: 'frodo' };
        (ActiveCanvas.backgroundCanvas.getObjects as jasmine.Spy).and.returnValue([image]);

        drawingCompareProcessor.hideImage(ImageName.revised);

        expect(ActiveCanvas.backgroundCanvas.getObjects).toHaveBeenCalled();
        expect(image.opacity).toBe(.42);
      });
    });

    it('should find the specified image in the canvas objects and set it to hidden', () => {
      const originalImage = <any>{ opacity: 1, name: ImageName.original };
      const revisedImage = <any>{ opacity: .65, name: ImageName.revised };
      (ActiveCanvas.backgroundCanvas.getObjects as jasmine.Spy).and.returnValue([originalImage, revisedImage]);

      drawingCompareProcessor.hideImage(ImageName.original);

      expect(ActiveCanvas.backgroundCanvas.getObjects).toHaveBeenCalled();
      expect(originalImage.opacity).toBe(0);
    });
  });

  describe('hideAnnotations()', () => {
    it(`should not hide annotations if name values do not match`, () => {
      const objects = [{ opacity: .42, name: 'frodo' }, { opacity: .42 }, null];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(objects);

      drawingCompareProcessor.hideAnnotations(ManualAlignStep.step1);

      expect(ActiveCanvas.canvas.getObjects).toHaveBeenCalled();
      expect(objects[0].opacity).toBe(.42);
      expect(objects[1].opacity).toBe(.42);
    });

    it('should find the specified annotations in the canvas objects and set them to hidden', () => {
      const objects = [{ opacity: 1, name: ManualAlignStep.step1 }, { opacity: .65, name: ManualAlignStep.step2 }];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(objects);

      drawingCompareProcessor.hideAnnotations(ManualAlignStep.step1);

      expect(ActiveCanvas.canvas.getObjects).toHaveBeenCalled();
      expect(objects[0].opacity).toBe(0);
      expect(objects[1].opacity).toBe(.65);
    });
  });

  describe('removeAllAnnotations()', () => {
    it(`should not remove annotations if name values do not match`, () => {
      const objects = <any>[{ opacity: .42, name: 'frodo' }, { opacity: .42 }, null];
      ActiveCanvas.canvas._objects = objects;
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(objects);
      (ActiveCanvas.canvas.remove as jasmine.Spy).and.callFake((obj:any)=>{
        const i = ActiveCanvas.canvas._objects.findIndex(canvasObj => canvasObj === obj);
        ActiveCanvas.canvas._objects.splice(i);
      });

      drawingCompareProcessor.removeAllAnnotations();

      expect(ActiveCanvas.canvas.getObjects).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.remove).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas._objects.length).toBe(3);
    });

    it('should remove all annotations that were added during manual alignment', () => {
      const objects = <any>[{ opacity: 1, name: ManualAlignStep.step1}, { opacity: 1, name: ManualAlignStep.step2}];
      ActiveCanvas.canvas._objects = objects;
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(objects);
      (ActiveCanvas.canvas.remove as jasmine.Spy).and.callFake((obj:any)=>{
        const i = ActiveCanvas.canvas._objects.findIndex(canvasObj => canvasObj === obj);
        ActiveCanvas.canvas._objects.splice(i);
      });

      drawingCompareProcessor.removeAllAnnotations();

      expect(ActiveCanvas.canvas.getObjects).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalled();
      expect(ActiveCanvas.canvas._objects.length).toBe(0);
    });
  });

  describe('removeAllImages()', () => {
    it(`should not remove images if name values do not match`, () => {
      const objects = <any>[{ opacity: .42, name: 'frodo' }, { opacity: .42 }, null];
      ActiveCanvas.backgroundCanvas._objects = objects;
      (ActiveCanvas.backgroundCanvas.getObjects as jasmine.Spy).and.returnValue(objects);
      (ActiveCanvas.backgroundCanvas.remove as jasmine.Spy).and.callFake((obj:any)=>{
        const i = ActiveCanvas.backgroundCanvas._objects.findIndex(canvasObj => canvasObj === obj);
        ActiveCanvas.backgroundCanvas._objects.splice(i);
      });

      drawingCompareProcessor.removeAllImages();

      expect(ActiveCanvas.backgroundCanvas.getObjects).toHaveBeenCalled();
      expect(ActiveCanvas.backgroundCanvas.remove).not.toHaveBeenCalled();
      expect(ActiveCanvas.backgroundCanvas._objects.length).toBe(3);
    });

    it('should remove all images that were added during manual alignment', () => {
      const objects = <any>[
        { opacity: .65, name: ImageName.revised},
        { opacity: 0, name: ImageName.revisedNoTransformations},
        { opacity: 1, name: ImageName.original}
      ];
      ActiveCanvas.backgroundCanvas._objects = objects;
      (ActiveCanvas.backgroundCanvas.getObjects as jasmine.Spy).and.returnValue(objects);
      (ActiveCanvas.backgroundCanvas.remove as jasmine.Spy).and.callFake((obj:any)=>{
        const i = ActiveCanvas.backgroundCanvas._objects.findIndex(canvasObj => canvasObj === obj);
        ActiveCanvas.backgroundCanvas._objects.splice(i);
      });

      drawingCompareProcessor.removeAllImages();

      expect(ActiveCanvas.backgroundCanvas.getObjects).toHaveBeenCalled();
      expect(ActiveCanvas.backgroundCanvas.remove).toHaveBeenCalled();
      expect(ActiveCanvas.backgroundCanvas._objects.length).toBe(0);
    });
  });

  describe('getImageObject()', () => {
    it('should find the specified image in the canvas objects and return it', () => {
      const originalImage = <any>{ opacity: 1, name: ImageName.original };
      const revisedImage = <any>{ opacity: .65, name: ImageName.revised };
      (ActiveCanvas.backgroundCanvas.getObjects as jasmine.Spy).and.returnValue([originalImage, revisedImage]);

      const result = drawingCompareProcessor.getImageObject(ImageName.original);

      expect(ActiveCanvas.backgroundCanvas.getObjects).toHaveBeenCalled();
      expect(result.opacity).toBe(1);
      expect(result.name).toBe(ImageName.original);
    });
  });

  describe('getCanvasCenter()', () => {
    it('should return the center values of the canvas', () => {
      const centerSpy = (ActiveCanvas.backgroundCanvas.getCenter as jasmine.Spy);

      const result = drawingCompareProcessor.getCanvasCenter();

      expect(centerSpy).toHaveBeenCalled();
      expect(result.top).toBe(0);
      expect(result.left).toBe(0);
    });
  });

  describe('resetRevisedImage()', () => {
    it('should return a cloned version of the revised image with transformations removed', () => {
      const revisedImage = new fabric.Image();
      revisedImage.setOptions({
        top: 0,
        left: 0,
        opacity: 0,
        name: ImageName.revised
      });

      const getImageSpy = spyOn(drawingCompareProcessor, 'getImageObject').and.returnValue(revisedImage);
      const transformSpy = spyOn(fabric.util as any, 'applyTransformToObject');
      const centerSpy = spyOn(drawingCompareProcessor, 'getCanvasCenter').and.returnValue({ top: 75, left: 150 });

      const result = drawingCompareProcessor.resetRevisedImage();

      expect(getImageSpy).toHaveBeenCalledWith(ImageName.revised);
      expect(centerSpy).toHaveBeenCalled();
      expect(transformSpy.calls.all()[0].args[1]).toEqual([1,0,0,1,0,0]);

      expect(result.opacity).toBe(1);
      expect(result.name).toBe(ImageName.revisedNoTransformations);
      expect(result.top).toBe(75);
      expect(result.left).toBe(150);
    });

    it('should do nothing if the revised image is not found', () => {
      const getImageSpy = spyOn(drawingCompareProcessor, 'getImageObject').and.returnValue(null);
      const transformSpy = spyOn(fabric.util as any, 'applyTransformToObject');
      const centerSpy = spyOn(drawingCompareProcessor, 'getCanvasCenter').and.returnValue({ top: 75, left: 150 });

      const result = drawingCompareProcessor.resetRevisedImage();

      expect(getImageSpy).toHaveBeenCalledWith(ImageName.revised);
      expect(centerSpy).not.toHaveBeenCalled();
      expect(transformSpy).not.toHaveBeenCalled();
    });
  });

  describe('adjustImagePositionIfNoOtherTransforms()', () => {
    it('should add the positive of the ty to the image top value and the positive tx value to the image left value if tx < 0 and ty > 0', () => {
      const imageConfig = {
        image: {top:50, left: 50},
        transformMatrix: {tx: -90.865, ty: 156.4532}
      };

      drawingCompareProcessor.adjustImagePositionIfNoOtherTransforms(<any>imageConfig);

      expect(imageConfig.image.top).toBe(206.4532);
      expect(imageConfig.image.left).toBe(140.865);
    });

    it('should add the ty value to the image top value and subtract the tx value from the image left value if tx and ty > 0', () => {
      const imageConfig = {
        image: {top:50, left: 50},
        transformMatrix: {tx: 215.5646, ty: 106.465}
      };

      drawingCompareProcessor.adjustImagePositionIfNoOtherTransforms(<any>imageConfig);

      expect(imageConfig.image.top).toBe(156.465);
      expect(imageConfig.image.left).toBe(-165.5646);
    });

    it('should subtract the positive of the ty to the image top value and add the positive of the tx value to the image left value if tx < 0 and ty < 0', () => {
      const imageConfig = {
        image: {top:50, left: 50},
        transformMatrix: {tx: -90.865, ty: -156.4532}
      };

      drawingCompareProcessor.adjustImagePositionIfNoOtherTransforms(<any>imageConfig);

      expect(imageConfig.image.top.toFixed(4)).toBe("-106.4532");
      expect(imageConfig.image.left.toFixed(3)).toBe("140.865");
    });

    it('should subtract the ty value from the image top value and subtract the positive of the tx value from the image left value if tx > 0 and ty < 0', () => {
      const imageConfig = {
        image: {top:50, left: 50},
        transformMatrix: {tx: 90.865, ty: -156.4532}
      };

      drawingCompareProcessor.adjustImagePositionIfNoOtherTransforms(<any>imageConfig);

      expect(imageConfig.image.top.toFixed(4)).toBe("-106.4532");
      expect(imageConfig.image.left.toFixed(3)).toBe("-40.865");
    });
  });
});
