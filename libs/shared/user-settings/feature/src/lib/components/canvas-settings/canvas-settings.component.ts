import { Component, Input, OnChanges, EventEmitter, Output, SimpleChanges } from '@angular/core';
import { CanvasSettings } from '@hcworkspace/shared/user-settings/model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from "rxjs/operators";
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-canvas-settings',
  templateUrl: './canvas-settings.component.html',
  styleUrls: ['./canvas-settings.component.scss'],

})
export class CanvasSettingsComponent implements OnChanges {

  canvasSettingsForm: FormGroup;
  enableAddersElevationFeature$: Observable<boolean>;
  enableShowOnDrawingFeature$: Observable<boolean>;
  enableSelectionOutlineFeature$: Observable<boolean>;
  @Input() canvasSettingsViewModel: CanvasSettings;
  @Output() canvasSettingsChanged: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    public formBuilder: FormBuilder,
    private stateService: StateService
  ) {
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
      adderValue: [{ value: this.canvasSettingsViewModel.adderValue, disabled: this.canvasSettingsViewModel.verticalLength === 'Elevation' ? true : false }, [Validators.required, Validators.pattern('^(0|[1-9][0-9]{0,})?(\.[0-9]{1,2})?$'), Validators.min(0)]],
      showOnCanvas: [this.canvasSettingsViewModel.showOnCanvas],
      showSegmentLength: [this.canvasSettingsViewModel.showSegmentLength],
      showVerticalLength: [this.canvasSettingsViewModel.showVerticalLength],
      showPointText: [this.canvasSettingsViewModel.showPointText],
      // showOutline: [this.canvasSettingsViewModel.showOutline],
      outlineColor: [this.canvasSettingsViewModel.outlineColor],
      strokeWidth: [{ value: this.canvasSettingsViewModel.strokeWidth, disabled: false }, [Validators.required, Validators.pattern('^(0|[1-9][0-9]{0,})?(\.[0-9]{1,2})?$'), Validators.min(1)]],
    });

  }

  formValuesChanges() {
    this.canvasSettingsForm.valueChanges
      .pipe(distinctUntilChanged(), debounceTime(1000))
      .subscribe(data => {
        if (this.canvasSettingsForm.invalid) { return; }
         this.canvasSettingsChanged.emit({ value: { canvasSettings: this.canvasSettingsForm.value } })
      });
  }

  onVerticalLengthChange(e) {
    if (e.target.value === 'Elevation') {
      this.getAdderValueControl().setValue(this.canvasSettingsForm.value.adderValue ? this.canvasSettingsForm.value.adderValue : 0);
      this.getAdderValueControl().disable({ onlySelf: true });
    } else {
      this.getAdderValueControl().enable();
    }
  }

  private getAdderValueControl() {
    return this.canvasSettingsForm.get('adderValue');
  }

  setIsShowOutlineToggled(event: boolean) {
    console.log('setIsShowOutlineToggled event', event);
  }
}
