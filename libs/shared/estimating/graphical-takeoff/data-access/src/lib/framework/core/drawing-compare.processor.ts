import { Injectable } from '@angular/core';
import {
  DrawingCompareConfig,
  ImageConfig,
  ImageName,
  OriginalImageConfig,
  RevisedImageConfig,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { cloneDeep } from 'lodash';
import ActiveCanvas from '../+state/active-canvas';
import Config from '../config/config';
import { AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectImage } from 'fabric/fabric-impl';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareProcessor {
  constructor() {}

  configureImages(
    drawings: DrawingCompareConfig,
    transformMatrix: TransformMatrix
  ): [OriginalImageConfig, RevisedImageConfig] {
    const DEFAULT_CENTER_TOP = 0;
    const DEFAULT_CENTER_LEFT = 0;

    const { originalDrawing, revisedDrawing } = drawings;

    const originalImageConfig = new OriginalImageConfig(
      DEFAULT_CENTER_TOP,
      DEFAULT_CENTER_LEFT,
      originalDrawing.imagePath || originalDrawing.pngPath,
      originalDrawing.transformMatrix,
      originalDrawing.rotation || 0
    );
    const revisedImageConfig = new RevisedImageConfig(
      DEFAULT_CENTER_TOP,
      DEFAULT_CENTER_LEFT,
      revisedDrawing.imagePath || revisedDrawing.pngPath,
      transformMatrix
    );

    return [originalImageConfig, revisedImageConfig];
  }

  loadImage(imageConfig: ImageConfig): Promise<fabric.Image> {
    const image = new fabric.Image(undefined);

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
    const objects = ActiveCanvas.foregroundCanvas.getObjects();
    objects.forEach((obj) => {
      if (obj?.name === step) {
        obj.opacity = 0;
      }
    });
  }

  removeAllAnnotations() {
    ActiveCanvas.foregroundCanvas?.getObjects().forEach((obj) => {
      if (obj?.name in ManualAlignStep) {
        ActiveCanvas.foregroundCanvas.remove(obj);
      }
    });
  }

  removeAllImages() {
    ActiveCanvas.backgroundCanvas?.getObjects().forEach((obj) => {
      if (obj?.name in ImageName) {
        ActiveCanvas.backgroundCanvas.remove(obj);
        (obj as fabric.Image).dispose?.();
      }
    });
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

  getManualAlignImage(imagePath: string): Promise<fabric.Image> {
    return new Promise((resolve, reject) => {
      fabric.Image.fromURL(
        imagePath,
        (img) => {
          if (!img) {
            return reject(new Error('Image failed to load'));
          }
          const connectImage = img as ConnectImage;

          //Set manual images center to the background images center or default center if background image doesn't exist
          const backgroundImage = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
          const centerTop = backgroundImage?.top ?? Config.DEFAULT_CENTER_TOP;
          const centerLeft = backgroundImage?.left ?? Config.DEFAULT_CENTER_LEFT;

          connectImage.set({
            opacity: 0.6,
            top: centerTop,
            left: centerLeft,
            originX: 'center',
            originY: 'center',
            globalCompositeOperation: 'multiply',
            selectable: true,
            hasBorders: true,
            lockRotation: false,
            hasRotatingPoint: true,
            type: AnnotationType.connectImage,
          });

          resolve(img);
        },
        { crossOrigin: 'anonymous' }
      );
    });
  }
}
