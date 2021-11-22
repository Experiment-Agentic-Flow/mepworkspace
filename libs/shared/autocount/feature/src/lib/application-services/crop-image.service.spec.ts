import { TestBed } from '@angular/core/testing';

import { CropImageService } from './crop-image.service';
import { PatternSearchArea } from '@hcworkspace/shared/autocount/model';

describe('CropImageService', () => {
  let service: CropImageService;
  const areas: PatternSearchArea[] = [
    {
      patternHeight: 4,
      patternWidth: 5,
      patternX: 6,
      patternY: 7,
    },
  ];

  const url = '__Test__';
  const padding = 0;
  const dataUrl = '_Test_Data_URL_';
  let spyOnCreateImage;
  let spyOnToDataURL;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CropImageService);

    spyOnCreateImage = spyOn<any>(service, 'createImage').and.returnValue(Promise.resolve({}));

    const canvasRenderingContext2dMock = {
      drawImage: jasmine.createSpy('canvas2D.drawImage'),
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
    spyOn(canvas, 'getContext').and.callThrough();
    spyOnToDataURL = spyOn(canvas, 'toDataURL').and.callThrough();

    spyOn(document, 'createElement').and.returnValue(<any>canvas);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getDataUrls()', () => {
    it('should create image url', async () => {
      const dataUrls = await service.getDataUrls(areas, url, padding);
      expect(dataUrls.length).toEqual(1);
      expect(dataUrls[0]).toEqual(dataUrl);
    });

    it('should invalidate cache on change url', async () => {
      const sypInvalidateCache = spyOn<any>(service, 'invalidateCache');
      await service.getDataUrls(areas, url, padding);
      expect(sypInvalidateCache).toHaveBeenCalledTimes(1);

      sypInvalidateCache.calls.reset();

      //change url
      await service.getDataUrls(areas, url + '_', padding);
      expect(sypInvalidateCache).toHaveBeenCalledTimes(1);
    });

    it('should not invalidate cache when url remains the same', async () => {
      const sypInvalidateCache = spyOn<any>(service, 'invalidateCache');
      await service.getDataUrls(areas, url, padding);
      expect(sypInvalidateCache).toHaveBeenCalledTimes(1);

      sypInvalidateCache.calls.reset();

      await service.getDataUrls(areas, url, padding);
      expect(sypInvalidateCache).not.toHaveBeenCalled();
    });

    it('should create image on change url', async () => {
      await service.getDataUrls(areas, url, padding);
      expect(spyOnCreateImage).toHaveBeenCalledTimes(1);

      spyOnCreateImage.calls.reset();

      //change url
      await service.getDataUrls(areas, url + '_', padding);
      expect(spyOnCreateImage).toHaveBeenCalledTimes(1);
    });

    it('should not create image when url remains the same', async () => {
      await service.getDataUrls(areas, url, padding);
      expect(spyOnCreateImage).toHaveBeenCalledTimes(1);

      spyOnCreateImage.calls.reset();

      //change url
      await service.getDataUrls(areas, url, padding);
      expect(spyOnCreateImage).not.toHaveBeenCalled();
    });

    it('should create data url when change area', async () => {
      let dataUrls = await service.getDataUrls(areas, url, padding);
      expect(spyOnToDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);

      spyOnToDataURL.calls.reset();

      const secondAreas: PatternSearchArea[] = [
        {
          patternHeight: 8,
          patternWidth: 9,
          patternX: 10,
          patternY: 11,
        },
      ];

      dataUrls = await service.getDataUrls(secondAreas, url, padding);
      expect(spyOnToDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);
    });

    it('should not create data url when not change area', async () => {
      let dataUrls = await service.getDataUrls(areas, url, padding);
      expect(spyOnToDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);

      spyOnToDataURL.calls.reset();

      dataUrls = await service.getDataUrls(areas, url, padding);
      expect(spyOnToDataURL).not.toHaveBeenCalled();
      expect(dataUrls.length).toEqual(1);
    });
  });
});
