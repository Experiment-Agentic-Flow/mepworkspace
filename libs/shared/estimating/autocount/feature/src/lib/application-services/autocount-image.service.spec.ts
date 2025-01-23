import { TestBed } from '@angular/core/testing';

import { SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { MockService } from 'ng-mocks';
import { AutocountImageService } from './autocount-image.service';

describe('AutocountImageService', () => {
  let service: AutocountImageService;
  let imageService: ImageService;
  let searchResult;
  const dataUrl = '_Test_Data_URL_';

  beforeEach(() => {
    searchResult = {
      searchId: 'searchId:1',
      url: 'test-Url',
      width: 10,
      height: 11,
      matches: [
        { centerX: 1, centerY: 2, confidence: 1, width: 10, height: 20 },
        { centerX: 3, centerY: 4, confidence: 2, width: 30, height: 40 },
        { centerX: 5, centerY: 6, confidence: 1, width: 50, height: 60 },
      ],
    } as SearchResult;

    imageService = MockService(ImageService);
    jest.spyOn(imageService, 'getCroppedImageDataURLs').mockReturnValue(Promise.resolve([dataUrl]));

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
    it('should not generate pattern data URL for undefined search ', async () => {
      searchResult = undefined;

      const patternDataURL = await service.generatePatternDataUrl(searchResult);
      expect(imageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
      expect(patternDataURL).toEqual(undefined);
    });

    it('should not generate pattern data URL for undefined search url ', async () => {
      searchResult.url = undefined;

      const patternDataURL = await service.generatePatternDataUrl(searchResult);
      expect(imageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
      expect(patternDataURL).toEqual(undefined);
    });

    it('should not generate pattern data URL for empty subsearch matches array ', async () => {
      searchResult.subSearches = [
        {
          searchId: 'subSearchId:1',
          url: 'test-Url-subsearch1',
          width: 20,
          height: 31,
          matches: [],
        },
        {
          searchId: 'subSearchId:2',
          url: 'test-Url-subsearch2',
          width: 30,
          height: 41,
          matches: [],
        },
      ];

      const patternDataURL = await service.generatePatternDataUrl(searchResult, 'subSearchId:1');
      expect(imageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
      expect(patternDataURL).toBe(undefined);
    });

    it('should not generate pattern data URL for undefined matches ', async () => {
      searchResult.matches = undefined;

      const patternDataURL = await service.generatePatternDataUrl(searchResult);
      expect(imageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
      expect(patternDataURL).toEqual(undefined);
    });

    it('should generate pattern data url', async () => {
      const patternDataURL = await service.generatePatternDataUrl(searchResult);

      expect(imageService.getCroppedImageDataURLs).toHaveBeenCalledWith(
        [{ width: 10, height: 11, x: 3, y: 4 }],
        searchResult.url,
        0,
        0
      );
      expect(patternDataURL).toEqual(dataUrl);
    });

    it('should generate pattern data url for automated search', async () => {
      searchResult.isAutomated = true;
      const patternDataURL = await service.generatePatternDataUrl(searchResult);

      expect(imageService.getCroppedImageDataURLs).toHaveBeenCalledWith(
        [{ width: 30, height: 40, x: 3, y: 4 }],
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
            { centerX: 1, centerY: 2, confidence: 1, width: 10, height: 20 },
            { centerX: 3, centerY: 4, confidence: 2, width: 30, height: 40 },
            { centerX: 5, centerY: 6, confidence: 1, width: 50, height: 60 },
          ],
        },
        {
          searchId: 'subSearchId:2',
          url: 'test-Url-subsearch2',
          width: 30,
          height: 41,
          matches: [
            { centerX: 1, centerY: 2, confidence: 1, width: 10, height: 20 },
            { centerX: 3, centerY: 4, confidence: 2, width: 30, height: 40 },
            { centerX: 5, centerY: 6, confidence: 1, width: 50, height: 60 },
          ],
        },
      ];

      const patternDataURL = await service.generatePatternDataUrl(searchResult, 'subSearchId:2');

      expect(imageService.getCroppedImageDataURLs).toHaveBeenCalledWith(
        [{ width: 30, height: 41, x: 3, y: 4 }],
        searchResult.subSearches[1].url,
        0,
        0
      );
      expect(patternDataURL).toEqual(dataUrl);
    });
  });

  describe('getCroppedImageDataURLs', () => {
    it('should call image service to get the cropped image data urls', async () => {
      const croppedImageDataURLs = await service.getCroppedImageDataURLs(
        [{ patternWidth: 10, patternHeight: 11, patternX: 3, patternY: 4 }],
        searchResult.url,
        0
      );

      expect(croppedImageDataURLs).toEqual([dataUrl]);
    });
  });
});
