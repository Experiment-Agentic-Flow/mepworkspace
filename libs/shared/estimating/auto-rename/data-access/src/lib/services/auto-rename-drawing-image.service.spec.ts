import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';

import { ImageService } from '@hcworkspace/shared/utilities/image';
import { AutoRenameDrawingImageService } from './auto-rename-drawing-image.service';

describe('AutoRenameDrawingImageService', () => {
  let service: AutoRenameDrawingImageService;
  let imageService: ImageService;
  const dataUrl = '_Test_Data_URL_';

  beforeEach(() => {
    jest.clearAllMocks();
    imageService = MockService(ImageService);
    jest.spyOn(imageService, 'getCroppedImageDataURLs').mockReturnValue(Promise.resolve([dataUrl]));

    TestBed.configureTestingModule({
      imports: [],
      providers: [{ provide: ImageService, useFactory: () => imageService }],
    });
    service = TestBed.inject(AutoRenameDrawingImageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getCroppedImageDataURLs', () => {
    it('should call image service to get the cropped image data urls', async () => {
      const croppedImageDataURLs = await service.getCroppedImageDataURLs(
        [{ patternWidth: 10, patternHeight: 11, patternX: 3, patternY: 4 }],
        'url'
      );

      expect(croppedImageDataURLs).toEqual([dataUrl]);
    });
  });
});
