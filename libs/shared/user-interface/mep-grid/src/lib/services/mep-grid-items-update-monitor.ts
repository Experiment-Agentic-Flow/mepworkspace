import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export enum UPDATE_STATUS {
  none = 'none',
  updateNeeded = 'updateNeeded',
  updateCompleted = 'updateCompleted',
  updateFailure = 'updateFailure',
}

@Injectable({ providedIn: 'root' })
export class MepGridItemsUpdateMonitor {
  private updateStatusItemsGrid = new BehaviorSubject<string>(UPDATE_STATUS.none);
  updateStatusItemsGrid$ = this.updateStatusItemsGrid.asObservable();

  setUpdateStatusItemsGrid(status: UPDATE_STATUS) {
    this.updateStatusItemsGrid.next(status);
  }

  updateMepGridItemData(dataGrid) {
    if (!dataGrid) {
      this.setUpdateStatusItemsGrid(UPDATE_STATUS.updateFailure);
      return;
    }
    //if price item value has been changed
    if (dataGrid.hasEditData()) {
      dataGrid.saveEditData().then(async () => {
        if (dataGrid.hasEditData()) {
          //the changed value is invalid, editing has to be stopped until valid data is entered, the update of the grid failed
          this.setUpdateStatusItemsGrid(UPDATE_STATUS.updateFailure);
        } else {
          //the changed value is successfully saved, the update of the grid is completed
          this.setUpdateStatusItemsGrid(UPDATE_STATUS.updateCompleted);
        }
      });
    } else {
      //price item was only clicked, its value has not been changed, update is completed
      this.setUpdateStatusItemsGrid(UPDATE_STATUS.updateCompleted);
    }
  }
}
