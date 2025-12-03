import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'mep-canvas-settings',
  templateUrl: './canvas-settings.component.html',
  styleUrls: ['./canvas-settings.component.scss'],
  standalone: false,
})
export class CanvasSettingsComponent implements OnChanges {
  @Input() canvasSettingsViewModel: CanvasSettings;
  @Output() canvasSettingsChanged: EventEmitter<{ value: { canvasSettings: Partial<CanvasSettings> } }> =
    new EventEmitter<{ value: { canvasSettings: Partial<CanvasSettings> } }>();

  canvasSettingsForm: FormGroup;
  readonly enableAddersElevationFeature = this.sharedGraphicalTakeoffFeatures.addersElevation;
  isShowOutline = true;

  presetColors = [
    '#000',
    '#434343',
    '#666',
    '#999',
    '#b7b7b7',
    '#ccc',
    '#d9d9d9',
    '#efefef',
    '#f3f3f3',
    '#fff',
    '#980000',
    '#f00',
    '#f90',
    '#ff0',
    '#0f0',
    '#0ff',
    '#4a86e8',
    '#00f',
    '#90f',
    '#f0f',
  ];

  constructor(
    public formBuilder: FormBuilder,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures
  ) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes.canvasSettingsViewModel?.currentValue) {
      this.createFormObject();
      this.formValuesChanges();
    }
  }

  createFormObject() {
    this.canvasSettingsForm = this.formBuilder.group({
      verticalLength: [this.canvasSettingsViewModel.verticalLength],
      adderValue: [
        {
          value: this.canvasSettingsViewModel.adderValue,
          disabled: this.canvasSettingsViewModel.verticalLength === 'Elevation' ? true : false,
        },
        [Validators.required, Validators.pattern('^(0|[1-9][0-9]{0,})?(.[0-9]{1,2})?$'), Validators.min(0)],
      ],
      showOnCanvas: [this.canvasSettingsViewModel.showOnCanvas],
      showSegmentLength: [this.canvasSettingsViewModel.showSegmentLength],
      showVerticalLength: [this.canvasSettingsViewModel.showVerticalLength],
      showPointText: [this.canvasSettingsViewModel.showPointText],
      outlineColor: [this.canvasSettingsViewModel.outlineColor],
      strokeWidth: [
        this.canvasSettingsViewModel.strokeWidth,
        [
          Validators.required,
          Validators.pattern('^(0|[1-9][0-9]{0,})?(.[0-9]{1,2})?$'),
          Validators.min(1),
          Validators.max(50),
        ],
      ],
    });
  }

  private formValuesChanges() {
    this.canvasSettingsForm.valueChanges.pipe(distinctUntilChanged(), debounceTime(1000)).subscribe((data) => {
      if (this.canvasSettingsForm.invalid) {
        return;
      }
      this.canvasSettingsChangedEmitter();
    });
  }

  onVerticalLengthChange(e) {
    if (e.target.value === 'Elevation') {
      this.getAdderValueControl().setValue(
        this.canvasSettingsForm.value.adderValue ? this.canvasSettingsForm.value.adderValue : 0
      );
      this.getAdderValueControl().disable({ onlySelf: true });
    } else {
      this.getAdderValueControl().enable();
    }
  }

  private getAdderValueControl() {
    return this.canvasSettingsForm.get('adderValue');
  }

  setIsShowOutlineToggled(event) {
    this.isShowOutline = event.value;
    if (this.getStrokeWidthControl().errors) {
      this.getStrokeWidthControl().setValue(this.canvasSettingsViewModel.strokeWidth);
    }
    this.canvasSettingsChangedEmitter();
  }

  getStrokeWidthControl() {
    return this.canvasSettingsForm.get('strokeWidth');
  }

  canvasSettingsChangedEmitter() {
    this.canvasSettingsChanged.emit({
      value: {
        canvasSettings: {
          ...this.canvasSettingsForm.value,
          showOutline: this.isShowOutline,
          maxZoomLevel: this.canvasSettingsViewModel.maxZoomLevel,
        },
      },
    });
  }
}
