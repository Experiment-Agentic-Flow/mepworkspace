import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { DownloadFilesService } from './download-files.service';
import { DownloadFile, PopupResponse, PopupType, ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
import { PopupControlService } from '../popup/popup-control.service';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

describe('DownloadFilesService', () => {
  let service: DownloadFilesService;
  let mockDownloadFilesFacade: jest.Mocked<Vendorweb3dDownloadFilesFacade>;
  let downloadFiles$: BehaviorSubject<DownloadFile[]>;
  let popupControlService: PopupControlService;

  beforeEach(() => {
    const popupControlServiceMock = {
      popupDescription: new BehaviorSubject<boolean>(false),
      popupResponse: new BehaviorSubject<boolean>(false),
      showFileReplacePopup: new BehaviorSubject<boolean>(false),
      switchPopup: jest.fn(),
      setPopupDescription: jest.fn(),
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

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('initDownloadFiles', () => {
    it('should call chunkArray and download files in chunks', async () => {
      const mockFiles: ProductDetailsFile[] = [
        { productId: 1, fileType: 'itm', image: '', fileName: 'test' },
        { productId: 2, fileType: 'rfa', image: '', fileName: 'test' },
      ];

      const mockDirectoryHandle = {};
      const spyOpenDirectoryPicker = jest
        .spyOn(service as any, 'openDirectoryPicker')
        .mockResolvedValue(mockDirectoryHandle as any);
      const spyHandleFileDownloads = jest.spyOn(service as any, 'handleFileDownloads').mockResolvedValue(undefined);

      downloadFiles$.next([{ productId: 1, path: 'test-path', fileDownloads: [] }]);

      await service.initDownloadFiles(mockFiles);

      expect(spyOpenDirectoryPicker).toHaveBeenCalledTimes(1);
      expect(mockDownloadFilesFacade.clearDownloadFiles).toHaveBeenCalledTimes(1);
      expect(mockDownloadFilesFacade.downloadFiles).toHaveBeenCalledWith([
        { productId: 1, fileTypes: ['itm'] },
        { productId: 2, fileTypes: ['rfa'] },
      ]);
      expect(spyHandleFileDownloads).toHaveBeenCalledTimes(1);
    });

    it('should stop download files in chunks', async () => {
      const mockFiles: ProductDetailsFile[] = [
        { productId: 1, fileType: 'itm', image: '', fileName: 'test' },
        { productId: 2, fileType: 'rfa', image: '', fileName: 'test' },
      ];

      const mockDirectoryHandle = {};
      service.stopDownload = true;
      const spyOpenDirectoryPicker = jest
        .spyOn(service as any, 'openDirectoryPicker')
        .mockResolvedValue(mockDirectoryHandle as any);
      const spyHandleFileDownloads = jest.spyOn(service as any, 'handleFileDownloads').mockResolvedValue(undefined);

      downloadFiles$.next([{ productId: 1, path: 'test-path', fileDownloads: [] }]);

      await service.initDownloadFiles(mockFiles);

      expect(spyOpenDirectoryPicker).toHaveBeenCalledTimes(1);
      expect(mockDownloadFilesFacade.clearDownloadFiles).not.toHaveBeenCalled();
      expect(mockDownloadFilesFacade.downloadFiles).not.toHaveBeenCalled();
      expect(spyHandleFileDownloads).not.toHaveBeenCalled();
    });

    it('should handle errors during download', async () => {
      const mockFiles: ProductDetailsFile[] = [{ productId: 1, fileType: 'itm', image: '', fileName: 'test' }];

      await service.initDownloadFiles(mockFiles);

      expect(service.downloadFilesFailed.value).toEqual([]);
      expect(service.downloadFilesSuccess.value).toEqual([]);
      expect(service.downloading.value).toBe(false);
    });

    it('should stop downloading when stopDownload is set to true', async () => {
      const mockFiles: ProductDetailsFile[] = [
        { productId: 1, fileType: 'itm', image: '', fileName: 'test' },
        { productId: 2, fileType: 'rfa', image: '', fileName: 'test' },
      ];
      const mockDirectoryHandle = {};
      jest.spyOn(service as any, 'openDirectoryPicker').mockResolvedValue(mockDirectoryHandle as any);

      const spyHandleFileDownloads = jest.spyOn(service as any, 'handleFileDownloads').mockResolvedValue(undefined);

      service.stopDownload = true;

      await service.initDownloadFiles(mockFiles);

      expect(mockDownloadFilesFacade.clearDownloadFiles).not.toHaveBeenCalled();
      expect(mockDownloadFilesFacade.downloadFiles).not.toHaveBeenCalled();
      expect(spyHandleFileDownloads).not.toHaveBeenCalled();
    });
  });

  describe('handleFileDownloads', () => {
    it('should handle successful and failed downloads and save files correctly', async () => {
      const mockFiles: DownloadFile[] = [
        {
          productId: 1,
          path: 'folder1',
          fileDownloads: [
            {
              downloadUrl: 'http://file-url.com/file1',
              fileName: 'file1',
              fileType: 'rfa',
              image: 'http://file-url.com/image1',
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
          fileName: 'file1',
          fileType: 'itm',
          productId: 1,
          imageBlob: new Blob(),
        }),
      ]);

      const spySaveFile = jest.spyOn(service as any, 'saveFile').mockReturnValue(of(undefined));

      await service['handleFileDownloads'](mockFiles, mockDirectoryHandle as any);

      expect(spyCreateDownloadObservables).toHaveBeenCalledWith(mockFiles);
      expect(spySaveFile).toHaveBeenCalledTimes(2);
      expect(service.successedDownloadedFilesIds).toContain('1itm');
    });

    it('should handle errors in the outer try-catch block', async () => {
      const files = [{ productId: '1', fileName: 'file1', fileType: 'pdf', path: 'path1', blob: new Blob([]) }];
      const directoryHandle: FileSystemDirectoryHandle = {} as FileSystemDirectoryHandle;

      jest
        .spyOn(service as any, 'createDownloadObservables')
        .mockReturnValue(throwError(() => new Error('Failed to create download observables')));

      await expect(service['handleFileDownloads'](files as any, directoryHandle)).rejects.toThrow(
        'Failed to create download observables'
      );
    });
  });

  describe('showReplacePopup', () => {
    it('should show the replace popup and handle the user response', async () => {
      const existingFileCount = 3;
      const firstExistingFileName = 'file1.rfa';

      const spySwitchPopup = jest.spyOn(service['popupControlService'], 'switchPopup');
      popupControlService.popupResponse.next(PopupResponse.Replace);
      popupControlService.popupDescription.next({ fileName: 'test', fileCount: 2 });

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
        { productId: 1, fileType: 'itm', image: '', fileName: 'file1' },
        { productId: 1, fileType: 'itm', image: '', fileName: 'file2' },
        { productId: 2, fileType: 'rfa', image: '', fileName: 'file3' },
      ];

      const result = service['prepareFilesToDownload'](mockFiles);

      expect(result.length).toBe(2);

      expect(result[0].productId).toBe(1);
      expect(result[0].fileTypes).toEqual(['itm', 'itm']);

      expect(result[1].productId).toBe(2);
      expect(result[1].fileTypes).toEqual(['rfa']);
    });
  });

  describe('createDownloadObservables', () => {
    it('should create download observables for each file', () => {
      const mockFiles: DownloadFile[] = [
        {
          productId: 1,
          path: 'folder1',
          fileDownloads: [
            {
              downloadUrl: 'http://file-url.com/file1',
              fileName: 'file1',
              fileType: 'itm',
              image: 'http://file-url.com/image1',
            },
          ],
        },
        {
          productId: 2,
          path: 'folder2',
          fileDownloads: [
            {
              downloadUrl: 'http://file-url.com/file2',
              fileName: 'file2',
              fileType: 'rfa',
              image: 'http://file-url.com/image2',
            },
          ],
        },
      ];

      const spyDownloadBlobFile = jest.spyOn(service as any, 'downloadBlobFile').mockResolvedValue(new Blob());

      const result = service['createDownloadObservables'](mockFiles);

      expect(result.length).toBe(2);
      expect(spyDownloadBlobFile).toHaveBeenCalledTimes(2);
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

  describe('stopDownloading', () => {
    it('should set stopDownload to true', () => {
      service.stopDownloading();

      expect(service.stopDownload).toBe(true);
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
});
