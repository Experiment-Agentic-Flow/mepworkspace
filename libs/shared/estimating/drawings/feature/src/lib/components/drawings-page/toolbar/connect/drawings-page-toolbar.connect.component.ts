import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AddDrawingsMode, DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, FILE_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { DxContextMenuModule, DxTooltipModule } from 'devextreme-angular';
import { from, lastValueFrom, mergeMap } from 'rxjs';
import { ExportDrawingsComponent } from '../../../export-drawings/export-drawings.component';

@Component({
  selector: 'mep-drawings-page-toolbar-connect',
  imports: [DxContextMenuModule, DxTooltipModule, TranslocoDirective, ExportDrawingsComponent, IconButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mep-icon-button
      #iconButton
      [isDisabled]="isDisabled()"
      dataTestId="connectDrawingsSyncMenuButton"
      dataProductId="connectDrawingsSyncMenuButton"
      [icon]="{ svgSrc: 'assets/estimation/images/connect-square-icon.svg' }"
    />

    <dx-context-menu
      *transloco="let t; prefix: 'drawingsFeature.newDrawingList.connectSync'"
      width="auto"
      [target]="iconButton.buttonEl()"
      [position]="{ my: 'left top', at: 'left bottom', offset: '0 2' }"
      showEvent="click"
      [visible]="menuOpen()"
      (onShown)="menuOpen.set(true)"
    >
      <dxi-context-menu-item [disabled]="inProgress()">
        <div
          class="menu-item"
          data-test-id="syncDrawingsNameToTrimbleConnect"
          (click)="syncDrawingsNameToTrimbleConnect()"
        >
          <div class="icon drawings"></div>
          <span>{{ t('syncDrawingsNameToTrimbleConnect') }}</span>
        </div>
      </dxi-context-menu-item>

      <dxi-context-menu-item [disabled]="inProgress()">
        <div
          class="menu-item"
          data-test-id="uploadIndividualDrawingsToConnect"
          (click)="uploadIndividualDrawingsToTrimbleConnect()"
        >
          <div class="icon multiple-drawing-upload"></div>

          <span>{{ t('uploadIndividualDrawingsToConnect') }}</span>

          <i #helpIcon class="modus-icons">help_outlined</i>
        </div>
        <dx-tooltip [target]="helpIcon" position="right" showEvent="dxhoverstart" hideEvent="dxhoverend">
          <div *dxTemplate="let data of 'content'" style="max-width: 256px; text-wrap: wrap">
            {{ t('importingMultiPagePdfsResultsInSeparateDrawings') }}
          </div>
        </dx-tooltip>
      </dxi-context-menu-item>

      <dxi-context-menu-item [disabled]="!hasSelectedDrawings()">
        <div
          class="menu-item"
          data-test-id="publishWithAnnotationsToConnect"
          (click)="publishWithAnnotationsToTrimbleConnect()"
        >
          <div class="icon annotation"></div>
          <span>{{ t('publishWithAnnotationsToTrimbleConnect') }}</span>
        </div>
      </dxi-context-menu-item>
    </dx-context-menu>

    @if (showPublishDialog()) {
      <mep-export-drawings [mode]="'publishToConnect'" [drawings]="selectedDrawings()" (done)="onPublishDialogDone()" />
    }
  `,
  styleUrl: './drawings-page-toolbar.connect.component.scss',
})
export class DrawingsPageToolbarConnectComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly logger = inject(Logger);
  private readonly mepToastService = inject(MepToastService);
  private readonly projectFilesFacade = inject(ProjectFilesFacade);
  private readonly projectsApi = inject(ProjectsApi);
  private readonly translocoService = inject(TranslocoService);

  readonly isDisabled = computed(() => this.drawingsFacade.addDrawingsMode() !== AddDrawingsMode.AddDrawings);

  readonly menuOpen = signal(false);

  readonly selectedDrawings = this.drawingsFacade.selectedDigitalDrawings;
  readonly hasSelectedDrawings = computed(() => this.selectedDrawings().length > 0);
  readonly showPublishDialog = signal(false);

  publishWithAnnotationsToTrimbleConnect = async () => {
    this.menuOpen.set(false);
    this.showPublishDialog.set(true);
  };

  onPublishDialogDone = () => {
    this.showPublishDialog.set(false);
  };

  readonly inProgress = signal(false);

  syncDrawingsNameToTrimbleConnect = async () => {
    this.menuOpen.set(false);
    this.inProgress.set(true);
    const existingFilesAndFolders = this.projectsApi.filesAndFolders();
    const existingFiles = existingFilesAndFolders
      .filter((item) => item.tp === FILE_TYPE)
      .map((item) => ({ id: item.id, name: item.nm, parentId: item.pid }));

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
      this.inProgress.set(false);
      return;
    }

    const syncDrawing = async (drawing: Drawing) => {
      try {
        if (!drawing.connectFileId) {
          await this.uploadDrawingToTrimbleConnect(drawing, existingFiles);
        } else {
          const existingFile = existingFiles.find((file) => file.id === drawing.connectFileId);

          if (!existingFile) {
            await this.uploadDrawingToTrimbleConnect(drawing, existingFiles);
          } else {
            const drawingFileName = this.getDrawingFileName(drawing);

            if (existingFile.name !== drawingFileName) {
              const uniqueDrawingFileName = this.getUniqueDrawingFileName(
                drawingFileName,
                existingFile.parentId,
                existingFiles
              );

              //update file name into existing files array to prevent conflicts with other drawings that are being synced later
              const existingFileIndex = existingFiles.findIndex((file) => file.id === drawing.connectFileId);
              if (existingFileIndex !== -1) {
                existingFiles[existingFileIndex].name = uniqueDrawingFileName;
              }
              await this.projectFilesFacade.renameFileInConnect(drawing.connectFileId, uniqueDrawingFileName);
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
    this.inProgress.set(false);
  };

  uploadIndividualDrawingsToTrimbleConnect = async () => {
    this.menuOpen.set(false);
    this.inProgress.set(true);
    // arrow function to preserve 'this' context
    const existingFilesAndFolders = this.projectsApi.filesAndFolders();
    const existingFiles = existingFilesAndFolders
      .filter((item) => item.tp === FILE_TYPE)
      .map((item) => ({ id: item.id, name: item.nm, parentId: item.pid }));

    const drawings = this.drawingsFacade.allActiveDrawings();
    const drawingsToSync = drawings.filter((drawing) => {
      if (!drawing.pngPath) {
        return false;
      }

      if (!drawing.connectFileId) {
        return true;
      }

      const fileStillExistsInConnect = existingFiles.some((item) => item.id === drawing.connectFileId);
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
      this.inProgress.set(false);
      return;
    }

    this.mepToastService.info(this.translate('totalCountDrawingWillBeUploaded', { totalCount: drawingsToSync.length }));

    let successCount = 0;
    let failedCount = 0;

    const syncDrawing = async (drawing: Drawing) => {
      try {
        await this.uploadDrawingToTrimbleConnect(drawing, existingFiles);

        // notify progress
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
    };

    const maxConcurrentCount = 20;
    await lastValueFrom(from(drawingsToSync).pipe(mergeMap((drawing) => syncDrawing(drawing), maxConcurrentCount)));

    if (failedCount > 0) {
      this.mepToastService.error(this.translate('failCountFailedToUpload', { failCount: failedCount }));
    } else {
      this.mepToastService.success(this.translate('totalCountUploaded', { totalCount: successCount }));
    }

    this.projectsApi.getFilesAndFolders();

    this.inProgress.set(false);
  };

  private async uploadDrawingToTrimbleConnect(
    drawing: Drawing,
    existingFiles: { id: string; name: string; parentId: string }[]
  ) {
    // 1. get drawing file (download from S3)
    const blob = await fetch(drawing.pdfPath || drawing.pngPath).then((res) => res.blob());

    const selectedProject = this.projectsApi.selectedProject();
    const existingFolderId =
      drawing.connectFileId && existingFiles.find((item) => item.id === drawing.connectFileId)?.parentId;
    const uploadFolderId = existingFolderId || selectedProject.rootId;

    const drawingFileName = this.getDrawingFileName(drawing);
    const uniqueDrawingFileName = this.getUniqueDrawingFileName(drawingFileName, uploadFolderId, existingFiles);

    const file = new File([blob], uniqueDrawingFileName, { type: blob.type });

    const existingFile = { id: undefined, name: uniqueDrawingFileName, parentId: uploadFolderId };
    existingFiles.push(existingFile);

    // 2. upload drawing file to Connect
    const uploadResult = await this.projectFilesFacade.uploadFileToConnect(file, uploadFolderId);

    // 3. update drawing with new Connect file id
    const connectFileId = await uploadResult.connectFileIdPromise;

    existingFile.id = connectFileId;

    // known issue: patch is not awaited here, so potential failures are not shown to the user
    this.drawingsFacade.patchDrawing(drawing.id, { connectFileId });
  }

  private getDrawingFileName(drawing: Drawing): string {
    const drawingTitle = this.getDrawingTitle(drawing);
    const extension = drawing.pdfPath ? 'pdf' : 'png';
    const sanitizedFileName = this.replaceIllegalFilenameCharacters(drawingTitle);
    return `${sanitizedFileName.trim()}.${extension}`;
  }

  private getUniqueDrawingFileName(
    drawingFileName: string,
    folderId: string,
    existingFiles: { id: string; name: string; parentId: string }[]
  ): string {
    const existingFileNames = existingFiles.filter((item) => item.parentId === folderId).map((file) => file.name);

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
