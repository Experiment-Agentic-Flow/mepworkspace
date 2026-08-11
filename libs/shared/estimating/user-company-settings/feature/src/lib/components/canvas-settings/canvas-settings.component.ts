import { CommonModule } from '@angular/common';
import { Component, effect, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import {
  CanvasSettings,
  PointTexts,
  SegmentLengths,
  verticalLength,
  VerticalLengths,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { TranslocoModule } from '@jsverse/transloco';
import { DxNumberBoxModule } from 'devextreme-angular';
import { ColorPickerModule } from 'ngx-color-picker';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { MaximumZoomLevelComponent } from '../maximum-zoom-level/maximum-zoom-level.component';
import { PolarSettingsComponent } from '../polar-settings/polar-settings.component';

@Component({
  selector: 'mep-canvas-settings',
  templateUrl: './canvas-settings.component.html',
  styleUrls: ['./canvas-settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CommonModule,
    ColorPickerModule,
    DxNumberBoxModule,
    ReactiveFormsModule,
    SharedUserInterfaceToggleButtonModule,
    TranslocoModule,
    MaximumZoomLevelComponent,
    PolarSettingsComponent,
  ],
})
export class CanvasSettingsComponent {
  private readonly sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures =
    inject(SharedGraphicalTakeoffFeatures);
  private readonly sharedUserCompanySettingsFacade: SharedUserCompanySettingsFacade = inject(
    SharedUserCompanySettingsFacade
  );
  private readonly userSettingsApi: UserSettingsApi = inject(UserSettingsApi);

  readonly canvasSettingsForm: FormGroup<{
    adderValue: FormControl<number>;
    outlineColor: FormControl<string>;
    showOnCanvas: FormControl<boolean>;
    showPointText: FormControl<PointTexts>;
    showSegmentLength: FormControl<SegmentLengths>;
    showVerticalLength: FormControl<VerticalLengths>;
    strokeWidth: FormControl<number>;
    verticalLength: FormControl<verticalLength>;
    unlinkedTakeoffOpacity: FormControl<number>;
  }> = new FormGroup({
    adderValue: new FormControl<number>(
      {
        value: 0,
        disabled: false,
      },
      [Validators.required, Validators.pattern('^(0|[1-9][0-9]{0,})?(.[0-9]{1,2})?$'), Validators.min(0)]
    ),
    outlineColor: new FormControl<string>(''),
    showOnCanvas: new FormControl<boolean>(false),
    showPointText: new FormControl<PointTexts>(PointTexts.showAlways),
    showSegmentLength: new FormControl<SegmentLengths>(SegmentLengths.showWhenSelected),
    showVerticalLength: new FormControl<VerticalLengths>(VerticalLengths.showAlways),
    strokeWidth: new FormControl<number>(1, [
      Validators.required,
      Validators.pattern('^(0|[1-9][0-9]{0,})?(.[0-9]{1,2})?$'),
      Validators.min(1),
      Validators.max(50),
    ]),
    verticalLength: new FormControl<verticalLength>(verticalLength.adder),
    unlinkedTakeoffOpacity: new FormControl<number>(40, [Validators.required, Validators.min(20), Validators.max(100)]),
  });
  readonly enableAddersElevationFeature = this.sharedGraphicalTakeoffFeatures.addersElevation;
  readonly VerticalLength = verticalLength;
  readonly SegmentLengths = SegmentLengths;
  readonly PointTexts = PointTexts;
  readonly VerticalLengths = VerticalLengths;

  protected readonly presetColors = [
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

  protected readonly canvasSettings = this.sharedUserCompanySettingsFacade.canvasSettings;

  constructor() {
    this.formValuesChanges();

    effect(() => {
      const canvasSettings = this.sharedUserCompanySettingsFacade.canvasSettings();
      this.updateCanvasSettingsForm(canvasSettings);
    });
  }

  private updateCanvasSettingsForm(canvasSettings: CanvasSettings): void {
    if (canvasSettings) {
      this.canvasSettingsForm.reset(
        {
          adderValue: {
            value: canvasSettings.adderValue,
            disabled: canvasSettings.verticalLength === verticalLength.elevation ? true : false,
          },
          outlineColor: canvasSettings.outlineColor,
          showOnCanvas: canvasSettings.showOnCanvas,
          showPointText: canvasSettings.showPointText,
          showSegmentLength: canvasSettings.showSegmentLength,
          showVerticalLength: canvasSettings.showVerticalLength,
          strokeWidth: {
            value: canvasSettings.strokeWidth,
            disabled: !canvasSettings.showOutline,
          },
          verticalLength: canvasSettings.verticalLength,
          unlinkedTakeoffOpacity: canvasSettings.unlinkedTakeoffOpacity,
        },
        { emitEvent: false }
      );
    }
  }

  private formValuesChanges() {
    this.canvasSettingsForm.valueChanges
      .pipe(takeUntilDestroyed(), distinctUntilChanged(), debounceTime(1000))
      .subscribe((data) => {
        if (this.canvasSettingsForm.invalid) {
          return;
        }

        const canvasSettings: CanvasSettings = {
          ...this.sharedUserCompanySettingsFacade.canvasSettings(),
          ...data,
        };

        this.updateUserSettings('canvasSettings', canvasSettings);
      });
  }

  onVerticalLengthChange() {
    const selectedValue = this.canvasSettingsForm.controls.verticalLength.value;
    if (selectedValue === verticalLength.elevation) {
      this.getAdderValueControl().setValue(
        this.canvasSettingsForm.value.adderValue ? this.canvasSettingsForm.value.adderValue : 0
      );
      this.getAdderValueControl().disable({ onlySelf: true });
    } else {
      this.getAdderValueControl().enable();
    }
  }

  private getAdderValueControl() {
    return this.canvasSettingsForm.controls.adderValue;
  }

  setIsShowOutlineToggled(event: { value?: boolean }) {
    const isEnabled = event.value;
    if (isEnabled) {
      this.canvasSettingsForm.controls.strokeWidth.enable({ emitEvent: false });
    } else {
      this.canvasSettingsForm.controls.strokeWidth.disable({ emitEvent: false });
    }

    const canvasSettings: CanvasSettings = {
      ...this.sharedUserCompanySettingsFacade.canvasSettings(),
      showOutline: isEnabled,
    };

    this.updateUserSettings('canvasSettings', canvasSettings);
  }

  private updateUserSettings(propertyKey: string, propertyValue: any) {
    this.userSettingsApi.updateUserSettings(propertyKey, propertyValue, {
      success: 'settings.canvasSettings.saveUserAppSettingsSuccess',
      error: 'settings.canvasSettings.updateUserAppSettingsError',
    });
  }
}
