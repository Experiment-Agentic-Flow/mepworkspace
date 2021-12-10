import ActiveCanvas from '../+state/active-canvas';
import _ from 'lodash';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
    providedIn: 'root',
}) 
export default class PendingSelectionManager {

  private initialSelection;

  annotationsSelected$: Subject<{firstItemSelected: any, secondItemSelected: any}>;

  constructor(){
    this.annotationsSelected$ = new Subject();
  }

  startSelection(initialItem){
    this.initialSelection = initialItem;
  }

  completeSelection(nextItem){
    this.annotationsSelected$.next({firstItemSelected: this.initialSelection,secondItemSelected: nextItem});
    this.initialSelection = null;
  }

  anyPendingSelection() {
    return Boolean(this.initialSelection);
  }

  verifySelection(selection) {
    if (!this.initialSelection) {
        return false;
    }

    try {
      return true;
    } catch (err) {
      return false;
    }
  }

  cancelSelection(){
    this.initialSelection = null;
  }

}
