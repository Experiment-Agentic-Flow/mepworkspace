import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PerformanceSettings } from '@hcworkspace/data-models/estimate-models';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'mep-performance-settings',
  templateUrl: './performance-settings.component.html',
  styleUrls: ['./performance-settings.component.scss']
})
export class PerformanceSettingsComponent implements OnInit, OnChanges {
  performanceSettingsForm: FormGroup;
  @Input() performanceSettingsViewModel: PerformanceSettings;
  @Output() performanceSettingsChanged: EventEmitter<any> = new EventEmitter<any>();

  constructor(public formBuilder: FormBuilder) { }

  ngOnInit(): void {
    this.initControlStatus(this.performanceSettingsViewModel.performanceLevel);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.performanceSettingsViewModel?.currentValue) {
      this.createFormObject();
      this.formValuesChanges();
    }
  }

  formValuesChanges() {
    this.performanceSettingsForm.valueChanges
      .pipe(distinctUntilChanged(), debounceTime(1000))
      .subscribe(data => {
        if (this.performanceSettingsForm.invalid) { return; }
        this.performanceSettingsChanged.emit({ value: { performanceSettings: this.performanceSettingsForm.value } })
      });
  }

  createFormObject() {
    this.performanceSettingsForm = this.formBuilder.group({
      performanceLevel: [this.performanceSettingsViewModel.performanceLevel, [Validators.required]],
      isSkip: [this.performanceSettingsViewModel.isSkip],
      isKeepCaching: [this.performanceSettingsViewModel.isKeepCaching],
      cacheDuration: [{
        value: this.performanceSettingsViewModel.cacheDuration,
        disabled: this.performanceSettingsViewModel.performanceLevel !== 'Custom' ? true : false
      }, [
        Validators.required,
        Validators.min(100),
        Validators.max(5000)
      ]]
    });
  }

  onPerformanceLevelChange(e) {
    this.initControlStatus(e.target.value);
  }

  private initControlStatus(perfLevel: string) {
    if (perfLevel === 'Custom') {
      this.enableCustomControls();
    } else {
      this.disableCustomControls();
    }
  }

  private enableCustomControls() {
    this.performanceSettingsForm.get('isSkip').enable();
    this.performanceSettingsForm.get('isKeepCaching').enable();
    this.performanceSettingsForm.get('cacheDuration').enable();
  }
  private disableCustomControls() {
    this.performanceSettingsForm.get('isSkip').disable({ onlySelf: true });
    this.performanceSettingsForm.get('isKeepCaching').disable({ onlySelf: true });
    this.performanceSettingsForm.get('cacheDuration').disable({ onlySelf: true });
  }
}
