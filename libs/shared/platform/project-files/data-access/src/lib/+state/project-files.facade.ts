import { Injectable } from '@angular/core';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';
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

  async uploadFileToFolderByName(file: File, folderName: string): Promise<string> {
    const folderId = await this.getOrCreateFolder(folderName);
    if (!folderId) {
      return;
    }

    const { connectFileIdPromise } = await this.uploadFileToConnect(file, folderId);
    const connectFileId = await connectFileIdPromise;

    return connectFileId;
  }

  async getOrCreateFolder(folderName: string): Promise<string> {
    const selectedProject = await firstValueFrom(this.projectsFacade.selectedProject$);

    const folder = await this.projectFilesService
      .getOrCreateFolder(folderName, selectedProject.id, selectedProject.rootId)
      .catch(() => {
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

  async uploadFileToConnect(file: File, rootId: string): Promise<{ connectFileIdPromise: Promise<string> }> {
    const uploadId = await this.projectFilesService.uploadFileToConnect(file, rootId);
    const result = {
      connectFileIdPromise: this.projectFilesService.getConnectFileId(uploadId).then((x) => x.fileId),
    };
    return result;
  }

  downloadConnectFile(fileId: string): Promise<Blob> {
    return this.projectFilesService.downloadConnectFile(fileId);
  }

  getConnectFileDownloadUrl(fileId: string): Promise<{ id: string; versionId: string; url: string }> {
    return this.projectFilesService.getConnectFileDownloadUrl(fileId);
  }

  renameFileInConnect(fileId: string, newFileName: string): Promise<{ id: string; name: string }> {
    return this.projectFilesService.renameFileInConnect(fileId, newFileName);
  }
}
