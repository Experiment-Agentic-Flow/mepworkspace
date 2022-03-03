import { environment } from "../../environments/environment";
import { AnnotationsConfig } from "@hcworkspace/shared/annotations/data-access";

export const annotationsConfig: AnnotationsConfig = {
  annotationsURI: environment.annotationsURI,
  drawingCompareSettings: environment.drawingCompareSettings
}
