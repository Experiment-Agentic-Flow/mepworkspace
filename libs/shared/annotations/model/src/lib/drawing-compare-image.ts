import { fabric } from "fabric";

export class ImageConfig {
  url?: string;
  color?: string;
  transformValues?: TransformValues;
  options: ImageOptions;
  image?: fabric.Image
}

export class ImageOptions {
  opacity: number;
  top: number;
  left: number;
  originX = 'center';
  originY = 'center';
  name: ImageName;
}

export enum ImageName {
  revised = 'revised',
  original = 'original',
  revisedNoTransformations = 'revisedNoTransformations'
}

// MDN matrix naming = [a,b,c,d,e,f]
// fabricjs matrix naming  = [a,b,c,d,tx,ty]
export class TransformValues {
  a: number;
  b: number;
  c: number;
  d: number;
  tx: number;
  ty: number;
}

export class OriginalImageConfig implements ImageConfig {
  url?: string;
  color = '#A10000';
  options = new ImageOptions();

  constructor(top: number, left: number, url: string) {
    this.url = url;
    this.options.top = top;
    this.options.left = left;
    this.options.name = ImageName.original;
    this.options.opacity = 1;
  }
}

export class RevisedImageConfig implements ImageConfig {
  url?: string;
  color = '#012394';
  transformValues?: TransformValues;
  options = new ImageOptions();

  constructor(top: number, left: number, url: string, transformValues: TransformValues) {
    this.transformValues = transformValues;
    this.url = url;
    this.options.top = top;
    this.options.left = left;
    this.options.name = ImageName.revised;
    this.options.opacity = 0.65;
  }
}