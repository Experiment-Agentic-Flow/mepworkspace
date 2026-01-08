import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

import { DxPopupModule } from 'devextreme-angular';

export const downloadDrawings_horizontalLengths_settingsKey = 'downloadDrawings_horizontalLengths';
export const downloadDrawings_verticalLengths_settingsKey = 'downloadDrawings_verticalLengths';
export const downloadDrawings_legend_settingsKey = 'downloadDrawings_legend';

@Component({
  selector: 'mep-download-drawings',
  imports: [DxPopupModule, FormsModule, TranslocoDirective, SharedUserInterfaceMepSpinnerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (inProgress()) {
      <div data-test-id="downloadDrawingsSpinner" [mepSpinner]="true" mepSpinnerSize="large"></div>
    } @else {
      <dx-popup
        #popup
        *transloco="let t; read: 'drawingsFeature.downloadDrawings'"
        [visible]="true"
        [title]="t('downloadDrawings')"
        [dragEnabled]="false"
        [showCloseButton]="false"
        height="auto"
        width="auto"
        (onHidden)="onPopupHidden()"
      >
        <main>
          <p>{{ t('selectDetailsToInclude') }}</p>

          <div>
            <label>
              <input
                data-test-id="downloadDrawingsWithHorizontalLengths"
                type="checkbox"
                [(ngModel)]="includeHorizontalLengths"
              />
              {{ t('horizontalLengths') }}
            </label>
            <label>
              <input
                data-test-id="downloadDrawingsWithVerticalLengths"
                type="checkbox"
                [(ngModel)]="includeVerticalLengths"
              />
              {{ t('verticalLengths') }}
            </label>
            <label>
              <input data-test-id="downloadDrawingsWithLegend" type="checkbox" [(ngModel)]="includeLegend" />
              {{ t('drawingLegend') }}
            </label>
          </div>
        </main>

        <footer>
          <button data-test-id="cancelDownloadDrawings" (click)="popup.visible = false" class="theme-button-outline">
            {{ t('cancel') }}
          </button>
          <button data-test-id="submitDownloadDrawings" (click)="download()" class="theme-button-primary btn-primary">
            {{ t('download') }}
          </button>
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

  readonly includeHorizontalLengths = this.userSettingsApi.linkedSetting(
    downloadDrawings_horizontalLengths_settingsKey,
    true
  );
  readonly includeVerticalLengths = this.userSettingsApi.linkedSetting(
    downloadDrawings_verticalLengths_settingsKey,
    true
  );
  readonly includeLegend = this.userSettingsApi.linkedSetting(downloadDrawings_legend_settingsKey, true);

  readonly inProgress = signal(false);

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
        includeHorizontalLengths: this.includeHorizontalLengths(),
        includeVerticalLengths: this.includeVerticalLengths(),
        includeLegend: this.includeLegend(),
      });
    } catch (err) {
      this.logger.error(err);
      this.toastService.error(this.translocoService.translate('drawings.drawingExportError'));
    }

    this.inProgress.set(false);
    this.done.emit();
  }
}
