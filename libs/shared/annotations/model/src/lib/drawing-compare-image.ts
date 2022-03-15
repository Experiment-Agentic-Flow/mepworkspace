import { TransformMatrix } from "@hcworkspace/shared/drawings/data-access";
import { fabric } from "fabric";

export class ImageConfig {
  url?: string;
  color?: string;
  transformMatrix?: TransformMatrix;
  options: ImageOptions;
  image?: fabric.Image;
}

export class ImageOptions {
  opacity: number;
  top: number;
  left: number;
  originX = 'center';
  originY = 'center';
  name: ImageName;
  angle: number;
}

export enum ImageName {
  revised = 'revised',
  original = 'original',
  revisedNoTransformations = 'revisedNoTransformations'
}


export class OriginalImageConfig implements ImageConfig {
  url?: string;
  color = '#A10000';
  options = new ImageOptions();

  constructor(top: number, left: number, url: string, rotation: number) {
    this.url = url;
    this.options.top = top;
    this.options.left = left;
    this.options.name = ImageName.original;
    this.options.opacity = 1;
    this.options.angle = rotation;
  }
}

export class RevisedImageConfig implements ImageConfig {
  url?: string;
  color = '#012394';
  transformMatrix?: TransformMatrix;
  options = new ImageOptions();

  constructor(top: number, left: number, url: string, transformMatrix: TransformMatrix) {
    this.transformMatrix = transformMatrix;
    this.url = url;
    this.options.top = top;
    this.options.left = left;
    this.options.name = ImageName.revised;
    this.options.opacity = 0.65;
  }
}