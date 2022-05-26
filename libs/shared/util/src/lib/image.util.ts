import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ImageUtil {
  async loadImage(url: string) {
    return new Promise<HTMLImageElement>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = url;
      img.onload = () => resolve(img);
    });
  }
}
