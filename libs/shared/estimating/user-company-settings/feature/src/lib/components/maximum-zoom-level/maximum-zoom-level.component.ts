import { Component, effect, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { TranslocoModule } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

const DEFAULT_MAX_ZOOM_LEVEL = 5;

@Component({
  selector: 'mep-maximum-zoom-level',
  templateUrl: './maximum-zoom-level.component.html',
  styleUrls: ['./maximum-zoom-level.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule, TranslocoModule],
})
export class MaximumZoomLevelComponent {
  private readonly sharedUserCompanySettingsFacade = inject(SharedUserCompanySettingsFacade);
  private readonly userSettingsApi = inject(UserSettingsApi);
  private readonly zoomSubject = new Subject<number>();

  protected readonly value = signal<number>(DEFAULT_MAX_ZOOM_LEVEL);

  constructor() {
    effect(() => {
      const maxZoomLevel = this.sharedUserCompanySettingsFacade.canvasSettings().maxZoomLevel;
      this.value.set(maxZoomLevel ?? DEFAULT_MAX_ZOOM_LEVEL);
    });

    this.zoomSubject.pipe(takeUntilDestroyed(), debounceTime(500)).subscribe((zoomValue) => {
      this.userSettingsApi.updateUserSettings('canvasSettings.maxZoomLevel', zoomValue, {
        success: 'settings.canvasSettings.saveUserAppSettingsSuccess',
        error: 'settings.canvasSettings.updateUserAppSettingsError',
      });
    });
  }

  onZoomChanged(value: string): void {
    this.zoomSubject.next(Number(value));
  }
}
