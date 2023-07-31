import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { switchMap, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { DrawingsDataAccessConfig } from '../config/drawings-data-access.config';

@Injectable({
  providedIn: 'root',
})
export class TrimbleConversionService {
  constructor(
    private drawingsConfig: DrawingsDataAccessConfig,
    private httpClient: HttpClient,
    private stateService: StateService
  ) {}

  async uploadFiles(
    files: { blob: Blob; fileName: string; connectFileId: string | Promise<string> }[],
    fileUploadedCallback: (fileName: string, drawingId: string, connectFileId: string | Promise<string>) => void
  ) {
    const newUploads = await this.getNewUploads(files.length).toPromise();

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      const uploadUrl = newUploads[i].uploadUrl;
      await this.uploadFile(file.blob, uploadUrl).toPromise();

      const drawingId = newUploads[i].drawingId;
      fileUploadedCallback(file.fileName, drawingId, file.connectFileId);
    }
  }

  getNewUploads(count: number) {
    return this.httpClient.get<{ uploadUrl: string; drawingId: string }[]>(
      `${this.drawingsConfig.trimbleConversionURI}/convert/upload?count=${count}`
    );
  }

  begin(drawingId: string, estimateId: string, originalFileName: string) {
    const idx = originalFileName.lastIndexOf('.');
    const incomingFormat = originalFileName.substring(idx + 1);
    const fileName = originalFileName.substring(0, idx);

    return this.stateService.currentUserId$.pipe(
      take(1),
      switchMap((userId) => {
        const data = {
          drawingId,
          jobId: estimateId,
          incomingFormat,
          fileName,
          outputFormat: 'svg;png',
          dpi: 150,
          pageToConvert: null,
          colorize: true,
          userId,
          outputQueue: 1 /* MEP.Drawing */,
        };
        return this.httpClient.post(`${this.drawingsConfig.trimbleConversionURI}/convert/begin`, data);
      })
    );
  }

  private uploadFile(blob: Blob, uploadUrl: string) {
    return this.httpClient.put(uploadUrl, blob, {
      headers: { skipIntercept: 'true' },
    });
  }
}
