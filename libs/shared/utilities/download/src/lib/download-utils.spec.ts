import { DownloadUtils } from './download-utils';
import { TestBed } from '@angular/core/testing';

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
