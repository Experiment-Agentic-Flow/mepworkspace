import { TestBed } from '@angular/core/testing';
import { ImageService } from './image.service';

fdescribe('ImageService', () => {
  let imageService: ImageService;
  const areas = <any>[
    {
      height: 4,
      width: 5,
      x: 6,
      y: 7,
    },
  ];

  let spyOnToDataURL;
  const url = '__Test__';
  const padding = 0;
  const dataUrl = '_Test_Data_URL_';
  let imageData = {
    data: new Uint8ClampedArray([0, 0, 0, 255]),
    height: 100,
    width: 100,
  } as ImageData;

  const canvasRenderingContext2dMock = {
    drawImage: jasmine.createSpy('canvas2D.drawImage'),
    rotate: jasmine.createSpy('canvas2D.rotate'),
    translate: jasmine.createSpy('canvas2D.translate'),
    getImageData: jasmine.createSpy('canvas2D.getImageData').and.callFake(function (x, y, width, height) {
      return imageData;
    }),
  };

  const canvas = {
    getContext: () => {
      return canvasRenderingContext2dMock;
    },
    toDataURL: () => {
      return dataUrl;
    },
    width: 0,
    height: 0,
  };

  beforeEach(() => {
    spyOn(canvas, 'getContext').and.callThrough();
    spyOnToDataURL = spyOn(canvas, 'toDataURL').and.callThrough();

    spyOn(document, 'createElement').and.returnValue(<any>canvas);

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

  describe('getCroppedImageDataURLs()', () => {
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
      expect(spyOnToDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);

      spyOnToDataURL.calls.reset();

      const secondAreas = <any>[
        {
          height: 8,
          width: 9,
          x: 10,
          y: 11,
        },
      ];

      dataUrls = await imageService.getCroppedImageDataURLs(secondAreas, url, padding);
      expect(spyOnToDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);
    });

    it('should create data url when change rotation', async () => {
      let dataUrls = await imageService.getCroppedImageDataURLs(areas, url, padding, 0);
      expect(spyOnToDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);

      spyOnToDataURL.calls.reset();

      dataUrls = await imageService.getCroppedImageDataURLs(areas, url, padding, 90);
      expect(spyOnToDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);
    });

    it('should not create data url when not change area and rotation', async () => {
      let dataUrls = await imageService.getCroppedImageDataURLs(areas, url, padding);
      expect(spyOnToDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);

      spyOnToDataURL.calls.reset();

      dataUrls = await imageService.getCroppedImageDataURLs(areas, url, padding);
      expect(spyOnToDataURL).not.toHaveBeenCalled();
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
