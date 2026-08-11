import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PerformanceLevels, PerformanceSettings } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'mep-performance-settings',
  templateUrl: './performance-settings.component.html',
  styleUrls: ['./performance-settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PerformanceSettingsComponent implements OnChanges {
  performanceSettingsForm: FormGroup;
  @Input() performanceSettingsViewModel: PerformanceSettings;
  @Output() performanceSettingsChanged = new EventEmitter<{ value: { performanceSettings: PerformanceSettings } }>();

  private get performanceLevelControl() {
    return this.performanceSettingsForm.get('performanceLevel');
  }
  private get isSkipControl() {
    return this.performanceSettingsForm.get('isSkip');
  }
  private get isKeepCachingControl() {
    return this.performanceSettingsForm.get('isKeepCaching');
  }
  private get cacheDurationControl() {
    return this.performanceSettingsForm.get('cacheDuration');
  }

  constructor(public formBuilder: FormBuilder) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes.performanceSettingsViewModel?.currentValue) {
      this.createFormObject();
      this.formValuesChanges();
    }
  }

  formValuesChanges() {
    this.performanceSettingsForm.valueChanges.pipe(distinctUntilChanged(), debounceTime(1000)).subscribe((data) => {
      if (this.performanceSettingsForm.invalid) {
        return;
      }

      const performanceLevel = this.performanceLevelControl.value;
      const performanceSettings: PerformanceSettings = {
        performanceLevel,
        useCaching: performanceLevel !== 'Default',
        isSkip: this.isSkipControl.value,
        isKeepCaching: this.isKeepCachingControl.value,
        cacheDuration: this.cacheDurationControl.value,
      };

      this.performanceSettingsChanged.emit({ value: { performanceSettings } });
    });
  }

  createFormObject() {
    this.performanceSettingsForm = this.formBuilder.group({
      performanceLevel: [this.performanceSettingsViewModel.performanceLevel, [Validators.required]],
      isSkip: [this.performanceSettingsViewModel.isSkip],
      isKeepCaching: [this.performanceSettingsViewModel.isKeepCaching],
      cacheDuration: [
        {
          value: this.performanceSettingsViewModel.cacheDuration,
          disabled: this.performanceSettingsViewModel.performanceLevel !== 'Custom' ? true : false,
        },
        [Validators.required, Validators.min(100), Validators.max(5000)],
      ],
    });
    this.applyPerformanceLevel(this.performanceSettingsViewModel.performanceLevel);
  }

  onPerformanceLevelChange(e: { target: { value: PerformanceLevels } }) {
    this.applyPerformanceLevel(e.target.value);
  }

  private applyPerformanceLevel(perfLevel: PerformanceLevels) {
    if (perfLevel === 'Custom') {
      this.enableCustomControls();
    } else {
      this.disableCustomControls();

      if (perfLevel === 'Faster') {
        this.isSkipControl.setValue(false);
        this.isKeepCachingControl.setValue(false);
        this.cacheDurationControl.setValue(750);
      } else if (perfLevel === 'Fastest') {
        this.isSkipControl.setValue(true);
        this.isKeepCachingControl.setValue(true);
        this.cacheDurationControl.setValue(750);
      } else {
        this.isSkipControl.setValue(false);
        this.isKeepCachingControl.setValue(false);
        this.cacheDurationControl.setValue(500);
      }
    }
  }

  private enableCustomControls() {
    this.isSkipControl.enable();
    this.isKeepCachingControl.enable();
    this.cacheDurationControl.enable();
  }

  private disableCustomControls() {
    this.isSkipControl.disable({ onlySelf: true });
    this.isKeepCachingControl.disable({ onlySelf: true });
    this.cacheDurationControl.disable({ onlySelf: true });
  }
}
