import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { PNG_CONVERSION_DPI } from '@hcworkspace/shared/estimating/drawings/model';
import { CONVERSION_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { PdfLoader } from '@hcworkspace/shared/utilities/pdf';
import { firstValueFrom } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class TrimbleConversionService {
  constructor(
    @Inject(CONVERSION_BASE_URI) private conversionBaseUri,
    private httpClient: HttpClient,
    private pdfLoader: PdfLoader,
    private authenticateApi: AuthenticateApi
  ) {}

  async uploadFiles(
    files: { blob: Blob; fileName: string; connectFileId: string | Promise<string> }[],
    fileUploadedCallback: (fileName: string, drawingId: string, connectFileId: string | Promise<string>) => void
  ) {
    const newUploads = await firstValueFrom(this.getNewUploads(files.length));

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      const uploadUrl = newUploads[i].uploadUrl;
      await firstValueFrom(this.uploadFile(file.blob, uploadUrl));

      const drawingId = newUploads[i].drawingId;
      fileUploadedCallback(file.fileName, drawingId, file.connectFileId);
    }
  }

  getNewUploads(count: number) {
    return this.httpClient.get<{ uploadUrl: string; drawingId: string }[]>(
      `${this.conversionBaseUri}/convert/upload?count=${count}`
    );
  }

  begin(drawingId: string, estimateId: string, originalFileName: string) {
    const idx = originalFileName.lastIndexOf('.');
    const incomingFormat = originalFileName.substring(idx + 1);
    const fileName = originalFileName.substring(0, idx);

    return this.authenticateApi.userId$.pipe(
      take(1),
      switchMap((userId) => {
        const data = {
          drawingId,
          jobId: estimateId,
          incomingFormat,
          fileName,
          outputFormat: 'svg;png',
          dpi: PNG_CONVERSION_DPI,
          userId,
          supportsPageReviews: this.pdfLoader.isSupported, // TrimbleConversionPageReviewer requires PdfLoader
        };
        return this.httpClient.post(`${this.conversionBaseUri}/convert/begin`, data);
      })
    );
  }

  private uploadFile(blob: Blob, uploadUrl: string) {
    return this.httpClient.put(uploadUrl, blob, {
      headers: { skipIntercept: 'true' },
    });
  }

  getPagesToReview(count: number) {
    return this.httpClient.get<
      { id: string; pdfDownloadUrl: string; pngUploadUrl: string; thumbnailUploadUrl: string }[]
    >(`${this.conversionBaseUri}/page-reviews?done=false&count=${count}`);
  }

  setPageReviewToDone(pageId: string) {
    return this.httpClient.patch<unknown>(`${this.conversionBaseUri}/page-reviews/${pageId}`, { done: true });
  }
}
