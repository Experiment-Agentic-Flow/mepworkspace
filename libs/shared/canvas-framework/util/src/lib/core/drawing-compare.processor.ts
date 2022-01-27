import { Injectable } from '@angular/core';
import { DrawingCompareConfig, ImageConfig, ImageName, OriginalImageConfig, RevisedImageConfig, TransformValues } from '@hcworkspace/shared/annotations/model';
import ActiveCanvas from '../+state/active-canvas';
import { fabric } from 'fabric';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareProcessor {
  constructor() {}

  configureImages(drawings: DrawingCompareConfig, transformValues: TransformValues): ImageConfig[] {
    const center = ActiveCanvas.backgroundCanvas.getCenter();
    const originalImageConfig = new OriginalImageConfig(center.top, center.left, drawings.originalDrawing.imagePath);
    const revisedImageConfig = new RevisedImageConfig(center.top, center.left, drawings.revisedDrawing.imagePath, transformValues);
    return [originalImageConfig, revisedImageConfig];
  }

  loadImage(imageConfig: ImageConfig): Promise<fabric.Image> {
    const image = new fabric.Image();

    // Apply transform values to revised image. Do this before setting image options because:
    // The transformation from eCog leaves us with incorrect offset (values in top and left)
    // In setOptions() we set the "normal" values for left and top which corrects for this
    if (imageConfig.options.name === ImageName.revised) {
      const { a, b, c, d, tx, ty } = imageConfig.transformValues;
      (fabric.util as any).applyTransformToObject(image, [a, b, c, d, tx, ty]);
    }
    image.setOptions(imageConfig.options);

    const result = new Promise<fabric.Image>((resolve) => {
      image.setSrc(imageConfig.url, () => resolve(image), { crossOrigin: 'anonymous' });
    });

    // Lock image in place
    ['lockRotation', 'lockScalingX', 'lockScalingY', 'lockMovementX', 'lockMovementY'].forEach((attr) => {
      image[attr] = true;
    });
    image.hasControls = false;
    image.selectable = false;

    return result;
  }

  applyColorToImage(image: fabric.Image, color: string) {
    const f = fabric.Image.filters;
    const blend = new f.BlendColor({
      color: color,
      mode: 'screen',
      alpha: 1,
    });
    image.filters.push(blend);
    image.applyFilters();
  }

  hideImage(imageName: ImageName) {
    const objects = ActiveCanvas.backgroundCanvas.getObjects();
    const imageObject = objects.find(obj => obj?.name === imageName);
    if (!imageObject) {
      return;
    }
    imageObject.opacity = 0;
  }

  getImageObject(imageName: ImageName): fabric.Image {
    const objects = ActiveCanvas.backgroundCanvas.getObjects();
    const imageObject = objects.find(obj => obj?.name === imageName);
    return imageObject as fabric.Image;
  }

  addImageToCanvas(image: fabric.Image) {
    ActiveCanvas.backgroundCanvas.add(image);
  }
}
