import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { Subscription } from 'rxjs';
import { TotalsPageItem } from '../../../data/totalspageitem';

export class TpiUndoHelper {
  totalsPageItem: TotalsPageItem;

  constructor(public undoHandler: (fieldName: string) => void) {}

  destroy() {
    if (this.undoneSubject) {
      this.undoneSubject.unsubscribe();
      this.undoneSubject = undefined;
    }
  }

  set undoRedoStack(value: UndoRedoStack) {
    if (value) {
      this.undoneSubject = value.entryUndone.subscribe((data) => {
        if (data && this.totalsPageItem && data.id === this.totalsPageItem.id) {
          this.undoHandler(data.fieldName);
        }
      });
    }
  }

  private undoneSubject: Subscription;
}
