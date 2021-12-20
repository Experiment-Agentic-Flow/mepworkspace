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

  async uploadFiles(files: File[], fileUploadedCallback: (fileName: string, drawingId: string) => void) {
    const newUploads = await this.getNewUploads(files.length).toPromise();

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      const uploadUrl = newUploads[i].uploadUrl;
      await this.uploadFile(file, uploadUrl).toPromise();

      const drawingId = newUploads[i].drawingId;
      fileUploadedCallback(file.name, drawingId);
    }
  }

  getNewUploads(count: number) {
    return this.httpClient.get<{ uploadUrl: string; drawingId: string }[]>(
      `${this.drawingsConfig.drawingsTrimbleConversionURI}/convert/upload?count=${count}`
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
          outputFormat: 'svg',
          dpi: 150,
          pageToConvert: null,
          colorize: true,
          userId,
          outputQueue: 1 /* MEP.Drawing */,
        };
        return this.httpClient.post(`${this.drawingsConfig.drawingsTrimbleConversionURI}/convert/begin`, data);
      })
    );
  }

  private uploadFile(file: File, uploadUrl: string) {
    return this.httpClient.put(uploadUrl, file, {
      headers: { skipIntercept: 'true' },
    });
  }
}
