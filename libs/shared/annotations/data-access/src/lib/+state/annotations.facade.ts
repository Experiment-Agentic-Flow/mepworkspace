import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { AnnotationsPartialState } from "./annotations.reducer";
import * as AnnotationActions from './annotations.actions';
import { annotationsQuery } from "./annotations.selectors";


@Injectable()
export class AnnotationsFacade {
  //annotationGroups$ = this.store.select(annotationQuery.getAnnotationGroups);
  annotationsTemplate$ = this.store.select(annotationsQuery.getAnnotationsTemplate);


  constructor(private store: Store<AnnotationsPartialState>) { }

  // loadAnnotations(estimateId, drawingId) {
  //   this.store.dispatch(AnnotationActions.loadAnnotations(estimateId,drawingId));
  // }

  loadAnnotationsTemplate() {
    this.store.dispatch(AnnotationActions.loadAnnotationsTemplate());
  }

  
}
