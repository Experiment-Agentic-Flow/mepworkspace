import { FieldUtils } from '../field/field-utils';

export class FileHelper {
  // TC supports these extensions png, bmp, jpg/jpeg, gif, tif/tiff, but only Safari displays tif
  private static readonly imageExts = ['png', 'jpg', 'jpeg', 'gif', 'bmp'];
  static readonly acceptImageExts = '.png, .jpg, .jpeg, .gif, .bmp';
  static readonly acceptCtsvExts = '.csv, .txt, .tab, .tsv';

  static getFileExt(filename: string): string | undefined {
    // filename: model.skp
    let ext = filename.split('.').pop();
    if (ext) {
      ext = FieldUtils.toLocaleLowerCase(ext);
    }
    return ext;
  }

  static isImageFile(filename: string): boolean {
    const ext = FileHelper.getFileExt(filename);
    return FileHelper.imageExts.some((e) => e === ext);
  }
}
