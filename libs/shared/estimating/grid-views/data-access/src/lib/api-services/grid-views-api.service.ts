import { Injectable } from '@angular/core';
import { GridViewsApi } from '@hcworkspace/shared/estimating/grid-views/api';
import { GridViewsFacade } from '../+state/grid-views.facade';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';

@Injectable({
  providedIn: 'root',
})
export class GridViewsApiService implements GridViewsApi {
  readonly isApplicationSettingsGroupExists$ = this.gridViewsFacade.isApplicationSettingsGroupExists$;
  readonly isGridViewUpdated$ = this.gridViewsFacade.isGridViewUpdated$;
  readonly isGridViewUpdated = this.gridViewsFacade.isGridViewUpdated;
  readonly selectedView$ = this.gridViewsFacade.selectedView$;
  readonly selectedView = this.gridViewsFacade.selectedView;
  readonly isGridEdited = this.gridViewsFacade.isGridEdited;
  readonly updateGridViewSuccessEvent$ = this.gridViewsFacade.updateGridViewSuccessEvent$;

  public constructor(private readonly gridViewsFacade: GridViewsFacade) {}

  public setDefaultView(defaultView: View) {
    this.gridViewsFacade.setDefaultView(defaultView);
  }

  public getAllGridViews() {
    this.gridViewsFacade.getAllGridViews();
  }

  saveGridView(view: View) {
    this.gridViewsFacade.saveGridView(view);
  }

  updateGridView(id: string, propertyPath: string, value: any) {
    this.gridViewsFacade.updateGridView(id, propertyPath, value);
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
