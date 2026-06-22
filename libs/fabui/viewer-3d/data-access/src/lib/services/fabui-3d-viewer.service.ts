import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { firstValueFrom } from 'rxjs';
import { FileEntry, Project } from 'trimble-connect-sdk';

@Injectable({
  providedIn: 'root',
})
export class FabUi3DViewerService {
  constructor(
    @Inject(TRIMBLE_CONNECT_API_URI) private connectURI: string,
    private httpClient: HttpClient
  ) {}

  getConnectFileDownloadUrl(fileId: string, format?: string): Promise<{ id: string; versionId: string; url: string }> {
    let url = `${this.connectURI}/files/fs/${fileId}/downloadurl`;
    if (format) {
      url += `?format=${format}`;
    }
    const request$ = this.httpClient.get<{ id: string; versionId: string; url: string }>(url);
    return firstValueFrom(request$);
  }

  async triggerFileConversion(project: Project, file: FileEntry): Promise<void> {
    console.log(`🔄 Triggering TRB conversion for file: ${file.name || file.id}`);
    try {
      const url = `${this.connectURI}/files/${file.id}/process?format=TRB`;
      console.log(`🔍 POST ${url}`);

      const request$ = this.httpClient.post(url, {});
      await firstValueFrom(request$);
      console.log(`✅ Conversion triggered successfully`);
    } catch (error: any) {
      if (error?.status === 400 && error?.error?.errorCode === 'InvalidOperation') {
        console.log(`ℹ️ File is already being processed, continuing...`);
        return;
      }
      console.error(`❌ Failed to trigger conversion:`, error);
      throw new Error(`Failed to trigger conversion: ${error?.message || 'Unknown error'}`);
    }
  }

  async pollConversionStatus(
    project: Project,
    fileId: string,
    versionId: string,
    maxAttempts: number = 60,
    pollInterval: number = 5000
  ): Promise<number> {
    console.log(`⏳ Polling conversion status for file: ${fileId}`);

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const url = `${this.connectURI}/files/${fileId}/status?versionId=${versionId}&format=trb`;
        const response = await firstValueFrom(this.httpClient.get<{ status: number }>(url));
        const status = response.status;
        console.log(`📊 Conversion progress: ${status}% (attempt ${attempt}/${maxAttempts})`);

        if (status < 0) {
          throw new Error(`Conversion failed with status: ${status}`);
        }

        if (status === 100) {
          console.log(`✅ Conversion complete!`);
          return status;
        }

        await new Promise((resolve) => setTimeout(resolve, pollInterval));
      } catch (error: any) {
        console.error(`❌ Error polling status:`, error);
        throw new Error(`Failed to get file status: ${error?.message || 'Unknown error'}`);
      }
    }

    throw new Error(`Conversion timeout after ${maxAttempts} attempts`);
  }

  async convertFileToTRB(project: Project, file: FileEntry): Promise<void> {
    await this.triggerFileConversion(project, file);
    await this.pollConversionStatus(project, file.id, file.versionId || file.id);
  }

  async isFileConvertedToTRB(fileId: string): Promise<boolean> {
    try {
      await this.getConnectFileDownloadUrl(fileId, 'trb');
      return true;
    } catch (error: any) {
      if (error?.status === 404) {
        return false;
      }
      console.warn(`⚠️ Error checking conversion status for ${fileId}:`, error);
      return false;
    }
  }
}