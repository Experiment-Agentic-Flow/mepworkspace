import { TestBed } from '@angular/core/testing';

import { CropImageService } from './crop-image.service';
import { PatternSearchArea, SearchResult } from '@hcworkspace/shared-estimating-autocount-model';
import { ImageUtil } from '@hcworkspace/shared/legacy/util';
import { MockService } from 'ng-mocks';

describe('CropImageService', () => {
  let service: CropImageService;
  let imageUtil: ImageUtil;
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
  let spyOnToDataURL;

  beforeEach(() => {
    imageUtil = MockService(ImageUtil);
    spyOnAllFunctions(imageUtil);

    const canvasRenderingContext2dMock = {
      drawImage: jasmine.createSpy('canvas2D.drawImage'),
      rotate: jasmine.createSpy('canvas2D.rotate'),
      translate: jasmine.createSpy('canvas2D.translate'),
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

    TestBed.configureTestingModule({
      imports: [],
      providers: [{ provide: ImageUtil, useFactory: () => imageUtil }],
    });
    service = TestBed.inject(CropImageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('generatePatternDataUrl()', () => {
    let searchResult;

    beforeEach(() => {
      searchResult = {
        searchId: 'searchId:1',
        url: 'test-Url',
        width: 10,
        height: 11,
        matches: [
          { centerX: 1, centerY: 2, confidence: 1 },
          { centerX: 3, centerY: 4, confidence: 2 },
          { centerX: 5, centerY: 6, confidence: 1 },
        ],
      } as SearchResult;

      spyOn(service, 'getDataUrls').and.returnValue(Promise.resolve([dataUrl]));
    });

    it('should not generate pattern data URL for undefined search ', async () => {
      searchResult = undefined;

      const patternDataURL = await service.generatePatternDataUrl(searchResult);
      expect(service.getDataUrls).not.toHaveBeenCalled();
      expect(patternDataURL).toEqual(undefined);
    });

    it('should not generate pattern data URL for undefined search url ', async () => {
      searchResult.url = undefined;

      const patternDataURL = await service.generatePatternDataUrl(searchResult);
      expect(service.getDataUrls).not.toHaveBeenCalled();
      expect(patternDataURL).toEqual(undefined);
    });

    it('should not generate pattern data URL for undefined matches ', async () => {
      searchResult.matches = undefined;

      const patternDataURL = await service.generatePatternDataUrl(searchResult);
      expect(service.getDataUrls).not.toHaveBeenCalled();
      expect(patternDataURL).toEqual(undefined);
    });

    it('should generate pattern data url', async () => {
      const patternDataURL = await service.generatePatternDataUrl(searchResult);

      expect(service.getDataUrls).toHaveBeenCalledWith(
        [{ patternWidth: 10, patternHeight: 11, patternX: 3, patternY: 4 }],
        searchResult.url,
        0,
        0
      );
      expect(patternDataURL).toEqual(dataUrl);
    });

    it('should generate pattern data url for search with subsearches', async () => {
      searchResult.subSearches = [
        {
          searchId: 'subSearchId:1',
          url: 'test-Url-subsearch1',
          width: 20,
          height: 31,
          matches: [
            { centerX: 1, centerY: 2, confidence: 1 },
            { centerX: 3, centerY: 4, confidence: 2 },
            { centerX: 5, centerY: 6, confidence: 1 },
          ],
        },
        {
          searchId: 'subSearchId:2',
          url: 'test-Url-subsearch2',
          width: 20,
          height: 31,
          matches: [
            { centerX: 1, centerY: 2, confidence: 1 },
            { centerX: 3, centerY: 4, confidence: 2 },
            { centerX: 5, centerY: 6, confidence: 1 },
          ],
        },
      ];

      const patternDataURL = await service.generatePatternDataUrl(searchResult, 'subSearchId:2');

      expect(service.getDataUrls).toHaveBeenCalledWith(
        [{ patternWidth: 20, patternHeight: 31, patternX: 3, patternY: 4 }],
        searchResult.subSearches[1].url,
        0,
        0
      );
      expect(patternDataURL).toEqual(dataUrl);
    });
  });

  describe('getDataUrls()', () => {
    beforeEach(() => {
      (imageUtil.loadImage as jasmine.Spy).and.returnValue({});
    });

    [0, 90, 180, 270, 306].forEach((rotation) => {
      it(`should create image url for rotation = "${rotation}"`, async () => {
        const dataUrls = await service.getDataUrls(areas, url, padding, rotation);
        expect(dataUrls.length).toEqual(1);
        expect(dataUrls[0]).toEqual(dataUrl);
      });
    });

    it('should invalidate cache on change url', async () => {
      const spyInvalidateCache = spyOn<any>(service, 'invalidateCache');
      await service.getDataUrls(areas, url, padding);
      expect(spyInvalidateCache).toHaveBeenCalledTimes(1);

      spyInvalidateCache.calls.reset();

      //change url
      await service.getDataUrls(areas, url + '_', padding);
      expect(spyInvalidateCache).toHaveBeenCalledTimes(1);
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
      expect(imageUtil.loadImage).toHaveBeenCalledTimes(1);

      //change url
      await service.getDataUrls(areas, url + '_', padding);
      expect(imageUtil.loadImage).toHaveBeenCalledTimes(2);
    });

    it('should not create image when url remains the same', async () => {
      await service.getDataUrls(areas, url, padding);
      expect(imageUtil.loadImage).toHaveBeenCalledTimes(1);

      //change url
      await service.getDataUrls(areas, url, padding);
      expect(imageUtil.loadImage).toHaveBeenCalledTimes(1);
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

    it('should create data url when change rotation', async () => {
      let dataUrls = await service.getDataUrls(areas, url, padding, 0);
      expect(spyOnToDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);

      spyOnToDataURL.calls.reset();

      dataUrls = await service.getDataUrls(areas, url, padding, 90);
      expect(spyOnToDataURL).toHaveBeenCalledTimes(1);
      expect(dataUrls.length).toEqual(1);
    });

    it('should not create data url when not change area and rotation', async () => {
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
