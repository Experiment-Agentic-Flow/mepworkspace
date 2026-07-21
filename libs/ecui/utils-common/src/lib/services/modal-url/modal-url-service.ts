import { Injectable } from '@angular/core';

// Registry for components that need full screen display
@Injectable({ providedIn: 'root' })
export class ModalUrlService {
  private urls: string[] = [];
  // Register URLs like libraries/costs/create
  register(urls: string[]) {
    urls.forEach((url) => {
      if (this.urls.indexOf(url) === -1) {
        this.urls.push(url);
      }
    });
  }

  // Check if URL like /libraries/costs/create is modal
  isModal(url: string): boolean {
    return this.urls.some((path) => url.indexOf(path) !== -1);
  }
}
