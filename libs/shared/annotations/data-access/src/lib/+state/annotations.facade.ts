import { Injectable } from "@angular/core";
import { CanvasCommand, Scale } from '@hcworkspace/data-models/estimate-models';
import { Store } from "@ngrx/store";
import { AnnotationsPartialState } from "./annotations.reducer";
import * as AnnotationActions from './annotations.actions';
import { annotationsQuery } from "./annotations.selectors";
import { AnnotationGroup, AnnotationGroupSaveObject, Annotation } from '@hcworkspace/shared/annotations/model';
import { Guid } from "guid-typescript";

@Injectable()
export class AnnotationsFacade {

  annotationGroups$ = this.store.select(annotationsQuery.getAnnotationGroups);
  annotationsTemplate$ = this.store.select(annotationsQuery.getAnnotationsTemplate);
  currentLineItemQuantity$ = this.store.select(annotationsQuery.getCurrentLineItemQuantity);
  currentAnnotation$ = this.store.select(annotationsQuery.getCurrentAnnotationGroup);
  isAnnotationGroupUpdated$ = this.store.select(annotationsQuery.getIsAnnotationGroupUpdated);
  isAnnotationGroupDeleted$ = this.store.select(annotationsQuery.getIsAnnotationGroupDeleted);
  isAnnotationGroupError$ = this.store.select(annotationsQuery.getIsAnnotationGroupError);
  isCanvasRefreshEnabled$ = this.store.select(annotationsQuery.getIsCanvasRefreshEnabled);
  activeCanvasCommand$ = this.store.select(annotationsQuery.getActiveCanvasCommand);
  takeoffActive$ = this.store.select(annotationsQuery.getIsTakeoffActive);
  isAnnotationScaleUpdated$ = this.store.select(annotationsQuery.getIsAnnotationScaleUpdated);
  annotationType$ = this.store.select(annotationsQuery.getAnnotationType);
  annotationLength$ = this.store.select(annotationsQuery.getAnnotationLength);
  annotationCount$ = this.store.select(annotationsQuery.getAnnotationCount);
  selectedAnnotationSegmentsCount$ = this.store.select(annotationsQuery.getSelectedAnnotationSegmentsCount);
  selectedAnnotationGroup$ = this.store.select(annotationsQuery.getSelectedAnnotationGroup);
  selectedAnnotationStyleId$ = this.store.select(annotationsQuery.getSelectedAnnotationStyleId);
  selectedAnnotationLayerId$ = this.store.select(annotationsQuery.getSelectedAnnotationLayerId);
  selectedAnnotationId$ = this.store.select(annotationsQuery.getSelectedAnnotationId);
  selectedAnnotationIds$ = this.store.select(annotationsQuery.getSelectedAnnotationIds);
  selectedAnnotations$ = this.store.select(annotationsQuery.getSelectedCountAnnotations);
  countedValueByAnnotationId$ = this.store.select(annotationsQuery.getCountedValueByAnnotationId);
  selectedConnectedLineCircleAnnotation$ = this.store.select(annotationsQuery.getSelectedConnectedLineCircleAnnotation);
  selectedAnnotationHasAdderOrElevation$ = this.store.select(annotationsQuery.getSelectedAnnotationHasAdderOrElevation);
  selectedAnnotationAdderElevationValue$ = this.store.select(annotationsQuery.getSelectedAnnotationAdderElevationValue);
  selectedCircleAnnotations$ = this.store.select(annotationsQuery.getSelectedCircleAnnotations);

  constructor(private store: Store<AnnotationsPartialState>) { }

  loadAnnotationsTemplate() {
    this.store.dispatch(AnnotationActions.loadAnnotationsTemplate());
  }

  createAnnotationGroup(payload: any) {
    if (payload) {
      const groupId = Guid.create().toString();
      payload.id = groupId;
    }
    this.store.dispatch(AnnotationActions.createAnnotationGroup(payload));
  }

  updateCurrentAnnotationGroup(partialGroup: Partial<AnnotationGroup>) {
    this.store.dispatch(AnnotationActions.updateCurrentAnnotationGroup(partialGroup));
  }

