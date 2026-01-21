import { Injectable } from '@angular/core';
@Injectable({
  providedIn: 'root',
})
export class DownloadUtils {
  downloadBlob(blob: Blob, fileName: string) {
    const url = this.blobToObjectUrl(blob);
    this.downloadUrl(url, fileName);
  }

  downloadFile(file: File) {
    const url = this.blobToObjectUrl(file);
    this.downloadUrl(url, file.name);
  }

  private blobToObjectUrl(blob: Blob) {
    const url = URL.createObjectURL(blob);
    return url;
  }

  downloadUrl(url: string, fileName: string) {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
  }
}
