import { Injectable } from '@angular/core';
import { ProjectFilesService } from '../services/project-files.service';

@Injectable({
  providedIn: 'root',
})
export class ProjectFilesFacade {
  constructor(private projectFilesService: ProjectFilesService) {}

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
}
