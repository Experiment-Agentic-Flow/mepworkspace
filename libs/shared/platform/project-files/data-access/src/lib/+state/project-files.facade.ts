import { Injectable } from '@angular/core';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs';
import { ProjectFilesService } from '../services/project-files.service';

@Injectable({
  providedIn: 'root',
})
export class ProjectFilesFacade {
  constructor(
    private mepToastService: MepToastService,
    private projectsFacade: ProjectsFacade,
    private projectFilesService: ProjectFilesService,
    private translocoService: TranslocoService
  ) {}

  readonly LIVECOUNT_IMAGES_FOLDER_NAME = 'LiveCount Images';

  async uploadFileToConnect(file: File, rootId: string) {
    const uploadId = await this.projectFilesService.uploadFileToConnect(file, rootId);
    const result = {
      connectFileIdPromise: this.projectFilesService.getConnectFileId(uploadId).then((x) => x.fileId),
    };
    return result;
  }

  downloadConnectFile(fileId: string): Promise<Blob> {
    return this.projectFilesService.downloadConnectFile(fileId);
  }

  async getOrCreateLiveCountImagesFolder(): Promise<string> {
    let projectId = '';
    let parentId = '';

    this.projectsFacade.selectedProject$.pipe(take(1)).subscribe((project) => {
      projectId = project.id;
      parentId = project.rootId;
    });

    const folder = await this.projectFilesService
      .getOrCreateFolder(this.LIVECOUNT_IMAGES_FOLDER_NAME, projectId, parentId)
      .catch((_) => {
        this.mepToastService.error(
          this.translocoService.translate(
            'projectFilesFeature.uploadImagesToConnect.toast.getOrCreateImageFolderError'
          ),
          'toastError',
          5000
        );
        return null;
      });

    return folder?.id;
  }
}
