import { Injectable } from '@angular/core';
import { FabricObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export default class PendingSelectionManager {
  private initialSelection: {
    firstItemSelected: FabricObject;
    verifySelectionCallback: (firstItemSelected: FabricObject, secondItemsSelected: FabricObject[]) => boolean;
  } = null;

  annotationsSelected$ = new Subject<{ firstItemSelected: any; secondItemSelected: any }>();

  startSelection(initialItem: {
    firstItemSelected: FabricObject;
    verifySelectionCallback: (firstItemSelected: FabricObject, secondItemsSelected: FabricObject[]) => boolean;
  }) {
    this.initialSelection = initialItem;
  }

  completeSelection(nextItem) {
    this.annotationsSelected$.next({
      firstItemSelected: this.initialSelection.firstItemSelected,
      secondItemSelected: nextItem,
    });
  }

  anyPendingSelection() {
    return Boolean(this.initialSelection?.firstItemSelected);
  }

  verifySelection(selections: FabricObject[]): boolean {
    return (
      this.initialSelection &&
      this.initialSelection.verifySelectionCallback &&
      this.initialSelection.verifySelectionCallback(this.initialSelection.firstItemSelected, selections)
    );
  }

  cancelSelection() {
    this.initialSelection = null;
  }
}
