import { Component, ViewChild } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { take } from 'rxjs/operators';
import { AddDrawingsAutoRenameCheckboxComponent } from '../add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component';

@Component({
  selector: 'mep-add-drawings-without-connect',
  templateUrl: './add-drawings-without-connect.component.html',
  styleUrls: ['./add-drawings-without-connect.component.scss'],
  standalone: false,
})
export class AddDrawingsWithoutConnectComponent {
  @ViewChild('autoRenameCheckbox') autoRenameCheckbox?: AddDrawingsAutoRenameCheckboxComponent;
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
    private estimatesApi: EstimatesApi
  ) {
    this.estimatesApi.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateName = selectedEstimate.name;
      this.selectedEstimateId = selectedEstimate.id;
    });
  }

  onFileUploaded = async (file: File) => {
    this.isDropZoneActive = false;
    this.uploadInProgress = true;

    const fileToUpload = { name: file.name, uploadInProgress: true, uploadSuccessIcon: true };
    this.filesToUpload.push(fileToUpload);

    try {
      const isAutoRenameEnabled = this.isDrawingExtractionEnabled() ? this.isAutoRenameEnabled() : false;
      const autoRenameValues = isAutoRenameEnabled && this.autoRenameCheckbox
        ? this.autoRenameCheckbox.getAutoRenameValues()
        : { prefix: '', suffix: '' };

      await this.drawingsFacade.uploadDrawings(
        [{ blob: file, fileName: file.name, connectFileId: null }],
        this.selectedEstimateId,
        isAutoRenameEnabled,
        autoRenameValues.prefix,
        autoRenameValues.suffix
      );

      if (this.autoRenameCheckbox) {
        this.autoRenameCheckbox.clear();
      }

      fileToUpload.uploadInProgress = false;
    } catch (error) {
      fileToUpload.uploadInProgress = false;
      fileToUpload.uploadSuccessIcon = false;
      console.error(error);
    }
  };
}
