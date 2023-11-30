import { Component, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-add-drawings-without-connect',
  templateUrl: './add-drawings-without-connect.component.html',
  styleUrls: ['./add-drawings-without-connect.component.scss'],
})
export class AddDrawingsWithoutConnectComponent {
  @ViewChild('closeModal') private closeModal: ElementRef;
  @Output() close = new EventEmitter();
  @Output() isCreateNewProjectPopupVisible = new EventEmitter<boolean>();
  @Output() isSelectExistingProjectPopupVisible = new EventEmitter<boolean>();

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
    private readonly stateService: StateService
  ) {
    this.stateService.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateName = selectedEstimate.name;
      this.selectedEstimateId = selectedEstimate.id;
    });
  }

  public cancelAddDrawingsModal() {
    this.close.emit();
  }

  public createNewProject() {
    this.isCreateNewProjectPopupVisible.emit(true);
  }

  public selectExistingProject() {
    this.isSelectExistingProjectPopupVisible.emit(true);
  }

  onFileUploaded = async (file: File) => {
    this.isDropZoneActive = false;
    this.uploadInProgress = true;

    const fileToUpload = { name: file.name, uploadInProgress: true, uploadSuccessIcon: true };
    this.filesToUpload.push(fileToUpload);

    try {
      await this.drawingsFacade.uploadDrawings(
        [{ blob: file, fileName: file.name, connectFileId: null }],
        this.selectedEstimateId
      );

      fileToUpload.uploadInProgress = false;
    } catch (error) {
      fileToUpload.uploadInProgress = false;
      fileToUpload.uploadSuccessIcon = false;
      console.error(error);
    }
  };
}
