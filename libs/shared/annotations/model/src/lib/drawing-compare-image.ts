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
  originX: string;
  originY: string;
  name: ImageNames;
}

export enum ImageNames {
  revised = 'revised',
  original = 'original' 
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