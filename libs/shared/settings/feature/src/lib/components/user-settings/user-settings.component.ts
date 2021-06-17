import { Component, Input, OnInit, OnChanges, EventEmitter, Output, SimpleChanges } from '@angular/core';
import { UserSettings } from '@hcworkspace/data-models/estimate-models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from "rxjs/operators";

@Component({
  selector: 'mep-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrls: ['./user-settings.component.scss']
})
export class UserSettingsComponent implements OnChanges {

  tabs = [{ name: 'userSettings.userSettings', disabled: false }];
  submitted: boolean;
  userSettingsForm: FormGroup;

  @Input() userSettingsViewModel: UserSettings;
  @Output() userSettingSavedEvent: EventEmitter<any> = new EventEmitter<any>();

  constructor(public formBuilder: FormBuilder) {}

  ngOnChanges(changes: SimpleChanges) {
    if(changes.userSettingsViewModel && changes.userSettingsViewModel.currentValue){
      this.createFormObject();
      this.formValuesChanges();
    }
  }

  createFormObject() {
    this.userSettingsForm = this.formBuilder.group({
      verticalLength: [this.userSettingsViewModel.value.canvasSettings.verticalLength, [Validators.required]],
      adderValue: [this.userSettingsViewModel.value.canvasSettings.adderValue, [Validators.required, Validators.pattern('^[0-9]*$'), Validators.max(50), Validators.min(0)]],
      showOnDrawing: [this.userSettingsViewModel.value.canvasSettings.showOnDrawing, [Validators.requiredTrue]]
    });
  }
  
  formValuesChanges(){
    this.userSettingsForm.valueChanges
    .pipe(debounceTime(500),distinctUntilChanged())
    .subscribe(data => {
      if (this.userSettingsForm.invalid) { return; }
      this.userSettingSavedEvent.emit({value: { canvasSettings:this.userSettingsForm.value} })
    });
  }
  
}


