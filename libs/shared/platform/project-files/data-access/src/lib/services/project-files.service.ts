import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { FileUploadResponse, FolderResponse, PARENT_TYPE, STATUS } from '@hcworkspace/shared/platform/projects/model';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { firstValueFrom, map, switchMap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProjectFilesService {
  constructor(@Inject(TRIMBLE_CONNECT_API_URI) private connectURI, private httpClient: HttpClient) {}

  downloadConnectFile(fileId: string): Promise<Blob> {
    return firstValueFrom(
      this.httpClient
        .get<{ id: string; versionId: string; url: string }>(`${this.connectURI}/files/fs/${fileId}/downloadurl`)
        .pipe(
          switchMap((file) => {
            return fetch(file.url).then((response) => response.blob());
          })
        )
    );
  }

  async uploadFileToConnect(file: File, parentId: string): Promise<string> {
    const response = await firstValueFrom(
      this.httpClient.post<FileUploadResponse>(
        `${this.connectURI}/files/fs/upload?parentId=${parentId}&parentType=${PARENT_TYPE.folder}`,
        {
          name: file.name,
        }
      )
    );

    if (response.status !== STATUS.uploadable || response.contents.length < 1) {
      throw 'Failed to upload file to Connect';
    }

    const formData = new FormData();
    formData.append('file', file);

    await firstValueFrom(
      this.httpClient.put<null>(response.contents[0].url, formData, {
        headers: { skipIntercept: 'true' },
      })
    );

    return response.uploadId;
  }

  getConnectFileId(fileUploadId: string): Promise<{ fileId: string }> {
    return firstValueFrom(
      this.httpClient.get<{ fileId: string }>(`${this.connectURI}/files/fs/upload?uploadId=${fileUploadId}&wait=true`)
    );
  }

  async getOrCreateFolder(folderName: string, projectId: string, parentId: string): Promise<FolderResponse> {
    const folder = await this.getFolder(folderName, projectId);

    if (folder) {
      return folder;
    }

    return this.createFolder(folderName, parentId);
  }

   /**
    * https://app.swaggerhub.com/apis/Trimble-Connect/tcps/2.0#/Search/ListAllSearchResults
    */
  private getFolder(folderName: string, projectId: string): Promise<FolderResponse> {
    const url = `${this.connectURI}/search?projectId=${projectId}&type=${PARENT_TYPE.folder}&query=${encodeURIComponent(
      folderName
    )}`;

    return firstValueFrom(
      this.httpClient.get<{ type: string; details: FolderResponse }[]>(url).pipe(
        map((response) => {
          return response?.filter((x) => x.details.name.toLocaleLowerCase() === folderName.toLocaleLowerCase())[0]
            ?.details;
        })
      )
    );
  }

  private createFolder(folderName: string, parentId: string): Promise<FolderResponse> {
    const response = firstValueFrom(
      this.httpClient.post<FolderResponse>(`${this.connectURI}/folders`, {
        name: folderName,
        parentId,
      })
    );

    return response;
  }
}
