import { TestBed } from '@angular/core/testing';
import { ImageService } from './image.service';

describe('ImageService', () => {
  let imageService: ImageService;

  let canvas: HTMLCanvasElement;

  const url = '__Test__';
  const dataUrl = '_Test_Data_URL_';
  let imageData: ImageData;

  beforeEach(() => {
    imageData = {
      data: new Uint8ClampedArray([0, 0, 0, 255]),
      height: 100,
      width: 100,
    } as ImageData;

    canvas = {
      getContext: jasmine.createSpy('canvas.getContext').and.returnValue({
        drawImage: jasmine.createSpy('ctx.drawImage'),
        rotate: jasmine.createSpy('ctx.rotate'),
        translate: jasmine.createSpy('ctx.translate'),
        getImageData: jasmine.createSpy('canvas2D.getImageData').and.callFake(function (x, y, width, height) {
          return imageData;
        }),
      }) as any,
      toDataURL: jasmine.createSpy('canvas.toDataURL').and.returnValue(dataUrl) as any,
      width: 0,
      height: 0,
    } as HTMLCanvasElement;

    spyOn(document, 'createElement').and.returnValue(canvas);

    imageService = TestBed.inject(ImageService);
  });

  describe('loadImage', () => {
    it('should resolve a new image after it was loaded', async () => {
      const img = {
        set onload(value) {
          value();
        },
      } as HTMLImageElement;
      spyOn(window, 'Image').and.callFake(function () {
        return img;
      });

      const result = await imageService.loadImage('test-url');

      expect(result).toBe(img);
      expect(result.src).toBe('test-url');
      expect(result.crossOrigin).toBe('anonymous');
    });

    it('should reject with error when image failed to load', (done) => {
      const img = {} as HTMLImageElement;
      spyOn(window, 'Image').and.callFake(function () {
        return img;
      });

      imageService.loadImage('invalid-url').catch((error) => {
        expect(error).toEqual('💣');
        done();
      });
      img.onerror('💣');
    });
  });

  describe('loadImageFromFile', () => {
    it('should create object url and load image', async () => {
      spyOn(URL, 'createObjectURL').and.returnValue('test-object-url');
      spyOn(URL, 'revokeObjectURL');

      const img = { id: 'test-image-id' } as HTMLImageElement;
      spyOn(imageService, 'loadImage').and.resolveTo(img);

      const file = { name: 'test-file-name' } as File;
      const result = await imageService.loadImageFromFile(file);

      expect(result).toBe(img);
      expect(URL.createObjectURL).toHaveBeenCalledWith(file);
      expect(imageService.loadImage).toHaveBeenCalledWith('test-object-url');
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('test-object-url');
      expect(imageService.loadImage).toHaveBeenCalledBefore(URL.revokeObjectURL);
    });
  });

  describe('getCroppedImageDataURLs()', () => {
    const areas = <any>[
      {
        height: 4,
        width: 5,
        x: 6,
        y: 7,
      },
    ];
    const padding = 0;

    beforeEach(() => {
      spyOn(imageService, 'loadImage').and.returnValue(<any>{});
    });

    [0, 90, 180, 270, 306].forEach((rotation) => {
      it(`should create image url for rotation = "${rotation}"`, async () => {
        const dataUrls = await imageService.getCroppedImageDataURLs(areas, url, padding, rotation);
        expect(dataUrls.length).toEqual(1);
        expect(dataUrls[0]).toEqual(dataUrl);
      });
    });

    it('should invalidate cache on change url', async () => {
      const spyInvalidateCache = spyOn<any>(imageService, 'invalidateCache');
      await imageService.getCroppedImageDataURLs(areas, url, padding);
      expect(spyInvalidateCache).toHaveBeenCalledTimes(1);

      spyInvalidateCache.calls.reset();

      //change url
      await imageService.getCroppedImageDataURLs(areas, url + '_', padding);
      expect(spyInvalidateCache).toHaveBeenCalledTimes(1);
    });

    it('should not invalidate cache when url remains the same', async () => {
      const sypInvalidateCache = spyOn<any>(imageService, 'invalidateCache');
      await imageService.getCroppedImageDataURLs(areas, url, padding);
      expect(sypInvalidateCache).toHaveBeenCalledTimes(1);

      sypInvalidateCache.calls.reset();

      await imageService.getCroppedImageDataURLs(areas, url, padding);
      expect(sypInvalidateCache).not.toHaveBeenCalled();
    });

    it('should create image on change url', async () => {
      await imageService.getCroppedImageDataURLs(areas, url, padding);
      expect(imageService.loadImage).toHaveBeenCalledTimes(1);

      //change url
      await imageService.getCroppedImageDataURLs(areas, url + '_', padding);
      expect(imageService.loadImage).toHaveBeenCalledTimes(2);
    });

    it('should not create image when url remains the same', async () => {
      await imageService.getCroppedImageDataURLs(areas, url, padding);
      expect(imageService.loadImage).toHaveBeenCalledTimes(1);

      //change url
      await imageService.getCroppedImageDataURLs(areas, url, padding);
      expect(imageService.loadImage).toHaveBeenCalledTimes(1);
    });

    it('should create data url when change area', async () => {
      let dataUrls = await imageService.getCroppedImageDataURLs(areas, url, padding);
      expect(canvas.toDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);

      (canvas.toDataURL as jasmine.Spy).calls.reset();

      const secondAreas = <any>[
        {
          height: 8,
          width: 9,
          x: 10,
          y: 11,
        },
      ];

      dataUrls = await imageService.getCroppedImageDataURLs(secondAreas, url, padding);
      expect(canvas.toDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);
    });

    it('should create data url when change rotation', async () => {
      let dataUrls = await imageService.getCroppedImageDataURLs(areas, url, padding, 0);
      expect(canvas.toDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);

      (canvas.toDataURL as jasmine.Spy).calls.reset();

      dataUrls = await imageService.getCroppedImageDataURLs(areas, url, padding, 90);
      expect(canvas.toDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);
    });

    it('should not create data url when not change area and rotation', async () => {
      let dataUrls = await imageService.getCroppedImageDataURLs(areas, url, padding);
      expect(canvas.toDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);

      (canvas.toDataURL as jasmine.Spy).calls.reset();

      dataUrls = await imageService.getCroppedImageDataURLs(areas, url, padding);
      expect(canvas.toDataURL).not.toHaveBeenCalled();
      expect(dataUrls.length).toEqual(1);
    });
  });

  describe('getCroppedImageData()', () => {
    beforeEach(() => {
      spyOn(imageService, 'loadImage').and.returnValue(<any>{});
    });

    it('should return ImageData for a given area, url, padding, and rotation', async () => {
      const area = { width: 100, height: 100, x: 0, y: 0 };
      const url = 'test-url';
      const padding = 0;
      const rotation = 0;

      const imageDataResult = await imageService.getCroppedImageData(area, url, padding, rotation);
      expect(imageDataResult).toBe(imageData);
      expect(imageService.loadImage).toHaveBeenCalledWith(url);
    });

    it('should throw error if canvas context is missing', async () => {
      const area = { width: 100, height: 100, x: 0, y: 0 };
      const url = 'test-url';
      const padding = 0;

      canvas.getContext = () => {
        return null;
      };

      try {
        await imageService.getCroppedImageData(area, url, padding);
      } catch (error) {
        expect(error).toEqual(new Error('Failed to create canvas context'));
      }
    });
  });
});
