import { TestBed } from '@angular/core/testing';
import ActiveCanvas from '../+state/active-canvas';
import { DrawingCompareProcessor } from './drawing-compare.processor';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import { ImageName } from '@hcworkspace/shared/annotations/model';

describe('DrawingCompareProcessor', () => {
  let drawingCompareProcessor: DrawingCompareProcessor;

  beforeEach(() => {
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    drawingCompareProcessor = TestBed.configureTestingModule({}).inject(DrawingCompareProcessor);
  });

  describe('configureImages()', () => {
    it('should use provided drawing info to generate image configurations', () => {
      const drawingsConfig = <any>{
        originalDrawing: { imagePath: 'blah://location/of/image1.svg' },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      };
      const transformValues = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      (ActiveCanvas.backgroundCanvas.getCenter as jasmine.Spy).and.returnValue({ top: 75, left: 150 });

      const [originalImageConfig, revisedImageConfig] = drawingCompareProcessor.configureImages(drawingsConfig, transformValues);

      expect(ActiveCanvas.backgroundCanvas.getCenter).toHaveBeenCalled();

      expect(originalImageConfig.color).toBe('#A10000');
      expect(originalImageConfig.url).toBe(drawingsConfig.originalDrawing.imagePath);
      expect(originalImageConfig.options.opacity).toBe(1);
      expect(originalImageConfig.options.name).toBe('original');
      expect(originalImageConfig.options.top).toBe(75);
      expect(originalImageConfig.options.left).toBe(150);

      expect(revisedImageConfig.color).toBe('#012394');
      expect(revisedImageConfig.url).toBe(drawingsConfig.revisedDrawing.imagePath);
      expect(revisedImageConfig.transformValues).toEqual(transformValues);
      expect(revisedImageConfig.options.opacity).toBe(.65);
      expect(revisedImageConfig.options.name).toBe('revised');
      expect(revisedImageConfig.options.top).toBe(75);
      expect(revisedImageConfig.options.left).toBe(150);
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
        transformValues: transforms,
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

      const { a, b, c, d, tx, ty } = imageConfig.transformValues;
      expect(transformSpy.calls.all()[0].args[1]).toEqual([a, b, c, d, tx, ty]);

      ['lockRotation', 'lockScalingX', 'lockScalingY', 'lockMovementX', 'lockMovementY'].forEach((attr) => {
        expect(resultImage[attr]).toBe(true);
      });
      expect(resultImage.hasControls).toBe(false);
      expect(resultImage.selectable).toBe(false);
      expect(resultImage.name).toBe('revised');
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
    [{ opacity: .42, name: 'frodo' }, { opacity: .42 }].forEach(imageObject => {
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

});
