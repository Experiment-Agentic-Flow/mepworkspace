import { Injectable } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import {
  DownloadFile,
  FileDownloadParams,
  PopupResponse,
  PopupType,
  ProductDetailsFile,
} from '@hcworkspace/vendorweb3d/shared/model';
import { BehaviorSubject, filter, forkJoin, from, map, Observable, Subject, switchMap, take } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { PopupControlService } from '../popup/popup-control.service';

@Injectable({
  providedIn: 'root',
})
export class DownloadFilesService {
  downloadFilesInit = new BehaviorSubject<boolean>(false);
  downloadFilesSuccess = new BehaviorSubject<string[]>([]);
  downloadFilesFailed = new BehaviorSubject<string[]>([]);
  successedDownloadedFilesIds: string[] = [];
  failedDownloadedFilesIds: string[] = [];
  stopDownload: boolean;
  downloading = new BehaviorSubject<boolean>(false);
  browserNotSupportError$ = new Subject<void>();
  clearFilesSelection = new BehaviorSubject<boolean>(false);
  openHistoryTab = new BehaviorSubject<boolean>(false);
  cancelAllDownloadsWithExistingNames = false;
  confirmReplaceAll = false;

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private popupControlService: PopupControlService
  ) {}

  async initDownloadFiles(files: ProductDetailsFile[]) {
    try {
      const dirPickOpts = {
        mode: 'readwrite',
      };
      const directoryHandle = await this.openDirectoryPicker(dirPickOpts);
      const fileChunks = this.chunkArray(files, 25);

      for (const chunk of fileChunks) {
        if (this.stopDownload) {
          break;
        }

        const filesToDownload = this.prepareFilesToDownload(chunk);
        this.searchFacade.clearDownloadFiles();
        this.searchFacade.downloadFiles(filesToDownload);

        this.downloading.next(true);
        const files = await firstValueFrom(
          this.searchFacade.downloadFiles$.pipe(
            filter((files) => !!files.length),
            take(1)
          )
        );

        await this.handleFileDownloads(files, directoryHandle);
      }

      this.downloadFilesSuccess.next(this.successedDownloadedFilesIds);
    } catch (error) {
      this.downloadFilesFailed.next(this.failedDownloadedFilesIds);
    } finally {
      this.downloading.next(false);
      this.resetObservables();
      this.resetValues();
    }
  }

  private chunkArray(array: ProductDetailsFile[], chunkSize: number): ProductDetailsFile[][] {
    const result = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      result.push(array.slice(i, i + chunkSize));
    }
    return result;
  }

  private async openDirectoryPicker(dirPickOpts): Promise<FileSystemDirectoryHandle> {
    try {
      return await (window as any).showDirectoryPicker(dirPickOpts);
    } catch (error) {
      if (error.name === 'AbortError') {
        throw error;
      } else {
        this.browserNotSupportError$.next();
        throw error;
      }
    }
  }

  private prepareFilesToDownload(files: ProductDetailsFile[]): FileDownloadParams[] {
    return Object.values(
      files.reduce<Record<string, FileDownloadParams>>((acc, p) => {
        const key = p.productId.toString();

        if (!acc[key]) {
          acc[key] = {
            productId: p.productId,
            fileTypes: [p.fileType],
          };
        } else {
          acc[key].fileTypes.push(p.fileType);
        }

        return acc;
      }, {})
    );
  }
  //TODO: split on small functions
  private async handleFileDownloads(files: DownloadFile[], directoryHandle: FileSystemDirectoryHandle) {
    try {
      this.cancelAllDownloadsWithExistingNames = false;

      const downloadObservables = this.createDownloadObservables(files);
      const results = await firstValueFrom(forkJoin(downloadObservables));

      const fileChecks = results.map((result) => ({
        path: result.path,
        fileName: result.fileName,
        fileType: result.fileType,
        productId: result.productId,
        imageBlob: result.imageBlob,
        blob: result.blob,
      }));

      const existingFileCounts = await Promise.all(
        fileChecks.map(({ path, fileName, fileType }) =>
          this.countExistingFiles(directoryHandle, path, fileName, fileType)
        )
      );

      const totalExistingFileCount = existingFileCounts.reduce((sum, count) => sum + count, 0);

      if (totalExistingFileCount > 0) {
        const userResponse = await this.showReplacePopup(totalExistingFileCount);

        if (userResponse === PopupResponse.Replace) {
          this.confirmReplaceAll = true;
        } else if (userResponse === PopupResponse.Cancel) {
          this.cancelAllDownloadsWithExistingNames = true;
        }
      }

      for (const result of results) {
        const { path, fileName, fileType, productId, imageBlob, blob } = result;

        const fileExists = await this.fileExists(directoryHandle, path, fileName, fileType);

        if (fileExists) {
          if (this.cancelAllDownloadsWithExistingNames) {
            this.failedDownloadedFilesIds.push(productId + fileType);
            continue;
          }
          if (!this.confirmReplaceAll) {
            this.failedDownloadedFilesIds.push(productId + fileType);
            continue;
          }
        }

        try {
          await firstValueFrom(this.saveFile(path, fileName, fileType, blob, directoryHandle));

          if (imageBlob) {
            await firstValueFrom(this.saveFile(path, fileName, 'png', imageBlob, directoryHandle));
          }

          this.successedDownloadedFilesIds.push(productId + fileType);
        } catch (error) {
          this.failedDownloadedFilesIds.push(productId + fileType);
        }
      }
    } catch (error) {
      throw error;
    }
  }

  private createDownloadObservables(files: DownloadFile[]): Observable<{
    blob: Blob;
    path: string;
    fileName: string;
    fileType: string;
    productId: number;
    imageBlob?: Blob;
  }>[] {
    const observables: Observable<{
      blob: Blob;
      path: string;
      fileName: string;
      fileType: string;
      productId: number;
      imageBlob?: Blob;
    }>[] = [];

    files.forEach((file) => {
      file.fileDownloads.forEach((fileDownload) => {
        const observable = from(this.downloadBlobFile(fileDownload.downloadUrl)).pipe(
          map(async (blob) => {
            let imageBlob: Blob | undefined;
            try {
              imageBlob = await this.downloadBlobFile(fileDownload.image);
            } catch (error) {
              throw error;
            }
            return {
              blob,
              imageBlob,
              path: file.path,
              fileName: fileDownload.fileName,
              fileType: fileDownload.fileType,
              productId: file.productId,
            };
          }),
          switchMap((result) => from(result))
        );
        observables.push(observable);
      });
    });

    return observables;
  }

  private saveFile(
    fullPath: string,
    fileName: string,
    fileType: string,
    blob: Blob,
    directoryHandle: FileSystemDirectoryHandle
  ): Observable<void> {
    return new Observable<void>((observer) => {
      const save = async () => {
        try {
          const createdDir = await this.createFolders(fullPath, directoryHandle);
          const fileHandle = await createdDir.getFileHandle(`${fileName}.${fileType}`, { create: true });

          const writable = await fileHandle.createWritable();
          await writable.write(blob);
          await writable.close();
          observer.next();
          observer.complete();
        } catch (error) {
          observer.error(error);
        }
      };

      save();
    });
  }

  private async downloadBlobFile(blobUrl: string): Promise<Blob> {
    try {
      const response = await fetch(blobUrl);
      return await response.blob();
    } catch (error) {
      throw error;
    }
  }

  private async createFolders(path: string, dirHandle: FileSystemDirectoryHandle): Promise<FileSystemDirectoryHandle> {
    try {
      const folders = path.split('\\').filter((folder) => folder && folder !== '.' && folder !== '..');
      let currentDir = dirHandle;

      for (const folder of folders) {
        if (folder) {
          currentDir = await currentDir.getDirectoryHandle(folder, { create: true });
        }
      }
      return currentDir;
    } catch (error) {
      throw error;
    }
  }

  private async fileExists(
    directoryHandle: FileSystemDirectoryHandle,
    path: string,
    fileName: string,
    fileType: string
  ): Promise<boolean> {
    const createdDir = await this.createFolders(path, directoryHandle);
    try {
      await createdDir.getFileHandle(`${fileName}.${fileType}`, { create: false });
      return true;
    } catch (error) {
      return false;
    }
  }

  private async countExistingFiles(
    directoryHandle: FileSystemDirectoryHandle,
    path: string,
    fileName: string,
    fileType: string
  ): Promise<number> {
    const createdDir = await this.createFolders(path, directoryHandle);

    try {
      await createdDir.getFileHandle(`${fileName}.${fileType}`, { create: false });
      return 1;
    } catch (error) {
      return 0;
    }
  }

  private async showReplacePopup(existingFileCount: number): Promise<PopupResponse> {
    this.popupControlService.switchPopup(true, PopupType.Replace);
    console.log(existingFileCount)
    return new Promise<PopupResponse>((resolve) => {
      this.popupControlService.popupResponse.subscribe((response) => {
        console.log(response)
        if (response) {
          resolve(response);
        }
      });
    });
  }

  resetObservables(): void {
    this.downloadFilesInit.next(false);
    this.downloadFilesSuccess.next([]);
    this.downloadFilesFailed.next([]);
  }

  resetValues(): void {
    this.successedDownloadedFilesIds = [];
    this.failedDownloadedFilesIds = [];
    this.stopDownload = false;
  }

  stopDownloading() {
    this.stopDownload = true;
  }

  saveCSV(csvString: string): void {
    const blob = new Blob([csvString], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'ProdInfo.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
