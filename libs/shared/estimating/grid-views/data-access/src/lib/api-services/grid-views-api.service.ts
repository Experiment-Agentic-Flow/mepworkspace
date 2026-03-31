import { Injectable, Signal } from '@angular/core';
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
  readonly isGridViewUpdated$: Observable<boolean>;
  readonly isGridViewUpdated = this.gridViewsFacade.isGridViewUpdated;
  readonly selectedView$: Observable<View>;
  readonly selectedView = this.gridViewsFacade.selectedView;
  readonly isGridEdited = this.gridViewsFacade.isGridEdited;

  public constructor(private readonly gridViewsFacade: GridViewsFacade) {
    this.isApplicationSettingsGroupExists$ = this.gridViewsFacade.isApplicationSettingsGroupExists$;
    this.isGridViewUpdated$ = this.gridViewsFacade.isGridViewUpdated$;
    this.selectedView$ = this.gridViewsFacade.selectedView$;   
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
    this.gridViewsFacade.setGridEdited(isGridEdited);
  }
}
