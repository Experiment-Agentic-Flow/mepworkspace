import { Observable } from "rxjs";

import { DrawingImage } from "@hcworkspace/shared/estimating/auto-rename/model";

export abstract class StateService {
  abstract drawingImages$: Observable<DrawingImage[]>;
}
