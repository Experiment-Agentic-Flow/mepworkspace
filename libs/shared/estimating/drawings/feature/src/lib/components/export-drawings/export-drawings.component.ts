import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { DxPopupModule } from 'devextreme-angular';

export const publishDrawings_horizontalLengths_settingsKey = 'publishDrawings_horizontalLengths';
export const publishDrawings_verticalLengths_settingsKey = 'publishDrawings_verticalLengths';
export const publishDrawings_legend_settingsKey = 'publishDrawings_legend';

@Component({
  selector: 'mep-export-drawings',
  imports: [DxPopupModule, FormsModule, TranslocoDirective, SharedUserInterfaceMepSpinnerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (inProgress()) {
      <div data-test-id="downloadDrawingsSpinner" [mepSpinner]="true" mepSpinnerSize="large"></div>
    } @else {
      <dx-popup
        #popup
        *transloco="let t; read: translationPrefix()"
        [visible]="true"
        [title]="t('title')"
        [dragEnabled]="false"
        [showCloseButton]="true"
        height="auto"
        width="auto"
        (onHidden)="onPopupHidden()"
      >
        <main>
          <p>{{ t('selectDetailsToInclude') }}</p>

          <div>
            <label>
              <input
                data-test-id="drawingOptionsWithHorizontalLengths"
                type="checkbox"
                [(ngModel)]="includeHorizontalLengths"
              />
              {{ t('horizontalLengths') }}
            </label>
            <label>
              <input
                data-test-id="drawingOptionsWithVerticalLengths"
                type="checkbox"
                [(ngModel)]="includeVerticalLengths"
              />
              {{ t('verticalLengths') }}
            </label>
            <label>
              <input data-test-id="drawingOptionsWithLegend" type="checkbox" [(ngModel)]="includeLegend" />
              {{ t('drawingLegend') }}
            </label>
          </div>
        </main>

        <footer>
          <button data-test-id="cancelDrawingOptions" (click)="popup.visible = false" class="theme-button-outline">
            {{ t('cancel') }}
          </button>
          <button data-test-id="submitDrawingOptions" (click)="submit()" class="theme-button-primary btn-primary">
            {{ t('submitButtonText') }}
          </button>
        </footer>
      </dx-popup>
    }
  `,
  styleUrl: './export-drawings.component.scss',
})
export class ExportDrawingsComponent {
  private readonly logger = inject(Logger);
  private readonly projectFilesFacade = inject(ProjectFilesFacade);
  private readonly sharedGraphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);
  private readonly userSettingsApi = inject(UserSettingsApi);

  readonly drawings = input.required<Drawing[]>();
  readonly mode = input<'download' | 'publishToConnect'>('download');
  readonly done = output<void>();
  readonly publish = output<{
    drawings: Drawing[];
    includeHorizontalLengths: boolean;
    includeVerticalLengths: boolean;
    includeLegend: boolean;
  }>();

  readonly includeHorizontalLengths = this.userSettingsApi.linkedSetting(
    publishDrawings_horizontalLengths_settingsKey,
    true
  );
  readonly includeVerticalLengths = this.userSettingsApi.linkedSetting(
    publishDrawings_verticalLengths_settingsKey,
    true
  );
  readonly includeLegend = this.userSettingsApi.linkedSetting(publishDrawings_legend_settingsKey, true);

  readonly translationPrefix = computed(() => {
    return this.mode() === 'publishToConnect' ? 'drawingsFeature.publishDrawings' : 'drawingsFeature.downloadDrawings';
  });

  readonly inProgress = signal(false);

  onPopupHidden() {
    if (!this.inProgress()) {
      this.done.emit();
    }
  }

  async submit() {
    if (this.mode() === 'publishToConnect') {
      await this.publishToConnect();
    } else {
      await this.download();
    }
  }

  async publishToConnect() {
    this.inProgress.set(true);

    try {
      const folderName = this.translocoService.translate(
        'drawingsFeature.publishDrawings.drawingsWithAnnotationsFolderName'
      );
      const folderId = await this.projectFilesFacade.getOrCreateFolder(folderName);

      for (let drawing of this.drawings()) {
        if (!drawing.isDigitalDrawing) {
          return;
        }

        const files = await this.sharedGraphicalTakeoffApi.exportDrawingsAsFiles([drawing.id], {
          includeHorizontalLengths: this.includeHorizontalLengths(),
          includeVerticalLengths: this.includeVerticalLengths(),
          includeLegend: this.includeLegend(),
        });

        await this.projectFilesFacade.uploadFileToConnect(files[0], folderId);
      }
    } catch (err) {
      this.logger.error(err);
      this.toastService.error(this.translocoService.translate('drawings.drawingExportError'));
    }

    this.inProgress.set(false);
    this.done.emit();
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
