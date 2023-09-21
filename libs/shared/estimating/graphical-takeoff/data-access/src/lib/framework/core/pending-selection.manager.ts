import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export default class PendingSelectionManager {
  private initialSelection;

  annotationsSelected$ = new Subject<{ firstItemSelected: any; secondItemSelected: any }>();

  startSelection(initialItem) {
    this.initialSelection = initialItem;
  }

  completeSelection(nextItem) {
    this.annotationsSelected$.next({ firstItemSelected: this.initialSelection, secondItemSelected: nextItem });
  }

  anyPendingSelection() {
    return Boolean(this.initialSelection);
  }

  verifySelection(selection) {
    if (!selection || !selection.groupId) {
      return false;
    }
    return true;
  }

  cancelSelection() {
    this.initialSelection = null;
  }
}
