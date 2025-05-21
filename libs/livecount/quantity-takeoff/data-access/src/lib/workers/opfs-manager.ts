/**
 * OPFS Manager
 * Handles low-level file system operations using the Origin Private File System API
 */

// Import type declarations for the FileSystem Access API
import { ConnectFileItem } from '../models/connect-file-data.interface';

export class OPFSManager {
  //private root: FileSystemDirectoryHandle | null = null;
  private readonly connectFilesDir = 'connect-files';
  private readonly estimatesDir = 'estimates';

  // Add cached directory handles
  //private connectFilesDirHandle: FileSystemDirectoryHandle | null = null;
  //private estimatesDirHandle: FileSystemDirectoryHandle | null = null;
  
  // Text encoding/decoding utilities - initialized once at the class level
  private readonly encoder = new TextEncoder();
  private readonly decoder = new TextDecoder();
  
  /**
   * Initialize the OPFS file system
   */
  async initialize(): Promise<boolean> {
    try {
      // Access the root directory of OPFS
      const root = await this.getRootDirectoryHandle();
      
      // // Create directories if they don't exist and cache them
      // this.connectFilesDirHandle = await this.getConnectFilesDirectory();
      // this.estimatesDirHandle = await this.getEstimatesDirectory();
      if(!root) {
        return false;
      }
      return true;
    } catch (err) {
      console.error('Failed to initialize OPFS:', err);
      return false;
    }
  }

  private async getRootDirectoryHandle(): Promise<FileSystemDirectoryHandle> {

    const root = await navigator.storage.getDirectory();
    if (!root) {
      throw new Error('Root directory not initialized');
    }
    return root;
  }
  
  /**
   * Get or create the connect files directory
   */
  private async getConnectFilesDirectory(): Promise<FileSystemDirectoryHandle> {
    // // Return cached handle if available
    // if (this.connectFilesDirHandle) {
    //   return this.connectFilesDirHandle;
    // }
    
    const root = await this.getRootDirectoryHandle();
    
    // Simply get the directory handle without caching it here
    // since it should've been cached in initialize()
    return root.getDirectoryHandle(this.connectFilesDir, { create: true });
  }
  
  /**
   * Get or create the estimates data directory
   */
  private async getEstimatesDirectory(): Promise<FileSystemDirectoryHandle> {
    // // Return cached handle if available
    // if (this.estimatesDirHandle) {
    //   return this.estimatesDirHandle;
    // }
    
    const root = await this.getRootDirectoryHandle();
    
    // Simply get the directory handle without caching it here
    // since it should've been cached in initialize()
    return root.getDirectoryHandle(this.estimatesDir, { create: true });
  }
  
  /**
   * Save connect file data to a JSON file using SyncAccessHandle for better performance
   * @returns Promise<boolean> indicating whether the save operation was successful
   */
  async saveConnectFileData(connectFileId: string, data: ConnectFileItem[]): Promise<boolean> {    
    const connectFilesDirHandle = await this.getConnectFilesDirectory();
    if (!connectFilesDirHandle) {
      throw new Error('Connect files directory not initialized');
    }

    // Create or get a file with the connectFileId as name
    const fileHandle = await connectFilesDirHandle.getFileHandle(`${connectFileId}.json`, { create: true });
    
    const writableStream = await fileHandle.createWritable();
    
    try {
      // Convert data to JSON
      const jsonString = JSON.stringify(data);
      
      // Write data to file
      await writableStream.write(jsonString);
      await writableStream.close(); // Ensure data is written to disk
      return true; // Return true to indicate success
    } catch (err) {
      console.error('Failed to write data:', err);
      return false; // Return false to indicate failure
    }
  }
  
  /**
   * Load connect file data from a JSON file
   */
  async loadConnectFileData(connectFileId: string): Promise<ConnectFileItem[]> {
    const connectFilesDirHandle = await this.getConnectFilesDirectory();
    if (!connectFilesDirHandle) {
      throw new Error('Connect files directory not initialized');
    }
    
    try {
      // Get the file handle
      const fileHandle = await connectFilesDirHandle.getFileHandle(`${connectFileId}.json`);
      
      // Use standard File API for reading
      const file = await fileHandle.getFile();
      const fileContent = await file.text();
      
      // Parse and return the data
      return JSON.parse(fileContent);
    } catch (err) {
      throw new Error(`Connect file ${connectFileId} not found or corrupted: ${err.message}`);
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
    } catch (err) {
      return false; // File does not exist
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
    } catch (err) {
      console.error(`Failed to delete connect file ${connectFileId}:`, err);
      return false;
    }
  }
  
  /**
   * Clear all connect files data
   */
  async clearAllConnectFiles(): Promise<boolean> {
    try {
      const connectFiles = await this.listConnectFiles();
      let allDeleted = true;
      
      // Delete each connect file using the existing deleteConnectFile method
      for (const connectFileId of connectFiles) {
        const deleted = await this.deleteConnectFile(connectFileId);
        // If any deletion fails, mark the overall operation as failed
        if (!deleted) {
          allDeleted = false;
        }
      }
      
      return allDeleted;
    } catch (err) {
      console.error('Failed to clear connect files:', err);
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
      
      // Use SyncAccessHandle for fast write operations
      const writableStream = await fileHandle.createWritable();
      
      // Convert data to JSON
      const jsonString = JSON.stringify(data);
      
      // Write data to file
      await writableStream.write(jsonString);
      await writableStream.close(); // Ensure data is written to disk
      
      return true; // Operation completed successfully
    } catch (err) {
      console.error(`Failed to write estimate data for ${estimateId} to ${filename}:`, err);
      return false; // Operation failed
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
      
      // Use SyncAccessHandle for fast read operations
      const file = await fileHandle.getFile();
      
      try {
        // Read the file contents as text
        const fileContent = await file.text();
        
        // Return empty array if file is empty
        if (!fileContent) {
          return [];
        }
        
        // Parse and return the data
        return JSON.parse(fileContent);
      } catch (err) {
        console.error(`Failed to read file ${filename} for estimate ${estimateId}:`, err);
        return [];
      }
    } catch (err) {
      // If file doesn't exist yet or can't be read, return empty array
      console.warn(`File ${filename} for estimate ${estimateId} not found: ${err.message}`);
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
  
  /**
   * Delete an estimate and all its associated files
   */
  async deleteEstimate(estimateId: string): Promise<boolean> {
    const estimatesDirHandle = await this.getEstimatesDirectory();
    
    try {
      // Remove the entire estimate subfolder
      await estimatesDirHandle.removeEntry(estimateId, { recursive: true });
      return true;
    } catch (err) {
      console.error(`Failed to delete estimate ${estimateId}:`, err);
      return false;
    }
  }
}