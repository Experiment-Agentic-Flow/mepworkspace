import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class PdfManager {
  constructor() {}

  public canLoadPdfFileOnCanvas(): boolean {
    const canvas = document.createElement('canvas');
    const canvasContext = canvas.getContext('2d');
    const result = Boolean(canvasContext.getTransform);

    // remove node from DOM
    canvas.remove();

    return result;
  }
}
