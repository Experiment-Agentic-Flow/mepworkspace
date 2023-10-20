import { Component } from '@angular/core';
import { setAddFittingModeAction } from '../../+state/toolbelt.actions';
import { Store } from '@ngrx/store';

@Component({
  selector: 'hcworkspace-add-fitting-btn',
  templateUrl: './add-fitting-btn.component.html',
  styleUrls: ['./add-fitting-btn.component.scss'],
})
export class AddFittingBtnComponent {
  rootPathValue="";
  constructor(private store:Store) {}
  
  setAddFittingMode(){
    this.store.dispatch(setAddFittingModeAction({mode: true}))
  }
}
