import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { AnnotationsPartialState } from "./annotations.reducer";
import * as AnnotationActions from './annotations.actions';
import { annotationsQuery } from "./annotations.selectors";


@Injectable()
export class AnnotationsFacade {

  annotationsTemplate$ = this.store.select(annotationsQuery.getAnnotationsTemplate);

  constructor(private store: Store<AnnotationsPartialState>) { }

  loadAnnotationsTemplate() {
    this.store.dispatch(AnnotationActions.loadAnnotationsTemplate());
  }

  
}
