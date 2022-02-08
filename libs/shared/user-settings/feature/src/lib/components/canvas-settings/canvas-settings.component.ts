import { Component, Input, OnChanges, EventEmitter, Output, SimpleChanges } from '@angular/core';
import { CanvasSettings } from '@hcworkspace/shared/user-settings/model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-canvas-settings',
  templateUrl: './canvas-settings.component.html',
  styleUrls: ['./canvas-settings.component.scss'],
})
export class CanvasSettingsComponent implements OnChanges {
  @Input() canvasSettingsViewModel: CanvasSettings;
  @Output() canvasSettingsChanged: EventEmitter<any> = new EventEmitter<any>();

  canvasSettingsForm: FormGroup;
  enableAddersElevationFeature$: Observable<boolean>;
  enableShowOnDrawingFeature$: Observable<boolean>;
  enableSelectionOutlineFeature$: Observable<boolean>;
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

  constructor(public formBuilder: FormBuilder, private stateService: StateService) {
    this.enableAddersElevationFeature$ = this.stateService.enableAddersElevationFeature$;
    this.enableShowOnDrawingFeature$ = this.stateService.enableShowOnDrawingFeature$;
    this.enableSelectionOutlineFeature$ = this.stateService.enableSelectionOutlineFeature$;
  }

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
      outlineColor: [
        { value: this.canvasSettingsViewModel.outlineColor, disabled: !this.canvasSettingsViewModel.showOutline },
      ],
      strokeWidth: [
        {
          value: this.canvasSettingsViewModel.strokeWidth ? this.canvasSettingsViewModel.strokeWidth : 3,
          disabled: !this.canvasSettingsViewModel.showOutline,
        },
        [Validators.required, Validators.pattern('^(0|[1-9][0-9]{0,})?(.[0-9]{1,2})?$'), Validators.min(1)],
      ],
    });
  }

  formValuesChanges() {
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

  setIsShowOutlineToggled(event: boolean) {
    this.isShowOutline = event;
    this.displayStrokeWidthField();
    this.canvasSettingsChangedEmitter();
  }

  displayStrokeWidthField() {
    if (!this.isShowOutline) {
      if (this.getStrokeWidthControl().errors) {
        this.getStrokeWidthControl().setValue(3);
      }
      this.getStrokeWidthControl().disable({ onlySelf: true });
    } else {
      this.getStrokeWidthControl().enable();
    }
  }

  private canvasSettingsChangedEmitter() {
    this.canvasSettingsChanged.emit({
      value: { canvasSettings: { ...this.canvasSettingsForm.value, showOutline: this.isShowOutline } },
    });
  }

  private getStrokeWidthControl() {
    return this.canvasSettingsForm.get('strokeWidth');
  }
}
