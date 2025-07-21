import { ElementRef, Injectable } from '@angular/core';
import {
  DownloadFile,
  DownloadFilesData,
  DownloadFilesInitState,
  DownloadState,
  FileDownloadParams,
  FileDownloadResult,
  PopupResponse,
  PopupType,
  ProductDetailsFile,
} from '@hcworkspace/vendorweb3d/shared/model';
import { BehaviorSubject, filter, forkJoin, from, map, Observable, Subject, switchMap, take, takeWhile } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { PopupControlService } from '../popup/popup-control.service';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { AltchaVerificationService } from '../altcha-verification/altcha-verification.service';

@Injectable({
  providedIn: 'root',
})
export class DownloadFilesService {
  // This value is limited by the server (it is the maximum number of files accepted by the server in one request).
  readonly prepareFilesDownloadBatchSize = 100;
  // This value is limited by the client.
  // Downloading more files in parallel increases resource usage, which may make the browser unresponsive.
  readonly parallelDownloadBatchSize = 5;

  static isCancelingDownload: Record<string, boolean> = {};

  downloadFilesInit = new BehaviorSubject<DownloadFilesInitState>({ screenType: '', initDownload: false });
  downloadFilesSuccess = new BehaviorSubject<DownloadFilesData>({ screenType: '', filesIds: [], productsIds: [] });
  downloadFilesFailed = new BehaviorSubject<DownloadFilesData>({ screenType: '', filesIds: [], productsIds: [] });
  successedDownloadedFilesIds: string[] = [];
  successedDownloadedProductsIds: number[] = [];
  failedDownloadedFilesIds: string[] = [];
  failedDownloadedProductsIds: number[] = [];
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
  cancelAllDownloadsWithExistingNames = false;
  confirmReplaceAll = false;
  challenge = new Subject<string>();
  totalFilesCount: number = 0;
  processedFilesCount: number = 0;
  screenType: string = '';

  constructor(
    private downloadFilesFacade: Vendorweb3dDownloadFilesFacade,
    private popupControlService: PopupControlService,
    private altchaVerificationService: AltchaVerificationService
  ) { }

