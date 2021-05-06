import { DrawingsDataAccessConfig } from "@hcworkspace/shared/drawings/data-access";
import { environment } from "../../environments/environment";

export const drawingsConfig: DrawingsDataAccessConfig = {
  production: environment.production,
  drawingsURI: environment.drawingsURI,
  drawingsConvertURI: environment.drawingConvertURI,
  drawingScalesURI: environment.drawingScalesURI
}
