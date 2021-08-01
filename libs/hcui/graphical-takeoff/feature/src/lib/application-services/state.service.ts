import { Drawing, Scale } from '@hcworkspace/shared/drawings/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import DataSource from 'devextreme/data/data_source';
import { Observable } from 'rxjs';
import {
  CanvasCommand,
  ContentProvider,
  EstimateLineItem,
  WbsNode,
  EstimateLineItemCreationConfig,
  ContentItemSize,
} from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';

export abstract class StateService {
  abstract accessToken$: Observable<string>;
  abstract activeDrawingScale$: Observable<Scale>;
  abstract activeCommand$: Observable<CanvasCommand>;
  abstract allDrawings$: Observable<Drawing[]>;
  abstract allScales$: Observable<Scale[]>;
  abstract annotationGroups$: Observable<AnnotationGroup[]>;
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract favoritesContentProviders$: Observable<ContentProvider[]>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract convertingDrawings$: Observable<Drawing[]>;
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract currentDrawingScale$: Observable<Scale>;
  abstract currentLineItemQuantity$: Observable<number>;
  abstract currencySymbol$: Observable<string>;
  abstract drawingsConvertURI: string;
  abstract estimateIndustry$: Observable<any>;
  abstract featureFavoriteListMgmt$: Observable<boolean>;
  abstract featureNewApplicationNavigation$: Observable<boolean>;
  abstract isAddTakeoffItemSliderOpened$: Observable<boolean>;
  abstract isCanvasRefreshEnabled$: Observable<boolean>;
  abstract isCustomItemSpinnerVisible$: Observable<any>;
  abstract isCustomItemSubmitted$: Observable<any>;
  abstract isLineItemCreated$: Observable<any>;
  abstract isLineItemError$: Observable<any>;
  abstract isEUContent$: Observable<boolean>;
  abstract isBaseManageWbsEnabled$: Observable<boolean>;
  abstract isManageWbsSliderOpened$: Observable<boolean>;
  abstract isSwissRegion$: Observable<boolean>;
  abstract selectedDrawing$: any;
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedLineItem$: Observable<EstimateLineItem>;
  abstract userId$: Observable<string>;
  abstract featureWBS$: Observable<boolean>;
  abstract customerWbsNodes$: Observable<WbsNode[]>;
  abstract lastUsedNode$: Observable<WbsNode>;
  abstract featureServerSideCalculations$: Observable<boolean>;
  abstract lcFeatures$: Observable<boolean>;
  abstract sizes$: Observable<string[]>;
  abstract isLineItemDescriptionUniqueError$: Observable<boolean>;
  abstract isCustomizeAssemblyEnabled$: Observable<boolean>;
  abstract isAssemblyDescriptionUniqueError$: Observable<boolean>;

  abstract addCanvasCommand(command: CanvasCommand);
  abstract addEstimateItem(estimateLineItem: EstimateLineItem, node: WbsNode);
  abstract cancelCurrentTakeoff();
  abstract canDeleteDrawing(id: string): Observable<boolean>;
  abstract clearCanvasCommand(id: string);
  abstract clearSession();
  abstract convertDrawing(convertId: string, filename: string, estimateId, userId: string);
  abstract createAnnotationGroup(payload: any);
  abstract createEstimateLineItem(estimateLineItemCreationConfig: EstimateLineItemCreationConfig);
  abstract deleteAnnotationGroupById(id: string);
  abstract deleteDrawing(drawingId: string);
  abstract editDrawingScale(drawingId: string, newScale: Scale, oldScaleId: string);
  abstract estimateItemServiceGetConfiguration(datasource: DataSource, requestOptions: RequestOptions);
  abstract loadAllScales();
  abstract loadAnnotationsForDrawing(drawingId: string);
  abstract reloadAuditTrail();
  abstract resetCurrentTakeoff();
  abstract clearSelectedLineItem();
  abstract saveCalibratedDrawingScale(calibratedScale: Scale);
  abstract saveNonTakeoffAnnotations(annotationGroup: AnnotationGroup);
  abstract selectDrawing(drawing: any): any;
  abstract selectDrawingScale(scaleId: string);
  abstract setSelectedLineItem(lineItem: EstimateLineItem);
  abstract setScale(scale, activeDrawing): void;
  abstract toggleAddTakeoffItemSlider(value: boolean);
  abstract toggleCanvasRefresh(isCanvasRefreshEnabled: boolean);
  abstract updateCurrentAnnotationGroup(partialGroup: Partial<AnnotationGroup>);
  abstract updateCustomItemSpinnerSource(showSpinner: boolean);
  abstract updateCustomItemSubmittedSource(shouldClearForm: boolean);
  abstract updateSelectedLineItemMeasureType(measureType: string);
  abstract updateSelectedLineItemDescription(description: string);
  abstract updateSelectedLineItemQuantity(quantity: number);
  abstract toggleManageWbsSlider(isOpened: boolean);
  abstract setSelectedLineItemSize(sizeId: string);
  abstract setIsLineItemDescriptionUniqueError(isExists: boolean);
  abstract setIsAssemblyDescriptionUniqueError(isExists: boolean);
  abstract updateAssemblyItem(assemblyItem: EstimateLineItem);
  abstract deleteAssemblyItem(assemblyItem: EstimateLineItem);
}
