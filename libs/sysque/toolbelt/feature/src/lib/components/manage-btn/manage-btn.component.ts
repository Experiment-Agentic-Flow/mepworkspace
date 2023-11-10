import { Component } from '@angular/core';
import { setManageModeAction } from '../../+state/toolbelt.actions';
import { Store } from '@ngrx/store';
import { GlobalConstants } from '../../constants/global-constants';

@Component({
  selector: 'hcworkspace-manage-btn',
  templateUrl: './manage-btn.component.html',
  styleUrls: ['./manage-btn.component.scss'],
})
export class ManageBtnComponent {
  rootPathValue="";
  constructor(private store:Store) {}
  
  setManageMode(){
    this.store.dispatch(setManageModeAction({mode: true}))
    console.log("toDo manage mode");
    
  }
}
