import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { FileUploadResponse, PARENT_TYPE, STATUS } from '@hcworkspace/shared/platform/projects/model';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { switchMap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProjectFilesService {
  constructor(@Inject(TRIMBLE_CONNECT_API_URI) private connectURI, private httpClient: HttpClient) {}

  downloadConnectFile(fileId: string): Promise<Blob> {
    return this.httpClient
      .get<{ id: string; versionId: string; url: string }>(`${this.connectURI}/files/fs/${fileId}/downloadurl`)
      .pipe(
        switchMap((file) => {
          return fetch(file.url).then((response) => response.blob());
        })
      )
      .toPromise();
  }

  async uploadFileToConnect(file: File, parentId: string): Promise<string> {
    const response = await this.httpClient
      .post<FileUploadResponse>(
        `${this.connectURI}/files/fs/upload?parentId=${parentId}&parentType=${PARENT_TYPE.folder}`,
        {
          name: file.name,
        }
      )
      .toPromise();

    if (response.status !== STATUS.uploadable || response.contents.length < 1) {
      throw 'Failed to upload file to Connect';
    }

    const formData = new FormData();
    formData.append('file', file);

    await this.httpClient
      .put<null>(response.contents[0].url, formData, {
        headers: { skipIntercept: 'true' },
      })
      .toPromise();

    return response.uploadId;
  }

  getConnectFileId(fileUploadId: string): Promise<{ fileId: string }> {
    return this.httpClient
      .get<{ fileId: string }>(`${this.connectURI}/files/fs/upload?uploadId=${fileUploadId}&wait=true`)
      .toPromise();
  }
}
