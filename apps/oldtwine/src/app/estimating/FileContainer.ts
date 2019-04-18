import { FileHelper } from "../../common/utilities/FileHelper"

export class FileContainer {
    // TCC FolderItem
    // TODO: Observerable array to receive notifications of add, delete and rename
    files: any[];
    // TODO: Subset of above
    imageFiles: any[];

    constructor() {
        this.files = [];
        this.imageFiles = [];
    }

    protected gotFiles(items: any[]) {
        this.files = items;

        this.imageFiles = [];
        this.files.forEach(fi => {
            if (FileHelper.isImageFile(fi.name))
                this.imageFiles.push(fi);
        });
    }

    protected uploadedFile(item: any) {
        // TC keeps revision, so check existance
        if (this.files.any(i => i.id === item.id))
            return;

        this.files.push(item);
        if (FileHelper.isImageFile(item.name)) {
            this.imageFiles.push(item);
        }
    }

    protected deletedFile(fileId: string) {
        const file = this.files.firstOrDefault(f => f.id === fileId);
        if (file)
            this.files.remove(file);
    }
}