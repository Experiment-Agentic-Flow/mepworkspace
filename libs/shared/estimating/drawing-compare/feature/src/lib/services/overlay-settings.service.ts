import { Injectable } from '@angular/core';
import { ActiveCanvas } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

@Injectable()
export class OverlaySettingsService {
  
  constructor() {}

  hideImage(isOverlayImage: boolean) {
    this.changeImageOpacity(isOverlayImage, 0);
  }

  showImage(isOverlayImage: boolean, withOpacity: number) {
    this.changeImageOpacity(isOverlayImage, withOpacity);
  }

  changeImageOpacity(isOverlayImage: boolean, opacity: number) {
    const image = (
      isOverlayImage ? ActiveCanvas.backgroundCanvas.overlayImage : ActiveCanvas.backgroundCanvas.backgroundImage
    ) as fabric.Image;
    if (image) {
      image.opacity = opacity;
    }

    ActiveCanvas.requestRenderAll();
  }

  changeImageColor(isOverlayImage: boolean, color: string) {
    const image = (
      isOverlayImage ? ActiveCanvas.backgroundCanvas.overlayImage : ActiveCanvas.backgroundCanvas.backgroundImage
    ) as fabric.Image;

    if (image) {
      ActiveCanvas.applyColorToImage(image, color);
    }

    ActiveCanvas.requestRenderAll();
  }

}
