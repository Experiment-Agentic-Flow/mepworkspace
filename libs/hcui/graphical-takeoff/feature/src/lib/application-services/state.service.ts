import { Drawing, Scale } from '@hcworkspace/hcui/drawings/data-access';
import { RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/data-access';
import DataSource from 'devextreme/data/data_source';
import { Observable } from "rxjs";
import { CanvasCommand, ContentProvider, CanvasObject, EstimateLineItem, WbsNode } from "@hcworkspace/data-models/estimate-models";
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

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
  abstract currentDrawingScale$: Observable<Scale>;
  abstract currentLineItemQuantity$: Observable<number>;
  abstract currencySymbol$: Observable<string>;
  abstract drawingsConvertURI: string;
  abstract isAddTakeoffItemSliderOpened$ : Observable<boolean>;
  abstract selectedDrawing$: any;
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedEstimateLineItem$:  Observable<EstimateLineItem>;// = this.estimateTakeoffFacade.getSelectedEstimateLineItem$;
  abstract userId$: Observable<string>;
  abstract featureWBS$: Observable<boolean>;
  abstract customerWbsNodes$: Observable<WbsNode[]>;
  /*****************************/
  abstract isEstimateItemCreated$: Observable<any>;
  abstract isEstimateItemError$: Observable<any>;
  abstract isCustomItemSubmitted$: Observable<any>;
  abstract isCustomItemSpinnerVisible$: Observable<any>;
  abstract updateCustomItemSubmittedSource(shouldClearForm: boolean);
  abstract updateCustomItemSpinnerSource(showSpinner: boolean);
  abstract addEstimateItem(estimateLineItem: EstimateLineItem, node: WbsNode);
  abstract estimateItemServiceLoadItems(datasource: DataSource, accessToken: string, requestOptions: RequestOptions);
  /*****************************/
  abstract addCanvasCommand(command: CanvasCommand);
  abstract cancelCurrentTakeoff();
  abstract canDeleteDrawing(id: string): Observable<boolean>;
  abstract clearCanvasCommand(id: string);
  abstract clearSession();
  abstract convertDrawing(convertId: string, filename: string, estimateId, userId: string);
  abstract commitTakeoff(): Observable<any>;
  abstract createAnnotationGroup(payload: any);
  abstract createEstimateLineItem(itemId: string, estimateId: string, contentProvider: ContentProvider, drawingId?: string);
  abstract deleteTakeoff(estimateLineItemId: string, itemDescription: string): Observable<any>;
  abstract deleteDrawing(drawingId: string);
  abstract editDrawingScale(drawingId: string, newScale: Scale, oldScaleId: string);
  abstract getDefaultUserSettings(userId: string);
  abstract loadAllScales();
  abstract loadAnnotationsForDrawing(drawingId: string);
  abstract reloadAuditTrail();
  abstract resetCurrentTakeoff();
  abstract resetSelectedEstimateLineItem();
  abstract saveCalibratedDrawingScale(calibratedScale: Scale);
  abstract selectDrawing(drawing: any): any;
  abstract selectDrawingScale(scaleId: string);
  abstract setSelectedEstimateLineItem(lineItem: EstimateLineItem);
  abstract setScale(scale, activeDrawing): void;
  abstract toggleAddTakeoffItemSlider(value: boolean);
  abstract updateAnnotationsAndEstimateItemsForScaleChange(drawingId: string, scaleMultiplierRatio: number);
  abstract updateCurrentAnnotationGroup(shapes: CanvasObject[]);
  abstract updateSelectedEstimateLineItemMeasureType(measureType: string);
}
