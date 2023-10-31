import { Injectable } from '@angular/core';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyAction from './assembly.actions';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import * as AssemblyTakeoffQuery from '../assembly-takeoff.selectors';

@Injectable()
export class AssemblyFacade {
    assemblyCount$: Observable<number>;
    assemblyLength$: Observable<number>;
    assemblyType$: Observable<AssemblyType>;
    assemblyCatalog$: Observable<string>;
    assemblyIsLinked$: Observable<boolean>;

  constructor(private store: Store<any>) {
    this.assemblyCount$ = this.store.select(AssemblyTakeoffQuery.getAssemblyCount);
    this.assemblyLength$ = this.store.select(AssemblyTakeoffQuery.getAssemblyLength);
    this.assemblyType$ = this.store.select(AssemblyTakeoffQuery.getAssemblyType);
    this.assemblyCatalog$ = this.store.select(AssemblyTakeoffQuery.getAssemblyCatalog);
    this.assemblyIsLinked$ = this.store.select(AssemblyTakeoffQuery.getAssemblyIsLinked);
  }

  assemblySelectedForTakeoff(catalog: string, itemId: string) {
    this.store.dispatch(AssemblyAction.assemblySelected({ catalog, itemId }));
  }
  
  countChanged(count: number) {
    this.store.dispatch(AssemblyAction.assemblyCountChanged({ count: count }));
  }

  lengthChanged(length: number) {
    this.store.dispatch(AssemblyAction.assemblyLengthChanged({ length: length }));
  }

  takeoffCommitted() {
    this.store.dispatch(AssemblyAction.takeoffCommitted());
  }
}