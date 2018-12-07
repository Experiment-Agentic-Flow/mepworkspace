import { DrawingsConfig } from "@hcworkspace/drawings";
import { environment } from "../../environments/environment";

export const drawingsConfig: DrawingsConfig = {
    production : environment.production,
    drawingsURI: environment.drawingsURI,
    drawingScalesURI: environment.drawingScalesURI
  }
