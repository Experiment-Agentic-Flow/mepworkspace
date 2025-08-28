/* eslint-disable @angular-eslint/prefer-inject */
import { Injectable } from '@angular/core';
import {
  DownloadFile,
  DownloadFilesData,
  DownloadFilesInitState,
  DownloadScreenState as DownloadScreenState,
  DownloadScreenType,
  DownloadState,
  FileDownloadParams,
  FileDownloadResult,
  PopupResponse,
  PopupType,
  ProductDetailsFile,
} from '@hcworkspace/vendorweb3d/shared/model';
import { BehaviorSubject, filter, Observable, Subject, take } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { PopupControlService } from '../popup/popup-control.service';
import { ChallengeService, Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

@Injectable({
  providedIn: 'root',
})
export class DownloadFilesService {
  readonly prepareFilesDownloadBatchSize = 100;
  readonly parallelDownloadBatchSize = 10;

  // There can be multiple download operations at the same time
  // so we need to keep track of each screen type's download state
  downloadScreenState: Record<DownloadScreenType, DownloadScreenState> = {
    [DownloadScreenType.ProductView]: null,
    [DownloadScreenType.ProductPopup]: null,
    [DownloadScreenType.DownloadPopup]: null,
  };

  downloadFilesInit = new BehaviorSubject<DownloadFilesInitState>({ screenType: '', initDownload: false });
  downloadFilesSuccess = new BehaviorSubject<DownloadFilesData>({ screenType: '', filesIds: [], productsIds: [] });
  downloadFilesFailed = new BehaviorSubject<DownloadFilesData>({ screenType: '', filesIds: [], productsIds: [] });
  downloading = new BehaviorSubject<DownloadState>({
    screenType: '',
    isDownloading: false,
    isDownloadingSingleFile: false,
    isCancelingDownload: false,
    progressPercent: 0,
  });
  browserNotSupportError = new Subject<string>();
  clearFilesSelection = new BehaviorSubject<boolean>(false);
  openHistoryTab = new BehaviorSubject<boolean>(false);

  constructor(
    private downloadFilesFacade: Vendorweb3dDownloadFilesFacade,
    private popupControlService: PopupControlService,
    private challengeService: ChallengeService
  ) { }

  async initDownloadFiles(
    productDetailsFile: ProductDetailsFile[],
    screenType: DownloadScreenType,
    isBasicTreeStructure: boolean
  ) {
    this.resetValues(screenType);
    const downloadScreenState = this.downloadScreenState[screenType];
    downloadScreenState.files = productDetailsFile;
    downloadScreenState.isDownloading = true;

    try {
      const directoryHandle = await this.openDirectoryPicker(screenType);
      if (directoryHandle) {
        this.downloading.next({
          screenType,
          isDownloading: true,
          isDownloadingSingleFile: downloadScreenState.files.length === 1,
          isCancelingDownload: false,
          progressPercent: 0,
        });

        for (let i = 0; i < productDetailsFile.length; i += this.prepareFilesDownloadBatchSize) {
          if (downloadScreenState.isCancelingDownload) {
            break;
          }

          const batch = productDetailsFile.slice(i, i + this.prepareFilesDownloadBatchSize);

          const challenge = await this.challengeService.getAltchaChallenge();

          const filesToDownload = this.prepareFilesToDownload(batch);
          this.downloadFilesFacade.clearDownloadFiles();
          this.downloadFilesFacade.downloadFiles(filesToDownload, challenge);

          // Wait for either success or failure event, whichever comes first
          const files = await Promise.race([
            firstValueFrom(
              this.downloadFilesFacade.downloadFiles$.pipe(
                filter((files) => !!files.length),
                take(1)
              )
            ),
            firstValueFrom(this.downloadFilesFacade.downloadFilesFailure$.pipe(take(1))).then((errorObj) => {
              const errorMessage =
                (errorObj as { errorMessage?: { message?: string } })?.errorMessage?.message ??
                'Get download files failed';
              throw new Error(errorMessage);
            }),
          ]);

          await this.handleFileDownloads(screenType, files, directoryHandle, isBasicTreeStructure);
        }

        // if all downloads failed then we send the failed. If any file download was with success then we return a success
        // if this is not wanted then we will need an updated design that is able to show both success and errors in the same message
        if (
          downloadScreenState.failedDownloadedFilesIds.length > 0 &&
          downloadScreenState.successedDownloadedFilesIds.length === 0
        ) {
          this.downloadFilesFailed.next({
            screenType,
            filesIds: downloadScreenState.failedDownloadedFilesIds,
            productsIds: downloadScreenState.failedDownloadedProductsIds,
          });
        } else {
          this.downloadFilesSuccess.next({
            screenType,
            filesIds: downloadScreenState.successedDownloadedFilesIds,
            productsIds: downloadScreenState.successedDownloadedProductsIds,
          });

          if (screenType === DownloadScreenType.DownloadPopup) {
            this.updateDownloadListFiles(downloadScreenState.successedDownloadedFilesIds);
          }
        }
      }
    } catch (error) {
      let message: string;

      if (error instanceof DOMException) {
        if (error.name === 'NotFoundError') {
            message = 'The selected directory is not accessible or no longer exists';
        } else if (error.name === 'AbortError') {
            message = 'Directory selection has been canceled';
        }
      }

      this.downloadFilesFailed.next({
        screenType,
        message,
        filesIds: downloadScreenState.failedDownloadedFilesIds,
        productsIds: downloadScreenState.failedDownloadedProductsIds,
      });
    } finally {
      this.downloading.next({
        screenType,
        isDownloading: false,
        isDownloadingSingleFile: false,
        isCancelingDownload: false,
        progressPercent: 0,
      });

      this.resetObservables();
      this.resetValues(screenType);
    }
  }

  isDownloadInProgress(): boolean {
    return Object.values(this.downloadScreenState).some(state => state?.isDownloading);
  }

  checkDownloadingProgress(screenType: DownloadScreenType): void {
    const downloadScreenState = this.downloadScreenState[screenType];

    if (downloadScreenState && downloadScreenState.isDownloading) {
      this.downloading.next({
        screenType: screenType,
        isDownloading: true,
        isCancelingDownload: downloadScreenState.isCancelingDownload,
        isDownloadingSingleFile: downloadScreenState.files.length === 1,
        progressPercent: (downloadScreenState.processedFilesCount / downloadScreenState.files.length) * 100,
      });
    }
  }

  private updateDownloadListFiles(successedDownloadedFilesIds: string[]): void {
    for (const fileId of successedDownloadedFilesIds) {
      this.downloadFilesFacade.removeDownload(fileId);
    }
  }

  private async openDirectoryPicker(screenType: DownloadScreenType): Promise<FileSystemDirectoryHandle> {
    const dirPickOpts = {
      mode: 'readwrite',
    };
    try {
      if (!('showDirectoryPicker' in window)) {
        this.browserNotSupportError.next(screenType);
        throw new Error();
      }

      if (!('FileSystemWritableFileStream' in window)) {
        this.browserNotSupportError.next(screenType);
        throw new Error();
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return await (window as any).showDirectoryPicker(dirPickOpts);
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error;
      }
    }
  }

  private prepareFilesToDownload(files: ProductDetailsFile[]): FileDownloadParams[] {
    return Object.values(
      files.reduce<Record<string, FileDownloadParams>>((acc, p) => {
        const key = p.productId.toString();
        const item = { fileType: p.fileType, applicationVersion: p.applicationVersion };

        if (!acc[key]) {
          acc[key] = {
            productId: p.productId,
            items: [item],
          };
        } else {
          acc[key].items.push(item);
        }

        return acc;
      }, {})
    );
  }

  private async handleFileDownloads(
    screenType: DownloadScreenType,
    files: DownloadFile[],
    directoryHandle: FileSystemDirectoryHandle,
    isBasicTreeStructure: boolean
  ): Promise<void> {
    const results: FileDownloadResult[] = [];
    for (const file of files) {
      const downloadPath = isBasicTreeStructure ? file.downloadPath.basic : file.downloadPath.advanced;
      for (const fileDownload of file.fileDownloads) {
        let path = downloadPath;
        if (fileDownload.applicationVersion) {
          // if applicationVersion is present, ensure the path starts with it
          // this will normally happen for RFA files
          if (!path.startsWith(`.\\${fileDownload.applicationVersion}`)) {
            path = `.\\${fileDownload.applicationVersion}\\${path.replace(/^\.\\/, '')}`;
          }
        }

        results.push({
          path,
          fileName: fileDownload.fileName,
          fileType: fileDownload.fileType,
          applicationVersion: fileDownload.applicationVersion,
          productId: file.productId,
          fileUrl: fileDownload.downloadUrl,
          imageUrl: fileDownload.image,
        });
      }
    }

    const fileChecks = results.map(({ path, fileName, fileType }) => ({ path, fileName, fileType }));
    const existingFileResults = await this.checkExistingFiles(directoryHandle, fileChecks);

    const totalCount = existingFileResults.filter((result) => result.exists).length;
    const firstExistingFileName = existingFileResults.find((result) => result.exists)?.fileName;

    await this.handleExistingFiles(screenType, totalCount, firstExistingFileName);

    await this.processFileDownloads(screenType, results, directoryHandle);
  }

  private async checkExistingFiles(
    directoryHandle: FileSystemDirectoryHandle,
    fileChecks: { path: string; fileName: string; fileType: string }[]
  ) {
    return Promise.all(
      fileChecks.map(async ({ path, fileName, fileType }) => {
        const count = await this.countExistingFiles(directoryHandle, path, fileName, fileType);
        return { fileName, exists: count > 0 };
      })
    );
  }

  private async handleExistingFiles(
    screenType: DownloadScreenType,
    totalCount: number,
    firstExistingFileName: string | undefined
  ): Promise<void> {
    const downloadScreenState = this.downloadScreenState[screenType];

    if (
      downloadScreenState.replaceExistingFiles ||
      downloadScreenState.skipExistingFiles ||
      totalCount === 0
    ) {
      return;
    }

    const userResponse = await this.showReplacePopup(totalCount, firstExistingFileName);

    if (userResponse === PopupResponse.Replace) {
      downloadScreenState.replaceExistingFiles = true;
    } else if (userResponse === PopupResponse.Cancel) {
      downloadScreenState.skipExistingFiles = true;
    }
  }

  private async processFileDownloads(
    screenType: DownloadScreenType,
    results: FileDownloadResult[],
    directoryHandle: FileSystemDirectoryHandle
  ): Promise<void> {
    const downloadScreenState = this.downloadScreenState[screenType];

    for (let i = 0; i < results.length; i += this.parallelDownloadBatchSize) {
      if (downloadScreenState.isCancelingDownload) {
        break;
      }

      const batch = results.slice(i, i + this.parallelDownloadBatchSize);

      // process batch file downloads in parallel
      await Promise.all(
        batch.map(async (downloadItem) => {
          if (downloadScreenState.isCancelingDownload) {
            return;
          }

          const { path, fileName, fileType, applicationVersion, productId } = downloadItem;
          const fileId = `${productId}${fileType}${applicationVersion ?? ''}`;

          try {
            const fileExists = await this.fileExists(directoryHandle, path, fileName, fileType);
            if (fileExists && downloadScreenState.skipExistingFiles) {
              this.addSuccessfulDownload(downloadScreenState, fileId, productId);
              return;
            }

            if (!downloadItem.fileUrl) {
              this.addFailedDownload(downloadScreenState, fileId, productId);
              return;
            }

            const fileBlob: Blob | undefined = await this.downloadBlobFile(downloadItem.fileUrl);

            if (fileBlob) {
              await firstValueFrom(this.saveFile(path, fileName, fileType, fileBlob, directoryHandle));

              const imageBlob: Blob | undefined = await this.downloadBlobFile(downloadItem.imageUrl);
              if (imageBlob) {
                await firstValueFrom(this.saveFile(path, fileName, 'png', imageBlob, directoryHandle));
              }

              this.addSuccessfulDownload(downloadScreenState, fileId, productId);
            }
          } catch {
            this.addFailedDownload(downloadScreenState, fileId, productId);
          } finally {
            downloadScreenState.processedFilesCount++;
            this.downloading.next({
              screenType: screenType,
              isDownloading: true,
              isCancelingDownload: downloadScreenState.isCancelingDownload,
              isDownloadingSingleFile: downloadScreenState.files.length === 1,
              progressPercent: (downloadScreenState.processedFilesCount / downloadScreenState.files.length) * 100,
            });
          }
        })
      );
    }
  }

  private addSuccessfulDownload(downloadScreenState: DownloadScreenState, fileId: string, productId: number) {
    downloadScreenState.successedDownloadedFilesIds.push(fileId);
    if (!downloadScreenState.successedDownloadedProductsIds.includes(productId)) {
      downloadScreenState.successedDownloadedProductsIds.push(productId);
    }
  }

  private addFailedDownload(downloadScreenState: DownloadScreenState, fileId: string, productId: number) {
    downloadScreenState.failedDownloadedFilesIds.push(fileId);
    if (!downloadScreenState.failedDownloadedProductsIds.includes(productId)) {
      downloadScreenState.failedDownloadedProductsIds.push(productId);
    }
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
    const response = await fetch(blobUrl);
    return await response.blob();
  }

  private async createFolders(path: string, dirHandle: FileSystemDirectoryHandle): Promise<FileSystemDirectoryHandle> {
    const folders = path.split('\\').filter((folder) => folder && folder !== '.' && folder !== '..');
    let currentDir = dirHandle;

    for (const folder of folders) {
      if (folder) {
        currentDir = await currentDir.getDirectoryHandle(folder, { create: true });
      }
    }
    return currentDir;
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
    } catch {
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
    } catch {
      return 0;
    }
  }

  private async showReplacePopup(existingFileCount: number, firstExistingFileName: string): Promise<PopupResponse> {
    this.popupControlService.setReplaceFilesPopupDescription(firstExistingFileName, existingFileCount);
    this.popupControlService.switchPopup(true, PopupType.Replace);

    return new Promise<PopupResponse>((resolve) => {
      this.popupControlService.popupResponse.subscribe((response) => {
        if (response) {
          resolve(response);
          this.popupControlService.resetPopupResponse();
        }
      });
    });
  }

  resetObservables(): void {
    this.downloadFilesInit.next({ screenType: '', initDownload: false });
    this.downloadFilesSuccess.next({ screenType: '', filesIds: [], productsIds: [] });
    this.downloadFilesFailed.next({ screenType: '', filesIds: [], productsIds: [] });
  }

  resetValues(screenType: DownloadScreenType): void {
    this.downloadScreenState[screenType] = {
      isDownloading: false,
      files: [],
      processedFilesCount: 0,
      skipExistingFiles: false,
      replaceExistingFiles: false,
      successedDownloadedFilesIds: [],
      successedDownloadedProductsIds: [],
      failedDownloadedFilesIds: [],
      failedDownloadedProductsIds: [],
      isCancelingDownload: false,
    };
  }

  cancelDownload(screenType: DownloadScreenType) {
    this.downloadScreenState[screenType].isCancelingDownload = true;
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
