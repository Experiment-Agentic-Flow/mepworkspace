import { TestBed } from '@angular/core/testing';
import { DownloadUtils } from './download-utils';

describe('DownloadUtils', () => {
  let downloadUtils: DownloadUtils;

  beforeEach(() => {
    downloadUtils = TestBed.inject(DownloadUtils);
  });

  it('should create', () => {
    expect(downloadUtils).toBeTruthy();
  });

  describe('downloadBlob', () => {
    it('should download a blob', () => {
      const blob = new Blob(['test'], { type: 'application/pdf' });
      const fileName = 'drawing-name.pdf';
      global.URL.createObjectURL = jest.fn(() => 'blob-url');
      jest.spyOn(downloadUtils, 'downloadUrl');

      downloadUtils.downloadBlob(blob, fileName);

      expect(URL.createObjectURL).toHaveBeenCalledWith(blob);
      expect(downloadUtils.downloadUrl).toHaveBeenCalledWith('blob-url', fileName);
    });
  });

  describe('downloadFile', () => {
    it('should download a file', () => {
      const file = new File(['test'], 'drawing-name.pdf', { type: 'application/pdf' });
      global.URL.createObjectURL = jest.fn(() => 'file-url');
      jest.spyOn(downloadUtils, 'downloadUrl');

      downloadUtils.downloadFile(file);

      expect(URL.createObjectURL).toHaveBeenCalledWith(file);
      expect(downloadUtils.downloadUrl).toHaveBeenCalledWith('file-url', 'drawing-name.pdf');
    });
  });

  describe('downloadUrl', () => {
    it('should download a URL', () => {
      const url = 'blob-url';
      const fileName = 'drawing-name.pdf';
      const element = {
        href: '',
        download: '',
        click: jest.fn() as any,
      } as HTMLAnchorElement;
      jest.spyOn(document, 'createElement').mockReturnValue(element);

      downloadUtils.downloadUrl(url, fileName);

      expect(document.createElement).toHaveBeenCalledWith('a');
      expect(element.href).toBe(url);
      expect(element.download).toBe(fileName);
      expect(element.click).toHaveBeenCalled();
    });
  });
});
