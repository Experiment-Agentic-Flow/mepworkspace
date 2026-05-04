import { FileHelper } from './file-helper';

describe('FileHelper', () => {
  describe('getFileExt', () => {
    it('get File Extension', () => {
      expect(FileHelper.getFileExt('test.txt')).toBe('txt');
      expect(FileHelper.getFileExt('')).toBe('');
      expect(FileHelper.acceptCtsvExts).toBeDefined();
    });
  });

  describe('isImageFile', () => {
    it('check for Image File', () => {
      FileHelper.acceptImageExts.split(',').forEach(ext => {
        expect(FileHelper.isImageFile('test' + ext)).toBeTruthy();
      });
    });
  });
});
