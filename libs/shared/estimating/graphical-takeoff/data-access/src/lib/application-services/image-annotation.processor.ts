import { Injectable } from '@angular/core';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';

@Injectable({
  providedIn: 'root',
})
export class ImageAnnotationProcessor {
  readonly IMAGES_FOLDER_NAME = 'Images';

  constructor(private projectFilesFacade: ProjectFilesFacade) {}

  async uploadFile(file: File) {
    const connectFileId = await this.projectFilesFacade.uploadFileToFolderByName(
      file,
      this.IMAGES_FOLDER_NAME
    );
    return connectFileId;
  }
}