  updateAnnotationGroup(annotationGroup: AnnotationGroup) {
    this.store.dispatch(AnnotationActions.updateAnnotationGroup(annotationGroup));
  }

  cancelTakeoff() {
    this.store.dispatch(AnnotationActions.cancelTakeoff())
  }

  persistAnnotation(annotation: AnnotationGroup) {
    this.store.dispatch(AnnotationActions.saveAnnotationGroupSuccess(annotation));
  }

  resetCurrentTakeoff() {
    this.store.dispatch(AnnotationActions.resetCurrentTakeoff());
  }

  loadAnnotationsForDrawing(drawingId: string) {
    this.store.dispatch(AnnotationActions.loadDrawingAnnotations(drawingId));
  }

  deleteAnnotationGroupByEstimateLineItemId(estimateLineItemId: string) {
    this.store.dispatch(AnnotationActions.deleteAnnotationGroupByEstimateLineItemId(estimateLineItemId));
  }

  deleteAnnotationGroupById(id: string) {
    this.store.dispatch(AnnotationActions.deleteAnnotationGroupById(id));
  }


  saveNonTakeoffAnnotations(annotationGroup: AnnotationGroup) {
    this.store.dispatch(AnnotationActions.saveNonTakeoffAnnotations(annotationGroup))
  }

  saveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.store.dispatch(AnnotationActions.saveAnnotationGroups(annotationGroups))
  }

  toggleCanvasRefresh(isCanvasRefreshEnabled: boolean) {
    this.store.dispatch(AnnotationActions.toggleCanvasRefresh(isCanvasRefreshEnabled));
  }

  setActiveCanvasCommand(command: CanvasCommand) {
    this.store.dispatch(AnnotationActions.setActiveCanvasCommand(command));
  }

  clearActiveCanvasCommand() {
    this.store.dispatch(AnnotationActions.clearActiveCanvasCommand());
  }

  updateAnnotationsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.store.dispatch(AnnotationActions.updateAnnotationScale(drawingId, scaleMultiplierRatio));
  }

  setSelectedAnnotationGroup(annotationGroupId: string) {
    this.store.dispatch(AnnotationActions.setSelectedAnnotation(annotationGroupId));
  }

  clearSelectedAnnotationGroup() {
    this.store.dispatch(AnnotationActions.clearSelectedAnnotation());
  }

  selectedAnnotationStyleChanged(styleId: string){
    this.store.dispatch(AnnotationActions.annotationStyleChanged(styleId));
  }

  setSelectedAnnotationIds(annotationIds: string[]){
    this.store.dispatch(AnnotationActions.setSelectedAnnotationIds(annotationIds));
  }
 
  clearSelectedAnnotationIds(){
    this.store.dispatch(AnnotationActions.clearSelectedAnnotationIds());
  }

  includeInCount(counted: boolean){
    this.store.dispatch(AnnotationActions.includeInCount(counted));
  }

  selectedAnnotationNoteTextChanged(text: string) {
    this.store.dispatch(AnnotationActions.annotationNoteTextChanged(text));
  }

  selectedAnnotationPointTextChanged(pointText: string) {
    this.store.dispatch(AnnotationActions.annotationPointTextChanged(pointText));
  }
  selectedAnnotationWorkspaceLabelChanged(label: string) {
    this.store.dispatch(AnnotationActions.annotationWorkspaceLabelChanged(label));
  }

  selectedAnnotationWorkspaceDetailScaleChanged(detailScale: Scale) {
    this.store.dispatch(AnnotationActions.annotationWorkspaceDetailScaleChanged(detailScale));
  }

  selectedAnnotationLayerChanged(layerId: string){
    this.store.dispatch(AnnotationActions.annotationLayerChanged(layerId));
  }

  setSelectedCountAnnotations(annotations: Annotation[]){
    this.store.dispatch(AnnotationActions.setSelectedCountAnnotations(annotations));
  }

  clearSelectedCountAnnotations(){
    this.store.dispatch(AnnotationActions.clearSelectedCountAnnotations());
  }

  selectedAnnotationAdderElevationChanged(value: number, adderOrElevation: string) {
    this.store.dispatch(AnnotationActions.annotationAdderElevationValueChanged(value, adderOrElevation));
  }
}
