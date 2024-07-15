import { Injectable } from "@angular/core";
import { ListManagementApi, ListManagementCommand } from '@hcworkspace/shared/list-management/api';
import { Store } from "@ngrx/store";
import { getCustomData } from "../+state/list-item/content-list-item.selectors";

@Injectable({
  providedIn: 'root',
})
export class ListManagementApiService implements ListManagementApi {
  customData$ = this.store.select(getCustomData);

  loadCustomData(topazIds: string[]): void {
    this.store.dispatch(ListManagementCommand.loadCustomData({ topazIds }));
  }

  constructor(private store: Store) { }
}