  async initDownloadFiles(
    productDetailsFile: ProductDetailsFile[],
    screenType: string,
    altchaWidget: ElementRef,
    isBasicTreeStucture: boolean
  ) {
    try {
      this.totalFilesCount = productDetailsFile.length;
      this.processedFilesCount = 0;
      this.screenType = screenType;
      const directoryHandle = await this.openDirectoryPicker(screenType);
      if (directoryHandle) {
        this.downloading.next({
          screenType,
          isDownloading: true,
          isDownloadingSingleFile: this.totalFilesCount === 1,
          isCancelingDownload: false,
          progressPercent: 0,
        });

        for (let i = 0; i < productDetailsFile.length; i += this.prepareFilesDownloadBatchSize) {
          if (this.isCancelingCurrentDownload) {
            break;
          }

          const batch = productDetailsFile.slice(i, i + this.prepareFilesDownloadBatchSize);

          this.verifyCaptcha(altchaWidget, screenType, i === 0);
          const challenge = await firstValueFrom(this.challenge);

          this.downloading.next({
            screenType,
            isDownloading: true,
            isDownloadingSingleFile: this.totalFilesCount === 1,
            isCancelingDownload: this.isCancelingCurrentDownload,
            progressPercent: (this.processedFilesCount / this.totalFilesCount) * 100,
          });

          const filesToDownload = this.prepareFilesToDownload(batch);
          this.downloadFilesFacade.clearDownloadFiles();
          this.downloadFilesFacade.downloadFiles(filesToDownload, challenge);

          const files = await firstValueFrom(
            this.downloadFilesFacade.downloadFiles$.pipe(
              filter((files) => !!files.length),
              take(1)
            )
          );

          await this.handleFileDownloads(files, directoryHandle, isBasicTreeStucture);
        }

        this.downloadFilesSuccess.next({
          screenType,
          filesIds: this.successedDownloadedFilesIds,
          productsIds: this.successedDownloadedProductsIds,
        });
      }
    } catch {
      this.downloadFilesFailed.next({
        screenType,
        filesIds: this.failedDownloadedFilesIds,
        productsIds: this.failedDownloadedProductsIds,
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
      this.resetValues();
    }
  }

  private get isCancelingCurrentDownload(): boolean {
    return DownloadFilesService.isCancelingDownload[this.screenType];
  }

  private async openDirectoryPicker(screen: string): Promise<FileSystemDirectoryHandle> {
    const dirPickOpts = {
      mode: 'readwrite',
    };
    try {
      if (!('showDirectoryPicker' in window)) {
        this.browserNotSupportError.next(screen);
        throw new Error();
      }

      if (!('FileSystemWritableFileStream' in window)) {
        this.browserNotSupportError.next(screen);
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
    files: DownloadFile[],
    directoryHandle: FileSystemDirectoryHandle,
    isBasicTreeStucture: boolean
  ): Promise<void> {
    const results = await this.getDownloads(files, isBasicTreeStucture);
    const fileChecks = results.map(({ path, fileName, fileType }) => ({ path, fileName, fileType }));
    const existingFileResults = await this.checkExistingFiles(directoryHandle, fileChecks);

    const totalCount = existingFileResults.filter((result) => result.exists).length;
    const firstExistingFileName = existingFileResults.find((result) => result.exists)?.fileName;
    await this.handleExistingFiles(totalCount, firstExistingFileName);

    await this.processFileDownloads(results, directoryHandle);
  }

  private async getDownloads(files: DownloadFile[], isBasicTreeStucture: boolean): Promise<FileDownloadResult[]> {
    const downloadObservables = this.createDownloadObservables(files, isBasicTreeStucture);
    const results = await firstValueFrom(forkJoin(downloadObservables));
    return results.map((result) => {
      let updatedPath = result.path;

      // if applicationVersion is present, ensure the path starts with it
      // this will normally happen for RFA files
      if (result.applicationVersion) {
        if (!updatedPath.startsWith(`.\\${result.applicationVersion}`)) {
          updatedPath = `.\\${result.applicationVersion}\\${updatedPath.replace(/^\.\\/, '')}`;
        }
      }

      return { ...result, path: updatedPath };
    });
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

  private async handleExistingFiles(totalCount: number, firstExistingFileName: string | undefined): Promise<void> {
    if (!this.confirmReplaceAll && !this.cancelAllDownloadsWithExistingNames && totalCount > 0) {
      const userResponse = await this.showReplacePopup(totalCount, firstExistingFileName);

      if (userResponse === PopupResponse.Replace) {
        this.confirmReplaceAll = true;
      } else if (userResponse === PopupResponse.Cancel) {
        this.cancelAllDownloadsWithExistingNames = true;
      }
    }
  }

  private async processFileDownloads(
    results: FileDownloadResult[],
    directoryHandle: FileSystemDirectoryHandle
  ): Promise<void> {
    for (let i = 0; i < results.length; i += this.parallelDownloadBatchSize) {
      if (this.isCancelingCurrentDownload) {
        break;
      }

      const batch = results.slice(i, i + this.parallelDownloadBatchSize);

      // process batch file downloads in parallel
      await Promise.all(
        batch.map(async (result) => {
          if (this.isCancelingCurrentDownload) {
            return;
          }

          const { path, fileName, fileType, applicationVersion, productId, imageBlob, blob } = result;
          const fileId = `${productId}${fileType}${applicationVersion ?? ''}`;

          try {
            const fileExists = await this.fileExists(directoryHandle, path, fileName, fileType);
            if (fileExists && this.cancelAllDownloadsWithExistingNames) {
              return;
            }

            await firstValueFrom(this.saveFile(path, fileName, fileType, blob, directoryHandle));

            if (imageBlob) {
              await firstValueFrom(this.saveFile(path, fileName, 'png', imageBlob, directoryHandle));
            }

            this.successedDownloadedFilesIds.push(fileId);
            if (!this.successedDownloadedProductsIds.includes(productId)) {
              this.successedDownloadedProductsIds.push(productId);
            }
          } catch {
            this.failedDownloadedFilesIds.push(fileId);
            if (!this.failedDownloadedProductsIds.includes(productId)) {
              this.failedDownloadedProductsIds.push(productId);
            }
          } finally {
            this.processedFilesCount++;
            this.downloading.next({
              screenType: this.screenType,
              isDownloading: true,
              isCancelingDownload: DownloadFilesService.isCancelingDownload[this.screenType],
              isDownloadingSingleFile: this.totalFilesCount === 1,
              progressPercent: (this.processedFilesCount / this.totalFilesCount) * 100,
            });
          }
        })
      );
    }
  }

  private createDownloadObservables(
    files: DownloadFile[],
    isBasicTreeStucture: boolean
  ): Observable<FileDownloadResult>[] {
    const observables: Observable<FileDownloadResult>[] = [];

    files.forEach((file) => {
      file.fileDownloads.forEach((fileDownload) => {
        const observable = from(this.downloadBlobFile(fileDownload.downloadUrl)).pipe(
          takeWhile(() => !this.isCancelingCurrentDownload),
          map(async (blob) => {
            const imageBlob: Blob | undefined = await this.downloadBlobFile(fileDownload.image);

            return {
              blob,
              imageBlob,
              path: isBasicTreeStucture ? file.downloadPath.basic : file.downloadPath.advanced,
              fileName: fileDownload.fileName,
              fileType: fileDownload.fileType,
              applicationVersion: fileDownload.applicationVersion,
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

  private verifyCaptcha(altchaWidget: ElementRef, screenType: string, isVisible: boolean): void {
    const element = altchaWidget.nativeElement;
    this.altchaVerificationService.setAltchaStatusVisibility(isVisible, screenType);
    element.verify();
  }

  resetObservables(): void {
    this.downloadFilesInit.next({ screenType: '', initDownload: false });
    this.downloadFilesSuccess.next({ screenType: '', filesIds: [], productsIds: [] });
    this.downloadFilesFailed.next({ screenType: '', filesIds: [], productsIds: [] });
  }

  resetValues(): void {
    this.successedDownloadedFilesIds = [];
    this.successedDownloadedProductsIds = [];
    this.failedDownloadedFilesIds = [];
    this.failedDownloadedProductsIds = [];
    this.totalFilesCount = 0;
    this.processedFilesCount = 0;
    this.confirmReplaceAll = false;
    this.cancelAllDownloadsWithExistingNames = false;

    DownloadFilesService.isCancelingDownload[this.screenType] = false;
  }

  cancelDownload(screenType: string) {
    DownloadFilesService.isCancelingDownload[screenType] = true;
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
