import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { MockService } from 'ng-mocks';
import { RequestUtils } from '../utils/request-utils';
import { FabricExtensionsConnectImageCache } from './fabric.extensions.connect-image.cache';

describe('FabricExtensionsConnectImageCache', () => {
  let cache: FabricExtensionsConnectImageCache;

  let imageService: ImageService;
  let projectFilesFacade: ProjectFilesFacade;
  let requestUtils: RequestUtils;

  beforeEach(() => {
    imageService = MockService(ImageService);
    spyOnAllFunctions(imageService);

    projectFilesFacade = MockService(ProjectFilesFacade);
    spyOnAllFunctions(projectFilesFacade);

    requestUtils = MockService(RequestUtils);
    spyOnAllFunctions(requestUtils);
    (requestUtils.honorInProgress as jasmine.Spy).and.callFake((_tag, func) => func());

    cache = TestBed.configureTestingModule({
      providers: [
        { provide: ImageService, useValue: imageService },
        { provide: ProjectFilesFacade, useValue: projectFilesFacade },
        { provide: RequestUtils, useValue: requestUtils },
      ],
    }).inject(FabricExtensionsConnectImageCache);
  });

  it('happy', fakeAsync(async () => {
    const fileId1 = 'connect-file-id-1';
    const downloadUrl1 = 'connect-file-id-1';
    const image1 = document.createElement('img');

    const fileId2 = 'connect-file-id-2';
    const downloadUrl2 = 'connect-file-id-2';
    const image2 = document.createElement('img');

    (projectFilesFacade.getConnectFileDownloadUrl as jasmine.Spy).and.callFake(async (connectFileId: string) => {
      switch (connectFileId) {
        case fileId1: {
          return { url: downloadUrl1 };
        }
        case fileId2: {
          return { url: downloadUrl2 };
        }
      }
    });

    (imageService.loadImage as jasmine.Spy).and.callFake(async (url: string) => {
      switch (url) {
        case downloadUrl1: {
          return image1;
        }
        case downloadUrl2: {
          return image2;
        }
      }
    });

    // get file 1 from cache,
    // should return undefined because it is not cached yet
    {
      const result = cache.getImageFromCache(fileId1);

      expect(requestUtils.honorInProgress).not.toHaveBeenCalled();
      expect(result).toBeUndefined();
    }

    // cache file 1
    // should return image 1 async
    {
      const result = await cache.cacheImage(fileId1);

      expect(requestUtils.honorInProgress).toHaveBeenCalledWith(
        'FabricExtensionsConnectImageCache._cacheImageUrl.connect-file-id-1',
        jasmine.any(Function)
      );
      (requestUtils.honorInProgress as jasmine.Spy).calls.reset();
      expect(result).toBe(image1);
    }

    // cache file 1 again
    // should return image 1 from cache (without making an additional request)
    {
      const result = await cache.cacheImage(fileId1);

      expect(requestUtils.honorInProgress).not.toHaveBeenCalled();
      expect(result).toBe(image1);
    }

    // get file 1 from cache
    // should return image 1 because it was cached
    {
      const result = cache.getImageFromCache(fileId1);
      expect(result).toBe(image1);
    }

    // get file 1 from cache after half the removal time
    // should return image 1 because it is still cached
    {
      tick(cache.CACHE_REMOVAL_TIMEOUT_MS / 2);

      const result = cache.getImageFromCache(fileId1);
      expect(result).toBe(image1);
    }

    // get file 2 from cache
    // not cached yet
    {
      const result = cache.getImageFromCache(fileId2);

      expect(requestUtils.honorInProgress).not.toHaveBeenCalled();
      expect(result).toBeUndefined();
    }

    // cache file 2
    // should return image 2 async
    {
      const result = await cache.cacheImage(fileId2);

      expect(requestUtils.honorInProgress).toHaveBeenCalledWith(
        'FabricExtensionsConnectImageCache._cacheImageUrl.connect-file-id-2',
        jasmine.any(Function)
      );
      (requestUtils.honorInProgress as jasmine.Spy).calls.reset();
      expect(result).toBe(image2);
    }

    // get file 1 from cache after half the removal time (again)
    // should return image 1 because it still cached (removal timeout was reset at previous access time)
    {
      tick(cache.CACHE_REMOVAL_TIMEOUT_MS / 2);

      const result = cache.getImageFromCache(fileId1);
      expect(result).toBe(image1);
    }

    // get file 2 from cache
    // should return image 2 because it's still in the cache
    {
      const result = cache.getImageFromCache(fileId2);
      expect(result).toBe(image2);
    }

    // get file 1 from cache after full removal time again
    // should return undefined because it still cached (removal timeout was reset at previous access time)
    {
      tick(cache.CACHE_REMOVAL_TIMEOUT_MS);

      const result = cache.getImageFromCache(fileId1);
      expect(result).toBeUndefined();
    }

    // get file 2 from cache
    // should return undefined because it still cached (removal timeout was reset at previous access time)
    {
      const result = cache.getImageFromCache(fileId2);
      expect(result).toBeUndefined();
    }

    // cache images again
    // should return the images async (should make the requests again)
    {
      const result1 = await cache.cacheImage(fileId1);
      const result2 = await cache.cacheImage(fileId2);

      expect(requestUtils.honorInProgress).toHaveBeenCalledTimes(2);
      expect(result1).toBe(image1);
      expect(result2).toBe(image2);
    }

    tick(cache.CACHE_REMOVAL_TIMEOUT_MS); // clear timers queue
  }));

  it('should cache null if failed to get download url', fakeAsync(async () => {
    const fileId1 = 'connect-file-id-1';
    const downloadUrl1 = 'connect-file-id-1';
    const image1 = document.createElement('img');

    const fileId2 = 'connect-file-id-2';
    const downloadUrl2 = 'connect-file-id-2';
    const image2 = document.createElement('img');

    (projectFilesFacade.getConnectFileDownloadUrl as jasmine.Spy).and.callFake(async (connectFileId: string) => {
      switch (connectFileId) {
        case fileId1: {
          throw new Error('Failed to get file download url 1');
        }
        case fileId2: {
          return { url: downloadUrl2 };
        }
      }
    });

    (imageService.loadImage as jasmine.Spy).and.callFake(async (url: string) => {
      switch (url) {
        case downloadUrl1: {
          return image1;
        }
        case downloadUrl2: {
          return image2;
        }
      }
    });

    // not in cache to start with
    {
      const result1 = cache.getImageFromCache(fileId1);
      expect(result1).toBeUndefined();
      const result2 = cache.getImageFromCache(fileId2);
      expect(result2).toBeUndefined();
    }

    // should cache after requested (1 will fail, should result in null)
    {
      const asyncResult1 = await cache.cacheImage(fileId1);
      expect(asyncResult1).toBe(null);
      const asyncResult2 = await cache.cacheImage(fileId2);
      expect(asyncResult2).toBe(image2);

      const result1 = cache.getImageFromCache(fileId1);
      expect(result1).toBe(null);
      const result2 = cache.getImageFromCache(fileId2);
      expect(result2).toBe(image2);
    }

    // should not request again even if failed to get download url
    {
      (projectFilesFacade.getConnectFileDownloadUrl as jasmine.Spy).calls.reset();
      (imageService.loadImage as jasmine.Spy).calls.reset();

      const asyncResult1 = await cache.cacheImage(fileId1);
      expect(asyncResult1).toBe(null);
      const asyncResult2 = await cache.cacheImage(fileId2);
      expect(asyncResult2).toBe(image2);

      expect(projectFilesFacade.getConnectFileDownloadUrl).not.toHaveBeenCalled();
      expect(imageService.loadImage).not.toHaveBeenCalled();
    }

    // should be reset after removal timeout
    {
      tick(cache.CACHE_REMOVAL_TIMEOUT_MS);

      const result1 = cache.getImageFromCache(fileId1);
      expect(result1).toBeUndefined();
      const result2 = cache.getImageFromCache(fileId2);
      expect(result2).toBeUndefined();
    }
  }));

  it('should cache null if failed to load image', fakeAsync(async () => {
    const fileId1 = 'connect-file-id-1';
    const downloadUrl1 = 'connect-file-id-1';

    const fileId2 = 'connect-file-id-2';
    const downloadUrl2 = 'connect-file-id-2';
    const image2 = document.createElement('img');

    (projectFilesFacade.getConnectFileDownloadUrl as jasmine.Spy).and.callFake(async (connectFileId: string) => {
      switch (connectFileId) {
        case fileId1: {
          return { url: downloadUrl1 };
        }
        case fileId2: {
          return { url: downloadUrl2 };
        }
      }
    });

    (imageService.loadImage as jasmine.Spy).and.callFake(async (url: string) => {
      switch (url) {
        case downloadUrl1: {
          throw new Error('Failed to get file load image 1');
        }
        case downloadUrl2: {
          return image2;
        }
      }
    });

    // not in cache to start with
    {
      const result1 = cache.getImageFromCache(fileId1);
      expect(result1).toBeUndefined();
      const result2 = cache.getImageFromCache(fileId2);
      expect(result2).toBeUndefined();
    }

    // should cache after requested (1 will fail, should result in null)
    {
      const asyncResult1 = await cache.cacheImage(fileId1);
      expect(asyncResult1).toBe(null);
      const asyncResult2 = await cache.cacheImage(fileId2);
      expect(asyncResult2).toBe(image2);

      const result1 = cache.getImageFromCache(fileId1);
      expect(result1).toBe(null);
      const result2 = cache.getImageFromCache(fileId2);
      expect(result2).toBe(image2);
    }

    // should not request again even if failed to get download url
    {
      (projectFilesFacade.getConnectFileDownloadUrl as jasmine.Spy).calls.reset();
      (imageService.loadImage as jasmine.Spy).calls.reset();

      const asyncResult1 = await cache.cacheImage(fileId1);
      expect(asyncResult1).toBe(null);
      const asyncResult2 = await cache.cacheImage(fileId2);
      expect(asyncResult2).toBe(image2);

      expect(projectFilesFacade.getConnectFileDownloadUrl).not.toHaveBeenCalled();
      expect(imageService.loadImage).not.toHaveBeenCalled();
    }

    // should be reset after removal timeout
    {
      tick(cache.CACHE_REMOVAL_TIMEOUT_MS);

      const result1 = cache.getImageFromCache(fileId1);
      expect(result1).toBeUndefined();
      const result2 = cache.getImageFromCache(fileId2);
      expect(result2).toBeUndefined();
    }
  }));
  describe('storeImageInCache', () => {
    it('happy', fakeAsync(() => {
      const fileId1 = 'connect-file-id-1';
      const image1 = document.createElement('img');

      const fileId2 = 'connect-file-id-2';
      const image2 = document.createElement('img');

      {
        const result1 = cache.getImageFromCache(fileId1);
        expect(result1).toBeUndefined();
        const result2 = cache.getImageFromCache(fileId2);
        expect(result2).toBeUndefined();
      }

      cache.storeImageInCache(fileId1, image1);
      {
        const result1 = cache.getImageFromCache(fileId1);
        expect(result1).toBe(image1);
        const result2 = cache.getImageFromCache(fileId2);
        expect(result2).toBeUndefined();
      }

      cache.storeImageInCache(fileId2, image2);
      {
        const result1 = cache.getImageFromCache(fileId1);
        expect(result1).toBe(image1);
        const result2 = cache.getImageFromCache(fileId2);
        expect(result2).toBe(image2);
      }

      tick(cache.CACHE_REMOVAL_TIMEOUT_MS);
      {
        const result1 = cache.getImageFromCache(fileId1);
        expect(result1).toBeUndefined();
        const result2 = cache.getImageFromCache(fileId2);
        expect(result2).toBeUndefined();
      }
    }));
  });
});
