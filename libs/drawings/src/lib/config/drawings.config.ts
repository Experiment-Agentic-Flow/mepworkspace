import { Injectable } from "@angular/core";

@Injectable()
export class DrawingsConfig {
  production: boolean;
  drawingsURI: string;
  drawingsConvertURI: string;
  drawingsConvertURI1: string;
  getSelectedEstimateId: (state:any) => string;
  drawingScalesURI: string; //temp till we find a home for scales
}
