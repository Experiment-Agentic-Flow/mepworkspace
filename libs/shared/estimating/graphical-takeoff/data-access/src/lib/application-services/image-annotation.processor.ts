import { Injectable } from '@angular/core';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class ImageAnnotationProcessor {
  readonly IMAGES_FOLDER_NAME = 'Images';
  readonly acceptedFilesExtensions: string[] = ['.png', '.jpg', '.jpeg'];

  constructor(
    private mepToastService: MepToastService,
    private projectFilesFacade: ProjectFilesFacade,
    private translocoService: TranslocoService
  ) {}

  async uploadFile(file: File) {
    if (!this.isFileExtensionAccepted(file)) {
      this.mepToastService.warning(
        this.translocoService.translate('graphicalTakeoffDataAccess.uploadImagesToConnect.acceptedImageTypes')
      );
      return;
    }

    await this.projectFilesFacade.uploadFileToFolderByName(file, this.IMAGES_FOLDER_NAME);
  }

  private isFileExtensionAccepted(file: File): boolean {
    const fileExtension = file.name.split('.').pop().toLowerCase();
    return this.acceptedFilesExtensions.includes('.' + fileExtension);
  }
}
