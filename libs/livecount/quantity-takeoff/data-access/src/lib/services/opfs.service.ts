/**
 * OPFS
 * Handles low-level file system operations using the Origin Private File System API
 */

// Import type declarations for the FileSystem Access API
import { Injectable } from '@angular/core';
import { ConnectFileItem } from '../models/connect-file-data.interface';

@Injectable({
  providedIn: 'root',
})
export class OPFSService {
  private root: FileSystemDirectoryHandle | null = null;
  private readonly connectFilesDir = 'connect-files';
  private readonly estimatesDir = 'estimates';

  /**
   * Initialize the OPFS file system
   */
  async initialize(): Promise<boolean> {
    try {
      // Access the root directory of OPFS
      this.root = await navigator.storage.getDirectory();
      return true;
    } catch (error) {
      this.handleError('Failed to initialize OPFS:', error instanceof Error ? error.message : String(error));
      this.root = null;
      return false;
    }
  }

  /**
   * Ensures the root directory is initialized
   * @returns Promise resolving to the initialized root directory or throws if initialization fails
   */
  private async ensureRootInitialized(): Promise<FileSystemDirectoryHandle> {
    if (!this.root) {
      const initialized = await this.initialize();
      if (!initialized || !this.root) {
        this.handleError('Failed to initialize OPFS root directory');
      }
    }
    return this.root;
  }

  /**
   * Get or create the connect files directory
   */
  private async getConnectFilesDirectory(): Promise<FileSystemDirectoryHandle> {
    const root = await this.ensureRootInitialized();
    try {
      return await root.getDirectoryHandle(this.connectFilesDir, { create: true });
    } catch (error) {
      this.handleError(
        'Failed to get or create connect files directory:',
        error,
        'Connect files directory not initialized'
      );
    }
  }

  /**
   * Get or create the estimates data directory
   */
  private async getEstimatesDirectory(): Promise<FileSystemDirectoryHandle> {
    const root = await this.ensureRootInitialized();
    try {
      return await root.getDirectoryHandle(this.estimatesDir, { create: true });
    } catch (error) {
      this.handleError('Failed to get or create estimates directory:', error, 'Estimates directory not initialized');
    }
  }

  /**
   * Save connect file data to a JSON file using SyncAccessHandle for better performance
   * @returns Promise<boolean> indicating whether the save operation was successful
   */
  async saveConnectFileData(connectFileId: string, data: ConnectFileItem[]): Promise<boolean> {
    try {
      const connectFilesDirHandle = await this.getConnectFilesDirectory();

      // Create or get a file with the connectFileId as name
      const fileHandle = await connectFilesDirHandle.getFileHandle(`${connectFileId}.json`, { create: true });

      // Use the common file writing helper
      return this.writeJsonToFile(fileHandle, data, `connect file ${connectFileId}`);
    } catch (error) {
      this.handleError(`Failed to save connect file data for ${connectFileId}:`, error);
      return false; // Operation failed
    }
  }

  /**
   * Load connect file data from a JSON file
   */
  async loadConnectFileData(connectFileId: string): Promise<ConnectFileItem[]> {
    try {
      const connectFilesDirHandle = await this.getConnectFilesDirectory();

      // Get the file handle
      const fileHandle = await connectFilesDirHandle.getFileHandle(`${connectFileId}.json`);

      // Use the common file reading helper
      return await this.readJsonFromFile<ConnectFileItem[]>(fileHandle, `connect file ${connectFileId}`, []);
    } catch (error) {
      this.handleError(`Connect file ${connectFileId} not found or corrupted: ${error.message}`);
    }
  }

  /**
   * List all connect files (returns file names without .json extension)
   */
  async listConnectFiles(): Promise<string[]> {
    const connectFilesDirHandle = await this.getConnectFilesDirectory();
    const connectFiles: string[] = [];

    // Iterate through all entries in the directory
    for await (const [name, entry] of (connectFilesDirHandle as any).entries()) {
      // Only include files with .json extension
      if (entry.kind === 'file' && name.endsWith('.json')) {
        connectFiles.push(name.slice(0, -5));
      }
    }

    return connectFiles;
  }

  /**
   * Check if a connect file exists
   * Returns true if the file exists, false otherwise
   */
  async connectFileExists(connectFileId: string): Promise<boolean> {
    const connectFilesDirHandle = await this.getConnectFilesDirectory();

    try {
      // Check if the file exists
      await connectFilesDirHandle.getFileHandle(`${connectFileId}.json`);
      return true;
    } catch (error) {
      return false; // File does not exist
    }
  }

  /**
   * Erase all estimate data for a specific estimate
   * This deletes the entire subfolder for the estimate, including all files within it
   * @param estimateId The ID of the estimate to erase
   * @return Promise<boolean> indicating whether the erase operation was successful
   */
  async eraseEstimateData(estimateId: string): Promise<boolean> {
    const estimatesDirHandle = await this.getEstimatesDirectory();

    try {
      // Remove the entire estimate subfolder
      await estimatesDirHandle.removeEntry(estimateId, { recursive: true });
      return true;
    } catch (error) {
      this.handleError(`Failed to delete estimate subfolder ${estimateId}:`, error);
      return false;
    }
  }

  /**
   * Delete a connect file
   */
  async deleteConnectFile(connectFileId: string): Promise<boolean> {
    const connectFilesDirHandle = await this.getConnectFilesDirectory();

    try {
      // Remove the file
      await connectFilesDirHandle.removeEntry(`${connectFileId}.json`);
      return true;
    } catch (error) {
      this.handleError(`Failed to delete connect file ${connectFileId}:`, error);
      return false;
    }
  }

