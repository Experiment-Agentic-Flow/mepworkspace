import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { FileUploadResponse, FolderResponse, PARENT_TYPE, STATUS } from '@hcworkspace/shared/platform/projects/model';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { firstValueFrom, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProjectFilesService {
  constructor(
    @Inject(TRIMBLE_CONNECT_API_URI) private connectURI,
    private httpClient: HttpClient
  ) {}

  async downloadConnectFile(fileId: string): Promise<Blob> {
    const file = await this.getConnectFileDownloadUrl(fileId);
    const response = await fetch(file.url);
    const blob = await response.blob();
    return blob;
  }

  /**
   * https://app.swaggerhub.com/apis/Trimble-Connect/tcps/2.0#/Files/DownloadURL
   * @returns @example {
   *   "id": "woC32em2Fb0",
   *   "versionId": "sdXH7RAh3Rk",
   *   "url": "https://fs-us1.staging-tdata-cdn.com/i/0e8c6e68-841d-4fe3-a243-29c4455e5ab8?uploadId=W.xWvVTowlp.IDMYmJ7TWoedrSKKUUQhmQdqq3rWwFiR4UyP7ZXvCZ5JKteb3hQyPZoU8YXX7_ojIqyT66EXfm5DHGj_Equ9fDzj9wPEe8R0YxQS_MmkYUWzJqmaZtDqwoyDWJBsWLjQLaJh4yz11Q--&Signature=W8vE0LVJDv0r9a5roKBL6dMc5686iSkulruuovYc7HGquXGdfLy5vk7HehND3lXNzMQJqjiyHE3QJxY"
   * }
   */
  getConnectFileDownloadUrl(fileId: string): Promise<{ id: string; versionId: string; url: string }> {
    const request$ = this.httpClient.get<{ id: string; versionId: string; url: string }>(
      `${this.connectURI}/files/fs/${fileId}/downloadurl`
    );
    return firstValueFrom(request$);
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

    await firstValueFrom(
      this.httpClient.put<null>(response.contents[0].url, file, {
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

  renameFileInConnect(fileId: string, newFileName: string): Promise<{ id: string; name: string }> {
    return firstValueFrom(
      this.httpClient.patch<{ id: string; name: string }>(`${this.connectURI}/files/${fileId}`, {
        name: newFileName,
      })
    );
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
