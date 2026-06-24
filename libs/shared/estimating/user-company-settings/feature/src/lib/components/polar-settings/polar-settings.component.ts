import { Component, computed, effect, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import { PolarSettings } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

interface IPolarOption {
  value: number;
  label: string;
}

@Component({
  selector: 'mep-polar-settings',
  templateUrl: './polar-settings.component.html',
  styleUrls: ['./polar-settings.component.scss'],
  imports: [ReactiveFormsModule, TranslocoModule],
})
export class PolarSettingsComponent {
  private readonly sharedUserCompanySettingsFacade = inject(SharedUserCompanySettingsFacade);
  private readonly translocoService = inject(TranslocoService);
  private readonly userSettingsApi: UserSettingsApi = inject(UserSettingsApi);

  readonly polarSettingsForm: FormGroup<{
    polarCountEnabled: FormControl<boolean>;
    angleInterval: FormControl<number>;
  }> = new FormGroup({
    polarCountEnabled: new FormControl(false, { nonNullable: true }),
    angleInterval: new FormControl(0, { nonNullable: true }),
  });

  readonly polarOptions: IPolarOption[] = this.buildPolarOptions();
  protected readonly polarSettings = computed(() => {
    return this.sharedUserCompanySettingsFacade.canvasSettings().polarSettings;
  });

  constructor() {
    this.polarFormValuesChanges();

    effect(() => {
      this.updatePolarSettingsForm(this.polarSettings());
    });
  }

  private buildPolarOptions(): IPolarOption[] {
    const angleBreakdowns: Record<number, string> = {
      7.5: '(0, 7.5, 15, 22.5, 30, 37.5, 45, 52.5, 60, 67.5, 75, 82.5, 90)',
      15: '(0, 15, 30, 45, 60, 75, 90)',
      22.5: '(0, 22.5, 45, 67.5, 90)',
      30: '(0, 30, 60, 90)',
      45: '(0, 45, 90)',
    };

    const onlyLabel = this.translocoService.translateObject('settings.polarSettings.only', { value: '90' });

    return [
      { value: 7.5, label: `7.5° ${angleBreakdowns[7.5]}` },
      { value: 15, label: `15° ${angleBreakdowns[15]}` },
      { value: 22.5, label: `22.5° ${angleBreakdowns[22.5]}` },
      { value: 30, label: `30° ${angleBreakdowns[30]}` },
      { value: 45, label: `45° ${angleBreakdowns[45]}` },
      { value: 90, label: `90° (0, ${onlyLabel})` },
    ];
  }

  private updatePolarSettingsForm(polarSettings: PolarSettings): void {
    this.polarSettingsForm.reset(
      {
        polarCountEnabled: polarSettings.polarCountEnabled,
        angleInterval: polarSettings.angleInterval,
      },
      { emitEvent: false }
    );
  }

  private polarFormValuesChanges(): void {
    this.polarSettingsForm.valueChanges
      .pipe(takeUntilDestroyed(), distinctUntilChanged(), debounceTime(500))
      .subscribe((data) => {
        const polarSettings: PolarSettings = {
          polarCountEnabled: data.polarCountEnabled,
          angleInterval: data.angleInterval,
        };
        this.userSettingsApi.updateUserSettings('canvasSettings.polarSettings', polarSettings, {
          success: 'settings.canvasSettings.saveUserAppSettingsSuccess',
          error: 'settings.canvasSettings.updateUserAppSettingsError',
        });
      });
  }
}
