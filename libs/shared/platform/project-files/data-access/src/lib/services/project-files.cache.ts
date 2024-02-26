import { Injectable } from '@angular/core';
import { RequestUtils } from '../../../../../../estimating/graphical-takeoff/data-access/src/lib/framework/utils/request-utils'; // TODO: shared/utilities/request
import { ProjectFilesService } from './project-files.service';

@Injectable({ providedIn: 'root' })
export class ProjectFilesCache {
  private cachedImageUrlsByConnectFileId = new Map<string, string>();

  constructor(private projectFilesService: ProjectFilesService, private requestUtils: RequestUtils) {}

  /**
   * @param missCallback called when the image is not in the cache
   */
  getUrlFromCacheOrCallback(connectFileId: string): string | undefined {
    const cachedImage = this.cachedImageUrlsByConnectFileId.get(connectFileId);
    if (!cachedImage) {
      return undefined;
    }

    return cachedImage;
  }

  async cacheImageUrl(connectFileId: string) {
    const img = this.cachedImageUrlsByConnectFileId.get(connectFileId);
    if (img) {
      // already cached
      return img;
    }

    await this._cacheImageUrl(connectFileId);
    return this.cachedImageUrlsByConnectFileId.get(connectFileId);
  }

  private async _cacheImageUrl(connectFileId: string) {
    await this.requestUtils.honorInProgress(`ProjectFilesCache._cacheImageUrl.${connectFileId}`, async () => {
      return this.projectFilesService.downloadConnectFile(connectFileId).then((blob) => {
        const url = URL.createObjectURL(blob);
        this.cachedImageUrlsByConnectFileId.set(connectFileId, url);
      });
    });
  }
}
