import { Injectable } from '@angular/core';
@Injectable({
  providedIn: 'root',
})
export class DownloadUtils {
  downloadBlob(blob: Blob, fileName: string) {
    const url = this.blobToObjectUrl(blob);
    this.downloadUrl(url, fileName);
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
