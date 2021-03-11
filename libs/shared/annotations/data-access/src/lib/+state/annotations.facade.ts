import { Injectable } from "@angular/core";
import { CanvasObject } from '@hcworkspace/data-models/estimate-models';
import { Store } from "@ngrx/store";
import { AnnotationsPartialState } from "./annotations.reducer";
import * as AnnotationActions from './annotations.actions';
import { annotationsQuery } from "./annotations.selectors";


@Injectable()
export class AnnotationsFacade {

  annotationsTemplate$ = this.store.select(annotationsQuery.getAnnotationsTemplate);
  currentLineItemQuantity$ = this.store.select(annotationsQuery.getCurrentLineItemQuantity);
  currentAnnotation$ = this.store.select(annotationsQuery.getCurrentAnnotationGroup);
  flattenedAnnotations$ = this.store.select(annotationsQuery.getFlattenedAnnotations);
  estimateLineItemToDelete$ = this.store.select(annotationsQuery.getEstimateLineItemToDelete);

  constructor(private store: Store<AnnotationsPartialState>) { }

  loadAnnotationsTemplate() {
    this.store.dispatch(AnnotationActions.loadAnnotationsTemplate());
  }

  createAnnotationGroup(payload: any){
    this.store.dispatch(AnnotationActions.createAnnotationGroup(payload));
  }

  updateCurrentAnnotationGroup(shapes: CanvasObject[]){
    this.store.dispatch(AnnotationActions.updateCurrentAnnotationGroup(shapes));
  }

  cancelTakeoff() {
    this.store.dispatch(AnnotationActions.cancelTakeoff())
  }

  persistAnnotation(annotation) {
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

  setDeleteEstimateLineItemComplete(){
    this.store.dispatch(AnnotationActions.deleteEstimateLineItemComplete());
  }

}
