import { Injectable } from '@angular/core';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

@Injectable()
export class OverlaySettingsService {
  
  constructor(private canvasManager: CanvasManager) {}

  hideImage(isOverlayImage: boolean) {
    this.canvasManager.hideImage(isOverlayImage);
  }

  showImage(isOverlayImage: boolean, withOpacity: number) {
    this.canvasManager.showImage(isOverlayImage, withOpacity);
  }

  changeImageOpacity(isOverlayImage: boolean, opacity: number) {
    this.canvasManager.changeImageOpacity(isOverlayImage, opacity);
  }

  changeImageColor(isOverlayImage: boolean, color: string) {
    this.canvasManager.changeImageColor(isOverlayImage, color);
  }

}
