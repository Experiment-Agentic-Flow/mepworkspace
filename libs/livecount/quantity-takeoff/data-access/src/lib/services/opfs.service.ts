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
    } catch (err) {
      console.error('Failed to initialize OPFS:', err instanceof Error ? err.message : String(err));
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
        throw new Error('Failed to initialize OPFS root directory');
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
      console.error('Failed to get or create connect files directory:', error);
      throw new Error('Connect files directory not initialized');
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
      console.error('Failed to get or create estimates directory:', error);
      throw new Error('Estimates directory not initialized');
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
    } catch (err) {
      console.error(`Failed to save connect file data for ${connectFileId}:`, err);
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
    } catch (err) {
      console.error(`Failed to delete estimate subfolder ${estimateId}:`, err);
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
    } catch (err) {
      console.error(`Failed to delete connect file ${connectFileId}:`, err);
      return false;
    }
  }

  /**
   * Delete a quantity takeoff item by ID
   * This method deletes the item from the estimate's items.json file
   * @param itemId The ID of the item to delete
   * @returns Observable of boolean indicating whether the deletion was successful
   */
  async deleteEstimateItem(estimateId: string, itemId: string): Promise<boolean> {
    // Call the OPFS service to delete the item
    return await this.deleteEstimateRecord(estimateId, itemId, 'items.json');
  }

  /**
   * Delete a quantity takeoff element by ID
   * This method deletes the element from the estimate's elements.json file
   * @param elementId The ID of the element to delete
   * @param byParentId Whether to delete by parent ID or item ID
   * @returns Observable of boolean indicating whether the deletion was successful
   */
  async deleteEstimateElement(estimateId: string, elementId: string, byParentId: boolean): Promise<boolean> {
    // Call the OPFS service to delete the element
    return await this.deleteEstimateRecord(estimateId, elementId, 'elements.json', byParentId);
  }

  /**
   * Implementation method that handles the actual deletion logic
   * @private
   */
  private async deleteEstimateRecord(
    estimateId: string,
    id: string,
    filename: string,
    byParentId: boolean = false
  ): Promise<boolean> {
    const estimatesDirHandle = await this.getEstimatesDirectory();
    try {
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId);
      const fileHandle = await estimateSubDirHandle.getFileHandle(filename);

      // Load the current records
      const records: ConnectFileItem[] = await this.loadEstimateFile(estimateId, filename);

      // Perform a more efficient deletion
      const initialLength = records.length;
      const updatedRecords = records.filter((record) => (byParentId ? record.parentId !== id : record.id !== id));

      // Only save if we actually removed something
      if (updatedRecords.length !== initialLength) {
        await this.writeJsonToFile(fileHandle, updatedRecords, `items for estimate ${estimateId}`);
        return true; // Record deleted successfully
      }

      return false; // Record not found
    } catch (err) {
      console.error(`Failed to delete record with ID ${id} from ${filename} for estimate ${estimateId}:`, err);
      return false; // Operation failed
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
    } catch (err) {
      console.error(`Failed to write estimate data for ${estimateId} to ${filename}:`, err);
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
    } catch (err) {
      console.error(`Failed to write ${errorContext}:`, err);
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
    } catch (err) {
      console.error(`Failed to read ${errorContext}:`, err);
      return defaultValue; // Return default value on error
    }
  }

  /**
   * Get a specific element by ID from an estimate file
   * @param estimateId The ID of the estimate
   * @param elementId The ID of the element to retrieve
   * @returns Promise resolving to the found element or null if not found
   */
  async getEstimateElementById(estimateId: string, elementId: string): Promise<ConnectFileItem | null> {
    return this.getEstimateRecordById(estimateId, elementId, 'elements.json');
  }

  /**
   * Get a specific item by ID from an estimate file
   * @param estimateId The ID of the estimate
   * @param itemId The ID of the item to retrieve
   * @returns Promise resolving to the found item or null if not found
   */
  async getEstimateItemById(estimateId: string, itemId: string): Promise<ConnectFileItem | null> {
    return this.getEstimateRecordById(estimateId, itemId, 'items.json');
  }

  /**
   * Replace an item in the estimate's items.json file
   * @param estimateId The ID of the estimate
   * @param updatedItem The updated item to replace the existing one with
   * @returns Promise resolving to true if replacement was successful, false otherwise
   */
  async replaceEstimateItem(estimateId: string, updatedItem: ConnectFileItem): Promise<boolean> {
    const estimatesDirHandle = await this.getEstimatesDirectory();
    try {
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId);
      const fileHandle = await estimateSubDirHandle.getFileHandle('items.json');

      // Load the current records
      const records: ConnectFileItem[] = await this.loadEstimateFile(estimateId, 'items.json');

      // Find the item index
      const itemIndex = records.findIndex((record) => record.id === updatedItem.id);

      // Replace the item if found, otherwise add it
      if (itemIndex >= 0) {
        records[itemIndex] = updatedItem;
      }

      // Write the updated records back to the file
      return await this.writeJsonToFile(
        fileHandle,
        records,
        `item ${updatedItem.id} in items.json for estimate ${estimateId}`
      );
    } catch (err) {
      console.error(`Failed to replace item ${updatedItem.id} for estimate ${estimateId}:`, err);
      return false;
    }
  }

  /**
   * Gets a specific item or element by ID from an estimate file
   * @param estimateId The ID of the estimate
   * @param recordId The ID of the item or element to retrieve
   * @param filename The filename to read from (e.g., 'items.json' or 'elements.json')
   * @returns Promise resolving to the found item/element or null if not found
   */
  private async getEstimateRecordById(
    estimateId: string,
    recordId: string,
    filename: string
  ): Promise<ConnectFileItem | null> {
    try {
      // Read all items/elements from the file
      const items: ConnectFileItem[] = await this.loadEstimateFile(estimateId, filename);

      // Find the specific item by ID
      const foundItem = items.find((item) => item.id === recordId);

      // Return the found item or null if not found
      return foundItem || null;
    } catch (err) {
      console.error(`Failed to get ${filename} record with ID ${recordId} for estimate ${estimateId}:`, err);
      return null; // Return null if any error occurs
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
   * Adds a takeoff entry (item or element) to the estimate's storage
   * @param estimateId The ID of the estimate
   * @param entry The item or element to add
   * @param isElement Whether this is an element (true) or item (false)
   * @returns Promise<boolean> indicating success or failure
   */
  private async addTakeoffEntry(estimateId: string, entry: ConnectFileItem, isElement: boolean): Promise<boolean> {
    if (!estimateId || !entry?.id) {
      console.error(`Cannot add takeoff ${isElement ? 'element' : 'item'}: missing required fields`);
      return false;
    }

    try {
      // Load existing entries
      const existingEntries = isElement
        ? await this.loadEstimateElements(estimateId)
        : await this.loadEstimateItems(estimateId);

      // Add the new entry at the beginning of the array
      existingEntries.unshift(entry);

      // Write back the updated entries
      return isElement
        ? await this.saveEstimateElements(estimateId, existingEntries)
        : await this.saveEstimateItems(estimateId, existingEntries);
    } catch (err) {
      console.error(
        `Failed to add takeoff ${isElement ? 'element' : 'item'} for estimate ${estimateId}:`,
        err instanceof Error ? err.message : String(err)
      );
      return false;
    }
  }

  /**
   * Adds a takeoff item to the estimate's storage
   * @param estimateId The ID of the estimate
   * @param takeoffItem The item to add
   * @returns Promise<boolean> indicating success or failure
   */
  async addTakeoffItem(estimateId: string, takeoffItem: ConnectFileItem): Promise<boolean> {
    return this.addTakeoffEntry(estimateId, takeoffItem, false);
  }

  /**
   * Adds a takeoff element to the estimate's storage
   * @param estimateId The ID of the estimate
   * @param takeoffElement The element to add
   * @returns Promise<boolean> indicating success or failure
   */
  async addTakeoffElement(estimateId: string, takeoffElement: ConnectFileItem): Promise<boolean> {
    return this.addTakeoffEntry(estimateId, takeoffElement, true);
  }
}
