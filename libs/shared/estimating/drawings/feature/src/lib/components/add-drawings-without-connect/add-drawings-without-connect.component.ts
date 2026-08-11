import { Component, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TextSearchApiService } from '@hcworkspace/shared/estimating/text-search/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LinkEstimateWithoutProjectComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { TranslocoDirective } from '@jsverse/transloco';
import { take } from 'rxjs/operators';
import { AddDrawingsAutoRenameCheckboxComponent } from '../add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component';
import { DrawingFileUploaderComponent } from '../drawing-file-uploader/drawing-file-uploader.component';

@Component({
  selector: 'mep-add-drawings-without-connect',
  imports: [
    AddDrawingsAutoRenameCheckboxComponent,
    DrawingFileUploaderComponent,
    LinkEstimateWithoutProjectComponent,
    TranslocoDirective,
  ],
  templateUrl: './add-drawings-without-connect.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./add-drawings-without-connect.component.scss'],
})
export class AddDrawingsWithoutConnectComponent {
  readonly close = output<void>();

  readonly autoRenamePrefix = signal('');
  readonly autoRenameSuffix = signal('');
  readonly isAutoRenameEnabled = this.drawingsFacade.isAutoRenameEnabled;
  readonly isDrawingExtractionEnabled = this.drawingsFacade.runTitleBlockExtraction;
  isDropZoneActive = false;
  uploadInProgress = false;
  filesToUpload: {
    name: string;
    uploadInProgress: boolean;
    uploadSuccessIcon: boolean;
  }[] = [];
  selectedEstimateName: string;
  selectedEstimateId: string;

  constructor(
    private readonly drawingsFacade: DrawingsFacade,
    private estimatesApi: EstimatesApi,
    private readonly textSearchApiService: TextSearchApiService
  ) {
    this.estimatesApi.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateName = selectedEstimate.name;
      this.selectedEstimateId = selectedEstimate.id;
    });
  }

  onFileUploaded = async (file: File) => {
    this.close.emit();

    this.isDropZoneActive = false;
    this.uploadInProgress = true;

    const fileToUpload = { name: file.name, uploadInProgress: true, uploadSuccessIcon: true };
    this.filesToUpload.push(fileToUpload);

    try {
      const isAutoRenameEnabled = this.isDrawingExtractionEnabled() ? this.isAutoRenameEnabled() : false;

      await this.drawingsFacade.uploadDrawings([{ blob: file, fileName: file.name, connectFileId: null }], {
        estimateId: this.selectedEstimateId,
        autoRenameDrawings: isAutoRenameEnabled,
        autoRenamePrefix: isAutoRenameEnabled ? this.autoRenamePrefix() : undefined,
        autoRenameSuffix: isAutoRenameEnabled ? this.autoRenameSuffix() : undefined,
        storeFileTextData: this.textSearchApiService.isTextSearchEnabled(),
      });

      fileToUpload.uploadInProgress = false;
    } catch (error) {
      fileToUpload.uploadInProgress = false;
      fileToUpload.uploadSuccessIcon = false;
      console.error(error);
    }
  };
}
