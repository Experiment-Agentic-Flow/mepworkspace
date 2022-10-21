import { Component, Input, OnChanges, EventEmitter, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PolarSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { Observable } from 'rxjs';
@Component({
  selector: 'mep-polar-settings',
  templateUrl: './polar-settings.component.html',
  styleUrls: ['./polar-settings.component.scss'],
})
export class PolarSettingsComponent implements OnChanges {
  isPolarCountEnabled: boolean;
  polarSettingsForm: FormGroup;
  polarOptions: { value: number; label: string }[] = [
    { value: 7.5, label: '7.5° (0, 7.5, 15, 22.5, 30, 37.5, 45, 52.5, 60, 67.5, 75, 82.5, 90)' },
    { value: 15, label: '15° (0, 15, 30, 45, 60, 75, 90)' },
    { value: 22.5, label: '22.5° (0, 22.5, 45, 67.5, 90)' },
    { value: 30, label: '30° (0, 30, 60, 90)' },
    { value: 45, label: '45° (0, 45, 90)' },
    {
      value: 90,
      label: '90° (0, ' + this.translocoService.translateObject('settings.polarSettings.only', { value: '90' }) + ')',
    },
  ];

  @Input() polarSettingsViewModel: PolarSettings;
  @Output() polarSettingsChanged: EventEmitter<any> = new EventEmitter();
  enablePolarModeFeature$: Observable<boolean>;
  constructor(
    public formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.enablePolarModeFeature$ = this.stateService.enablePolarModeSettingsfeature$;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.polarSettingsViewModel?.currentValue) {
      this.createPolarSettingsForm();
      this.polarFormValuesChanges();
    }
  }

  createPolarSettingsForm() {
    this.isPolarCountEnabled = this.polarSettingsViewModel.polarCountEnabled;
    this.polarSettingsForm = this.formBuilder.group({
      polarCountEnabled: [!this.polarSettingsViewModel.polarCountEnabled ? true : false],
      angleInterval: [this.polarSettingsViewModel.angleInterval],
    });
    this.polarFormValuesChanges();
  }

  onCheckboxChange(e) {
    this.isPolarCountEnabled = e.target.checked ? false : true;
  }

  polarFormValuesChanges() {
    this.polarSettingsForm.valueChanges.pipe(distinctUntilChanged(), debounceTime(500)).subscribe((data) => {
      this.polarSettingsForm.value.polarCountEnabled = this.isPolarCountEnabled;
      this.polarSettingsChanged.emit({ value: { polarSettings: this.polarSettingsForm.value } });
    });
  }
}
