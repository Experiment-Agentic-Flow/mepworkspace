import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { firstValueFrom } from 'rxjs';
import { TCPSClient, Project, FileEntry } from 'trimble-connect-sdk';

/**
 * FAB UI-specific service for 3D Viewer functionality
 * Handles Trimble Connect file operations and model conversions
 * 
 * This service is specific to FAB UI and should NOT be in shared platform libraries.
 */
@Injectable({
  providedIn: 'root',
})
export class FabUi3DViewerService {
  constructor(
    @Inject(TRIMBLE_CONNECT_API_URI) private connectURI: string,
    private httpClient: HttpClient
  ) {}

  /**
   * Get download URL for a Trimble Connect file
   * https://app.swaggerhub.com/apis/Trimble-Connect/tcps/2.0#/Files/DownloadURL
   * 
   * @param fileId - The file ID to get download URL for
   * @param format - Optional format parameter (e.g., 'trb' to get converted model)
   * @returns Promise with file download information
   * 
   * @example
   * {
   *   "id": "woC32em2Fb0",
   *   "versionId": "sdXH7RAh3Rk",
   *   "url": "https://fs-us1.staging-tdata-cdn.com/..."
   * }
   */
  getConnectFileDownloadUrl(fileId: string, format?: string): Promise<{ id: string; versionId: string; url: string }> {
    let url = `${this.connectURI}/files/fs/${fileId}/downloadurl`;
    if (format) {
      url += `?format=${format}`;
    }
    const request$ = this.httpClient.get<{ id: string; versionId: string; url: string }>(url);
    return firstValueFrom(request$);
  }

  /**
   * Triggers conversion of a file to TRB format (for IFC/RVT/SKP files)
   * Uses Trimble Connect SDK to initiate the conversion process
   * 
   * @param project - The Trimble Connect project
   * @param file - The file to convert
   * @returns Promise that resolves when conversion is triggered
   * @throws Error if conversion fails or file is invalid
   */
  async triggerFileConversion(project: Project, file: FileEntry): Promise<void> {
    console.log(`🔄 Triggering TRB conversion for file: ${file.name || file.id}`);
    try {
      await TCPSClient.assimilateFile(project, file, 'TRB');
      console.log(`✅ Conversion triggered successfully`);
    } catch (error: any) {
      // Check if it's a retry error (file already being processed)
      if (error?.response?.status === 400 && error?.errorCode === 'InvalidOperation') {
        console.log(`ℹ️ File is already being processed, continuing...`);
        return; // Not an error, just already in progress
      }
      console.error(`❌ Failed to trigger conversion:`, error);
      throw new Error(`Failed to trigger conversion: ${error?.message || 'Unknown error'}`);
    }
  }

  /**
   * Polls the conversion status of a file until completion
   * Makes repeated requests to check conversion progress
   * 
   * @param project - The Trimble Connect project
   * @param fileId - The file ID
   * @param versionId - The version ID
   * @param maxAttempts - Maximum number of polling attempts (default: 60 = 5 minutes)
   * @param pollInterval - Polling interval in milliseconds (default: 5000 = 5 seconds)
   * @returns Promise that resolves with final status (100) when conversion is complete
   * @throws Error if conversion fails or times out
   */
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
        const response = await TCPSClient.getFileStatus(project, fileId, versionId, 'trb');
        const status = response.data.status;
        console.log(`📊 Conversion progress: ${status}% (attempt ${attempt}/${maxAttempts})`);

        // Status is 0-100 for progress, negative for error, 100 for complete
        if (status < 0) {
          throw new Error(`Conversion failed with status: ${status}`);
        }

        if (status === 100) {
          console.log(`✅ Conversion complete!`);
          return status;
        }

        // Wait before next poll
        await new Promise(resolve => setTimeout(resolve, pollInterval));
      } catch (error: any) {
        console.error(`❌ Error polling status:`, error);
        throw new Error(`Failed to get file status: ${error?.message || 'Unknown error'}`);
      }
    }

    throw new Error(`Conversion timeout after ${maxAttempts} attempts`);
  }

  /**
   * Triggers conversion and waits for it to complete
   * Combines trigger and polling into a single operation
   * 
   * @param project - The Trimble Connect project
   * @param file - The file to convert
   * @returns Promise that resolves when conversion is complete
   * @throws Error if conversion fails at any stage
   */
  async convertFileToTRB(project: Project, file: FileEntry): Promise<void> {
    await this.triggerFileConversion(project, file);
    await this.pollConversionStatus(project, file.id, file.versionId || file.id);
  }
}


