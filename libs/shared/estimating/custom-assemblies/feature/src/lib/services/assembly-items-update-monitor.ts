import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export enum UPDATE_STATUS{
  none = 'none',
  updating = 'updating',
  updateSuccess = 'updateSuccess',
  updateFailure = 'updateFailure'
}

@Injectable({ providedIn: 'root' })
export class AssemblyItemsUpdateMonitor {
  private updateStatusAssemblyItemsGrid = new BehaviorSubject<string>(UPDATE_STATUS.none);
  updateStatusAssemblyItemsGrid$ = this.updateStatusAssemblyItemsGrid.asObservable();

  setUpdateStatusAssemblyItemsGrid(status: UPDATE_STATUS) {
    this.updateStatusAssemblyItemsGrid.next(status);
  }
}
