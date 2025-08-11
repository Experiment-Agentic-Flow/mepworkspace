import { Injectable } from '@angular/core';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffQuery from '../assembly-takeoff.selectors';
import * as AssemblyAction from './assembly.actions';

@Injectable()
export class AssemblyFacade {
  assemblyCount$: Observable<number>;
  assemblyLength$: Observable<number>;
  assemblyType$: Observable<AssemblyType>;
  assemblyCatalog$: Observable<string>;
  isAllAbsoluteAssembly$: Observable<boolean>;

  constructor(private store: Store<any>) {
    this.assemblyCount$ = this.store.select(AssemblyTakeoffQuery.getAssemblyCount);
    this.assemblyLength$ = this.store.select(AssemblyTakeoffQuery.getAssemblyLength);
    this.assemblyType$ = this.store.select(AssemblyTakeoffQuery.getAssemblyType);
    this.assemblyCatalog$ = this.store.select(AssemblyTakeoffQuery.getAssemblyCatalog);
    this.isAllAbsoluteAssembly$ = this.store.select(AssemblyTakeoffQuery.getIsAllAbsoluteAssembly);
  }

  assemblySelectedForTakeoff(
    catalog: string,
    itemId: string,
    assemblyName: string,
    assemblyCategory: AssemblyCategory
  ) {
    this.store.dispatch(AssemblyAction.assemblySelected({ catalog, itemId, assemblyName, assemblyCategory }));
  }

  countChanged(count: number) {
    this.store.dispatch(AssemblyAction.assemblyCountChanged({ count: count }));
  }

  lengthChanged(length: number) {
    this.store.dispatch(AssemblyAction.assemblyLengthChanged({ length: length }));
  }

  takeoffCommitted(annotationGroups?: AnnotationGroup[]) {
    this.store.dispatch(AssemblyAction.takeoffCommitted({ annotationGroups }));
  }

  takeoffEdited(drawingId: string) {
    this.store.dispatch(AssemblyAction.takeoffEdited({ drawingId }));
  }
}
