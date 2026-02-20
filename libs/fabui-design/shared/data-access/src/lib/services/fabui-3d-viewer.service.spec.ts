import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { of, throwError } from 'rxjs';
import { FabUi3DViewerService } from './fabui-3d-viewer.service';
import { Project, FileEntry } from 'trimble-connect-sdk';

describe('FabUi3DViewerService', () => {
  let service: FabUi3DViewerService;
  let httpClient: jest.Mocked<HttpClient>;
  const mockConnectURI = 'https://api.connect.trimble.com/v2';

  beforeEach(() => {
    httpClient = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        FabUi3DViewerService,
        { provide: HttpClient, useValue: httpClient },
        { provide: TRIMBLE_CONNECT_API_URI, useValue: mockConnectURI },
      ],
    });

    service = TestBed.inject(FabUi3DViewerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getConnectFileDownloadUrl', () => {
    it('should get download URL without format parameter', async () => {
      const mockResponse = {
        id: 'file123',
        versionId: 'v1',
        url: 'https://download.url/file',
      };

      httpClient.get.mockReturnValue(of(mockResponse));

      const result = await service.getConnectFileDownloadUrl('file123');

      expect(httpClient.get).toHaveBeenCalledWith(`${mockConnectURI}/files/fs/file123/downloadurl`);
      expect(result).toEqual(mockResponse);
    });

    it('should get download URL with format parameter', async () => {
      const mockResponse = {
        id: 'file123',
        versionId: 'v1',
        url: 'https://download.url/file.trb',
      };

      httpClient.get.mockReturnValue(of(mockResponse));

      const result = await service.getConnectFileDownloadUrl('file123', 'trb');

      expect(httpClient.get).toHaveBeenCalledWith(`${mockConnectURI}/files/fs/file123/downloadurl?format=trb`);
      expect(result).toEqual(mockResponse);
    });

    it('should handle errors when getting download URL', async () => {
      httpClient.get.mockReturnValue(throwError(() => new Error('Network error')));

      await expect(service.getConnectFileDownloadUrl('file123')).rejects.toThrow();
    });
  });

  describe('triggerFileConversion', () => {
    let mockProject: Project;
    let mockFile: FileEntry;

    beforeEach(() => {
      mockProject = { id: 'proj123' } as Project;
      mockFile = { id: 'file123', name: 'test.ifc', versionId: 'v1' } as FileEntry;
    });

    it('should trigger file conversion successfully', async () => {
      httpClient.post.mockReturnValue(of({}));

      await service.triggerFileConversion(mockProject, mockFile);

      expect(httpClient.post).toHaveBeenCalledWith(
        `${mockConnectURI}/files/file123/process?format=TRB`,
        {}
      );
    });

    it('should handle already processing files gracefully', async () => {
      const error = {
        response: { status: 400 },
        errorCode: 'InvalidOperation',
      };
      httpClient.post.mockReturnValue(throwError(() => error));

      await expect(service.triggerFileConversion(mockProject, mockFile)).resolves.not.toThrow();
    });

    it('should throw error for other conversion failures', async () => {
      httpClient.post.mockReturnValue(throwError(() => new Error('Conversion failed')));

      await expect(service.triggerFileConversion(mockProject, mockFile)).rejects.toThrow(
        'Failed to trigger conversion'
      );
    });
  });

  describe('pollConversionStatus', () => {
    let mockProject: Project;

    beforeEach(() => {
      mockProject = { id: 'proj123' } as Project;
    });

    it('should poll until conversion is complete', async () => {
      httpClient.get
        .mockReturnValueOnce(of({ status: 30 }))
        .mockReturnValueOnce(of({ status: 60 }))
        .mockReturnValueOnce(of({ status: 100 }));

      const result = await service.pollConversionStatus(mockProject, 'file123', 'v1', 10, 0);

      expect(result).toBe(100);
      expect(httpClient.get).toHaveBeenCalledTimes(3);
    });

    it('should throw error if conversion status is negative', async () => {
      httpClient.get.mockReturnValue(of({ status: -1 }));

      await expect(service.pollConversionStatus(mockProject, 'file123', 'v1', 10, 0)).rejects.toThrow(
        'Conversion failed with status: -1'
      );
    });

    it('should throw error if polling times out', async () => {
      httpClient.get.mockReturnValue(of({ status: 50 }));

      await expect(service.pollConversionStatus(mockProject, 'file123', 'v1', 3, 0)).rejects.toThrow(
        'Conversion timeout after 3 attempts'
      );
    });

    it('should throw error if status check fails', async () => {
      httpClient.get.mockReturnValue(throwError(() => new Error('API error')));

      await expect(service.pollConversionStatus(mockProject, 'file123', 'v1', 10, 0)).rejects.toThrow(
        'Failed to get file status'
      );
    });
  });

  describe('convertFileToTRB', () => {
    let mockProject: Project;
    let mockFile: FileEntry;

    beforeEach(() => {
      mockProject = { id: 'proj123' } as Project;
      mockFile = { id: 'file123', name: 'test.ifc', versionId: 'v1' } as FileEntry;
    });

    it('should trigger conversion and poll until complete', async () => {
      jest.spyOn(service, 'triggerFileConversion').mockResolvedValue();
      jest.spyOn(service, 'pollConversionStatus').mockResolvedValue(100);

      await service.convertFileToTRB(mockProject, mockFile);

      expect(service.triggerFileConversion).toHaveBeenCalledWith(mockProject, mockFile);
      expect(service.pollConversionStatus).toHaveBeenCalledWith(mockProject, 'file123', 'v1');
    });

    it('should propagate errors from trigger phase', async () => {
      jest.spyOn(service, 'triggerFileConversion').mockRejectedValue(new Error('Trigger failed'));

      await expect(service.convertFileToTRB(mockProject, mockFile)).rejects.toThrow('Trigger failed');
    });

    it('should propagate errors from polling phase', async () => {
      jest.spyOn(service, 'triggerFileConversion').mockResolvedValue();
      jest.spyOn(service, 'pollConversionStatus').mockRejectedValue(new Error('Polling failed'));

      await expect(service.convertFileToTRB(mockProject, mockFile)).rejects.toThrow('Polling failed');
    });
  });
});


