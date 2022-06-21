import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AdViewModel } from '../../models/ad-view-model';
import { AlertTrigger } from '../../models/alert-trigger';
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
  public alertForm: FormGroup;
  public textBoxDisabled = true;
  public adList: AdViewModel[];

  constructor(public stateService: StateService) { }

  ngOnInit(): void {
    this.alertForm = new FormGroup({
      monitorSelection: new FormControl(this.alert.monitor !== undefined ? this.alert.monitor.toString() : '', [Validators.required]),
      triggerSelection: new FormControl(this.alert.trigger !== undefined ? this.alert.trigger.toString() : '', [Validators.required]),
      triggerCount: new FormControl(this.alert.count, [Validators.min(1)]),
      start: new FormControl(this.alert.dataStartDate),
      end: new FormControl(this.alert.dataEndDate),
      sendEmail: new FormControl(this.alert.isNotifiedByEmail),
      selectedAds: new FormControl(this.alert.ads, [Validators.required, Validators.minLength(1)]),
      alertName: new FormControl(this.alert.name, [Validators.required, Validators.max(100)]),
      notificationEndDate: new FormControl(this.alert.notificationEndDate, [Validators.required, Validators.min(1)])
    });
    this.adList = [{adId: '123', adUrl:'', description: 'item1'}, {adId: '456', adUrl:'', description: 'item2'}];
    this.userEmail = this.stateService.currentUser.email;
    this.onChanges();
  }

  onChanges(){
    this.alertForm.controls['triggerCount'].disable();
    this.alertForm.get('triggerSelection').valueChanges.subscribe(() => {
      if(this.alertForm.get('triggerSelection').value !== 'Count'){
        this.alertForm.controls['triggerCount'].disable();
      }
      else{
        this.alertForm.controls['triggerCount'].enable();
      }
    });
  }

  proceedToNextStep(nextstep: number) {
    if(nextstep === 4){
      this.alertForm.disable();
    }
    else{
      this.alertForm.enable();
    }
    this.step = nextstep;
  }

  submit(){
    console.log(this.alertForm.value);
  }

  onTriggerFreqChange(trigFreq) {
    switch(trigFreq) {
      case AlertTrigger.daily:
        this.alertForm.get('triggerCount').setValidators(Validators.min(1));
        this.alertForm.get('triggerCount').updateValueAndValidity();

        this.alertForm.get('notificationEndDate').setValidators([Validators.required, Validators.min(1)]);
        this.alertForm.get('notificationEndDate').updateValueAndValidity();
        break;
      case AlertTrigger.weekly:
        this.alertForm.get('triggerCount').setValidators(Validators.min(1));
        this.alertForm.get('triggerCount').updateValueAndValidity();

        this.alertForm.get('notificationEndDate').setValidators([Validators.required, Validators.min(7)]);
        this.alertForm.get('notificationEndDate').updateValueAndValidity();
        break;
      case AlertTrigger.monthly:
        this.alertForm.get('triggerCount').setValidators(Validators.min(1));
        this.alertForm.get('triggerCount').updateValueAndValidity();

        this.alertForm.get('notificationEndDate').setValidators([Validators.required, Validators.min(30)]);
        this.alertForm.get('notificationEndDate').updateValueAndValidity();
        break;
      case AlertTrigger.count:
        this.alertForm.get('triggerCount').setValidators([Validators.required, Validators.min(1)]);
        this.alertForm.get('triggerCount').updateValueAndValidity();

        this.alertForm.get('notificationEndDate').setValidators([Validators.required, Validators.min(1)]);
        this.alertForm.get('notificationEndDate').updateValueAndValidity();
        break;
      default:
        break;
    }
  }
}
