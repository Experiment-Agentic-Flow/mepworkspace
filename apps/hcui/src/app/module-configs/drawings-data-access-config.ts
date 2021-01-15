import { DrawingsDataAccessConfig } from "@hcworkspace/hcui/drawings/data-access";
import { environment } from "../../environments/environment";

export const drawingsConfig: DrawingsDataAccessConfig = {
  production: environment.production,
  drawingsURI: environment.drawingsURI,
  drawingsConvertURI: environment.drawingConvertURI,
  drawingsConvertServerlessURI: environment.drawingConvertServerlessURI,
  drawingScalesURI: environment.drawingScalesURI
}
