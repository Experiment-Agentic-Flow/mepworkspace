import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * Ngrx facade for LibraryTakeoff
 * @remarks Exposes actions and state that consumers of library-takeoff are interested in.
 */
@Injectable({ providedIn: 'root' })
export class LibraryTakeoffFacade {
  selectedSize$: Observable<string>;
  installationType$: Observable<string>;
  material$: Observable<string>;
  color$: Observable<string>;
  finish$: Observable<string>;
  
  constructor(private store: Store<any>) {
    this.selectedSize$ = this.store.select(LibraryTakeoffQuery.getLibraryTakeoffState).pipe(map((s) => s.itemSize));
    this.installationType$ = this.store.select(LibraryTakeoffQuery.getLibraryTakeoffState).pipe(map((s) => s.installationType));
    this.material$ = this.store.select(LibraryTakeoffQuery.getLibraryTakeoffState).pipe(map((s) => s.material));
    this.color$ = this.store.select(LibraryTakeoffQuery.getLibraryTakeoffState).pipe(map((s) => s.color));
    this.finish$ = this.store.select(LibraryTakeoffQuery.getLibraryTakeoffState).pipe(map((s) => s.finish));
  }

  takeoffLibraryContent(catalog: string, itemId: string) {
    this.store.dispatch(LibraryTakeoffAction.takeoffLibraryContent({ catalog, itemId }));
  }

  takeoffRecommendedLibraryContent(catalog: string, itemId: string, annotationGroup: AnnotationGroup) {
    this.store.dispatch(LibraryTakeoffAction.takeoffRecommendedLibraryContent({ catalog, itemId, annotationGroup }));
  }
}
