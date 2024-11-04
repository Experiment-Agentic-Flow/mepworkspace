import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { DownloadFilesService } from './download-files.service'; // Assume this is the correct path to the service
import { DownloadFile, ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
import { downloadCSV } from 'libs/vendorweb3d/search/data-access/src/lib/+state/search.actions';

describe('DownloadFilesService', () => {
  let service: DownloadFilesService;
  let mockSearchFacade: jest.Mocked<Vendorweb3dSearchFacade>;
  let downloadFiles$: BehaviorSubject<DownloadFile[]>;

  beforeEach(() => {
    downloadFiles$ = new BehaviorSubject<DownloadFile[]>([]);
    mockSearchFacade = {
      clearDownloadFiles: jest.fn(),
      downloadFiles: jest.fn(),
      downloadFiles$: downloadFiles$,
    } as any;

    TestBed.configureTestingModule({
      providers: [DownloadFilesService, { provide: Vendorweb3dSearchFacade, useValue: mockSearchFacade }],
    });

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
      expect(mockSearchFacade.clearDownloadFiles).toHaveBeenCalledTimes(1);
      expect(mockSearchFacade.downloadFiles).toHaveBeenCalledWith([
        { productId: 1, fileTypes: ['itm'] },
        { productId: 2, fileTypes: ['rfa'] },
      ]);
      expect(spyHandleFileDownloads).toHaveBeenCalledTimes(1);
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

      const spyHandleFileDownloads = jest.spyOn(service as any, 'handleFileDownloads').mockResolvedValue(undefined);

      service.stopDownload = true;

      await service.initDownloadFiles(mockFiles);

      expect(mockSearchFacade.clearDownloadFiles).not.toHaveBeenCalled();
      expect(mockSearchFacade.downloadFiles).not.toHaveBeenCalled();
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

      const mockDirectoryHandle = {};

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
  });

  describe('stopDownloading', () => {
    it('should set stopDownload to true', () => {
      service.stopDownloading();

      expect(service.stopDownload).toBe(true);
    });
  });
});
