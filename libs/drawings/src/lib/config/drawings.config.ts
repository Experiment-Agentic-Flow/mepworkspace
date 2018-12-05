import { Injectable } from "@angular/core";

@Injectable()
export class DrawingsConfig {
  production: boolean;
  drawingsURI: string;
  getSelectedEstimateId: (state:any) => string;
}
