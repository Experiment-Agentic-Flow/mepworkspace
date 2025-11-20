import { ChangeDetectionStrategy, Component, effect, inject, input, linkedSignal, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';

export const downloadDrawings_verticalLengths_settingsKey = 'downloadDrawings_verticalLengths';

@Component({
  selector: 'mep-download-drawings',
  imports: [DxPopupModule, FormsModule, TranslocoDirective, SharedUserInterfaceMepSpinnerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (inProgress()) {
      <div [mepSpinner]="true" mepSpinnerSize="large"></div>
    } @else {
      <dx-popup
        #popup
        *transloco="let t; read: 'drawingsFeature.downloadDrawings'"
        [visible]="true"
        [title]="t('downloadDrawings')"
        [dragEnabled]="false"
        height="auto"
        width="auto"
        (onHidden)="onPopupHidden()"
      >
        <main>
          <p>{{ t('selectDetailsToInclude') }}</p>

          <div>
            <label><input type="checkbox" [(ngModel)]="includeVerticalLengths" />{{ t('verticalLengths') }}</label>
          </div>
        </main>

        <footer>
          <button (click)="popup.visible = false" class="theme-button-outline">{{ t('cancel') }}</button>
          <button (click)="download()" class="theme-button-primary btn-primary">{{ t('download') }}</button>
        </footer>
      </dx-popup>
    }
  `,
  styleUrl: './download-drawings.component.scss',
})
export class DownloadDrawingsComponent {
  private readonly logger = inject(Logger);
  private readonly sharedGraphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);
  private readonly userSettingsApi = inject(UserSettingsApi);

  readonly drawings = input.required<Drawing[]>();
  readonly done = output<void>();

  readonly includeVerticalLengths = linkedSignal(
    () => this.userSettingsApi.userSettings()?.[downloadDrawings_verticalLengths_settingsKey] ?? true
  );

  readonly inProgress = signal(false);

  constructor() {
    effect(() => {
      this.updateSettingIfDifferent(downloadDrawings_verticalLengths_settingsKey, this.includeVerticalLengths());
    });
  }

  private updateSettingIfDifferent(key: string, value: boolean) {
    if (this.userSettingsApi.userSettings()?.[key] !== value) {
      this.userSettingsApi.updateUserSettings(key, value);
    }
  }

  onPopupHidden() {
    if (!this.inProgress()) {
      this.done.emit();
    }
  }

  async download() {
    this.inProgress.set(true);

    try {
      const digitalDrawingIds = this.drawings()
        .filter((drawing) => drawing.isDigitalDrawing)
        .map((drawing) => drawing.id);

      await this.sharedGraphicalTakeoffApi.exportDrawings(digitalDrawingIds, {
        includeVerticalLengths: this.includeVerticalLengths(),
      });
    } catch (err) {
      this.logger.error(err);
      this.toastService.error(this.translocoService.translate('drawings.drawingExportError'));
    }

    this.inProgress.set(false);
    this.done.emit();
  }
}
