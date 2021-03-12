import { Drawing, Scale } from '@hcworkspace/hcui/drawings/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/data-access';
import { Observable } from "rxjs";
import { AuditTrailRecord, CanvasCommand, ContentProvider, TakeoffViewModel, CanvasObject, RunIncludes, EstimateLineItem, RequestOptions } from "@hcworkspace/data-models/estimate-models";
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import DataSource from 'devextreme/data/data_source';

export abstract class StateService {
  abstract accessToken$: Observable<string>;
  abstract activeDrawingScale$: Observable<Scale>;
  abstract activeCommand$: Observable<CanvasCommand>;
  abstract allDrawings$: Observable<Drawing[]>;
  abstract allScales$: Observable<Scale[]>;
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract convertingDrawings$: Observable<Drawing[]>;
  abstract drawingAnnotations$: Observable<any>
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract currentLineItemQuantity$: Observable<number>;
  abstract currencySymbol$: Observable<string>;
  abstract drawingsConvertURI: string;
  abstract isAddTakeoffItemSliderOpened$ : Observable<boolean>;
  abstract selectedDrawing$: any;
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedEstimateLineItem$:  Observable<EstimateLineItem>;// = this.estimateTakeoffFacade.getSelectedEstimateLineItem$;
  abstract selectedAssemblyItems$:  Observable<EstimateLineItem[]>;
  abstract userId$: Observable<string>;
  abstract reloadAuditTrailRequired$: Observable<boolean>;

  abstract addCanvasCommand(command: CanvasCommand);
  abstract cancelCurrentTakeoff();
  abstract canDeleteDrawing(id: string): Observable<boolean>;
  abstract clearCanvasCommand(id: string);
  abstract clearSession();
  abstract convertDrawing(convertId: string, filename: string, estimateId, userId: string);
  abstract commitTakeoff(): Observable<any>;
  abstract createAnnotationGroup(payload: any);
  abstract createEstimateLineItem(itemId: string, estimateId: string, contentProvider: ContentProvider);
  abstract deleteTakeoff(estimateLineItemId: string);
  abstract deleteDrawing(drawingId: string);
  abstract editDrawingScale(drawingId: string, newScale: Scale, oldScaleId: string);
  abstract getDefaultUserSettings(userId: string);
  abstract loadAllScales();
  abstract loadAnnotationsForDrawing(drawingId: string);
  abstract loadItems(datasource: DataSource, accessToken: string, requestOptions: RequestOptions);
  abstract reloadAuditTrail();
  abstract resetCurrentTakeoff();
  abstract resetSelectedEstimateLineItem();
  abstract saveCalibratedDrawingScale(calibratedScale: Scale);
  abstract selectDrawing(drawing: any): any;
  abstract selectDrawingScale(scaleId: string);
  abstract setScale(scale, activeDrawing): void;
  abstract toggleAddTakeoffItemSlider(value: boolean);
  abstract updateCurrentAnnotationGroup(shapes: CanvasObject[]);
  abstract updateSelectedEstimateLineItemMeasureType(measureType: string);
}
