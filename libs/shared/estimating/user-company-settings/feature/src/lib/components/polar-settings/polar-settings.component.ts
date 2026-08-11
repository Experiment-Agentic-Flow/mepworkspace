import {
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import { PolarSettings } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

interface IPolarOption {
  value: number;
  degreeLabel: string;
  breakdownLabel: string;
}

@Component({
  selector: 'mep-polar-settings',
  templateUrl: './polar-settings.component.html',
  styleUrls: ['./polar-settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ReactiveFormsModule, TranslocoModule],
})
export class PolarSettingsComponent {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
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
  readonly isPolarMenuOpen = signal(false);
  protected readonly polarSettings = computed(
    () => this.sharedUserCompanySettingsFacade.canvasSettings()?.polarSettings
  );

  constructor() {
    this.polarFormValuesChanges();

    effect(() => {
      const polarSettings = this.polarSettings();

      if (polarSettings) {
        this.updatePolarSettingsForm(polarSettings);
      }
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
      { value: 7.5, degreeLabel: '7.5°', breakdownLabel: angleBreakdowns[7.5] },
      { value: 15, degreeLabel: '15°', breakdownLabel: angleBreakdowns[15] },
      { value: 22.5, degreeLabel: '22.5°', breakdownLabel: angleBreakdowns[22.5] },
      { value: 30, degreeLabel: '30°', breakdownLabel: angleBreakdowns[30] },
      { value: 45, degreeLabel: '45°', breakdownLabel: angleBreakdowns[45] },
      { value: 90, degreeLabel: '90°', breakdownLabel: `(0, ${onlyLabel})` },
    ];
  }

  get selectedPolarOption(): IPolarOption {
    const selectedValue = this.polarSettingsForm.controls.angleInterval.value;

    return this.polarOptions.find((polarOption) => polarOption.value === selectedValue) ?? this.polarOptions[0];
  }

  togglePolarMenu(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isPolarMenuOpen.update((currentValue) => !currentValue);
  }

  selectPolarOption(option: IPolarOption): void {
    this.polarSettingsForm.controls.angleInterval.setValue(option.value);
    this.isPolarMenuOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  closePolarMenu(event: MouseEvent): void {
    const target = event.target;

    if (target instanceof Node && !this.elementRef.nativeElement.contains(target)) {
      this.isPolarMenuOpen.set(false);
    }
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
