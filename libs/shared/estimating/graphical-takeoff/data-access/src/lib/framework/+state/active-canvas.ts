import { CalibrationKnownLength } from '@hcworkspace/shared/estimating/annotations/model';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { fabric } from 'fabric';
import { MepCanvas } from 'fabric/fabric-impl';
import { BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import Config from '../config/config';
import Calculate from '../core/calculate';
import { PositionSettings } from '../extensions/fabric.extensions.mep-canvas';

export default class ActiveCanvas {
  static backgroundCanvas: MepCanvas;
  static canvas: MepCanvas;
  static foregroundCanvas: MepCanvas;

  static dispose() {
    ActiveCanvas.backgroundCanvas?.dispose();
    ActiveCanvas.canvas?.dispose();
    ActiveCanvas.foregroundCanvas?.dispose();

    ActiveCanvas.backgroundCanvas = undefined;
    ActiveCanvas.canvas = undefined;
    ActiveCanvas.foregroundCanvas = undefined;
  }

  private static _position$ = new BehaviorSubject({ scale: 1, x: 0, y: 0, width: 0, height: 0 });
  static get position$() {
    return this._position$.asObservable();
  }

  static zoom$ = this.position$.pipe(map((position) => position.scale));

  static setPosition(settings: PositionSettings) {
    ActiveCanvas.backgroundCanvas.setPosition(settings);
    ActiveCanvas.setPositionFromBackground();
  }

  private static setPositionFromBackground() {
    const vpt = ActiveCanvas.backgroundCanvas.viewportTransform;
    const backgroundPosition: PositionSettings = {
      scale: vpt[0],
      x: vpt[4],
      y: vpt[5],
    };
    ActiveCanvas.canvas.requestSetPosition(backgroundPosition);
    ActiveCanvas.foregroundCanvas.setPosition(backgroundPosition);

    this._position$.next({
      ...backgroundPosition,
      width: ActiveCanvas.backgroundCanvas.width,
      height: ActiveCanvas.backgroundCanvas.height,
    });

    ActiveCanvas.requestRenderAll();
  }

  static absolutePan(point: fabric.Point) {
    ActiveCanvas.backgroundCanvas.absolutePan(point);
    ActiveCanvas.setPositionFromBackground();
  }

  static relativePan(point: fabric.Point) {
    ActiveCanvas.backgroundCanvas.relativePan(point);
    ActiveCanvas.setPositionFromBackground();
  }

  static setZoom(zoom: number) {
    ActiveCanvas.backgroundCanvas.setZoom(zoom);
    ActiveCanvas.setPositionFromBackground();
  }

  static zoomToPoint(point: fabric.Point, zoom: number) {
    ActiveCanvas.backgroundCanvas.zoomToPoint(point, zoom);
    ActiveCanvas.setPositionFromBackground();
  }

  static changeZoom(step: number) {
    if (!step) {
      return;
    }

    let zoom = ActiveCanvas.backgroundCanvas.getZoom();
    if (step > 0) {
      zoom *= step;
    } else {
      zoom /= step;
    }
    zoom = Math.abs(zoom);
    if (zoom > Config.MAX_ZOOM_LEVEL) {
      zoom = Config.MAX_ZOOM_LEVEL;
    } else if (zoom < 0.1) {
      zoom = 0.1;
    }

    const width = (ActiveCanvas.backgroundCanvas.width || 0) / 2;
    const height = (ActiveCanvas.backgroundCanvas.height || 0) / 2;
    const point = new fabric.Point(width, height);

    ActiveCanvas.zoomToPoint(point, zoom);
  }

  static setActualSize() {
    const position: PositionSettings = {
      scale: 1,
      x: 0,
      y: 0,
    };

    const image = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    if (image) {
      position.x = (image.width / 2) * image.scaleX - image.left;
      position.y = (image.height / 2) * image.scaleY - image.top;
    }

    ActiveCanvas.setPosition(position);
  }

  static requestRenderAll() {
    ActiveCanvas.backgroundCanvas.requestRenderAll();
    ActiveCanvas.canvas.requestRenderAll();
    ActiveCanvas.foregroundCanvas.requestRenderAll();
  }

  static fitToViewport() {
    const backgroundImage = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    this.fitImageToViewport(backgroundImage);
  }

  static fitImageToViewport(image: fabric.Image, centerDrawing = true, absoluteOffsetX = 0) {
    if (!image) {
      return;
    }

    const viewport = {
      width: ActiveCanvas.backgroundCanvas.getWidth(),
      height: ActiveCanvas.backgroundCanvas.getHeight(),
    };

    // when setting viewport always start with zoom set to 1 otherwise calcViewportBoundaries() will use previous zoom value
    ActiveCanvas.setZoom(1);

    const imgCoordinates = image.calcACoords();
    const boundingBox = Calculate.determineBoundingBox(imgCoordinates);

    const zoom = this.determineZoom(boundingBox.height, boundingBox.width, viewport, 1);

    if (centerDrawing) {
      // TODO: remove absoluteOffsetX and zoomedTakeoffListWidth when possible. This is the "audit trail" in old graphical takeoff.
      const zoomedTakeoffListWidth = absoluteOffsetX / zoom;

      const zoomedViewPortWidth = viewport.width / zoom;
      const offsetX = (zoomedViewPortWidth - zoomedTakeoffListWidth - boundingBox.width) / 2 + zoomedTakeoffListWidth;
      const panX = boundingBox.left - offsetX;
      const panY = boundingBox.top;

      const panToLocation = new fabric.Point(panX, panY);

      // move the viewport so that top-left of viewport matches the given canvas coordinates
      ActiveCanvas.absolutePan(panToLocation);
    }

    ActiveCanvas.setZoom(zoom);
  }

  static setCanvasBackgroundColor(color: string) {
    return new Promise<boolean>((resolve) => {
      ActiveCanvas.backgroundCanvas.setBackgroundColor(color, () => {
        ActiveCanvas.backgroundCanvas.renderAll();
          resolve(true);
        },
      );
    });
  }

  private static determineZoom(height: number, width: number, viewport: any, zoom: number) {
    const isPortrait = height > width;
    if (isPortrait) {
      zoom = viewport.height / height;
    } else {
      zoom = viewport.width / width;
      const newHeight = height * zoom;
      if (newHeight > viewport.height) {
        zoom = viewport.height / height;
      }
    }
    return zoom;
  }

  static invertTransformMatrix(transformMatrix: TransformMatrix) {
    const overlayMatrixArray = fabric.util.invertTransform(ActiveCanvas.getTransformMatrixAsArray(transformMatrix));
    return ActiveCanvas.getTransformMatrixFromArray(overlayMatrixArray);
  }

  private static getTransformMatrixAsArray(transformMatrix: TransformMatrix) {
    const { a, b, c, d, tx, ty } = transformMatrix;
    return [a, b, c, d, tx, ty];
  }

  private static getTransformMatrixFromArray(t: number[]): TransformMatrix {
    return { a: t[0], b: t[1], c: t[2], d: t[3], tx: t[4], ty: t[5] };
  }

  static getCalculatedTransformMatrixOptions(image: fabric.Image, transformMatrix: number[]) {
    // using default scale in image transform matrix, as images that are result of pdf rendering are scaled and introduce translation errors
    const defaultScale = 1;
    let imageTransformMatrix = image.calcTransformMatrix();
    imageTransformMatrix[0] = defaultScale;
    imageTransformMatrix[3] = defaultScale;

    // multiply the matrices together to get the combined transform
    const multipliedTransformMatrix = fabric.util.multiplyTransformMatrices(imageTransformMatrix, transformMatrix);

    // Unfold the matrix in a combination of scaleX, scaleY, skewX, skewY...
    var options = fabric.util.qrDecompose(multipliedTransformMatrix);
    options.scaleX *= image.scaleX;
    options.scaleY *= image.scaleY;

    return options;
  }

  static fitOverlayToViewport() {
    const overlayImage = ActiveCanvas.backgroundCanvas.overlayImage as fabric.Image;
    this.fitImageToViewport(overlayImage);
  }

  static resetTransform(image: fabric.Image) {
    const transformMatrixArray = [1, 0, 0, 1, 0, 0];
    let options = fabric.util.qrDecompose(transformMatrixArray);

    image.top = Config.DEFAULT_CENTER_TOP;
    image.left = Config.DEFAULT_CENTER_LEFT;
    delete options.translateX;
    delete options.translateY;

    image.setOptions(options);
  }

  static applyTransform(image: fabric.Image, transformMatrix: TransformMatrix, setTranslations = true) {
    const transformMatrixArray = this.getTransformMatrixAsArray(transformMatrix);
    let options = this.getCalculatedTransformMatrixOptions(image, transformMatrixArray);

    const angle = Number(Math.abs(options.angle).toFixed(0));

    // Where the image rotates determines if translation is necessary to shift the image, especially the case of manual alignment.
    // Shift the image to the new position when there is no rotation in the revised and original drawing,
    // or when the revised drawing has been fully rotated by 90 degrees or more.
    if ((angle === 0 && setTranslations) || angle >= 90) {
      const newCenter = { x: options.translateX, y: options.translateY };
      delete options.translateX;
      delete options.translateY;

      image.set(options);
      image.top = newCenter.y;
      image.left = newCenter.x;
    } else {
      const existingLeft = image.left;
      const existingTop = image.top;

      //Apply transform when the drawing has been rotated.
      image.set(options);

      //reset the top and left back to its current position
      image.left = existingLeft;
      image.top = existingTop;
    }
  }

  static setBackgroundImageAsync(imageUrl: string, options?: fabric.IImageOptions) {
    return new Promise<fabric.Image>((resolve, reject) => {
      const oldImage = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
      if (oldImage?.getSrc() === imageUrl) {
        this.resetTransform(oldImage);
        resolve(oldImage);
        return;
      }
      ActiveCanvas.backgroundCanvas.setBackgroundImage(
        imageUrl,
        (_newImageOrElement: fabric.Image | HTMLImageElement, isError) => {
          if (oldImage) {
            this.removeImageTextures(oldImage);
          }

          if (isError || !ActiveCanvas.backgroundCanvas) {
            // background canvas may have been disposed while loading image
            reject();
          } else {
            const newImage = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
            resolve(newImage);
          }
        },
        options
      );
    });
  }

  static getBackgroundCanvasTopLeft(): { left: number; top: number } {
    const result = { left: 0, top: 0 };
    const image = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;

    if (image) {
      result.left = (image.width / 2) * image.scaleX - image.left;
      result.top = (image.height / 2) * image.scaleY - image.top;
    }

    return result;
  }

  static addImageToBackgroundCanvas(image: fabric.Image) {
    ActiveCanvas.backgroundCanvas.add(image);
    // Ensure the image is behind any other objects already on the canvas (e.g. OCR search highlights).
    ActiveCanvas.backgroundCanvas.sendToBack(image);
  }

  static removeObjectsFromBackgroundCanvas() {
    // Only remove image objects — other decorations (e.g. OCR search highlight rects) should
    // survive a background re-render triggered by pan/zoom so they don't need to be re-added.
    const imagesToRemove = ActiveCanvas.backgroundCanvas
      .getObjects()
      .filter((obj) => obj.type === 'image') as fabric.Image[];
    ActiveCanvas.backgroundCanvas.remove(...imagesToRemove);
  }

  /**
   * Performs partial disposing of a fabric image to just remove textures created by applying filters.
   *
   * It is required to manually dispose of a fabric image even if it is no longer referenced in javascript
   * because GPU memory would not be freed otherwise. (see notes on GPU memory here http://fabricjs.com/fabric-filters)
   *
   * Use this method when you still want to reuse the image, but the filters applied are no longer required.
   *
   * @notes See full dispose implementation here: https://github.com/fabricjs/fabric.js/blob/v5.3.0/src/shapes/image.class.ts#L194
   */
  private static removeImageTextures(image: fabric.Image) {
    image.removeTexture(image.cacheKey);
    image.removeTexture(image.cacheKey + '_filtered');
  }

  /**
   * Disposes of `fabric.filterBackend` if it exists.
   * Removes the WebGL canvas context created when applying filters and so all cached filters.
   *
   * Use this method when all images with filters can be disposed.
   */
  static disposeFilterBackend() {
    if (!fabric.filterBackend) {
      return;
    }

    fabric.filterBackend.dispose();

    // need to reset fabric.filterBackend, otherwise code that uses filters in the future
    // will not generate another backend, and just throw because the backend is disposed
    delete fabric.filterBackend;
  }

  static applyOverlayImageOptions(
    transformMatrix: TransformMatrix,
    angle: number,
    color: string = null,
    opacity?: number
  ) {
    const image = ActiveCanvas.backgroundCanvas.overlayImage as fabric.Image;
    ActiveCanvas.applyImageOptions(image, transformMatrix, angle, opacity, 'multiply');

    if (color) {
      this.applyColorToImage(image, color);
    }
  }

  static applyBackgroundImageOptions(transformMatrix: TransformMatrix, angle: number, opacity?: number) {
    const image = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    ActiveCanvas.applyImageOptions(image, transformMatrix, angle, opacity);
  }

  static applyImageOptions(
    image: fabric.Image,
    transformMatrix: TransformMatrix,
    angle: number,
    opacity?: number,
    globalCompositeOperation?: string
  ) {
    const imageOptions = {
      top: Config.DEFAULT_CENTER_TOP,
      left: Config.DEFAULT_CENTER_LEFT,
      stroke: 'red',
      originX: 'center',
      originY: 'center',
      angle,
      opacity: opacity,
      globalCompositeOperation: globalCompositeOperation || 'source-over',
    };

    if (typeof opacity !== 'number') {
      delete imageOptions.opacity;
    }

    //Set here because the values are required when calculating the translations in applyTransform
    image.top = Config.DEFAULT_CENTER_TOP;
    image.left = Config.DEFAULT_CENTER_LEFT;

    if (transformMatrix) {
      this.applyTransform(image, transformMatrix);
      delete imageOptions.angle;
      delete imageOptions.top;
      delete imageOptions.left;
    }

    image.setOptions(imageOptions);
  }

  static removeImageColorFilters(image: fabric.Image) {
    if (image.filters.length < 1) {
      return;
    }

    for (let i = image.filters.length - 1; i >= 0; i--) {
      if (image.filters[i].hasOwnProperty('color')) {
        image.filters.splice(i, 1);
      }
    }

    image.applyFilters();
  }

  static setOverlayImageAsync(imageOrImageUrl: fabric.Image | string, options?: fabric.IImageOptions) {
    return new Promise<void>((resolve, reject) => {
      ActiveCanvas.backgroundCanvas.setOverlayImage(
        imageOrImageUrl,
        (_img, isError) => {
          if (isError) {
            reject();
          } else {
            resolve();
          }
        },
        options
      );
    });
  }

  /**
   * Sets the texture size calculated from the largest image passed in array of images
   */
  static setCanvasTextureSize(images: fabric.Image[]) {
    let maxTextureSize = fabric.textureSize;

    images.forEach((image) => {
      const textureSize = image.width > image.height ? image.width : image.height;

      maxTextureSize = maxTextureSize < textureSize ? textureSize : maxTextureSize;
    });

    fabric.textureSize = maxTextureSize;
  }

  static applyColorToImage(image: fabric.Image, color: string) {
    const f = fabric.Image.filters;
    const blend = new f.BlendColor({
      color: color,
      mode: 'screen',
      alpha: 1,
    });

    ActiveCanvas.removeImageColorFilters(image);
    image.filters.push(blend);
    image.applyFilters();
  }

  static removeWhiteFromImage(image: fabric.Image) {
    const f = fabric.Image.filters;
    const removeWhiteFilter = new f.RemoveColor();
    image.filters.push(removeWhiteFilter);
    image.applyFilters();
  }

  static processEvent = {
    select: true,
    added: true,
    moving: true,
  };

  static readOnly = false;
  static detached = false;

  static knownLength? = { value: 0, uom: { isMetric: false } } as CalibrationKnownLength;

  static industry: string;

  static manualAlignStep: ManualAlignStep = null;

  static nextLinkedView: any = null;
  static activeSelectionGroupId: string;

  static stickyNoteText: string;

  // TODO convert these to use the decorations class
  // TEMPORARY until ts refactor is complete.
  static line1Text = new fabric.Text('', {
    fontSize: 14,
    fontStyle: 'bold' as any,
    padding: 5,
    backgroundColor: '#ffffff',
    selectable: false,
  });

  static polygonAreaText = new fabric.Text('', {
    fontSize: 16,
    fontStyle: 'bold' as any,
    padding: 6,
    backgroundColor: '#ffffff',
    selectable: false,
  });

  static polygonLengthText = new fabric.Text('', {
    fontSize: 16,
    fontStyle: 'bold' as any,
    padding: 6,
    backgroundColor: '#ffffff',
    selectable: false,
  });

  static circleLengthText = new fabric.Text('', {
    fontSize: 16,
    fontStyle: 'bold' as any,
    padding: 6,
    backgroundColor: '#ffffff',
    selectable: false,
  });
  static circleAreaText = new fabric.Text('', {
    fontSize: 16,
    fontStyle: 'bold' as any,
    padding: 6,
    backgroundColor: '#ffffff',
    selectable: false,
  });

  static rectangleLengthText = new fabric.Text('', {
    fontSize: 16,
    fontStyle: 'bold' as any,
    padding: 6,
    backgroundColor: '#ffffff',
    selectable: false,
  });
  static rectangleAreaText = new fabric.Text('', {
    fontSize: 16,
    fontStyle: 'bold' as any,
    padding: 6,
    backgroundColor: '#ffffff',
    selectable: false,
  });
}
