import { Injectable } from "@angular/core";
import { CanvasObject } from '@hcworkspace/data-models/estimate-models';
import { Store } from "@ngrx/store";
import { AnnotationsPartialState } from "./annotations.reducer";
import * as AnnotationActions from './annotations.actions';
import { annotationsQuery } from "./annotations.selectors";


@Injectable()
export class AnnotationsFacade {
  //annotationGroups$ = this.store.select(annotationQuery.getAnnotationGroups);
  annotationsTemplate$ = this.store.select(annotationsQuery.getAnnotationsTemplate);
  currentLineItemQuantity$ = this.store.select(annotationsQuery.getCurrentLineItemQuantity);

  constructor(private store: Store<AnnotationsPartialState>) { }

  // loadAnnotations(estimateId, drawingId) {
  //   this.store.dispatch(AnnotationActions.loadAnnotations(estimateId,drawingId));
  // }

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
}
