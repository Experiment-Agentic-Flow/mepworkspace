import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { AdViewModel } from '../../models/ad-view-model';
import { AlertViewModel } from '../../models/alert-view-model';
import { StateService } from '../../services/state.service';

@Component({
  selector: 'app-alert-setup',
  templateUrl: './alert-setup.component.html',
  styleUrls: ['./alert-setup.component.css']
})
export class AlertSetupComponent implements OnInit {

  @Input() alert = new AlertViewModel();


  public step = 1;
  public userEmail = '';
  public stepForm: FormGroup;
  public dateRange: FormGroup;
  public textBoxDisabled = true;
  public adList: AdViewModel[];

  constructor(public stateService: StateService) { }

  ngOnInit(): void {
    this.stepForm = new FormGroup({
      monitorSelection: new FormControl(this.alert.monitor !== undefined ? this.alert.monitor.toString() : ''),
      triggerSelection: new FormControl(this.alert.trigger !== undefined ? this.alert.trigger.toString() : ''),
      triggerCount: new FormControl(this.alert.count),
      start: new FormControl(this.alert.dataStartDate),
      end: new FormControl(this.alert.dataEndDate),
      sendEmail: new FormControl(this.alert.isNotifiedByEmail),
      alertName: new FormControl(this.alert.name),
      notificationEndDate: new FormControl(this.alert.notificationEndDate)
    });
    this.adList = [{adId: '123', adUrl:'', description: 'item1'}, {adId: '456', adUrl:'', description: 'item2'}];
    this.userEmail = this.stateService.currentUser.email;
    this.onChanges();
  }

  onChanges(){
    this.stepForm.controls['triggerCount'].disable();
    this.stepForm.get('triggerSelection').valueChanges.subscribe(() => {
      if(this.stepForm.get('triggerSelection').value !== 'Count'){
        this.stepForm.controls['triggerCount'].disable();
      }
      else{
        this.stepForm.controls['triggerCount'].enable();
      }
    });
  }

  proceedToNextStep(nextstep: number) {
    console.log(this.stepForm);
    if(nextstep === 4){
      this.stepForm.disable();
    }
    else{
      this.stepForm.enable();
    }
    this.step = nextstep;
  }

  submit(){
    console.log(this.stepForm.value);
  }

}
