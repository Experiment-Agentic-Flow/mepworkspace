import { Injectable } from '@angular/core';
import { AnnotationGroup, DrawingCompareConfig, ImageConfig, ImageName, ManualAlignStep, OriginalImageConfig, RevisedImageConfig } from '@hcworkspace/shared/annotations/model';
import ActiveCanvas from '../+state/active-canvas';
import { fabric } from 'fabric';
import cloneDeep from 'lodash/cloneDeep';
import { TransformMatrix } from '@hcworkspace/shared/drawings/model';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareProcessor {
  constructor() {}

  configureImages(
    drawings: DrawingCompareConfig,
    transformMatrix: TransformMatrix
  ): [OriginalImageConfig, RevisedImageConfig] {
    const center = this.getCanvasCenter();

    const { originalDrawing, revisedDrawing } = drawings;

    const originalImageConfig = new OriginalImageConfig(
      center.top,
      center.left,
      originalDrawing.imagePath || originalDrawing.pngPath,
      originalDrawing.transformMatrix,
      originalDrawing.rotation || 0
    );
    const revisedImageConfig = new RevisedImageConfig(
      center.top,
      center.left,
      revisedDrawing.imagePath || revisedDrawing.pngPath,
      transformMatrix
    );

    return [originalImageConfig, revisedImageConfig];
  }

  loadImage(imageConfig: ImageConfig): Promise<fabric.Image> {
    const image = new fabric.Image();

    if (imageConfig.transformMatrix) {
      const { a, b, c, d, tx, ty } = imageConfig.transformMatrix;
      (fabric.util as any).applyTransformToObject(image, [a, b, c, d, tx, ty]);
    }
    image.setOptions(imageConfig.options);

    const result = new Promise<fabric.Image>((resolve, reject) => {
      image.setSrc(
        imageConfig.url,
        (callback, isError) => {
          if (isError) {
            reject(image);
          }
          resolve(image);
        },
        { crossOrigin: 'anonymous' }
      );
    });

    // Lock image in place
    ['lockRotation', 'lockScalingX', 'lockScalingY', 'lockMovementX', 'lockMovementY'].forEach((attr) => {
      image[attr] = true;
    });
    image.hasControls = false;
    image.selectable = false;

    return result;
  }

  /* If we have a "translation-only" alignment modify position of revised image and annotations */
  adjustImagePositionIfNoOtherTransforms(imageConfig: ImageConfig) {
    const { tx, ty } = imageConfig.transformMatrix;
    
    // move revised image down and right
    if (tx < 0 && ty > 0) {
      imageConfig.image.top = imageConfig.image.top + Math.abs(ty);
      imageConfig.image.left = imageConfig.image.left + Math.abs(tx);
    }

    // move revised image down and left
    if (tx > 0 && ty > 0) {
      imageConfig.image.top = imageConfig.image.top + Math.abs(ty);
      imageConfig.image.left = imageConfig.image.left - Math.abs(tx);
    }

    // move revised image up and right
    if (tx < 0 && ty < 0) {
      imageConfig.image.top = imageConfig.image.top - Math.abs(ty);
      imageConfig.image.left = imageConfig.image.left + Math.abs(tx);
    }

    // move revised image up and left
    if (tx > 0 && ty < 0) {
      imageConfig.image.top = imageConfig.image.top - Math.abs(ty);
      imageConfig.image.left = imageConfig.image.left - Math.abs(tx);
    }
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
    const imageObject = objects.find((obj) => obj?.name === imageName);
    if (!imageObject) {
      return;
    }
    imageObject.opacity = 0;
  }

  hideAnnotations(step: ManualAlignStep) {
    const objects = ActiveCanvas.canvas.getObjects();
    objects.forEach((obj) => {
      if (obj?.name === step) {
        obj.opacity = 0;
      }
    });
  }

  removeAllAnnotations() {
    const objects = ActiveCanvas.canvas.getObjects();
    for (let i = objects.length - 1; i >= 0; i--) {
      const obj = objects[i];
      if (obj?.name in ManualAlignStep) {
        ActiveCanvas.canvas.remove(obj);
      }
    }
  }

  removeAllImages() {
    const objects = ActiveCanvas.backgroundCanvas.getObjects();
    for (let i = objects.length - 1; i >= 0; i--) {
      const obj = objects[i];
      if (obj?.name in ImageName) {
        ActiveCanvas.backgroundCanvas.remove(obj);
      }
    }
  }

  /* Used in manual align to show the revised image without any transformations */
  resetRevisedImage(): fabric.Image {
    let imageObject = this.getImageObject(ImageName.revised);
    if (!imageObject) {
      return;
    }
    imageObject = cloneDeep(imageObject);
    const identityMatrix: TransformMatrix = {
      a: 1,
      b: 0,
      c: 0,
      d: 1,
      tx: 0,
      ty: 0,
    };
    const { a, b, c, d, tx, ty } = identityMatrix;
    (fabric.util as any).applyTransformToObject(imageObject, [a, b, c, d, tx, ty]);
    const center = this.getCanvasCenter();
    imageObject.top = center.top;
    imageObject.left = center.left;
    imageObject.opacity = 1;
    imageObject.name = ImageName.revisedNoTransformations;
    return imageObject as fabric.Image;
  }

  getImageObject(imageName: ImageName): fabric.Image {
    const objects = ActiveCanvas.backgroundCanvas.getObjects();
    const imageObject = objects.find((obj) => obj?.name === imageName);
    return imageObject as fabric.Image;
  }

  addImageToCanvas(image: fabric.Image) {
    ActiveCanvas.backgroundCanvas.add(image);
  }

  getCanvasCenter() {
    return ActiveCanvas.backgroundCanvas.getCenter();
  }
}
