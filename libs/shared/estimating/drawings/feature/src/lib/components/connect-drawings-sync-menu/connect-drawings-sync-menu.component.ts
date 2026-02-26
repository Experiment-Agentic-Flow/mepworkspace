import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, FILE_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { DxContextMenuModule, DxTooltipModule } from 'devextreme-angular';
import { from, lastValueFrom, mergeMap } from 'rxjs';
import { ExportDrawingsComponent } from '../export-drawings/export-drawings.component';

@Component({
  selector: 'mep-connect-drawings-sync-menu',
  imports: [DxContextMenuModule, DxTooltipModule, TranslocoDirective, ExportDrawingsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dx-context-menu
      *transloco="let t; prefix: 'drawingsFeature.newDrawingList.connectSync'"
      width="auto"
      [target]="target()"
      [position]="{ my: 'right top', at: 'right bottom', offset: '0 2' }"
      showEvent="click"
    >
      <dxi-item [onClick]="syncDrawingsNameToTrimbleConnect" [disabled]="disableSyncDrawingsNamesButton()">
        <div class="menu-item" data-test-id="syncDrawingsNameToTrimbleConnect">
          <div class="icon drawings"></div>
          <span>{{ t('syncDrawingsNameToTrimbleConnect') }}</span>
        </div>
      </dxi-item>

      <dxi-item [onClick]="uploadIndividualDrawingsToTrimbleConnect">
        <div class="menu-item" data-test-id="uploadIndividualDrawingsToConnect">
          <div class="icon multiple-drawing-upload"></div>

          <span>{{ t('uploadIndividualDrawingsToConnect') }}</span>

          <div #helpIcon class="icon help-outlined"></div>
        </div>
        <dx-tooltip [target]="helpIcon" position="right" showEvent="dxhoverstart" hideEvent="dxhoverend">
          <div *dxTemplate="let data of 'content'" style="max-width: 256px; text-wrap: wrap">
            {{ t('importingMultiPagePdfsResultsInSeparateDrawings') }}
          </div>
        </dx-tooltip>
      </dxi-item>

      <dxi-item [onClick]="publishWithAnnotationsToTrimbleConnect" [disabled]="!hasSelectedDrawings()">
        <div class="menu-item" data-test-id="publishWithAnnotationsToConnect">
          <div class="icon annotation"></div>
          <span>{{ t('publishWithAnnotationsToTrimbleConnect') }}</span>
        </div>
      </dxi-item>
    </dx-context-menu>

    @if (showPublishDialog()) {
      <mep-export-drawings [mode]="'publishToConnect'" [drawings]="selectedDrawings()" (done)="onPublishDialogDone()" />
    }
  `,
  styleUrl: './connect-drawings-sync-menu.component.scss',
})
export class ConnectDrawingsSyncMenuComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly logger = inject(Logger);
  private readonly mepToastService = inject(MepToastService);
  private readonly projectFilesFacade = inject(ProjectFilesFacade);
  private readonly projectsApi = inject(ProjectsApi);
  private readonly translocoService = inject(TranslocoService);

  /** The target element that the menu is attached to. */
  readonly target = input.required<string | Element>();

  readonly selectedDrawings = input.required<Drawing[]>();
  readonly hasSelectedDrawings = computed(() => this.selectedDrawings().length > 0);
  readonly showPublishDialog = signal(false);

  publishWithAnnotationsToTrimbleConnect = async () => {
    this.showPublishDialog.set(true);
  };

  onPublishDialogDone = () => {
    this.showPublishDialog.set(false);
  };

  readonly disableSyncDrawingsNamesButton = signal(false);

  syncDrawingsNameToTrimbleConnect = async () => {
    this.disableSyncDrawingsNamesButton.set(true);
    const existingFilesAndFolders = this.projectsApi.filesAndFolders();
    const existingFiles = existingFilesAndFolders
      .filter((item) => item.tp === FILE_TYPE)
      .map((item) => ({ id: item.id, name: item.nm }));

    const drawings = this.drawingsFacade.allActiveDrawings();
    const drawingsToSync = drawings.filter((drawing) => {
      if (!drawing.pngPath) {
        return false;
      }

      if (!drawing.connectFileId) {
        return true;
      }

      const drawingFileName = this.getDrawingFileName(drawing);
      const fileStillExistsInConnect = existingFiles.some(
        (item) => item.id === drawing.connectFileId && item.name === drawingFileName
      );
      if (!fileStillExistsInConnect) {
        return true;
      }

      const multipleDrawingsAreAssociatedWithTheSameConnectFile = drawings.some((otherDrawing) => {
        return otherDrawing.id !== drawing.id && otherDrawing.connectFileId === drawing.connectFileId;
      });
      return multipleDrawingsAreAssociatedWithTheSameConnectFile;
    });

    if (drawingsToSync.length === 0) {
      this.disableSyncDrawingsNamesButton.set(false);
      return;
    }

    const syncDrawing = async (drawing: Drawing) => {
      try {
        if (!drawing.connectFileId) {
          await this.uploadDrawingToTrimbleConnect(drawing);
        } else {
          const existingFile = existingFiles.find((file) => file.id === drawing.connectFileId);

          if (!existingFile) {
            await this.uploadDrawingToTrimbleConnect(drawing);
          } else {
            const drawingFileName = this.getDrawingFileName(drawing);

            if (existingFile.name !== drawingFileName) {
              await this.projectFilesFacade.renameFileInConnect(drawing.connectFileId, drawingFileName);
            }
          }
        }
      } catch (e) {
        this.logger.error('Error syncing drawing name to Trimble Connect.', e);
      }
    };

    const maxConcurrentCount = 20;
    await lastValueFrom(from(drawingsToSync).pipe(mergeMap((drawing) => syncDrawing(drawing), maxConcurrentCount)));

    this.projectsApi.getFilesAndFolders();
    this.disableSyncDrawingsNamesButton.set(false);
  };

  uploadIndividualDrawingsToTrimbleConnect = async () => {
    // arrow function to preserve 'this' context
    const existingFilesAndFolders = this.projectsApi.filesAndFolders();

    const drawings = this.drawingsFacade.allActiveDrawings();
    const drawingsToSync = drawings.filter((drawing) => {
      if (!drawing.pngPath) {
        return false;
      }

      if (!drawing.connectFileId) {
        return true;
      }

      const fileStillExistsInConnect = existingFilesAndFolders.some((item) => item.id === drawing.connectFileId);
      if (!fileStillExistsInConnect) {
        return true;
      }

      const multipleDrawingsAreAssociatedWithTheSameConnectFile = drawings.some((otherDrawing) => {
        return otherDrawing.id !== drawing.id && otherDrawing.connectFileId === drawing.connectFileId;
      });
      return multipleDrawingsAreAssociatedWithTheSameConnectFile;
    });

    if (drawingsToSync.length === 0) {
      this.mepToastService.success(this.translate('allDrawingsAreAlreadyIndividuallyInConnect'));
      return;
    }

    this.mepToastService.info(this.translate('totalCountDrawingWillBeUploaded', { totalCount: drawingsToSync.length }));

    let successCount = 0;
    let failedCount = 0;

    const syncDrawing = async (drawing: Drawing) => {
      try {
        await this.uploadDrawingToTrimbleConnect(drawing);

        // 4. notify progress/success
        successCount++;
        if (successCount + failedCount < drawingsToSync.length) {
          this.mepToastService.info(
            this.translate('doneCountOutOfTotalCountUploaded', {
              doneCount: successCount,
              totalCount: drawingsToSync.length,
            })
          );
        }
      } catch (e) {
        this.logger.error('Error uploading individual drawing to Trimble Connect.', e);
        failedCount++;
      }

      if (successCount + failedCount === drawingsToSync.length) {
        this.projectsApi.getFilesAndFolders();

        if (failedCount > 0) {
          this.mepToastService.error(this.translate('failCountFailedToUpload', { failCount: failedCount }));
        } else {
          this.mepToastService.success(this.translate('totalCountUploaded', { totalCount: successCount }));
        }
      }
    };

    const maxConcurrentCount = 20;
    await lastValueFrom(from(drawingsToSync).pipe(mergeMap((drawing) => syncDrawing(drawing), maxConcurrentCount)));
  };

  private async uploadDrawingToTrimbleConnect(drawing: Drawing) {
    // 1. get drawing file (download from S3)
    const blob = await fetch(drawing.pdfPath || drawing.pngPath).then((res) => res.blob());

    const selectedProject = this.projectsApi.selectedProject();
    const existingFilesAndFolders = this.projectsApi.filesAndFolders();
    const existingFolderId =
      drawing.connectFileId && existingFilesAndFolders.find((item) => item.id === drawing.connectFileId)?.pid;
    const uploadFolderId = existingFolderId || selectedProject.rootId;

    const drawingFileName = this.getDrawingFileName(drawing);
    const uniqueDrawingFileName = this.getUniqueDrawingFileName(drawingFileName, uploadFolderId);

    const file = new File([blob], uniqueDrawingFileName, { type: blob.type });

    // 2. upload drawing file to Connect
    const uploadResult = await this.projectFilesFacade.uploadFileToConnect(file, uploadFolderId);

    // 3. update drawing with new Connect file id
    const connectFileId = await uploadResult.connectFileIdPromise;

    // known issue: patch is not awaited here, so potential failures are not shown to the user
    this.drawingsFacade.patchDrawing(drawing.id, { connectFileId });
  }

  private getDrawingFileName(drawing: Drawing): string {
    const drawingTitle = this.getDrawingTitle(drawing);
    const extension = drawing.pdfPath ? 'pdf' : 'png';
    const sanitizedFileName = this.replaceIllegalFilenameCharacters(drawingTitle);
    return `${sanitizedFileName.trim()}.${extension}`;
  }

  private getUniqueDrawingFileName(drawingFileName: string, folderId: string): string {
    const existingFilesAndFolders = this.projectsApi.filesAndFolders();
    const existingFileNames = existingFilesAndFolders
      .filter((item) => item.tp === FILE_TYPE && item.pid === folderId)
      .map((file) => file.nm);

    let uniqueFileName = drawingFileName;
    let counter = 1;

    while (existingFileNames.includes(uniqueFileName)) {
      const nameWithoutExtension = drawingFileName.substring(0, drawingFileName.lastIndexOf('.'));
      const extension = drawingFileName.substring(drawingFileName.lastIndexOf('.'));
      uniqueFileName = `${nameWithoutExtension} (${counter})${extension}`;
      counter++;
    }

    return uniqueFileName;
  }

  private getDrawingTitle(drawing: Drawing) {
    return drawing.numberText ? `${drawing.numberText} - ${drawing.name}` : drawing.name;
  }

  private replaceIllegalFilenameCharacters(filename: string): string {
    const trim = filename.trim();
    const trimmedDots = trim.replace(/^\.+|\.+$/g, ''); // remove leading and trailing dots
    const removedIllegalChars = trimmedDots.replace(/[*]/g, ''); // remove illegal characters inside of name
    const encoded = encodeURIComponent(removedIllegalChars);
    const result = encoded.replace(/%20/g, ' '); // space is ok, add it back after encoding
    return result;
  }

  private translate(key: string, params?: Record<string, any>): string {
    return this.translocoService.translate(`drawingsFeature.newDrawingList.connectSync.${key}`, params);
  }
}
