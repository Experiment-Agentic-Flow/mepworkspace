/* eslint-disable @typescript-eslint/no-explicit-any */
import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { DownloadFilesService } from './download-files.service';
import {
  DownloadFile,
  DownloadScreenType,
  PopupResponse,
  PopupType,
  ProductDetailsFile,
  ReplaceFilesPopupDescription,
} from '@hcworkspace/vendorweb3d/shared/model';
import { PopupControlService } from '../popup/popup-control.service';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { ElementRef } from '@angular/core';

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
  let downloadFiles$: BehaviorSubject<DownloadFile[]>;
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
    mockDownloadFilesFacade = {
      clearDownloadFiles: jest.fn(),
      downloadFiles: jest.fn(),
      downloadFiles$: downloadFiles$,
    } as any;
    URL.createObjectURL = jest.fn();

    TestBed.configureTestingModule({
      providers: [
        DownloadFilesService,
        { provide: Vendorweb3dDownloadFilesFacade, useValue: mockDownloadFilesFacade },
        { provide: PopupControlService, useValue: popupControlServiceMock },
      ],
    });

    popupControlService = TestBed.inject(PopupControlService);
    service = TestBed.inject(DownloadFilesService);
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

    const mockElement = {
      verify: jest.fn(),
      reset: jest.fn(),
    };

    const altchaWidget = {
      nativeElement: mockElement,
    } as unknown as ElementRef;

    const mockDirectoryHandle = {};
    it('should download files', async () => {
      const spyOpenDirectoryPicker = jest
        .spyOn(service as any, 'openDirectoryPicker')
        .mockResolvedValue(mockDirectoryHandle as any);
      const spyHandleFileDownloads = jest.spyOn(service as any, 'handleFileDownloads').mockResolvedValue(undefined);
      const challengeValue = 'mock-challenge-payload';

      setTimeout(() => {
        service.challenge.next(challengeValue);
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
      }, 0);

      await service.initDownloadFiles(mockFiles, DownloadScreenType.DownloadPopup, altchaWidget, false);

      expect(mockElement.verify).toHaveBeenCalled();
      expect(spyOpenDirectoryPicker).toHaveBeenCalledTimes(1);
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

    it('should break and not process downloads if stopDownload is true', async () => {
      DownloadFilesService.isCancelingDownload[DownloadScreenType.DownloadPopup] = true;
      const mockFiles: ProductDetailsFile[] = [
        { productId: 1, fileType: 'itm', image: '', fileName: 'test', applicationVersion: null },
        { productId: 2, fileType: 'rfa', image: '', fileName: 'test', applicationVersion: 2025 },
      ];
      const altchaWidget = { nativeElement: { verify: jest.fn(), reset: jest.fn() } } as unknown as ElementRef;
      const spyOpenDirectoryPicker = jest.spyOn(service as any, 'openDirectoryPicker').mockResolvedValue({} as any);
      const spyHandleFileDownloads = jest.spyOn(service as any, 'handleFileDownloads').mockResolvedValue(undefined);

      await service.initDownloadFiles(mockFiles, DownloadScreenType.DownloadPopup, altchaWidget, false);

      // Should call openDirectoryPicker, but not handleFileDownloads due to stopDownload
      expect(spyOpenDirectoryPicker).toHaveBeenCalledTimes(1);
      expect(spyHandleFileDownloads).not.toHaveBeenCalled();
      expect(DownloadFilesService.isCancelingDownload[DownloadScreenType.DownloadPopup]).toBe(false);
    });
  });

  describe('handleExistingFiles', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should not call showReplacePopup if totalCount is 0', async () => {
      const spyShowReplacePopup = jest.spyOn(service as any, 'showReplacePopup').mockResolvedValue(undefined);

      await service['handleExistingFiles'](0, undefined);

      expect(spyShowReplacePopup).not.toHaveBeenCalled();
      expect(service.confirmReplaceAll).toBe(false);
      expect(service.cancelAllDownloadsWithExistingNames).toBe(false);
    });

    it('should set confirmReplaceAll to true if user chooses Replace', async () => {
      jest.spyOn(service as any, 'showReplacePopup').mockResolvedValue(PopupResponse.Replace);

      await service['handleExistingFiles'](3, 'test-file.txt');

      expect(service.confirmReplaceAll).toBe(true);
      expect(service.cancelAllDownloadsWithExistingNames).toBe(false);
    });

    it('should set cancelAllDownloadsWithExistingNames to true if user chooses Cancel', async () => {
      jest.spyOn(service as any, 'showReplacePopup').mockResolvedValue(PopupResponse.Cancel);

      await service['handleExistingFiles'](5, 'another-file.txt');

      expect(service.confirmReplaceAll).toBe(false);
      expect(service.cancelAllDownloadsWithExistingNames).toBe(true);
    });

    it('should not change any flags if user chooses a different response', async () => {
      jest.spyOn(service as any, 'showReplacePopup').mockResolvedValue('OtherResponse' as any);

      await service['handleExistingFiles'](2, 'some-file.txt');

      expect(service.confirmReplaceAll).toBe(false);
      expect(service.cancelAllDownloadsWithExistingNames).toBe(false);
    });
  });

  describe('handleFileDownloads', () => {
    it('should handle successful and failed downloads and save files correctly', async () => {
      const mockFiles: DownloadFile[] = [
        {
          productId: 1,
          path: 'folder1',
          downloadPath: {
            advanced: 'folder1',
            basic: 'folder1',
          },
          fileDownloads: [
            {
              downloadUrl: 'http://file-url.com/file1',
              fileName: 'file1',
              fileType: 'rfa',
              image: 'http://file-url.com/image1',
              applicationVersion: null,
            },
          ],
        },
      ];

      const mockDirectoryHandle = {
        getDirectoryHandle: jest.fn().mockImplementation(async () => {
          return {
            getDirectoryHandle: jest.fn().mockResolvedValue({}),
          } as unknown as FileSystemDirectoryHandle;
        }),
      } as unknown as FileSystemDirectoryHandle;

      const spyCreateDownloadObservables = jest.spyOn(service as any, 'createDownloadObservables').mockReturnValue([
        of({
          blob: new Blob(),
          path: 'folder1',
          downloadPath: {
            advanced: 'folder1',
            basic: 'folder1',
          },
          fileName: 'file1',
          fileType: 'itm',
          productId: 1,
          imageBlob: new Blob(),
        }),
      ]);

      const spySaveFile = jest.spyOn(service as any, 'saveFile').mockReturnValue(of(undefined));

      await service['handleFileDownloads'](mockFiles, mockDirectoryHandle as any, false);

      expect(spyCreateDownloadObservables).toHaveBeenCalledWith(mockFiles, false);
      expect(spySaveFile).toHaveBeenCalledTimes(2);
      expect(service.successedDownloadedFilesIds).toContain('1itm');
    });

    it('should handle errors in the outer try-catch block', async () => {
      const files = [
        {
          productId: '1',
          fileName: 'file1',
          fileType: 'pdf',
          path: 'path1',
          downloadPath: {
            advanced: 'path1',
            basic: 'path1',
          },
          blob: new Blob([]),
        },
      ];
      const directoryHandle: FileSystemDirectoryHandle = {} as FileSystemDirectoryHandle;

      jest
        .spyOn(service as any, 'createDownloadObservables')
        .mockReturnValue(throwError(() => new Error('Failed to create download observables')));

      await expect(service['handleFileDownloads'](files as any, directoryHandle, false)).rejects.toThrow(
        'Failed to create download observables'
      );
    });

    it('should return 1 when file exists in countExistingFiles', async () => {
      const mockDirectoryHandle = {};
      const mockFolder = {
        getFileHandle: jest.fn().mockResolvedValue({}),
      };

      jest.spyOn(service as any, 'createFolders').mockResolvedValue(mockFolder);

      const result = await (service as any).countExistingFiles(mockDirectoryHandle, 'test-path', 'test-file', 'txt');

      expect(result).toBe(1);
      expect(mockFolder.getFileHandle).toHaveBeenCalledWith('test-file.txt', { create: false });
    });

    it('should return true when file exists in fileExists', async () => {
      const mockDirectoryHandle = {};
      const mockFolder = {
        getFileHandle: jest.fn().mockResolvedValue({}),
      };

      jest.spyOn(service as any, 'createFolders').mockResolvedValue(mockFolder);

      const result = await (service as any).fileExists(mockDirectoryHandle, 'test-path', 'test-file', 'txt');

      expect(result).toBe(true);
      expect(mockFolder.getFileHandle).toHaveBeenCalledWith('test-file.txt', { create: false });
    });

    it('should skip file download if fileExists returns true and cancelAllDownloadsWithExistingNames is true', async () => {
      service.cancelAllDownloadsWithExistingNames = true;
      const mockDirectoryHandle = {};
      const mockResult = {
        path: 'test-path',
        fileName: 'test-file',
        fileType: 'txt',
        productId: 1,
        imageBlob: null,
        blob: {},
      };

      jest.spyOn(service as any, 'fileExists').mockResolvedValue(true);
      jest.spyOn(service as any, 'saveFile');

      await (service as any).processFileDownloads([mockResult], mockDirectoryHandle);

      expect(service['saveFile']).not.toHaveBeenCalled();
      expect(service.successedDownloadedFilesIds).not.toContain('1txt');
      expect(service.successedDownloadedProductsIds).not.toContain([1]);
    });

    it('should add productId to failedDownloadedFilesIds if saveFile throws an error', async () => {
      service.cancelAllDownloadsWithExistingNames = false;
      const mockDirectoryHandle = {};
      const mockResult = {
        path: 'test-path',
        fileName: 'test-file',
        fileType: 'txt',
        productId: 1,
        imageBlob: null,
        blob: {},
      };

      jest.spyOn(service as any, 'fileExists').mockResolvedValue(false);
      jest.spyOn(service as any, 'saveFile').mockRejectedValue(new Error('Failed to save file'));

      await (service as any).processFileDownloads([mockResult], mockDirectoryHandle);

      expect(service['saveFile']).toHaveBeenCalledTimes(1);
      expect(service.failedDownloadedFilesIds).toContain('1txt');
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
    it('should accumulate file types for the same productId', () => {
      const mockFiles: ProductDetailsFile[] = [
        { productId: 1, fileType: 'itm', image: '', fileName: 'file1', applicationVersion: null },
        { productId: 1, fileType: 'itm', image: '', fileName: 'file2', applicationVersion: null },
        { productId: 2, fileType: 'rfa', image: '', fileName: 'file3', applicationVersion: 2025 },
        { productId: 2, fileType: 'rfa', image: '', fileName: 'file3', applicationVersion: 2024 },
      ];

      const result = service['prepareFilesToDownload'](mockFiles);

      expect(result.length).toBe(2);

      expect(result[0].productId).toBe(1);
      expect(result[0].items).toEqual([{ fileType: 'itm', applicationVersion: null }, { fileType: 'itm', applicationVersion: null }]);

      expect(result[1].productId).toBe(2);
      expect(result[1].items).toEqual([{ fileType: 'rfa', applicationVersion: 2025 }, { fileType: 'rfa', applicationVersion: 2024 }]);
    });
  });

  describe('createDownloadObservables', () => {
    it('should create download observables for each file', () => {
      const mockFiles: DownloadFile[] = [
        {
          productId: 1,
          path: 'folder1',
          downloadPath: {
            advanced: 'folder1',
            basic: 'folder1',
          },
          fileDownloads: [
            {
              downloadUrl: 'http://file-url.com/file1',
              fileName: 'file1',
              fileType: 'itm',
              image: 'http://file-url.com/image1',
              applicationVersion: null,
            },
          ],
        },
        {
          productId: 2,
          path: 'folder2',
          downloadPath: {
            advanced: 'folder2',
            basic: 'folder2',
          },
          fileDownloads: [
            {
              downloadUrl: 'http://file-url.com/file2',
              fileName: 'file2',
              fileType: 'rfa',
              image: 'http://file-url.com/image2',
              applicationVersion: null,
            },
          ],
        },
      ];

      const spyDownloadBlobFile = jest.spyOn(service as any, 'downloadBlobFile').mockResolvedValue(new Blob());

      const result = service['createDownloadObservables'](mockFiles, false);

      expect(result.length).toBe(2);
      expect(spyDownloadBlobFile).toHaveBeenCalledTimes(2);
    });
  });

  describe('createDownloadObservables', () => {
    const mockFiles: DownloadFile[] = [
      {
        productId: 1,
        path: 'path/to/file1',
        downloadPath: {
          advanced: 'path/to/file1',
          basic: 'path/to/file1',
        },
        fileDownloads: [
          { downloadUrl: 'url1', image: 'image1', fileName: 'file1', fileType: 'type1', applicationVersion: null },
          { downloadUrl: 'url2', image: 'image2', fileName: 'file2', fileType: 'type2', applicationVersion: null },
        ],
      },
      {
        productId: 2,
        path: 'path/to/file2',
        downloadPath: {
          advanced: 'path/to/file2',
          basic: 'path/to/file2',
        },
        fileDownloads: [
          { downloadUrl: 'url3', image: 'image3', fileName: 'file3', fileType: 'type3', applicationVersion: 2024 },
        ],
      },
    ];

    it('should generate observables that emit correct results', async () => {
      jest
        .spyOn(service as any, 'downloadBlobFile')
        .mockImplementation((url: string) =>
          url.includes('image')
            ? Promise.resolve(new Blob([`image data for ${url}`]))
            : Promise.resolve(new Blob([`data for ${url}`]))
        );

      const observables = service['createDownloadObservables'](mockFiles, false);

      const results = await Promise.all(observables.map((obs) => obs.toPromise()));

      expect(results).toEqual([
        {
          blob: expect.any(Blob),
          imageBlob: expect.any(Blob),
          path: 'path/to/file1',
          fileName: 'file1',
          fileType: 'type1',
          applicationVersion: null,
          productId: 1,
        },
        {
          blob: expect.any(Blob),
          imageBlob: expect.any(Blob),
          path: 'path/to/file1',
          fileName: 'file2',
          fileType: 'type2',
          applicationVersion: null,
          productId: 1,
        },
        {
          blob: expect.any(Blob),
          imageBlob: expect.any(Blob),
          path: 'path/to/file2',
          fileName: 'file3',
          fileType: 'type3',
          applicationVersion: 2024,
          productId: 2,
        },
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

      expect(DownloadFilesService.isCancelingDownload[DownloadScreenType.DownloadPopup]).toBe(true);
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
  describe('getDownloads', () => {
    it('should return FileDownloadResult[] with unchanged path if applicationVersion is not present', async () => {
      const files: DownloadFile[] = [
        {
          productId: 1,
          path: 'folder1',
          downloadPath: {
            advanced: 'test-path-advanced',
            basic: 'test-path-basic',
          },
          fileDownloads: [
            {
              downloadUrl: 'http://file-url.com/file1',
              fileName: 'file1',
              fileType: 'itm',
              applicationVersion: undefined,
              image: 'http://file-url.com/image1',
            },
          ],
        },
      ];

      const mockBlob = new Blob();
      jest.spyOn(service as any, 'downloadBlobFile').mockResolvedValue(mockBlob);

      const results = await service['getDownloads'](files, true);

      expect(results.length).toBe(1);
      expect(results[0].applicationVersion).toBeUndefined();
      expect(results[0].path).toBe('test-path-basic');
    });

    it('should prepend applicationVersion to path if not already present', async () => {
      const files: DownloadFile[] = [
        {
          productId: 2,
          path: 'subfolder',
          downloadPath: {
            advanced: 'test-path-advanced',
            basic: 'test-path-basic',
          },
          fileDownloads: [
            {
              downloadUrl: 'http://file-url.com/file2',
              fileName: 'file2',
              fileType: 'rfa',
              applicationVersion: 2024,
              image: 'http://file-url.com/image2',
            },
          ],
        },
      ];

      const mockBlob = new Blob();
      jest.spyOn(service as any, 'downloadBlobFile').mockResolvedValue(mockBlob);

      const results = await service['getDownloads'](files, true);

      expect(results.length).toBe(1);
      expect(results[0].applicationVersion).toBe(2024);
      expect(results[0].path).toBe('.\\2024\\test-path-basic');
    });

    it('should not duplicate applicationVersion if already present in path', async () => {
      const files: DownloadFile[] = [
        {
          productId: 3,
          path: '.\\2024\\subfolder',
          downloadPath: {
            advanced: '.\\2024\\test-path-advanced',
            basic: '.\\2024\\test-path-basic',
          },
          fileDownloads: [
            {
              downloadUrl: 'http://file-url.com/file3',
              fileName: 'file3',
              fileType: 'rfa',
              applicationVersion: 2024,
              image: 'http://file-url.com/image3',
            },
          ],
        },
      ];

      const mockBlob = new Blob();
      jest.spyOn(service as any, 'downloadBlobFile').mockResolvedValue(mockBlob);

      const results = await service['getDownloads'](files, false);

      expect(results.length).toBe(1);
      expect(results[0].applicationVersion).toBe(2024);
      expect(results[0].path).toBe('.\\2024\\test-path-advanced');
    });

    it('should handle path that starts with a backslash', async () => {
      const files: DownloadFile[] = [
        {
          productId: 4,
          path: '.\\subfolder',
          downloadPath: {
            advanced: '.\\test-path-advanced',
            basic: '.\\test-path-basic',
          },
          fileDownloads: [
            {
              downloadUrl: 'http://file-url.com/file4',
              fileName: 'file4',
              fileType: 'rfa',
              applicationVersion: 2025,
              image: 'http://file-url.com/image4',
            },
          ],
        },
      ];

      const mockBlob = new Blob();
      jest.spyOn(service as any, 'downloadBlobFile').mockResolvedValue(mockBlob);

      const results = await service['getDownloads'](files, true);

      expect(results.length).toBe(1);
      expect(results[0].path).toBe('.\\2025\\test-path-basic');
    });
  });
});
