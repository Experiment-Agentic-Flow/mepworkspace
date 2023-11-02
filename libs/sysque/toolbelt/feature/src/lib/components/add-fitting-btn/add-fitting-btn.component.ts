import { Component } from '@angular/core';
import { sendPopupRoutingAction, setAddFittingModeAction } from '../../+state/toolbelt.actions';
import { Store } from '@ngrx/store';
import { GlobalConstants } from '../../constants/global-constants';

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
    this.store.dispatch(sendPopupRoutingAction({ route:  GlobalConstants.ADD_FITTING_DIALOG}));
  }
}
