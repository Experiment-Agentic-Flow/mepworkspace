import { Injectable, Signal, inject } from '@angular/core';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Observable } from 'rxjs';
import { GridViewsApi } from '@hcworkspace/shared/estimating/grid-views/api';
import { GridViewsFacade } from '../+state/grid-views.facade';

@Injectable({ providedIn: 'root' })
export class GridViewsApiService extends GridViewsApi {
  private readonly facade = inject(GridViewsFacade);
  readonly isGridEdited = this.facade.isGridEdited;

  setDefaultView(defaultView: View, gridId?: string): void {
    this.facade.setDefaultView(defaultView, gridId);
  }

  isApplicationSettingsGroupExists$(gridId?: string): Observable<boolean | undefined> {
    return this.facade.isApplicationSettingsGroupExists$(gridId);
  }

  isGridViewUpdated$(gridId?: string): Observable<boolean> {
    return this.facade.isGridViewUpdated$(gridId);
  }

  isGridViewUpdated(gridId?: string): Signal<boolean> {
    return this.facade.isGridViewUpdatedSignal(gridId);
  }

  selectedView$(gridId?: string): Observable<View | undefined> {
    return this.facade.selectedView$(gridId);
  }

  selectedView(gridId?: string): Signal<View | undefined> {
    return this.facade.selectedViewSignal(gridId);
  }

  views$(gridId?: string): Observable<View[]> {
    return this.facade.views$(gridId);
  }

  getAllGridViews(gridId?: string): void {
    this.facade.getAllGridViews(gridId);
  }

  saveGridView(view: View, gridId?: string): void {
    this.facade.saveGridView(view, gridId);
  }

  getGridViewById(id: string, gridId?: string): void {
    this.facade.getGridViewById(id, gridId);
  }

  updateGridView(id: string, propertyPath: string, value: any, gridId?: string): void {
    this.facade.updateGridView(id, propertyPath, value, gridId);
  }

  deleteGridView(id: string, gridId?: string): void {
    this.facade.deleteGridView(id, gridId);
  }

  setSelectedView(view: View, gridId?: string): void {
    this.facade.setSelectedView(view, gridId);
  }

  checkApplicationSettingsGroupExists(gridId?: string): void {
    this.facade.checkApplicationSettingsGroupExists(gridId);
  }

  setIsGridUpdated(isUpdated: boolean, gridId?: string): void {
    this.facade.setIsGridUpdated(isUpdated, gridId);
  }

  loadSelectedViewGridConfig(gridId?: string): Promise<any> {
    return this.facade.loadSelectedViewGridConfig(gridId);
  }

  setGridEdited(edited: boolean): void {
    this.facade.setGridEdited(edited);
  }

  updateGridViewSuccessEvent$(gridId?: string): Observable<View> {
    return this.facade.updateGridViewSuccessEvent$(gridId);
  }
}
