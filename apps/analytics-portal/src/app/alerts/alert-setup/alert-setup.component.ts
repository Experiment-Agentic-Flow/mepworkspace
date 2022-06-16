import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { AlertViewModel } from '../../models/alert-view-model';
import { StateService } from '../../services/state.service';

@Component({
  selector: 'app-alert-setup',
  templateUrl: './alert-setup.component.html',
  styleUrls: ['./alert-setup.component.css']
})
export class AlertSetupComponent implements OnInit {

  @Input() alert = new AlertViewModel();

  public step1 = true;
  public step2 = false;
  public step3 = false;
  public step4 = false;
  public userEmail = '';
  public stepForm: FormGroup;
  public dateRange: FormGroup;
  public textBoxDisabled = true;

  constructor(public stateService: StateService) { }

  ngOnInit(): void {
    this.stepForm = new FormGroup({
      monitorSelection: new FormControl(),
      triggerSelection: new FormControl(this.alert.trigger.toString()),
      triggerCount: new FormControl(this.alert.count),
      start: new FormControl(this.alert.dataStartDate),
      end: new FormControl(this.alert.dataEndDate),
      sendEmail: new FormControl()
    });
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

  proceedToNextStep(current: boolean, next: boolean) {
    current = false;
    next = true;
  }

  submit(){
    console.log(this.stepForm.value);
  }


  handleCount(){
    console.log(this.stepForm.value['triggerSelection']);
    if(this.stepForm.value['triggerSelection'] !== 'Specific Count'){
      this.stepForm.controls['triggerCount'].disable();
    }
    else{
      this.stepForm.controls['triggerCount'].enable();
    }
  }

}
