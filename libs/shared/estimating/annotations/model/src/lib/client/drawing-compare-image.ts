import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { fabric } from 'fabric';

export class ImageConfig {
  url?: string;
  color?: string;
  transformMatrix?: TransformMatrix;
  options = new ImageOptions();
  image?: fabric.Image;

  constructor(top: number, left: number, url: string, transformMatrix: TransformMatrix) {
    this.transformMatrix = transformMatrix;
    this.url = url;
    this.options.top = top;
    this.options.left = left;
  }
}

export class ImageOptions {
  opacity: number;
  top: number;
  left: number;
  originX = 'center';
  originY = 'center';
  name: ImageName;
  angle: number;
  globalCompositeOperation = 'multiply';
  backgroundColor?: string;
}

export enum ImageName {
  revised = 'revised',
  original = 'original',
  revisedNoTransformations = 'revisedNoTransformations',
}

export class OriginalImageConfig extends ImageConfig {
  color = '#A10000';

  constructor(top: number, left: number, url: string, transformMatrix: TransformMatrix, rotation: number, backgroundColor?: string) {
    super(top, left, url, transformMatrix);
    this.options.name = ImageName.original;
    this.options.opacity = 1;
    this.options.backgroundColor = backgroundColor;

    if (rotation !== 0) {
      this.options.angle = rotation;
    }
  }
}

export class RevisedImageConfig extends ImageConfig {
  color = '#012394';

  constructor(top: number, left: number, url: string, transformMatrix: TransformMatrix) {
    super(top, left, url, transformMatrix);
    this.options.name = ImageName.revised;
    this.options.opacity = 1;
  }
}
