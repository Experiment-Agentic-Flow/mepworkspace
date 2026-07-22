/* eslint-disable @typescript-eslint/no-explicit-any */
import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';
import { DownloadFilesService } from './download-files.service';
import {
  DownloadFile,
  DownloadScreenType,
  FileDownloadResult,
  PopupResponse,
  PopupType,
  ProductDetailsFile,
  ReplaceFilesPopupDescription,
} from '@hcworkspace/vendorweb3d/shared/model';
import { PopupControlService } from '../popup/popup-control.service';
import { ChallengeService, Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

describe('DownloadFilesService', () => {
  describe('openDirectoryPicker', () => {
    it('should throw error if showDirectoryPicker is not in window', async () => {
      delete (window as any).showDirectoryPicker;
      (window as any).FileSystemWritableFileStream = {};
      try {
        await (service as any).openDirectoryPicker('test');
      } catch (e) {
        expect(e).toBeInstanceOf(Error);
      }
    });

    it('should throw error if FileSystemWritableFileStream is not in window', async () => {
      (window as any).showDirectoryPicker = () => {};
      delete (window as any).FileSystemWritableFileStream;
      try {
        await (service as any).openDirectoryPicker('test');
      } catch (e) {
        expect(e).toBeInstanceOf(Error);
      }
    });

    it('should throw DOMException AbortError', async () => {
      (window as any).showDirectoryPicker = jest.fn().mockRejectedValue(new DOMException('Aborted', 'AbortError'));
      (window as any).FileSystemWritableFileStream = {};
      await expect((service as any).openDirectoryPicker('test')).rejects.toThrow(DOMException);
    });
  });
  let service: DownloadFilesService;
  let mockDownloadFilesFacade: jest.Mocked<Vendorweb3dDownloadFilesFacade>;
  const challengeServiceMock = {
    getAltchaChallenge: jest.fn().mockResolvedValue('mock-challenge'),
  };
  let downloadFiles$: BehaviorSubject<DownloadFile[]>;
  let downloadFilesFailure$: BehaviorSubject<any>;
  let popupControlService: PopupControlService;

  beforeEach(() => {
    const popupControlServiceMock = {
      replaceFilesPopupDescription: new BehaviorSubject<ReplaceFilesPopupDescription>(null),
      popupResponse: new BehaviorSubject<string>(PopupResponse.Replace),
      showFileReplacePopup: new BehaviorSubject<boolean>(false),
      switchPopup: jest.fn(),
      setReplaceFilesPopupDescription: jest.fn(),
    };
    downloadFiles$ = new BehaviorSubject<DownloadFile[]>([]);
    downloadFilesFailure$ = new BehaviorSubject<any>(undefined);
    mockDownloadFilesFacade = {
      clearDownloadFiles: jest.fn(),
      downloadFiles: jest.fn(),
      downloadFiles$: downloadFiles$,
      downloadFilesFailure$: downloadFilesFailure$,
      removeDownload: jest.fn(),
    } as any;
    URL.createObjectURL = jest.fn();

    TestBed.configureTestingModule({
      providers: [
        DownloadFilesService,
        { provide: Vendorweb3dDownloadFilesFacade, useValue: mockDownloadFilesFacade },
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: ChallengeService, useValue: challengeServiceMock },
      ],
    });

    popupControlService = TestBed.inject(PopupControlService);
    service = TestBed.inject(DownloadFilesService);

    service.downloadScreenState[DownloadScreenType.DownloadPopup] = {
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
  });

  afterEach(() => {
    delete (window as any).showDirectoryPicker;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('initDownloadFiles', () => {
    const mockFiles: ProductDetailsFile[] = [
      { productId: 1, fileType: 'itm', image: '', fileName: 'test', applicationVersion: null },
      { productId: 2, fileType: 'rfa', image: '', fileName: 'test', applicationVersion: 2025 },
    ];

    const mockDirectoryHandle = {};

    it('should download files', async () => {
      const spyOpenDirectoryPicker = jest
        .spyOn(service as any, 'openDirectoryPicker')
        .mockResolvedValue(mockDirectoryHandle as any);

      const spyHandleFileDownloads = jest.spyOn(service as any, 'handleFileDownloads').mockResolvedValue(undefined);

      const challengeValue = 'mock-challenge-payload';
      challengeServiceMock.getAltchaChallenge = jest.fn().mockResolvedValue(challengeValue);

      downloadFiles$.next([
        {
          productId: 1,
          path: 'test-path',
          downloadPath: {
            advanced: 'test-path',
            basic: 'test-path',
          },
          fileDownloads: [],
        },
      ]);

      await service.initDownloadFiles(mockFiles, DownloadScreenType.DownloadPopup, false);

      expect(spyOpenDirectoryPicker).toHaveBeenCalledTimes(1);
      expect(challengeServiceMock.getAltchaChallenge).toHaveBeenCalledTimes(1);
      expect(mockDownloadFilesFacade.clearDownloadFiles).toHaveBeenCalledTimes(1);
      expect(mockDownloadFilesFacade.downloadFiles).toHaveBeenCalledWith(
        [
          { productId: 1, items: [{ fileType: 'itm', applicationVersion: null }] },
          { productId: 2, items: [{ fileType: 'rfa', applicationVersion: 2025 }] },
        ],
        challengeValue
      );
      expect(spyHandleFileDownloads).toHaveBeenCalledTimes(1);
    });

    it('should emit downloadFilesFailed if challengeService.getAltchaChallenge fails', async () => {
      const spyOpenDirectoryPicker = jest
        .spyOn(service as any, 'openDirectoryPicker')
        .mockResolvedValue(mockDirectoryHandle as any);
      const spyHandleFileDownloads = jest.spyOn(service as any, 'handleFileDownloads').mockResolvedValue(undefined);

      // Properly mock challengeService.getAltchaChallenge to reject
      challengeServiceMock.getAltchaChallenge = jest.fn().mockRejectedValue(new Error('fail'));

      const failedSpy = jest.spyOn(service.downloadFilesFailed, 'next');

      await service.initDownloadFiles(mockFiles, DownloadScreenType.DownloadPopup, false);

      expect(spyOpenDirectoryPicker).toHaveBeenCalledTimes(1);
      expect(challengeServiceMock.getAltchaChallenge).toHaveBeenCalledTimes(1);
      expect(failedSpy).toHaveBeenCalledWith({
        screenType: DownloadScreenType.DownloadPopup,
        filesIds: service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedFilesIds,
        productsIds: service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedProductsIds,
      });
      expect(spyHandleFileDownloads).not.toHaveBeenCalled();
    });

    it('should emit downloadFilesFailed if downloadFilesFailure$ emits an error', async () => {
      const spyOpenDirectoryPicker = jest
        .spyOn(service as any, 'openDirectoryPicker')
        .mockResolvedValue(mockDirectoryHandle as any);
      const spyHandleFileDownloads = jest.spyOn(service as any, 'handleFileDownloads').mockResolvedValue(undefined);

      // downloadFilesFailure$ emits an error before downloadFiles$
      const errorPayload = { errorMessage: { message: 'Server error' } };
      setTimeout(() => {
        downloadFilesFailure$.next(errorPayload);
      }, 0);

      const failedSpy = jest.spyOn(service.downloadFilesFailed, 'next');

      await service.initDownloadFiles(mockFiles, DownloadScreenType.DownloadPopup, false);

      expect(spyOpenDirectoryPicker).toHaveBeenCalledTimes(1);
      expect(failedSpy).toHaveBeenCalledWith({
        screenType: DownloadScreenType.DownloadPopup,
        filesIds: service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedFilesIds,
        productsIds: service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedProductsIds,
      });
      expect(spyHandleFileDownloads).not.toHaveBeenCalled();
    });

    it('should emit downloadFilesFailed if there are failedDownloadedFilesIds and no successedDownloadedFilesIds', async () => {
      const spyOpenDirectoryPicker = jest.spyOn(service as any, 'openDirectoryPicker').mockImplementation(async () => {
        // On openopenDirectoryPicker we want to update the state to simulate that we already have failed files
        // and the user canceled the operation
        service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedFilesIds = ['file1', 'file2'];
        service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedProductsIds = [1, 2];
        service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedFilesIds = [];
        service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedProductsIds = [];
        service.downloadScreenState[DownloadScreenType.DownloadPopup].isCancelingDownload = true;
        return mockDirectoryHandle as any;
      });

      // Spy on downloadFilesFailed
      const failedSpy = jest.spyOn(service.downloadFilesFailed, 'next');

      await service.initDownloadFiles(mockFiles, DownloadScreenType.DownloadPopup, false);

      expect(spyOpenDirectoryPicker).toHaveBeenCalledTimes(1);
      expect(failedSpy).toHaveBeenCalledWith({
        screenType: DownloadScreenType.DownloadPopup,
        filesIds: ['file1', 'file2'],
        productsIds: [1, 2],
      });
      expect(spyOpenDirectoryPicker).toHaveBeenCalledTimes(1);
    });

    it('should emit downloadFilesSuccess if there are failedDownloadedFilesIds and successedDownloadedFilesIds', async () => {
      const spyOpenDirectoryPicker = jest.spyOn(service as any, 'openDirectoryPicker').mockImplementation(async () => {
        // On openopenDirectoryPicker we want to update the state to simulate that we already have failed files
        // and the user canceled the operation
        service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedFilesIds = ['file1', 'file2'];
        service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedProductsIds = [1, 2];
        service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedFilesIds = ['file1', 'file2'];
        service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedProductsIds = [1, 2];
        service.downloadScreenState[DownloadScreenType.DownloadPopup].isCancelingDownload = true;
        return mockDirectoryHandle as any;
      });

      // Spy on downloadFilesSuccess
      const successSpy = jest.spyOn(service.downloadFilesSuccess, 'next');

      await service.initDownloadFiles(mockFiles, DownloadScreenType.DownloadPopup, false);

      expect(spyOpenDirectoryPicker).toHaveBeenCalledTimes(1);
      expect(successSpy).toHaveBeenCalledWith({
        screenType: DownloadScreenType.DownloadPopup,
        filesIds: ['file1', 'file2'],
        productsIds: [1, 2],
      });
      expect(spyOpenDirectoryPicker).toHaveBeenCalledTimes(1);
    });

    it('should break and not process downloads if stopDownload is true', async () => {
      service.downloadScreenState[DownloadScreenType.DownloadPopup].isCancelingDownload = true;
      const mockFiles: ProductDetailsFile[] = [
        { productId: 1, fileType: 'itm', image: '', fileName: 'test', applicationVersion: null },
        { productId: 2, fileType: 'rfa', image: '', fileName: 'test', applicationVersion: 2025 },
      ];
      const spyOpenDirectoryPicker = jest.spyOn(service as any, 'openDirectoryPicker').mockResolvedValue({} as any);
      const spyHandleFileDownloads = jest.spyOn(service as any, 'handleFileDownloads').mockResolvedValue(undefined);

      await service.initDownloadFiles(mockFiles, DownloadScreenType.DownloadPopup, false);

      // Should call openDirectoryPicker, but not handleFileDownloads due to stopDownload
      expect(spyOpenDirectoryPicker).toHaveBeenCalledTimes(1);
      expect(spyHandleFileDownloads).not.toHaveBeenCalled();
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].isCancelingDownload).toBe(false);
    });
  });

  describe('isDownloadInProgress', () => {
    it('should return true if any screen state isDownloading is true', () => {
      service.downloadScreenState = {
        [DownloadScreenType.ProductView]: { isDownloading: false } as any,
        [DownloadScreenType.ProductPopup]: { isDownloading: true } as any,
        [DownloadScreenType.DownloadPopup]: { isDownloading: false } as any,
      };
      expect(service.isDownloadInProgress()).toBe(true);
    });

    it('should return false if all screen states isDownloading is false', () => {
      service.downloadScreenState = {
        [DownloadScreenType.ProductView]: { isDownloading: false } as any,
        [DownloadScreenType.ProductPopup]: { isDownloading: false } as any,
        [DownloadScreenType.DownloadPopup]: { isDownloading: false } as any,
      };
      expect(service.isDownloadInProgress()).toBe(false);
    });

    it('should handle null or undefined states gracefully', () => {
      service.downloadScreenState = {
        [DownloadScreenType.ProductView]: null,
        [DownloadScreenType.ProductPopup]: undefined,
        [DownloadScreenType.DownloadPopup]: { isDownloading: false } as any,
      };
      expect(service.isDownloadInProgress()).toBe(false);
    });

    it('should return true if at least one state isDownloading is true and others are null/undefined', () => {
      service.downloadScreenState = {
        [DownloadScreenType.ProductView]: null,
        [DownloadScreenType.ProductPopup]: { isDownloading: true } as any,
        [DownloadScreenType.DownloadPopup]: undefined,
      };
      expect(service.isDownloadInProgress()).toBe(true);
    });
  });

  describe('checkDownloadingProgress', () => {
    it('should emit downloading state when isDownloading is true', () => {
      const spy = jest.spyOn(service.downloading, 'next');
      service.downloadScreenState[DownloadScreenType.DownloadPopup] = {
        isDownloading: true,
        files: [{} as any, {} as any, {} as any, {} as any, {} as any],
        processedFilesCount: 2,
        skipExistingFiles: false,
        replaceExistingFiles: false,
        successedDownloadedFilesIds: [],
        successedDownloadedProductsIds: [],
        failedDownloadedFilesIds: [],
        failedDownloadedProductsIds: [],
        isCancelingDownload: true,
      };

      service.checkDownloadingProgress(DownloadScreenType.DownloadPopup);

      expect(spy).toHaveBeenCalledWith({
        screenType: DownloadScreenType.DownloadPopup,
        isDownloading: true,
        isCancelingDownload: true,
        isDownloadingSingleFile: false,
        progressPercent: 40,
      });
    });

    it('should not emit if isDownloading is false', () => {
      const spy = jest.spyOn(service.downloading, 'next');
      service.downloadScreenState[DownloadScreenType.DownloadPopup] = {
        isDownloading: false,
        files: [],
        processedFilesCount: 1,
        skipExistingFiles: false,
        replaceExistingFiles: false,
        successedDownloadedFilesIds: [],
        successedDownloadedProductsIds: [],
        failedDownloadedFilesIds: [],
        failedDownloadedProductsIds: [],
        isCancelingDownload: false,
      };

      service.checkDownloadingProgress(DownloadScreenType.DownloadPopup);

      expect(spy).not.toHaveBeenCalled();
    });

    it('should not emit if downloadScreenState is null', () => {
      const spy = jest.spyOn(service.downloading, 'next');
      service.downloadScreenState[DownloadScreenType.DownloadPopup] = null;

      service.checkDownloadingProgress(DownloadScreenType.DownloadPopup);

      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('updateDownloadListFiles', () => {
    it('should call removeDownload for each fileId in successedDownloadedFilesIds', () => {
      const fileIds = ['file1', 'file2', 'file3'];
      const removeDownloadSpy = jest.spyOn(service['downloadFilesFacade'], 'removeDownload');

      service['updateDownloadListFiles'](fileIds);

      expect(removeDownloadSpy).toHaveBeenCalledTimes(fileIds.length);
      fileIds.forEach((fileId) => {
        expect(removeDownloadSpy).toHaveBeenCalledWith(fileId);
      });
    });

    it('should not call removeDownload if successedDownloadedFilesIds is empty', () => {
      const removeDownloadSpy = jest.spyOn(service['downloadFilesFacade'], 'removeDownload');
      service['updateDownloadListFiles']([]);
      expect(removeDownloadSpy).not.toHaveBeenCalled();
    });
  });

  describe('handleExistingFiles', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should not call showReplacePopup if totalCount is 0', async () => {
      const spyShowReplacePopup = jest.spyOn(service as any, 'showReplacePopup').mockResolvedValue(undefined);

      await service['handleExistingFiles'](DownloadScreenType.DownloadPopup, 0, undefined);

      expect(spyShowReplacePopup).not.toHaveBeenCalled();
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].replaceExistingFiles).toBe(false);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].skipExistingFiles).toBe(false);
    });

    it('should set replaceExistingFiles to true if user chooses Replace', async () => {
      jest.spyOn(service as any, 'showReplacePopup').mockResolvedValue(PopupResponse.Replace);

      await service['handleExistingFiles'](DownloadScreenType.DownloadPopup, 3, 'test-file.txt');

      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].replaceExistingFiles).toBe(true);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].skipExistingFiles).toBe(false);
    });

    it('should set skipExistingFiles to true if user chooses Cancel', async () => {
      jest.spyOn(service as any, 'showReplacePopup').mockResolvedValue(PopupResponse.Cancel);

      await service['handleExistingFiles'](DownloadScreenType.DownloadPopup, 5, 'another-file.txt');

      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].replaceExistingFiles).toBe(false);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].skipExistingFiles).toBe(true);
    });

    it('should not change any flags if user chooses a different response', async () => {
      jest.spyOn(service as any, 'showReplacePopup').mockResolvedValue('OtherResponse' as any);

      await service['handleExistingFiles'](DownloadScreenType.DownloadPopup, 2, 'some-file.txt');

      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].replaceExistingFiles).toBe(false);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].skipExistingFiles).toBe(false);
    });
  });

  describe('showReplacePopup', () => {
    it('should resolve with response if popupResponse emits after delay', async () => {
      const existingFileCount = 2;
      const firstExistingFileName = 'file2.rfa';
      setTimeout(() => {
        popupControlService.popupResponse.next(PopupResponse.Replace);
      }, 10);
      const response = await service['showReplacePopup'](existingFileCount, firstExistingFileName);
      expect(response).toBe(PopupResponse.Replace);
    });

    it('should show the replace popup and handle the user response', async () => {
      const existingFileCount = 3;
      const firstExistingFileName = 'file1.rfa';

      const spySwitchPopup = jest.spyOn(service['popupControlService'], 'switchPopup');
      popupControlService.popupResponse.next(PopupResponse.Replace);
      popupControlService.replaceFilesPopupDescription.next({ fileName: 'test', filesCount: 2 });

      const response = await service['showReplacePopup'](existingFileCount, firstExistingFileName);

      expect(spySwitchPopup).toHaveBeenCalledWith(true, PopupType.Replace);
      expect(response).toBe(PopupResponse.Replace);
    });

    it('should handle cancel response from the popup', async () => {
      const existingFileCount = 2;
      const firstExistingFileName = 'file2.rfa';

      popupControlService.popupResponse.next(PopupResponse.Cancel);

      const response = await service['showReplacePopup'](existingFileCount, firstExistingFileName);

      expect(response).toBe(PopupResponse.Cancel);
    });
  });

  describe('prepareFilesToDownload', () => {
    it('should accumulate file types for the same productId and include applicationVersion', () => {
      const mockFiles: ProductDetailsFile[] = [
        { productId: 1, fileType: 'itm', image: '', fileName: 'file1', applicationVersion: null },
        { productId: 1, fileType: 'itm', image: '', fileName: 'file2', applicationVersion: 2024 },
        { productId: 2, fileType: 'rfa', image: '', fileName: 'file3', applicationVersion: 2025 },
        { productId: 2, fileType: 'rfa', image: '', fileName: 'file3', applicationVersion: 2024 },
      ];

      const result = service['prepareFilesToDownload'](mockFiles);

      expect(result.length).toBe(2);

      expect(result[0].productId).toBe(1);
      expect(result[0].items).toEqual([
        { fileType: 'itm', applicationVersion: null },
        { fileType: 'itm', applicationVersion: 2024 },
      ]);

      expect(result[1].productId).toBe(2);
      expect(result[1].items).toEqual([
        { fileType: 'rfa', applicationVersion: 2025 },
        { fileType: 'rfa', applicationVersion: 2024 },
      ]);
    });
  });

  describe('downloadBlobFile', () => {
    it('should fetch and return the blob for a valid URL', async () => {
      const mockBlob = new Blob();
      globalThis.fetch = jest.fn().mockResolvedValue({
        blob: jest.fn().mockResolvedValue(mockBlob),
      });

      const result = await service['downloadBlobFile']('http://file-url.com/file1');

      expect(result).toBe(mockBlob);
      expect(fetch).toHaveBeenCalledWith('http://file-url.com/file1');
    });

    it('should throw an error if the fetch fails', async () => {
      const errorMessage = 'Network error';
      globalThis.fetch = jest.fn().mockRejectedValue(new Error(errorMessage));

      await expect(service['downloadBlobFile']('http://file-url.com/file1')).rejects.toThrow(errorMessage);
    });

    it('should throw an error if blob conversion fails', async () => {
      const errorMessage = 'Blob conversion error';
      globalThis.fetch = jest.fn().mockResolvedValue({
        blob: jest.fn().mockRejectedValue(new Error(errorMessage)),
      });

      await expect(service['downloadBlobFile']('http://file-url.com/file1')).rejects.toThrow(errorMessage);
    });
  });

  describe('saveFile', () => {
    it('should handle error thrown by getFileHandle', (done) => {
      const mockDirHandle = {
        getFileHandle: jest.fn().mockRejectedValue(new Error('getFileHandle error')),
      };
      jest.spyOn(service as any, 'createFolders').mockResolvedValue(mockDirHandle as any);
      service['saveFile']('folder', 'file', 'pdf', new Blob(), mockDirHandle as any).subscribe({
        next: () => done(new Error('Expected error, but got success')),
        error: (error) => {
          expect(error.message).toBe('getFileHandle error');
          done();
        },
      });
    });

    it('should save the file in the correct directory', (done) => {
      const mockDirHandle = {
        getFileHandle: jest.fn().mockResolvedValue({
          createWritable: jest.fn().mockResolvedValue({
            write: jest.fn(),
            close: jest.fn(),
          }),
        }),
      };

      const spyCreateFolders = jest.spyOn(service as any, 'createFolders').mockResolvedValue(mockDirHandle as any);

      service['saveFile']('folder', 'file', 'pdf', new Blob(), mockDirHandle as any).subscribe({
        next: () => {
          expect(spyCreateFolders).toHaveBeenCalledWith('folder', mockDirHandle);
          expect(mockDirHandle.getFileHandle).toHaveBeenCalledWith('file.pdf', { create: true });
          done();
        },
        error: done.fail,
      });
    });

    it('should handle errors properly', (done) => {
      const fullPath = 'path/to/directory';
      const fileName = 'testfile';
      const fileType = 'txt';
      const blob = new Blob(['test content']);
      const directoryHandle: FileSystemDirectoryHandle = {} as FileSystemDirectoryHandle;

      jest.spyOn(service as any, 'createFolders').mockRejectedValueOnce(new Error('Failed to create folders'));

      service['saveFile'](fullPath, fileName, fileType, blob, directoryHandle).subscribe({
        next: () => {
          done(new Error('Expected error, but got success'));
        },
        error: (error) => {
          expect(error.message).toBe('Failed to create folders');
          done();
        },
      });
    });
  });

  describe('createFolders', () => {
    it('should create directories for a given path', async () => {
      const mockDirHandle = {
        getDirectoryHandle: jest.fn().mockImplementation(async () => {
          return {
            getDirectoryHandle: jest.fn().mockResolvedValue({}),
          } as unknown as FileSystemDirectoryHandle;
        }),
      } as unknown as FileSystemDirectoryHandle;

      const path = 'folder1';

      await service['createFolders'](path, mockDirHandle);

      expect(mockDirHandle.getDirectoryHandle).toHaveBeenCalledTimes(1);
      expect(mockDirHandle.getDirectoryHandle).toHaveBeenNthCalledWith(1, 'folder1', { create: true });
    });

    it('should throw an error when createFolders fails', async () => {
      const mockDirHandle = {
        getDirectoryHandle: jest.fn(),
      };
      const path = 'folder1\\folder2';

      mockDirHandle.getDirectoryHandle.mockRejectedValue(new Error('Directory creation failed'));

      await expect(service['createFolders'](path, mockDirHandle as any)).rejects.toThrow('Directory creation failed');
    });
  });

  describe('cancelDownload', () => {
    it('should set isCancelingDownload to true', () => {
      service.cancelDownload(DownloadScreenType.DownloadPopup);

      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].isCancelingDownload).toBe(true);
    });
  });

  describe('saveCSV', () => {
    it('should save CSV file', () => {
      const csvString = 'Name, Age\nAlice, 30\nBob, 25';

      const createElementSpy = jest.spyOn(document, 'createElement');
      const createObjectURLSpy = jest.spyOn(URL, 'createObjectURL').mockReturnValue('mock-url');

      service.saveCSV(csvString);

      expect(createElementSpy).toHaveBeenCalledWith('a');

      expect(createObjectURLSpy).toHaveBeenCalled();
    });
  });

  describe('handleFileDownloads', () => {
    let directoryHandle: any;
    let files: DownloadFile[];

    beforeEach(() => {
      directoryHandle = {};
      files = [
        {
          productId: 1,
          downloadPath: { basic: 'basic-path', advanced: 'advanced-path' },
          fileDownloads: [
            {
              fileName: 'file1',
              fileType: 'itm',
              applicationVersion: null,
              downloadUrl: 'http://file-url.com/file1',
              image: 'http://file-url.com/image1',
            },
            {
              fileName: 'file2',
              fileType: 'rfa',
              applicationVersion: 2025,
              downloadUrl: 'http://file-url.com/file2',
              image: 'http://file-url.com/image2',
            },
          ],
          path: '',
        },
      ];
    });

    it('should build results array with correct paths and call checkExistingFiles, handleExistingFiles, and processFileDownloads', async () => {
      const spyCheckExistingFiles = jest.spyOn(service as any, 'checkExistingFiles').mockResolvedValue([
        { fileName: 'file1', exists: false },
        { fileName: 'file2', exists: true },
      ]);
      const spyHandleExistingFiles = jest.spyOn(service as any, 'handleExistingFiles').mockResolvedValue(undefined);
      const spyProcessFileDownloads = jest.spyOn(service as any, 'processFileDownloads').mockResolvedValue(undefined);

      await service['handleFileDownloads'](DownloadScreenType.DownloadPopup, files, directoryHandle, false);

      expect(spyCheckExistingFiles).toHaveBeenCalledWith(directoryHandle, [
        { path: 'advanced-path', fileName: 'file1', fileType: 'itm' },
        { path: '.\\2025\\advanced-path', fileName: 'file2', fileType: 'rfa' },
      ]);
      expect(spyHandleExistingFiles).toHaveBeenCalledWith(DownloadScreenType.DownloadPopup, 1, 'file2');
      expect(spyProcessFileDownloads).toHaveBeenCalled();
    });

    it('should use basic path if isBasicTreeStructure is true', async () => {
      jest.spyOn(service as any, 'checkExistingFiles').mockResolvedValue([
        { fileName: 'file1', exists: false },
        { fileName: 'file2', exists: false },
      ]);
      jest.spyOn(service as any, 'handleExistingFiles').mockResolvedValue(undefined);
      jest.spyOn(service as any, 'processFileDownloads').mockResolvedValue(undefined);

      await service['handleFileDownloads'](DownloadScreenType.DownloadPopup, files, directoryHandle, true);

      // The first path should be 'basic-path', the second should be '.\\2025\\basic-path'
      expect((service as any).checkExistingFiles).toHaveBeenCalledWith(directoryHandle, [
        { path: 'basic-path', fileName: 'file1', fileType: 'itm' },
        { path: '.\\2025\\basic-path', fileName: 'file2', fileType: 'rfa' },
      ]);
    });

    it('should handle empty files array', async () => {
      const spyCheckExistingFiles = jest.spyOn(service as any, 'checkExistingFiles').mockResolvedValue([]);
      const spyHandleExistingFiles = jest.spyOn(service as any, 'handleExistingFiles').mockResolvedValue(undefined);
      const spyProcessFileDownloads = jest.spyOn(service as any, 'processFileDownloads').mockResolvedValue(undefined);

      await service['handleFileDownloads'](DownloadScreenType.DownloadPopup, [], directoryHandle, false);

      expect(spyCheckExistingFiles).toHaveBeenCalledWith(directoryHandle, []);
      expect(spyHandleExistingFiles).toHaveBeenCalledWith(DownloadScreenType.DownloadPopup, 0, undefined);
      expect(spyProcessFileDownloads).toHaveBeenCalledWith(DownloadScreenType.DownloadPopup, [], directoryHandle);
    });

    it('should propagate errors from checkExistingFiles', async () => {
      jest.spyOn(service as any, 'checkExistingFiles').mockRejectedValue(new Error('check error'));
      await expect(
        service['handleFileDownloads'](DownloadScreenType.DownloadPopup, files, directoryHandle, false)
      ).rejects.toThrow('check error');
    });

    it('should propagate errors from handleExistingFiles', async () => {
      jest.spyOn(service as any, 'checkExistingFiles').mockResolvedValue([
        { fileName: 'file1', exists: false },
        { fileName: 'file2', exists: true },
      ]);
      jest.spyOn(service as any, 'handleExistingFiles').mockRejectedValue(new Error('existing error'));
      await expect(
        service['handleFileDownloads'](DownloadScreenType.DownloadPopup, files, directoryHandle, false)
      ).rejects.toThrow('existing error');
    });

    it('should propagate errors from processFileDownloads', async () => {
      jest.spyOn(service as any, 'checkExistingFiles').mockResolvedValue([
        { fileName: 'file1', exists: false },
        { fileName: 'file2', exists: true },
      ]);
      jest.spyOn(service as any, 'handleExistingFiles').mockResolvedValue(undefined);
      jest.spyOn(service as any, 'processFileDownloads').mockRejectedValue(new Error('process error'));
      await expect(
        service['handleFileDownloads'](DownloadScreenType.DownloadPopup, files, directoryHandle, false)
      ).rejects.toThrow('process error');
    });
  });

  describe('checkExistingFiles', () => {
    let directoryHandle: any;

    beforeEach(() => {
      directoryHandle = {};
    });

    it('should return exists=true for files with count > 0', async () => {
      const fileChecks = [
        { path: 'folder1', fileName: 'file1', fileType: 'pdf' },
        { path: 'folder2', fileName: 'file2', fileType: 'txt' },
      ];
      jest
        .spyOn(service as any, 'countExistingFiles')
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(2);

      const result = await service['checkExistingFiles'](directoryHandle, fileChecks);

      expect(result).toEqual([
        { fileName: 'file1', exists: true },
        { fileName: 'file2', exists: true },
      ]);
      expect((service as any).countExistingFiles).toHaveBeenCalledWith(directoryHandle, 'folder1', 'file1', 'pdf');
      expect((service as any).countExistingFiles).toHaveBeenCalledWith(directoryHandle, 'folder2', 'file2', 'txt');
    });

    it('should return exists=false for files with count = 0', async () => {
      const fileChecks = [
        { path: 'folder1', fileName: 'file1', fileType: 'pdf' },
        { path: 'folder2', fileName: 'file2', fileType: 'txt' },
      ];
      jest
        .spyOn(service as any, 'countExistingFiles')
        .mockResolvedValueOnce(0)
        .mockResolvedValueOnce(0);

      const result = await service['checkExistingFiles'](directoryHandle, fileChecks);

      expect(result).toEqual([
        { fileName: 'file1', exists: false },
        { fileName: 'file2', exists: false },
      ]);
    });

    it('should handle errors thrown by countExistingFiles', async () => {
      const fileChecks = [{ path: 'folder1', fileName: 'file1', fileType: 'pdf' }];
      jest.spyOn(service as any, 'countExistingFiles').mockRejectedValueOnce(new Error('count error'));

      await expect(service['checkExistingFiles'](directoryHandle, fileChecks)).rejects.toThrow('count error');
    });

    it('should handle empty fileChecks array', async () => {
      const fileChecks: any[] = [];
      const result = await service['checkExistingFiles'](directoryHandle, fileChecks);
      expect(result).toEqual([]);
    });
  });

  describe('processFileDownloads', () => {
    let directoryHandle: any;
    let results: FileDownloadResult[] = [
      {
        path: 'folder',
        fileName: 'file1',
        fileType: 'pdf',
        applicationVersion: null,
        productId: 1,
        fileUrl: 'http://file-url.com/file1',
        imageUrl: 'http://file-url.com/image1',
      },
      {
        path: 'folder',
        fileName: 'file2',
        fileType: 'txt',
        applicationVersion: 2024,
        productId: 2,
        fileUrl: 'http://file-url.com/file2',
        imageUrl: 'http://file-url.com/image2',
      },
    ];

    beforeEach(() => {
      directoryHandle = {};
      results = [
        {
          path: 'folder',
          fileName: 'file1',
          fileType: 'pdf',
          applicationVersion: null,
          productId: 1,
          fileUrl: 'http://file-url.com/file1',
          imageUrl: 'http://file-url.com/image1',
        },
        {
          path: 'folder',
          fileName: 'file2',
          fileType: 'txt',
          applicationVersion: 2024,
          productId: 2,
          fileUrl: 'http://file-url.com/file2',
          imageUrl: 'http://file-url.com/image2',
        },
      ];
    });

    it('should process file downloads and update success arrays', async () => {
      jest.spyOn(service as any, 'fileExists').mockResolvedValue(false);
      jest.spyOn(service as any, 'downloadBlobFile').mockResolvedValue(new Blob());
      jest.spyOn(service as any, 'saveFile').mockReturnValue(of(undefined));

      await service['processFileDownloads'](DownloadScreenType.DownloadPopup, results, directoryHandle);

      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedFilesIds).toContain(
        '1pdf'
      );
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedFilesIds).toContain(
        '2txt2024'
      );
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedProductsIds).toContain(1);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedProductsIds).toContain(2);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedFilesIds.length).toBe(0);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedProductsIds.length).toBe(0);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].processedFilesCount).toBe(2);
    });

    it('should skip download if fileExists and skipExistingFiles is true', async () => {
      service.downloadScreenState[DownloadScreenType.DownloadPopup].skipExistingFiles = true;
      jest.spyOn(service as any, 'fileExists').mockResolvedValue(true);

      await service['processFileDownloads'](DownloadScreenType.DownloadPopup, results, directoryHandle);

      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedFilesIds.length).toBe(2);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedProductsIds.length).toBe(
        2
      );
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedFilesIds.length).toBe(0);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedProductsIds.length).toBe(0);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].processedFilesCount).toBe(2);
    });

    it('should skip processing if isCancelingDownload is true before batch', async () => {
      service.downloadScreenState[DownloadScreenType.DownloadPopup].isCancelingDownload = true;

      await service['processFileDownloads'](DownloadScreenType.DownloadPopup, results, directoryHandle);

      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedFilesIds.length).toBe(0);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].processedFilesCount).toBe(0);
    });

    it('should add to failed arrays if an error is thrown', async () => {
      jest.spyOn(service as any, 'fileExists').mockRejectedValue(new Error('fail'));
      await service['processFileDownloads'](DownloadScreenType.DownloadPopup, results, directoryHandle);

      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedFilesIds).toContain('1pdf');
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedFilesIds).toContain(
        '2txt2024'
      );
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedProductsIds).toContain(1);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].failedDownloadedProductsIds).toContain(2);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedFilesIds.length).toBe(0);
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].processedFilesCount).toBe(2);
    });

    it('should not add duplicate productIds to successedDownloadedProductsIds', async () => {
      jest.spyOn(service as any, 'fileExists').mockResolvedValue(false);
      jest.spyOn(service as any, 'downloadBlobFile').mockResolvedValue(new Blob());
      jest.spyOn(service as any, 'saveFile').mockReturnValue(of(undefined));
      results = [
        {
          path: 'folder',
          fileName: 'file1',
          fileType: 'pdf',
          applicationVersion: null,
          productId: 1,
          fileUrl: 'http://file-url.com/file1',
          imageUrl: 'http://file-url.com/image1',
        },
        {
          path: 'folder',
          fileName: 'file2',
          fileType: 'txt',
          applicationVersion: 2024,
          productId: 1,
          fileUrl: 'http://file-url.com/file2',
          imageUrl: 'http://file-url.com/image2',
        },
      ];

      await service['processFileDownloads'](DownloadScreenType.DownloadPopup, results, directoryHandle);

      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedProductsIds).toEqual([1]);
    });

    it('should handle missing fileUrl gracefully', async () => {
      jest.spyOn(service as any, 'fileExists').mockResolvedValue(false);
      results[0].fileUrl = undefined;
      jest.spyOn(service as any, 'downloadBlobFile').mockResolvedValue(new Blob());
      jest.spyOn(service as any, 'saveFile').mockReturnValue(of(undefined));

      await service['processFileDownloads'](DownloadScreenType.DownloadPopup, results, directoryHandle);

      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedFilesIds).toContain(
        '2txt2024'
      );
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedFilesIds).not.toContain(
        '1pdf'
      );
    });

    it('should handle missing imageUrl gracefully', async () => {
      jest.spyOn(service as any, 'fileExists').mockResolvedValue(false);
      jest.spyOn(service as any, 'downloadBlobFile').mockImplementation((url: string) => {
        if (url === 'http://file-url.com/image1') return Promise.resolve(undefined);
        return Promise.resolve(new Blob());
      });
      jest.spyOn(service as any, 'saveFile').mockReturnValue(of(undefined));

      await service['processFileDownloads'](DownloadScreenType.DownloadPopup, results, directoryHandle);

      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedFilesIds).toContain(
        '1pdf'
      );
      expect(service.downloadScreenState[DownloadScreenType.DownloadPopup].successedDownloadedFilesIds).toContain(
        '2txt2024'
      );
    });

    it('should update downloading BehaviorSubject with correct progress', async () => {
      jest.spyOn(service as any, 'fileExists').mockResolvedValue(false);
      jest.spyOn(service as any, 'downloadBlobFile').mockResolvedValue(new Blob());
      jest.spyOn(service as any, 'saveFile').mockReturnValue(of(undefined));
      const spyDownloadingNext = jest.spyOn(service.downloading, 'next');

      await service['processFileDownloads'](DownloadScreenType.DownloadPopup, results, directoryHandle);

      expect(spyDownloadingNext).toHaveBeenCalledWith(
        expect.objectContaining({
          screenType: DownloadScreenType.DownloadPopup,
          isDownloading: true,
          isCancelingDownload: false,
          isDownloadingSingleFile: false,
          progressPercent: expect.any(Number),
        })
      );
    });
  });

  describe('fileExists', () => {
    let directoryHandle: any;
    let createdDir: any;

    beforeEach(() => {
      createdDir = {
        getFileHandle: jest.fn(),
      };
      directoryHandle = {};
      jest.spyOn(service as any, 'createFolders').mockResolvedValue(createdDir);
    });

    it('should return true if getFileHandle resolves', async () => {
      createdDir.getFileHandle.mockResolvedValue({});
      const result = await service['fileExists'](directoryHandle, 'folder', 'file', 'pdf');
      expect(service['createFolders']).toHaveBeenCalledWith('folder', directoryHandle);
      expect(createdDir.getFileHandle).toHaveBeenCalledWith('file.pdf', { create: false });
      expect(result).toBe(true);
    });

    it('should return false if getFileHandle rejects', async () => {
      createdDir.getFileHandle.mockRejectedValue(new Error('not found'));
      const result = await service['fileExists'](directoryHandle, 'folder', 'file', 'pdf');
      expect(result).toBe(false);
    });

    it('should propagate error from createFolders', async () => {
      (service as any).createFolders.mockRejectedValueOnce(new Error('createFolders error'));
      await expect(service['fileExists'](directoryHandle, 'folder', 'file', 'pdf')).rejects.toThrow(
        'createFolders error'
      );
    });

    it('should call getFileHandle with correct file name and options', async () => {
      createdDir.getFileHandle.mockResolvedValue({});
      await service['fileExists'](directoryHandle, 'some/path', 'myfile', 'txt');
      expect(createdDir.getFileHandle).toHaveBeenCalledWith('myfile.txt', { create: false });
    });
  });

  describe('countExistingFiles', () => {
    let directoryHandle: any;
    let createdDir: any;

    beforeEach(() => {
      createdDir = {
        getFileHandle: jest.fn(),
      };
      directoryHandle = {};
      jest.spyOn(service as any, 'createFolders').mockResolvedValue(createdDir);
    });

    it('should return 1 if getFileHandle resolves', async () => {
      createdDir.getFileHandle.mockResolvedValue({});
      const result = await service['countExistingFiles'](directoryHandle, 'folder', 'file', 'pdf');
      expect(service['createFolders']).toHaveBeenCalledWith('folder', directoryHandle);
      expect(createdDir.getFileHandle).toHaveBeenCalledWith('file.pdf', { create: false });
      expect(result).toBe(1);
    });

    it('should return 0 if getFileHandle rejects', async () => {
      createdDir.getFileHandle.mockRejectedValue(new Error('not found'));
      const result = await service['countExistingFiles'](directoryHandle, 'folder', 'file', 'pdf');
      expect(result).toBe(0);
    });

    it('should propagate error from createFolders', async () => {
      (service as any).createFolders.mockRejectedValueOnce(new Error('createFolders error'));
      await expect(service['countExistingFiles'](directoryHandle, 'folder', 'file', 'pdf')).rejects.toThrow(
        'createFolders error'
      );
    });

    it('should call getFileHandle with correct file name and options', async () => {
      createdDir.getFileHandle.mockResolvedValue({});
      await service['countExistingFiles'](directoryHandle, 'some/path', 'myfile', 'txt');
      expect(createdDir.getFileHandle).toHaveBeenCalledWith('myfile.txt', { create: false });
    });
  });
});