  /**
   * Save cumulative items data for an estimate
   * This stores consolidated data from multiple connect files associated with an estimate
   * The data is saved to items.json in the estimate's subfolder
   * @returns Promise<boolean> indicating whether the save operation was successful
   */
  async saveEstimateItems(estimateId: string, items: ConnectFileItem[]): Promise<boolean> {
    return this.saveEstimateFile(estimateId, 'items.json', items);
  }

  /**
   * Save cumulative elements data for an estimate
   * This stores consolidated elements from multiple connect files associated with an estimate
   * The data is saved to elements.json in the estimate's subfolder
   * @returns Promise<boolean> indicating whether the save operation was successful
   */
  async saveEstimateElements(estimateId: string, elements: ConnectFileItem[]): Promise<boolean> {
    return this.saveEstimateFile(estimateId, 'elements.json', elements);
  }

  /**
   * Helper method to save a file within an estimate's subfolder
   * Creates the estimate subfolder if it doesn't exist
   * @returns Promise<boolean> indicating whether the save operation was successful
   */
  private async saveEstimateFile(estimateId: string, filename: string, data: ConnectFileItem[]): Promise<boolean> {
    try {
      // Get or create the estimates directory
      const estimatesDirHandle = await this.getEstimatesDirectory();

      // Get or create the specific estimate subfolder
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId, { create: true });

      // Create or get the file within the estimate's subfolder
      const fileHandle = await estimateSubDirHandle.getFileHandle(filename, { create: true });

      // Use the common file writing helper
      return await this.writeJsonToFile(fileHandle, data, `estimate data for ${estimateId} to ${filename}`);
    } catch (error) {
      this.handleError(`Failed to write estimate data for ${estimateId} to ${filename}:`, error);
      return false; // Operation failed
    }
  }

  /**
   * Helper method to write JSON data to a file using a FileSystemFileHandle
   * @param fileHandle The file handle to write to
   * @param data The data to write as JSON
   * @param errorContext Context information for error messages
   * @returns Promise<boolean> indicating whether the write operation was successful
   */
  private async writeJsonToFile<T>(fileHandle: FileSystemFileHandle, data: T, errorContext: string): Promise<boolean> {
    try {
      const writableStream = await fileHandle.createWritable();

      // Convert data to JSON
      const jsonString = JSON.stringify(data);

      // Write data to file
      await writableStream.write(jsonString);
      await writableStream.close(); // Ensure data is written to disk

      return true; // Return true to indicate success
    } catch (error) {
      this.handleError(`Failed to write ${errorContext}:`, error);
      return false; // Return false to indicate failure
    }
  }

  /**
   * Helper method to read JSON data from a file using a FileSystemFileHandle
   * @param fileHandle The file handle to read from
   * @param errorContext Context information for error messages
   * @param defaultValue Default value to return if reading fails
   * @returns Promise resolving to the parsed JSON data
   */
  private async readJsonFromFile<T>(
    fileHandle: FileSystemFileHandle,
    errorContext: string,
    defaultValue: T
  ): Promise<T> {
    try {
      // Get the file
      const file = await fileHandle.getFile();

      // Read the file contents as text
      const fileContent = await file.text();

      // Return default value if file is empty
      if (!fileContent) {
        return defaultValue;
      }

      // Parse and return the data
      return JSON.parse(fileContent);
    } catch (error) {
      this.handleError(`Failed to read ${errorContext}:`, error);
      return defaultValue; // Return default value on error
    }
  }

  /**
   * Load items data for an estimate
   */
  async loadEstimateItems(estimateId: string): Promise<ConnectFileItem[]> {
    return this.loadEstimateFile(estimateId, 'items.json');
  }

  /**
   * Load elements data for an estimate
   */
  async loadEstimateElements(estimateId: string): Promise<ConnectFileItem[]> {
    return this.loadEstimateFile(estimateId, 'elements.json');
  }

  /**
   * Helper method to load a file from an estimate's subfolder
   */
  private async loadEstimateFile<T>(estimateId: string, filename: string): Promise<T[]> {
    const estimatesDirHandle = await this.getEstimatesDirectory();

    try {
      // Get the estimate subfolder
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId);

      // Get the file handle
      const fileHandle = await estimateSubDirHandle.getFileHandle(filename);

      // Use our common file reading helper
      return await this.readJsonFromFile<T[]>(fileHandle, `file ${filename} for estimate ${estimateId}`, []);
    } catch (error) {
      // If file doesn't exist yet or can't be read, return empty array
      this.handleWarning(`File ${filename} for estimate ${estimateId} not found`, error);
      return [];
    }
  }

  /**
   * List all estimates (returns subfolder names)
   */
  async listEstimates(): Promise<string[]> {
    const estimatesDirHandle = await this.getEstimatesDirectory();
    const estimates: string[] = [];

    // Iterate through all entries in the directory
    for await (const [name, entry] of (estimatesDirHandle as any).entries()) {
      // Only include directories (which represent estimates)
      if (entry.kind === 'directory') {
        estimates.push(name);
      }
    }

    return estimates;
  }

  private handleError(errorMessage?: string, error?: unknown, throwMessage?: string): void {
  if (errorMessage) {
    if (error instanceof Error) {
      console.error(`${errorMessage}:`, error.message, error.stack);
    } else {
      console.error(`${errorMessage}:`, error);
    }
  }
  if (throwMessage) {
    throw new Error(throwMessage);
  }
}

  private handleWarning(warningMessage: string, error: any): void {
    console.warn(`${warningMessage} : ${error.message}`);
  }
}
