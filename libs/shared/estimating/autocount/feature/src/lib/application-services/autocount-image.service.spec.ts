import { TestBed } from '@angular/core/testing';

import { SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { MockService } from 'ng-mocks';
import { AutocountImageService } from './autocount-image.service';

describe('AutocountImageService', () => {
  let service: AutocountImageService;
  let imageService: ImageService;
  let searchResult: SearchResult;
  const dataUrl = '_Test_Data_URL_';

  beforeEach(() => {
    jest.clearAllMocks();

    imageService = MockService(ImageService);
    jest.spyOn(imageService, 'getCroppedImageDataURLs').mockResolvedValue([dataUrl]);

    searchResult = {
      searchId: 'searchId:1',
      url: 'test-Url',
      centerX: 9,
      centerY: 10,
      width: 10,
      height: 11,
      matches: [
        { centerX: 1, centerY: 2, confidence: 1, width: 100, height: 200 },
        { centerX: 3, centerY: 4, confidence: 2, width: 300, height: 400 },
        { centerX: 5, centerY: 6, confidence: 1, width: 500, height: 600 },
      ],
    } as SearchResult;

    TestBed.configureTestingModule({
      imports: [],
      providers: [{ provide: ImageService, useFactory: () => imageService }],
    });
    service = TestBed.inject(AutocountImageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('generatePatternDataUrl()', () => {
    it('should return undefined when search is undefined', async () => {
      const patternDataURL = await service.generatePatternDataUrl(undefined);

      expect(imageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
      expect(patternDataURL).toEqual(undefined);
    });

    it('should return undefined when search url is undefined', async () => {
      searchResult.url = undefined;

      const patternDataURL = await service.generatePatternDataUrl(searchResult);
      expect(imageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
      expect(patternDataURL).toEqual(undefined);
    });

    it('should use highest confidence match center when matches exist', async () => {
      const patternDataURL = await service.generatePatternDataUrl(searchResult);

      expect(imageService.getCroppedImageDataURLs).toHaveBeenCalledWith(
        [{ width: 10, height: 11, x: 3, y: 4 }],
        searchResult.url,
        0,
        0
      );
      expect(patternDataURL).toEqual(dataUrl);
    });

    it('should use highest confidence match dimensions when search is automated', async () => {
      searchResult.isAutomated = true;

      const patternDataURL = await service.generatePatternDataUrl(searchResult);

      expect(imageService.getCroppedImageDataURLs).toHaveBeenCalledWith(
        [{ width: 300, height: 400, x: 3, y: 4 }],
        searchResult.url,
        0,
        0
      );
      expect(patternDataURL).toEqual(dataUrl);
    });

    it('should use search center and dimensions when matches are empty', async () => {
      searchResult.matches = [];

      const patternDataURL = await service.generatePatternDataUrl(searchResult);

      expect(imageService.getCroppedImageDataURLs).toHaveBeenCalledWith(
        [{ width: 10, height: 11, x: 9, y: 10 }],
        searchResult.url,
        0,
        0
      );
      expect(patternDataURL).toEqual(dataUrl);
    });

    it('should pass rotation when provided', async () => {
      const rotation = 90;
      await service.generatePatternDataUrl(searchResult, rotation);

      expect(imageService.getCroppedImageDataURLs).toHaveBeenCalledWith(
        [{ width: 10, height: 11, x: 3, y: 4 }],
        searchResult.url,
        0,
        rotation
      );
    });

    it('should use the default rotation when getCroppedImageDataURLs is called without one', async () => {
      await service.getCroppedImageDataURLs(
        [{ patternWidth: 10, patternHeight: 11, patternX: 3, patternY: 4 }],
        searchResult.url,
        5
      );

      expect(imageService.getCroppedImageDataURLs).toHaveBeenCalledWith(
        [{ width: 10, height: 11, x: 3, y: 4 }],
        searchResult.url,
        5,
        0
      );
    });
  });

  describe('getCroppedImageDataURLs', () => {
    it('should call image service with mapped areas when pattern search areas are provided', async () => {
      const croppedImageDataURLs = await service.getCroppedImageDataURLs(
        [{ patternWidth: 10, patternHeight: 11, patternX: 3, patternY: 4 }],
        searchResult.url,
        5,
        180
      );

      expect(imageService.getCroppedImageDataURLs).toHaveBeenCalledWith(
        [{ width: 10, height: 11, x: 3, y: 4 }],
        searchResult.url,
        5,
        180
      );
      expect(croppedImageDataURLs).toEqual([dataUrl]);
    });

    it('should use the default rotation when one is not provided', async () => {
      const croppedImageDataURLs = await service.getCroppedImageDataURLs(
        [{ patternWidth: 10, patternHeight: 11, patternX: 3, patternY: 4 }],
        searchResult.url,
        5
      );

      expect(imageService.getCroppedImageDataURLs).toHaveBeenCalledWith(
        [{ width: 10, height: 11, x: 3, y: 4 }],
        searchResult.url,
        5,
        0
      );
      expect(croppedImageDataURLs).toEqual([dataUrl]);
    });
  });
});
