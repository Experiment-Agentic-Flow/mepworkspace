import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { PdfRenderer } from '@hcworkspace/shared/utilities/pdf';
import { BehaviorSubject, filter, firstValueFrom } from 'rxjs';
import { TrimbleConversionService } from './trimble-conversion.service';

@Injectable({
  providedIn: 'root',
})
export class TrimbleConversionPageReviewer {
  constructor(
    private readonly authenticateApi: AuthenticateApi,
    private readonly httpClient: HttpClient,
    private readonly pdfRenderer: PdfRenderer,
    private readonly trimbleConversionService: TrimbleConversionService
  ) {}

  private readonly reviewingPageSubject = new BehaviorSubject(false);
  readonly reviewingPage$ = this.reviewingPageSubject.asObservable();

  /**
   * Recursively retrieves and handles all remaining pages to review from the Conversion service, 1 at a time.
   */
  async handlePagesToReview() {
    if (this.reviewingPageSubject.value) {
      // already reviewing
      return;
    }

    try {
      await this.reviewNextPage();
    } catch (err) {
      this.reviewingPageSubject.next(false);
      throw err;
    }
  }

  private async reviewNextPage() {
    this.reviewingPageSubject.next(true);

    await firstValueFrom(this.authenticateApi.validAuthentication$.pipe(filter((valid) => valid)));

    const [review] = await firstValueFrom(this.trimbleConversionService.getPagesToReview(1));
    if (!review) {
      this.reviewingPageSubject.next(false);
      return;
    }

    try {
      const renderCanvas = await this.pdfRenderer.renderPdfToCanvas(review.pdfDownloadUrl, 150);

      // fire and forget
      this.canvasToPngBlob(renderCanvas).then((blob) => {
        firstValueFrom(this.uploadFile(blob, review.pngUploadUrl)).catch((error) => {
          console.error(`Failed to upload reviewed page PNG ${review.id}`, error);
        });
      });
    } catch (error) {
      console.error('Failed to render reviewed page PNG', error);
    }

    await firstValueFrom(this.trimbleConversionService.setPageReviewToDone(review.id));

    await this.reviewNextPage();
  }

  private canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to convert canvas to blob'));
        }
      }, 'image/png');
    });
  }

  private uploadFile(blob: Blob, uploadUrl: string) {
    return this.httpClient.put(uploadUrl, blob, {
      headers: { skipIntercept: 'true' },
    });
  }
}
