import { Injectable } from '@angular/core';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { RequestUtils } from '../utils/request-utils';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsConnectImageCache {
  private readonly cachedImagesByConnectFileId = new Map<string, HTMLImageElement>();

  private readonly cacheRemovalTimeoutIdsByConnectFileId = new Map<string, number>();
  readonly CACHE_REMOVAL_TIMEOUT_MS = 15 /* minutes */ * 60 * 1000;

  constructor(
    private imageService: ImageService,
    private projectFilesFacade: ProjectFilesFacade,
    private requestUtils: RequestUtils
  ) {}

  getImageFromCache(connectFileId: string): HTMLImageElement | null | undefined {
    const cachedImage = this.cachedImagesByConnectFileId.get(connectFileId);
    if (cachedImage === undefined) {
      return undefined;
    }

    this.removeFromCacheLater(connectFileId);
    return cachedImage;
  }

  async cacheImage(connectFileId: string) {
    const img = this.getImageFromCache(connectFileId);
    if (img !== undefined) {
      // already cached
      return img;
    }

    await this._cacheImageUrl(connectFileId);
    return this.cachedImagesByConnectFileId.get(connectFileId);
  }

  storeImageInCache(connectFileId: string, img: HTMLImageElement) {
    this.cachedImagesByConnectFileId.set(connectFileId, img);
    this.removeFromCacheLater(connectFileId);
  }

  private async _cacheImageUrl(connectFileId: string) {
    await this.requestUtils.honorInProgress(
      `FabricExtensionsConnectImageCache._cacheImageUrl.${connectFileId}`,
      async () => {
        const img = await this.loadImageFromConnectFileId(connectFileId).catch(() => null);

        this.storeImageInCache(connectFileId, img);
      }
    );
  }

  private async loadImageFromConnectFileId(connectFileId: string) {
    const { url } = await this.projectFilesFacade.getConnectFileDownloadUrl(connectFileId);
    const img = await this.imageService.loadImage(url);
    return img;
  }

  private removeFromCacheLater(connectFileId: string) {
    // The HTMLImageElement objects stored here will take up browser memory. Since the user can interact with an
    // unlimited number of images in a session, it makes sense to remove them from the cache after a while.
    //
    // Removing the image from cache 15 minutes (CACHE_REMOVAL_TIMEOUT_MS) after it was last accessed seems like a
    // reasonable default. We don't have data about how many and how large the images are, so we can't make a more
    // informed decision at the moment.

    const existingTimeoutId = this.cacheRemovalTimeoutIdsByConnectFileId.get(connectFileId);
    if (existingTimeoutId) {
      clearTimeout(existingTimeoutId);
      this.cacheRemovalTimeoutIdsByConnectFileId.delete(connectFileId);
    }

    const removalTimeoutId = setTimeout(() => {
      this.cachedImagesByConnectFileId.delete(connectFileId);
      this.cacheRemovalTimeoutIdsByConnectFileId.delete(connectFileId);
    }, this.CACHE_REMOVAL_TIMEOUT_MS) as any as number;

    this.cacheRemovalTimeoutIdsByConnectFileId.set(connectFileId, removalTimeoutId);
  }
}
