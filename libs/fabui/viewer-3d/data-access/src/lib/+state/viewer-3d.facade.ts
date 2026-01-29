import { Injectable } from '@angular/core';
import { BillOfMaterials } from '@hcworkspace/fabui/viewer3D/models';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as Viewer3DActions from './viewer-3d.actions';
import { viewer3dQuery }from './viewer-3d.selectors';

@Injectable({ providedIn: 'root' })
export class Viewer3DFacade {
  public readonly billOfMaterials$: Observable<BillOfMaterials[]>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<any>;

  constructor(
    private store: Store
  ) {
    this.billOfMaterials$ = this.store.pipe(select(viewer3dQuery.getBillOfMaterials));
    this.loading$ = this.store.pipe(select(viewer3dQuery.getLoading));
    this.error$ = this.store.pipe(select(viewer3dQuery.getError));
  }

  public getBillOfMaterials(): void {
    this.store.dispatch(Viewer3DActions.getBillOfMaterials() );
  }

}
