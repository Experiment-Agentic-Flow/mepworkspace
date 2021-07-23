export interface Scales {
  id: number;
  name:string;
  screenLength:number;
  screenLengthUoM:string,
  drawingLength:number;
  drawingUoM:string;
  category?:string;
}

export interface Scale {
  name:string;
  screenLength:number;
  screenLengthUoM:string,
  drawingLength:number;
  drawingUoM:string;
}
