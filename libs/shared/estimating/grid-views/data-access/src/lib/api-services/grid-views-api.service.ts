import { Injectable, Signal, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { GridViewsApi } from '@hcworkspace/shared/estimating/grid-views/api';
import { GridViewsFacade } from '../+state/grid-views.facade';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';

@Injectable({
  providedIn: 'root',
})
export class GridViewsApiService implements GridViewsApi {
  viewSettingsGroupKey: string;
  isApplicationSettingsGroupExists$: Observable<boolean>;
  isGridViewUpdated$: Observable<boolean>;
  selectedView$: Observable<View>;

  private readonly _isGridEdited = signal<boolean>(false);
  readonly isGridEdited: Signal<boolean> = this._isGridEdited.asReadonly();
  readonly isGridEdited$: Observable<boolean>;

  public constructor(private readonly gridViewsFacade: GridViewsFacade) {
    this.isApplicationSettingsGroupExists$ = this.gridViewsFacade.isApplicationSettingsGroupExists$;
    this.isGridViewUpdated$ = this.gridViewsFacade.isGridViewUpdated$;
    this.selectedView$ = this.gridViewsFacade.selectedView$;
    this.isGridEdited$ = toObservable(this._isGridEdited);
  }

  public setDefaultView(defaultView: View) {
    this.gridViewsFacade.setDefaultView(defaultView);
  }

  public getAllMepGridViews() {
    this.gridViewsFacade.getAllMepGridViews(this.viewSettingsGroupKey);
  }

  saveMepGridView(view: View) {
    this.gridViewsFacade.saveMepGridView(view);
  }

  updateMepGridView(id: string, propertyPath: string, value: any) {
    this.gridViewsFacade.updateMepGridView(id, propertyPath, value);
  }

  setSelectedView(view: View) {
    this.gridViewsFacade.setSelectedView(view);
  }

  checkApplicationSettingsGroupExists() {
    this.gridViewsFacade.checkApplicationSettingsGroupExists();
  }

  setIsGridUpdated(isUpdated: boolean): void {
    this.gridViewsFacade.setIsGridUpdated(isUpdated);
  }

  loadSelectedViewGridConfig = (): Promise<any> => this.gridViewsFacade.loadSelectedViewGridConfig();

  setGridEdited(isGridEdited: boolean): void {
    this._isGridEdited.set(isGridEdited);
  }
}
