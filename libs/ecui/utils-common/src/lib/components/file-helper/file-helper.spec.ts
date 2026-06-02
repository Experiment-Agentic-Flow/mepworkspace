import { FileHelper } from './file-helper';

describe('FileHelper', () => {
  describe('getFileExt', () => {
    it('should return the file extension when filename contains a dot', () => {
      expect(FileHelper.getFileExt('test.txt')).toBe('txt');
    });

    it('should return lowercase extension when filename has an uppercase extension', () => {
      expect(FileHelper.getFileExt('photo.PNG')).toBe('png');
      expect(FileHelper.getFileExt('document.TXT')).toBe('txt');
    });

    it('should return the last segment when filename has multiple dots', () => {
      expect(FileHelper.getFileExt('archive.tar.gz')).toBe('gz');
    });

    it('should return empty string when filename is empty', () => {
      expect(FileHelper.getFileExt('')).toBe('');
    });
  });

  describe('isImageFile', () => {
    it('should return true when file has a recognised image extension', () => {
      expect(FileHelper.isImageFile('photo.png')).toBe(true);
      expect(FileHelper.isImageFile('photo.jpg')).toBe(true);
      expect(FileHelper.isImageFile('photo.jpeg')).toBe(true);
      expect(FileHelper.isImageFile('photo.gif')).toBe(true);
      expect(FileHelper.isImageFile('photo.bmp')).toBe(true);
    });

    it('should return true when image extension is uppercase', () => {
      expect(FileHelper.isImageFile('photo.PNG')).toBe(true);
      expect(FileHelper.isImageFile('photo.JPG')).toBe(true);
    });

    it('should return false when file does not have an image extension', () => {
      expect(FileHelper.isImageFile('document.pdf')).toBe(false);
      expect(FileHelper.isImageFile('data.csv')).toBe(false);
      expect(FileHelper.isImageFile('report.txt')).toBe(false);
    });
  });

  describe('acceptCtsvExts', () => {
    it('should be defined and include csv, txt, tab, and tsv extensions', () => {
      expect(FileHelper.acceptCtsvExts).toBeDefined();
      expect(FileHelper.acceptCtsvExts).toContain('.csv');
      expect(FileHelper.acceptCtsvExts).toContain('.txt');
      expect(FileHelper.acceptCtsvExts).toContain('.tab');
      expect(FileHelper.acceptCtsvExts).toContain('.tsv');
    });
  });

  describe('acceptImageExts', () => {
    it('should be defined and include standard image extensions', () => {
      expect(FileHelper.acceptImageExts).toBeDefined();
      expect(FileHelper.acceptImageExts).toContain('.png');
      expect(FileHelper.acceptImageExts).toContain('.jpg');
      expect(FileHelper.acceptImageExts).toContain('.jpeg');
      expect(FileHelper.acceptImageExts).toContain('.gif');
      expect(FileHelper.acceptImageExts).toContain('.bmp');
    });
  });
});
