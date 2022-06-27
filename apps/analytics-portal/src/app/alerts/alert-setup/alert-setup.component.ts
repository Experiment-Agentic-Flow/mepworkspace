import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { AdViewModel } from '../../models/ad-view-model';
import { AlertMonitor } from '../../models/alert-monitor';
import { AlertTrigger } from '../../models/alert-trigger';
import { AlertViewModel } from '../../models/alert-view-model';
import { StateService } from '../../services/state.service';

@Component({
  selector: 'app-alert-setup',
  templateUrl: './alert-setup.component.html',
  styleUrls: ['./alert-setup.component.scss']
})
export class AlertSetupComponent implements OnInit {
  @Input() alert = new AlertViewModel();
  @Output() returnEvent = new EventEmitter<any>();

  public step = 1;
  public userEmail = '';
  public alertForm: FormGroup;
  public textBoxDisabled = true;
  public adList: AdViewModel[];
  bsInlineValue = new Date();
  bsInlineRangeValue: Date[];
  maxDate = new Date();

  constructor(public stateService: StateService) {
    this.maxDate.setDate(this.maxDate.getDate() + 7);
    this.bsInlineRangeValue = [this.bsInlineValue, this.maxDate];
  }

  ngOnInit(): void {
    console.log(this.alert);
    this.alertForm = new FormGroup({
      monitorSelection: new FormControl(this.alert.monitor !== undefined ? AlertMonitor[this.alert.monitor] : '', [Validators.required]),
      triggerSelection: new FormControl(this.alert.trigger !== undefined ? AlertTrigger[this.alert.trigger] : '', [Validators.required]),
      triggerCount: new FormControl(this.alert.count, [Validators.min(1)]),
      start: new FormControl(this.alert.dataStartDate),
      end: new FormControl(this.alert.dataEndDate),
      sendEmail: new FormControl(this.alert.isNotifiedByEmail),
      selectedAds: new FormControl([], [Validators.required, Validators.minLength(1)]),
      alertName: new FormControl(this.alert.name, [Validators.required, Validators.max(100)]),
      notificationEndDate: new FormControl(this.alert.notificationEndDate, [Validators.required, Validators.min(1)])
    });
    this.adList = [{adId: '123', adUrl:'',
    description: 'item1'}, {adId: '456', adUrl:'',
    description: 'item2'} ];
    this.userEmail = this.stateService.currentUser.email;
    this.onChanges();
  }

  onChanges(){
    this.alertForm.controls['triggerCount'].disable();
    this.alertForm.get('triggerSelection').valueChanges.subscribe(() => {
      if(this.alertForm.get('triggerSelection').value !== 'Count'){
        this.alertForm.controls['triggerCount'].disable();
        this.alertForm.get('triggerCount').patchValue(null);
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

  submit(flag: boolean){
    console.log(this.alertForm.value);
    if(flag){
      this.returnEvent.emit(this.processNewAlert());
    }
    else{
      this.returnEvent.emit(null);
    }
  }

  cancel(){
    this.returnEvent.emit(null);
  }

  onTriggerFreqChange(trigFreq) {
    switch(+AlertTrigger[trigFreq]) {
      case AlertTrigger.Daily:
        this.alertForm.get('triggerCount').setValidators(Validators.min(1));
        this.alertForm.get('triggerCount').updateValueAndValidity();

        this.alertForm.get('notificationEndDate').setValidators([Validators.required, Validators.min(1)]);
        this.alertForm.get('notificationEndDate').updateValueAndValidity();
        break;
      case AlertTrigger.Weekly:
        this.alertForm.get('triggerCount').setValidators(Validators.min(1));
        this.alertForm.get('triggerCount').updateValueAndValidity();

        this.alertForm.get('notificationEndDate').setValidators([Validators.required, Validators.min(7)]);
        this.alertForm.get('notificationEndDate').updateValueAndValidity();
        break;
      case AlertTrigger.Monthly:
        this.alertForm.get('triggerCount').setValidators(Validators.min(1));
        this.alertForm.get('triggerCount').updateValueAndValidity();

        this.alertForm.get('notificationEndDate').setValidators([Validators.required, Validators.min(30)]);
        this.alertForm.get('notificationEndDate').updateValueAndValidity();
        break;
      case AlertTrigger.Count:
        this.alertForm.get('triggerCount').setValidators([Validators.required, Validators.min(1)]);
        this.alertForm.get('triggerCount').updateValueAndValidity();

        this.alertForm.get('notificationEndDate').setValidators([Validators.required, Validators.min(1)]);
        this.alertForm.get('notificationEndDate').updateValueAndValidity();
        break;
      default:
        break;
    }
  }

  processNewAlert(): AlertViewModel{
    const ret: AlertViewModel = {
      name: this.alertForm.value.alertName,
      alertDefinitionId: this.alert.alertDefinitionId,
      trigger: +AlertTrigger[this.alertForm.value.triggerSelection],
      count: this.alertForm.value.triggerCount,
      monitor: +AlertMonitor[this.alertForm.value.monitorSelection],
      ads: this.alertForm.value.selectedAds,
      dataEndDate: this.alertForm.value.start[1],
      dataStartDate: this.alertForm.value.start[0],
      notificationEndDate: this.alertForm.value.notificationEndDate,
      isNotifiedByEmail: this.alertForm.value.sendEmail,
    };

    return ret;
  }

  onCheckChange(event) {
    const formArray = this.alertForm.value.selectedAds;

    /* Selected */
    if(event.target.checked){
      // Add a new control in the arrayForm
      formArray.push(event.target.value);
    }
    /* unselected */
    else{

      this.alertForm.value.selectedAds = this.alertForm.value.selectedAds.filter(x => x !== event.target.value);
    }
  }
}
