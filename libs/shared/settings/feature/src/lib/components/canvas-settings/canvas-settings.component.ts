import { Component, Input, OnChanges, EventEmitter, Output, SimpleChanges } from '@angular/core';
import { CanvasSettings } from '@hcworkspace/data-models/estimate-models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from "rxjs/operators";

@Component({
  selector: 'mep-canvas-settings',
  templateUrl: './canvas-settings.component.html',
  styleUrls: ['./canvas-settings.component.scss'],

})
export class CanvasSettingsComponent implements OnChanges {

  canvasSettingsForm: FormGroup;

  @Input() canvasSettingsViewModel: CanvasSettings;
  @Output() canvasSettingsChanged: EventEmitter<any> = new EventEmitter<any>();

  constructor(public formBuilder: FormBuilder) {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.canvasSettingsViewModel?.currentValue) {
      this.createFormObject();
      this.formValuesChanges();
    }
  }

  createFormObject() {
    this.canvasSettingsForm = this.formBuilder.group({
      verticalLength: [this.canvasSettingsViewModel.verticalLength, [Validators.required]],
      adderValue: [this.canvasSettingsViewModel.adderValue, [Validators.required, Validators.pattern('^[0-9]*$'), Validators.max(50), Validators.min(0)]],
      showOnCanvas: [this.canvasSettingsViewModel.showOnCanvas, [Validators.requiredTrue]]
    });

  }

  formValuesChanges() {
    this.canvasSettingsForm.valueChanges
      .pipe(distinctUntilChanged(), debounceTime(500))
      .subscribe(data => {
        if (this.canvasSettingsForm.invalid) { return; }
        this.canvasSettingsChanged.emit({ value: { canvasSettings: this.canvasSettingsForm.value } })
      });
  }

}


