import { Drawing, Scale } from "@hcworkspace/shared/drawings/data-access";
import { Observable } from "rxjs";
import { AnnotationGroup, Annotation } from '@hcworkspace/shared/annotations/data-access';

import { CanvasCommand, ContentProvider, EstimateLineItem, EstimateLineItemCreationConfig } from "@hcworkspace/data-models/estimate-models";
export abstract class StateService {
    abstract lcFeatures$: Observable<boolean>;
    abstract allDrawings$: Observable<Drawing[]>;
    abstract allScales$: Observable<Scale[]>;
    abstract selectedDrawing$: any;
    abstract convertingDrawings$: Observable<Drawing[]>;
    abstract drawingsConvertURI: string;
    abstract accessToken$: Observable<string>;
    abstract selectedEstimateId$: Observable<string>;
    abstract userId$: Observable<string>;
    abstract activeDrawingScale$: Observable<Scale>;

    // abstract drawingAnnotations$: Observable<any>
    // abstract currentAnnotation$: Observable<AnnotationGroup>;
  
   // abstract selectedLineItem$: Observable<EstimateLineItem>;
    abstract activeCommand$: Observable<CanvasCommand>;
      abstract clearSession();
    abstract convertDrawing(convertId: string, filename: string, estimateId, userId: string);
    //abstract toggleCanvasRefresh(isCanvasRefreshEnabled: boolean);
    abstract canDeleteDrawing(id: string): Observable<boolean>;
    abstract deleteDrawing(drawingId: string);
    abstract selectDrawing(drawing: any): any;
    abstract createAnnotationGroup(payload: any);
    abstract addCanvasCommand(command: CanvasCommand);
    abstract loadAnnotationsForDrawing(drawingId: string);
    abstract loadAllScales();
   // abstract toggleAddTakeoffItemSlider(value: boolean);
    abstract setScale(scale, activeDrawing): void;
   // abstract createEstimateLineItem(estimateLineItemCreationConfig: EstimateLineItemCreationConfig);
    abstract toggleManageWbsSlider(isOpened: boolean);
}