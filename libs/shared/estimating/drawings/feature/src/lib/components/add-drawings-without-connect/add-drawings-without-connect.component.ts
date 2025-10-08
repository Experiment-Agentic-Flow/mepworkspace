import { Component, EventEmitter, Output } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { take } from 'rxjs/operators';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';

@Component({
  selector: 'mep-add-drawings-without-connect',
  templateUrl: './add-drawings-without-connect.component.html',
  styleUrls: ['./add-drawings-without-connect.component.scss'],
  standalone: false,
})
export class AddDrawingsWithoutConnectComponent {
  @Output() close = new EventEmitter();
  @Output() isCreateNewProjectPopupVisible = new EventEmitter<boolean>();
  @Output() isSelectExistingProjectPopupVisible = new EventEmitter<boolean>();
  readonly isAutoRenameEnabled = this.drawingsFacade.isAutoRenameEnabled;
  readonly isDrawingExtractionEnabled = this.sharedGraphicalTakeoffFeatures.aiRename();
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
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures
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
      await this.drawingsFacade.uploadDrawings(
        [{ blob: file, fileName: file.name, connectFileId: null }],
        this.selectedEstimateId,
        this.isDrawingExtractionEnabled ? this.isAutoRenameEnabled() : false
      );

      fileToUpload.uploadInProgress = false;
    } catch (error) {
      fileToUpload.uploadInProgress = false;
      fileToUpload.uploadSuccessIcon = false;
      console.error(error);
    }
  };
}
