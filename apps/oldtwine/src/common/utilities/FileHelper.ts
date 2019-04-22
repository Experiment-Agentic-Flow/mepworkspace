export class FileHelper {
    static getFileExt(filename: string): string | undefined {
        // filename: model.skp
        let ext = filename.split(".").pop();
        if (ext)
            ext = ext.toLowerCase();
        return ext;
    }

    static isImageFile(filename: string): boolean {
        const ext = FileHelper.getFileExt(filename);
        return FileHelper.imageExts.any(e => e === ext);
    }

    // TC supports these extensions [png, bmp, jpg, jpeg, gif, tif, tiff]
    // Except "bmp"
    private static readonly imageExts = ["png", "jpg", "jpeg", "gif", "tif", "tiff"];
    static readonly acceptImageExts = ".png, .jpg, .jpeg, .gif, .tif, .tiff";
}