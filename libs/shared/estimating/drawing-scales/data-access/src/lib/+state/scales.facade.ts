import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ScalesPartialState } from './scales.reducer';
import * as ScalesActions from './scales.actions';
import { scalesQuery } from './scales.selectors';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';

@Injectable()
export class ScalesFacade {
  scales$ = this.store.select(scalesQuery.getScales);
  isScalesLoaded$ = this.store.select(scalesQuery.isScalesLoaded);
  isSavingScale$ = this.store.select(scalesQuery.isSavingScale);
  isPopupVisible$ = this.store.select(scalesQuery.isPopupVisible);
  getSelectedScaleId$ = this.store.select(scalesQuery.getSelectedScaleId);
  disableDeleteScale$ = this.store.select(scalesQuery.disableDeleteScale);
  scaleCreated$ = this.store.select(scalesQuery.createdScale);

  constructor(private store: Store<ScalesPartialState>) {}
  loadScales = () => this.store.dispatch(ScalesActions.loadScales());
  openCreateScaleDialog = () => this.store.dispatch(ScalesActions.openCreateScaleDialog());
  cancelScaleDialog = () => this.store.dispatch(ScalesActions.cancelCreateScaleDialog());
  createScale = (scale: Scale) => this.store.dispatch(ScalesActions.createScale({ payload: scale }));
  setSelectedScale = (scaleId: string) => this.store.dispatch(ScalesActions.setSelectedScale({ scaleId }));
  clearSelectedScale = () => this.store.dispatch(ScalesActions.clearSelectedScale());
  deleteScale = () => this.store.dispatch(ScalesActions.deleteScale());
}
