import { Drawing, Scale } from "@hcworkspace/shared/drawings/data-access";
import { Observable } from "rxjs";
import { AnnotationGroup, Annotation } from '@hcworkspace/shared/annotations/data-access';

export abstract class StateService {
    abstract lcFeatures$: Observable<boolean>;
    abstract allDrawings$: Observable<Drawing[]>;
    abstract allScales$: Observable<Scale[]>;
    abstract selectedDrawing$: any;
    abstract convertingDrawings$: Observable<Drawing[]>;
    abstract drawingsConvertURI: string;
    abstract accessToken$: Observable<string>;
    // abstract drawingAnnotations$: Observable<any>
    // abstract currentAnnotation$: Observable<AnnotationGroup>;
    abstract selectedEstimateId$: Observable<string>;
    abstract userId$: Observable<string>;

    abstract clearSession();
    abstract convertDrawing(convertId: string, filename: string, estimateId, userId: string);
    //abstract toggleCanvasRefresh(isCanvasRefreshEnabled: boolean);
    abstract canDeleteDrawing(id: string): Observable<boolean>;
    abstract deleteDrawing(drawingId: string);
    abstract selectDrawing(drawing: any): any;
}