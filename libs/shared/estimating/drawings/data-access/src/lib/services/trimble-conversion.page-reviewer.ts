import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Logger } from '@hcworkspace/shared/utilities/logger';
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
    private readonly logger: Logger,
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
    this.logger.debug(`Got page to review.`, review?.id, review?.pdfDownloadUrl);
    if (!review) {
      this.reviewingPageSubject.next(false);
      return;
    }

    try {
      const renderCanvas = await this.pdfRenderer.renderPdfToCanvas(review.pdfDownloadUrl, 150);

      // Create and upload the full-size PNG
      const pngBlob = await this.canvasToPngBlob(renderCanvas);

      let canCreateThumbnail = true;
      // Upload the PNG to the S3 bucket
      await firstValueFrom(this.uploadFile(pngBlob, review.pngUploadUrl)).catch((error) => {
        canCreateThumbnail = false;
        this.logger.error(`Failed to upload reviewed page PNG ${review.id}`, error);
      });

      if (canCreateThumbnail) {
        // Create and upload the thumbnail
        // fire and forget - because server does not check the thumbnail to be on S3 bucket
        const thumbnailBlob = await this.createThumbnailImageBlob(renderCanvas, 100, 100);
        firstValueFrom(this.uploadFile(thumbnailBlob, review.thumbnailUploadUrl)).catch((error) => {
          this.logger.error(`Failed to upload reviewed page thumbnail ${review.id}`, error);
        });
      }
    } catch (error) {
      this.logger.error('Failed to render reviewed page PNG', error);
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

  /**
   * Creates a resized image blob from a canvas element.
   * @param sourceCanvas The source canvas containing the image to resize
   * @param targetWidth The target width of the resized image
   * @param targetHeight The target height of the resized image
   * @param preserveAspectRatio Whether to preserve the aspect ratio (default: true)
   * @returns Promise resolving to the resized image as a Blob
   */
  private createThumbnailImageBlob(
    sourceCanvas: HTMLCanvasElement,
    targetWidth: number,
    targetHeight: number
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      try {
        // Create a new canvas for the resized image
        const resizedCanvas = document.createElement('canvas');
        const resizedContext = resizedCanvas.getContext('2d');

        let finalWidth = targetWidth;
        let finalHeight = targetHeight;

        // Calculate dimensions to maintain aspect ratio if requested
        const sourceAspectRatio = sourceCanvas.width / sourceCanvas.height;
        const targetAspectRatio = targetWidth / targetHeight;

        if (sourceAspectRatio > targetAspectRatio) {
          // Source is wider than target - constrain by width
          finalHeight = targetWidth / sourceAspectRatio;
        } else {
          // Source is taller than target - constrain by height
          finalWidth = targetHeight * sourceAspectRatio;
        }

        // Set canvas size
        resizedCanvas.width = finalWidth;
        resizedCanvas.height = finalHeight;

        // Apply optional rendering optimizations
        resizedContext.imageSmoothingEnabled = true;
        resizedContext.imageSmoothingQuality = 'high';

        // Draw the source canvas to the resized canvas
        resizedContext.drawImage(
          sourceCanvas,
          0,
          0,
          sourceCanvas.width,
          sourceCanvas.height,
          0,
          0,
          finalWidth,
          finalHeight
        );

        // Convert the resized canvas to blob
        resizedCanvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to convert resized canvas to blob'));
          }
        }, 'image/png');
      } catch (error) {
        reject(error);
      }
    });
  }

  private uploadFile(blob: Blob, uploadUrl: string) {
    return this.httpClient.put(uploadUrl, blob, {
      headers: { skipIntercept: 'true' },
    });
  }
}
