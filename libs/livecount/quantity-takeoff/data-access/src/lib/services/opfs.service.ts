/**
 * OPFS Service
 * Handles low-level file system operations using the Origin Private File System API
 */

// Import type declarations for the FileSystem Access API
import { Injectable } from '@angular/core';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import {
  ConnectFilePsetDefinition,
  ConnectFileVersion,
  ElementCustomPropertyValues,
  PsetDefinition,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { ChangeSetDetails } from '../models/change-set-details';
import { ProcessingMetadata } from '../models/processing-metadata.interface';

@Injectable({
  providedIn: 'root',
})
export class OPFSService {
  private root: FileSystemDirectoryHandle | null = null;
  private readonly connectFilesDir = 'connect-files';
  private readonly estimatesDir = 'estimates';
  private readonly elementsDir = 'elements';
  private readonly METADATA_FILE_NAME = 'metadata.json';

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
   * Data is saved in:
   * - Flat structure (legacy): connect-files/{connectFileId}/data.json (when versionId is null)
   * - Versioned structure: connect-files/{connectFileId}/{versionId}/data.json (when versionId exists)
   * @param connectFileId The Trimble Connect file ID
   * @param versionId The Trimble Connect version ID (optional for legacy models)
   * @param data The connect file data to save
   * @returns Promise<boolean> indicating whether the save operation was successful
   */
  async saveConnectFileData(
    connectFileId: string,
    versionId: string | null,
    data: ConnectFileItem[]
  ): Promise<boolean> {
    const path = this.buildConnectFilePath(connectFileId, versionId);
    try {
      const fileHandle = await this.getConnectFileHandle(connectFileId, versionId, 'data.json', true);
      return this.writeJsonToFile(fileHandle, data, `connect file ${path}`);
    } catch (err) {
      console.error(`Failed to save connect file data for ${path}:`, err);
      return false;
    }
  }

  /**
   * Load connect file data from a JSON file
   * Reads from:
   * - Flat structure (legacy): connect-files/{connectFileId}/data.json (when versionId is null)
   * - Versioned structure: connect-files/{connectFileId}/{versionId}/data.json (when versionId exists)
   * @param connectFileId The Trimble Connect file ID
   * @param versionId The Trimble Connect version ID (optional for legacy models)
   */
  async loadConnectFileData(connectFileId: string, versionId: string | null): Promise<ConnectFileItem[]> {
    const path = this.buildConnectFilePath(connectFileId, versionId);
    try {
      const fileHandle = await this.getConnectFileHandle(connectFileId, versionId, 'data.json', false);
      return await this.readJsonFromFile<ConnectFileItem[]>(fileHandle, `connect file ${path}`, []);
    } catch (err) {
      throw new Error(
        `Connect file ${path} not found or corrupted: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }

  /**
   * Check if a connect file version exists
   * Checks:
   * - Flat structure (legacy): connect-files/{connectFileId}/data.json (when versionId is null)
   * - Versioned structure: connect-files/{connectFileId}/{versionId}/data.json (when versionId exists)
   * @param connectFileId The Trimble Connect file ID
   * @param versionId The Trimble Connect version ID (optional for legacy models)
   * @returns true if both the directory and file exist, false otherwise
   */
  async connectFileExists(connectFileId: string, versionId: string | null): Promise<boolean> {
    try {
      const dirHandle = await this.getConnectFileDirectory(connectFileId, versionId, false);
      await dirHandle.getFileHandle('data.json');
      return true;
    } catch (err) {
      return false;
    }
  }

  /**
   * Build the path string for a connect file, handling both versioned and legacy structures
   * @param connectFileId The connect file ID
   * @param versionId The version ID (null for legacy models)
   * @returns The formatted path string
   */
  private buildConnectFilePath(connectFileId: string, versionId: string | null): string {
    return versionId ? `${connectFileId}/${versionId}` : connectFileId;
  }

  /**
   * Get file handle for a connect file, supporting both versioned and legacy structures
   * @param connectFileId The connect file ID
   * @param versionId The version ID (null for legacy models)
   * @param fileName The name of the file to access (e.g., 'data.json', 'pSetDef.json')
   * @param create Whether to create directories/file if they don't exist
   * @returns Promise resolving to the file handle
   */
  private async getConnectFileHandle(
    connectFileId: string,
    versionId: string | null,
    fileName: string,
    create: boolean
  ): Promise<FileSystemFileHandle> {
    const dirHandle = await this.getConnectFileDirectory(connectFileId, versionId, create);
    return await dirHandle.getFileHandle(fileName, { create });
  }

  /**
   * Get the directory handle for a connect file, supporting both versioned and legacy structures
   * @param connectFileId The Trimble Connect file ID
   * @param versionId The Trimble Connect version ID (null for legacy models)
   * @param create Whether to create the directory if it doesn't exist
   * @returns Promise<FileSystemDirectoryHandle> for the connect file directory
   */
  private async getConnectFileDirectory(
    connectFileId: string,
    versionId: string | null,
    create: boolean
  ): Promise<FileSystemDirectoryHandle> {
    const connectFilesDirHandle = await this.getConnectFilesDirectory();

    // Get or create the connect file subdirectory
    const connectFileSubDirHandle = await connectFilesDirHandle.getDirectoryHandle(connectFileId, { create });

    if (versionId) {
      // Versioned structure: return version subdirectory
      return await connectFileSubDirHandle.getDirectoryHandle(versionId, { create });
    } else {
      // Legacy structure: return the connect file directory itself
      return connectFileSubDirHandle;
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
   * Clean up estimate directory by removing old processed data (items.json, elements/, metadata.json)
   * This is called before reprocessing to ensure a fresh start
   * Preserves any other files that might exist in the estimate directory
   *
   * @param estimateId The ID of the estimate to clean up
   * @returns Promise<boolean> indicating whether the cleanup was successful
   */
  async cleanupEstimateDirectory(estimateId: string): Promise<boolean> {
    try {
      const estimatesDirHandle = await this.getEstimatesDirectory();
      const estimateSubDirHandle = await this.getEstimateSubdirectory(estimatesDirHandle, estimateId);

      // If directory doesn't exist, nothing to clean
      if (!estimateSubDirHandle) {
        return true;
      }

      // Remove processable files/directories (failures are non-fatal)
      await this.removeEntryIfExists(estimateSubDirHandle, 'items.json', estimateId);
      await this.removeEntryIfExists(estimateSubDirHandle, this.METADATA_FILE_NAME, estimateId);
      await this.removeEntryIfExists(estimateSubDirHandle, this.elementsDir, estimateId, { recursive: true });
      return true;
    } catch (err) {
      console.error(`Failed to clean up estimate directory ${estimateId}:`, err);
      return false;
    }
  }

  /**
   * Get estimate subdirectory, returning null if not found (instead of throwing)
   * Helper for cleanup operations where missing directory is acceptable
   */
  private async getEstimateSubdirectory(
    estimatesDirHandle: FileSystemDirectoryHandle,
    estimateId: string
  ): Promise<FileSystemDirectoryHandle | null> {
    try {
      return await estimatesDirHandle.getDirectoryHandle(estimateId);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'NotFoundError') {
        return null; // Directory doesn't exist - acceptable for cleanup
      }
      throw err; // Re-throw other errors (permissions, disk failures, etc.)
    }
  }

  /**
   * Remove a file or directory entry if it exists
   * Non-existent entries are silently ignored (not an error for cleanup operations)
   *
   * @param dirHandle The directory containing the entry
   * @param entryName Name of the file/directory to remove
   * @param estimateId Estimate ID for logging context
   * @param options Optional remove options (e.g., recursive for directories)
   */
  private async removeEntryIfExists(
    dirHandle: FileSystemDirectoryHandle,
    entryName: string,
    estimateId: string,
    options?: FileSystemRemoveOptions
  ): Promise<void> {
    try {
      await dirHandle.removeEntry(entryName, options);
    } catch (err) {
      // File/directory doesn't exist - acceptable, not an error
      if (err instanceof DOMException && err.name === 'NotFoundError') {
        return;
      }
      // Log other errors but don't throw (cleanup should be resilient)
      console.warn(`Failed to remove ${entryName} for estimate ${estimateId}:`, err);
    }
  }

  /**
   * Delete one or more quantity takeoff items by ID
   * This method deletes the items from the estimate's items.json file
   * @param estimateId The ID of the estimate
   * @param itemIds A single item ID or an array of item IDs to delete
   * @returns Promise<boolean> indicating whether the deletion was successful
   */
  async deleteEstimateItems(estimateId: string, itemIds: string | string[]): Promise<boolean> {
    try {
      const estimatesDirHandle = await this.getEstimatesDirectory();
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId);
      const fileHandle = await estimateSubDirHandle.getFileHandle('items.json');

      // Load the current records
      const items: ConnectFileItem[] = await this.readJsonFromFile<ConnectFileItem[]>(
        fileHandle,
        `items for estimate ${estimateId}`,
        []
      );

      // Normalize to array for uniform handling
      const idsToDelete = Array.isArray(itemIds) ? new Set(itemIds) : new Set([itemIds]);

      // Perform deletion
      const initialLength = items.length;
      const updatedItems = items.filter((item) => !idsToDelete.has(item.id!));

      // Only save if we actually removed something
      if (updatedItems.length !== initialLength) {
        await this.writeJsonToFile(fileHandle, updatedItems, `items for estimate ${estimateId}`);
        return true; // Items deleted successfully
      }

      console.warn(`No items found with IDs ${[...idsToDelete].join(', ')} in estimate ${estimateId}`);
      return false; // Items not found
    } catch (err) {
      console.error(
        `Failed to delete items with IDs ${Array.isArray(itemIds) ? itemIds.join(', ') : itemIds} from estimate ${estimateId}:`,
        err
      );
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
    try {
      // Get or create the estimates directory
      const estimatesDirHandle = await this.getEstimatesDirectory();

      // Get or create the specific estimate subfolder
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId, { create: true });

      // Create or get the file within the estimate's subfolder
      const fileHandle = await estimateSubDirHandle.getFileHandle('items.json', { create: true });

      // Use the common file writing helper
      return await this.writeJsonToFile(fileHandle, items, `items for estimate ${estimateId}`);
    } catch (err) {
      console.error(`Failed to write items for estimate ${estimateId}:`, err);
      return false; // Operation failed
    }
  }

  /**
   * Save elements data for a specific parent item
   * This stores elements associated with a specific parentId in a separate file
   * The data is saved to elements/{parentId}.json in the estimate's subfolder
   * @param estimateId The ID of the estimate
   * @param parentId The ID of the parent item these elements belong to
   * @param elements Array of elements belonging to the specified parent
   * @returns Promise<boolean> indicating whether the save operation was successful
   */
  async saveEstimateElementsForParent(
    estimateId: string,
    parentId: string,
    elements: ConnectFileItem[]
  ): Promise<boolean> {
    try {
      // Get or create the estimates directory
      const estimatesDirHandle = await this.getEstimatesDirectory();

      // Get or create the specific estimate subfolder
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId, { create: true });

      // Get or create the elements subfolder
      const elementsSubDirHandle = await estimateSubDirHandle.getDirectoryHandle(this.elementsDir, { create: true });

      // Sanitize the parentId for use as a filename
      const parentIdHash = await this.createHash(parentId);

      // Create or get the elements file for this parent within the elements subfolder
      const fileHandle = await elementsSubDirHandle.getFileHandle(`${parentIdHash}.json`, { create: true });

      // Use the common file writing helper
      return await this.writeJsonToFile(
        fileHandle,
        elements,
        `elements for parent ${parentId} in estimate ${estimateId}`
      );
    } catch (err) {
      console.error(`Failed to write elements data for parent ${parentId} in estimate ${estimateId}:`, err);
      return false; // Operation failed
    }
  }

  /**
   * Helper method to write JSON data to a file using a FileSystemFileHandle
   * Uses compression for large datasets to reduce storage requirements
   * @param fileHandle The file handle to write to
   * @param data The data to write as JSON
   * @param errorContext Context information for error messages
   * @returns Promise<boolean> indicating whether the write operation was successful
   */
  private async writeJsonToFile<T>(fileHandle: FileSystemFileHandle, data: T, errorContext: string): Promise<boolean> {
    try {
      // Use a separate flag file to indicate compression rather than embedding in the same file
      // This prevents issues with binary data being interpreted as text
      const writableStream = await fileHandle.createWritable();

      try {
        // Use a more reliable approach for handling large data sets
        const textEncoder = new TextEncoder();
        let jsonBytes: Uint8Array;

        if (Array.isArray(data) && data.length > 10000) {
          // Start with opening bracket
          const openBracket = textEncoder.encode('[');

          // Calculate batch size - adjust if needed based on item complexity
          const batchSize = 5000;
          const batches = [];
          batches.push(openBracket);

          // Process each batch
          for (let i = 0; i < data.length; i += batchSize) {
            // Get a slice of the array
            const batch = data.slice(i, i + batchSize);

            // Convert to JSON without the outer brackets
            let batchJson = JSON.stringify(batch);
            batchJson = batchJson.substring(1, batchJson.length - 1);

            // Add comma prefix if not the first batch
            if (i > 0) {
              batchJson = ',' + batchJson;
            }

            // Add to batches
            batches.push(textEncoder.encode(batchJson));
          }

          // Add closing bracket
          const closeBracket = textEncoder.encode(']');
          batches.push(closeBracket);

          // Calculate total length
          const totalLength = batches.reduce((acc, batch) => acc + batch.length, 0);
          jsonBytes = new Uint8Array(totalLength);

          // Combine all batches into one array
          let offset = 0;
          for (const batch of batches) {
            jsonBytes.set(batch, offset);
            offset += batch.length;
          }
        } else {
          // For smaller data, process normally
          const jsonString = JSON.stringify(data);
          jsonBytes = textEncoder.encode(jsonString);
        }

        // Compress the data
        const compressedArrayBuffer = await this.compressData(jsonBytes);

        if (!compressedArrayBuffer) {
          // If compression fails, throw an error - we always want to save compressed data
          throw new Error(`Compression failed for ${errorContext}`);
        }

        // Write a simple file format marker (not mixed with binary data)
        await writableStream.write('COMPRESSED');

        // Write the compressed binary data
        await writableStream.write(compressedArrayBuffer);
      } catch (err) {
        // Log the error
        console.error(`Error saving ${errorContext}:`, err);

        // Close the stream
        await writableStream.close();

        // Return false to indicate failure
        return false;
      }

      await writableStream.close(); // Ensure data is written to disk
      return true; // Return true to indicate success
    } catch (err) {
      console.error(`Failed to write ${errorContext}:`, err);
      return false; // Return false to indicate failure
    }
  }

  /**
   * Helper method to read JSON data from a file using a FileSystemFileHandle
   * Handles both compressed and uncompressed data formats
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

      // First, check if this might be a compressed file by reading the first 10 bytes
      const headerBuffer = await file.slice(0, 10).arrayBuffer();
      const headerView = new Uint8Array(headerBuffer);
      const decoder = new TextDecoder();
      const headerString = decoder.decode(headerView);

      if (headerString.startsWith('COMPRESSED')) {
        // This is a compressed file, need to read as binary
        const compressedData = await file.slice(10).arrayBuffer();

        // Decompress the data
        const decompressedData = await this.decompressData(compressedData);

        if (decompressedData) {
          // Convert the decompressed data back to a string and parse as JSON
          const textDecoder = new TextDecoder();
          const jsonString = textDecoder.decode(decompressedData);
          return JSON.parse(jsonString);
        } else {
          console.error(`Failed to decompress ${errorContext}`);
          return defaultValue;
        }
      } else if (headerString.startsWith('UNCOMPRESSED')) {
        // Uncompressed but with our marker, read the rest as text
        const jsonString = await file.text();
        return JSON.parse(jsonString.substring(11)); // Skip the "UNCOMPRESSED" marker
      }

      // For files without markers (legacy files), just parse the JSON directly
      const fileContent = await file.text();
      return JSON.parse(fileContent);
    } catch (err) {
      console.error(`Failed to read ${errorContext}:`, err);
      return defaultValue; // Return default value on error
    }
  }

  /**
   * Compress data using GZIP
   * @param data The data to compress
   * @returns Promise resolving to the compressed data as ArrayBuffer, or null if compression failed
   */
  private async compressData(data: Uint8Array): Promise<ArrayBuffer | null> {
    try {
      // Create a readable stream from the data
      const readableStream = new ReadableStream({
        start(controller) {
          controller.enqueue(data);
          controller.close();
        },
      });

      // Compress the stream
      const compressedStream = readableStream.pipeThrough(new CompressionStream('gzip'));

      // Convert the stream to a response and get the array buffer
      const response = new Response(compressedStream);
      return await response.arrayBuffer();
    } catch (err) {
      console.error('Data compression failed:', err);
      return null;
    }
  }

  /**
   * Decompress GZIP data
   * @param compressedData The compressed data as ArrayBuffer
   * @returns Promise resolving to the decompressed data as Uint8Array, or null if decompression failed
   */
  private async decompressData(compressedData: ArrayBuffer): Promise<Uint8Array | null> {
    try {
      // Create a readable stream from the compressed data
      const readableStream = new ReadableStream({
        start(controller) {
          controller.enqueue(new Uint8Array(compressedData));
          controller.close();
        },
      });

      // Decompress the stream
      const decompressedStream = readableStream.pipeThrough(new DecompressionStream('gzip'));

      // Convert the stream to a response and get the array buffer
      const response = new Response(decompressedStream);
      const buffer = await response.arrayBuffer();
      return new Uint8Array(buffer);
    } catch (err) {
      console.error('Data decompression failed:', err);
      return null;
    }
  }

  /**
   * Get a specific element by ID from an estimate's elements file for a specific parent
   * @param estimateId The ID of the estimate
   * @param elementId The ID of the element to retrieve
   * @param parentId The parent ID to directly access the specific elements file
   * @returns Promise resolving to the found element or null if not found
   */
  async getEstimateElement(estimateId: string, elementId: string, parentId: string): Promise<ConnectFileItem | null> {
    try {
      // The loadEstimateElementsForParent method internally uses sanitizeIdForFilename
      const elements = await this.loadEstimateElementsForParent(estimateId, parentId);
      return elements.find((element) => element.id === elementId) || null;
    } catch (err) {
      console.error(
        `Failed to find element with ID ${elementId} for estimate ${estimateId} and parent ${parentId}:`,
        err
      );
      return null;
    }
  }

  /**
   * Get a specific item by ID from an estimate file
   * @param estimateId The ID of the estimate
   * @param itemId The ID of the item to retrieve
   * @returns Promise resolving to the found item or null if not found
   */
  async getEstimateItemById(estimateId: string, itemId: string): Promise<ConnectFileItem | null> {
    try {
      // Load items from the items.json file
      const items = await this.loadEstimateItems(estimateId);

      // Find the item with the matching ID
      return items.find((item) => item.id === itemId) || null;
    } catch (err) {
      console.error(`Failed to find item with ID ${itemId} for estimate ${estimateId}:`, err);
      return null;
    }
  }

  /**
   * Replace one or more items in the estimate's items.json file.
   * Uses a Map for O(1) lookup and exits the loop early once all replacements are applied,
   * avoiding unnecessary iteration over the remaining records.
   * @param estimateId The ID of the estimate
   * @param updatedItems A single item or an array of items to replace
   * @returns Promise resolving to true if replacement was successful, false otherwise
   */
  async replaceEstimateItems(estimateId: string, updatedItems: ConnectFileItem | ConnectFileItem[]): Promise<boolean> {
    const estimatesDirHandle = await this.getEstimatesDirectory();
    try {
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId);
      const fileHandle = await estimateSubDirHandle.getFileHandle('items.json');

      // Load the current records
      const records: ConnectFileItem[] = await this.readJsonFromFile<ConnectFileItem[]>(
        fileHandle,
        `items for estimate ${estimateId}`,
        []
      );

      // Normalize to array for uniform handling
      const itemsToReplace = Array.isArray(updatedItems) ? updatedItems : [updatedItems];

      // Build a lookup map for O(1) access
      const updateMap = new Map(itemsToReplace.map((item) => [item.id, item]));

      // Replace matching items in-place; break early once all replacements are applied
      let replacedCount = 0;
      for (let i = 0; i < records.length && replacedCount < updateMap.size; i++) {
        const replacement = updateMap.get(records[i].id);
        if (replacement) {
          records[i] = replacement;
          replacedCount++;
        }
      }

      // Write the updated records back to the file
      return await this.writeJsonToFile(fileHandle, records, `items in items.json for estimate ${estimateId}`);
    } catch (err) {
      console.error(`Failed to replace items for estimate ${estimateId}:`, err);
      return false;
    }
  }

  /**
   * Load items data for an estimate
   */
  async loadEstimateItems(estimateId: string): Promise<ConnectFileItem[]> {
    try {
      const estimatesDirHandle = await this.getEstimatesDirectory();
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId);
      const fileHandle = await estimateSubDirHandle.getFileHandle('items.json');

      return await this.readJsonFromFile<ConnectFileItem[]>(fileHandle, `items for estimate ${estimateId}`, []);
    } catch (err) {
      console.warn(`Items for estimate ${estimateId} not found: ${err.message}`);
      return [];
    }
  }

  /**
   * Load elements data for a specific parent in an estimate
   * This retrieves elements associated with a specific parentId from its dedicated file
   * @param estimateId The ID of the estimate
   * @param parentId The ID of the parent item whose elements should be loaded
   * @returns Promise<ConnectFileItem[]> the elements array for the parent, or empty array if not found
   */
  async loadEstimateElementsForParent(estimateId: string, parentId: string): Promise<ConnectFileItem[]> {
    try {
      // Get the estimates directory
      const estimatesDirHandle = await this.getEstimatesDirectory();

      // Get the specific estimate subfolder
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId);

      // Get the elements subfolder
      const elementsSubDirHandle = await estimateSubDirHandle.getDirectoryHandle(this.elementsDir, { create: true });

      // Use createHash instead of base64 encoding for more secure and consistent filenames
      const parentIdHash = await this.createHash(parentId);

      // Get the elements file for this parent
      const fileHandle = await elementsSubDirHandle.getFileHandle(`${parentIdHash}.json`);

      // Use the common file reading helper
      const elements = await this.readJsonFromFile<ConnectFileItem[]>(
        fileHandle,
        `elements for parent ${parentId} in estimate ${estimateId}`,
        []
      );
      return elements || [];
    } catch (err) {
      console.debug(`No elements found for parent ${parentId} in estimate ${estimateId}, returning empty array`);
      return []; // Return empty array if file not found or any other error
    }
  }

  /**
   * Create a SHA-256 hash of a given text
   * Used for generating safe filenames from potentially unsafe IDs
   */
  private async createHash(text: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Adds a takeoff entry (item or element) to the estimate's storage
   * Automatically determines if entry is an item or element based on presence of parentId
   * @param estimateId The ID of the estimate
   * @param entry The item or element to add
   * @returns Promise<boolean> indicating success or failure
   */
  async addTakeoffEntry(estimateId: string, entry: ConnectFileItem): Promise<boolean> {
    try {
      const isElement = !!entry.parentId;

      // Load existing entries (either elements for specific parent, or items)
      const existingEntries = isElement
        ? await this.loadEstimateElementsForParent(estimateId, entry.parentId)
        : await this.loadEstimateItems(estimateId);

      // Add the new entry at the beginning of the array
      existingEntries.unshift(entry);

      // Save back to the appropriate file based on type
      return isElement
        ? await this.saveEstimateElementsForParent(estimateId, entry.parentId, existingEntries)
        : await this.saveEstimateItems(estimateId, existingEntries);
    } catch (err) {
      const entryType = entry.parentId ? 'element' : 'item';
      console.error(
        `Failed to add takeoff ${entryType} for estimate ${estimateId}:`,
        err instanceof Error ? err.message : String(err)
      );
      return false;
    }
  }

  /**
   * Save PSet definition data for a connect file version
   * Data is saved in:
   * - Flat structure (legacy): connect-files/{connectFileId}/pSetDef.json (when versionId is null)
   * - Versioned structure: connect-files/{connectFileId}/{versionId}/pSetDef.json (when versionId exists)
   * @param connectFileId The connect file ID
   * @param versionId The Trimble Connect version ID (optional for legacy models)
   * @param pSetDefData The PSet definition data to save
   * @returns Promise<boolean> indicating whether the save operation was successful
   */
  async savePSetDefinition(
    connectFileId: string,
    versionId: string | null,
    pSetDefData: PsetDefinition[]
  ): Promise<boolean> {
    const path = this.buildConnectFilePath(connectFileId, versionId);
    try {
      const fileHandle = await this.getConnectFileHandle(connectFileId, versionId, 'pSetDef.json', true);
      return this.writeJsonToFile(fileHandle, pSetDefData, `pSetDef for connect file ${path}`);
    } catch (err) {
      console.error(`Failed to save pSetDef data for ${path}:`, err);
      return false;
    }
  }

  /**
   * Load PSet definition data for a connect file version
   * Reads from:
   * - Flat structure (legacy): connect-files/{connectFileId}/pSetDef.json (when versionId is null)
   * - Versioned structure: connect-files/{connectFileId}/{versionId}/pSetDef.json (when versionId exists)
   * @param connectFileId The connect file ID
   * @param versionId The Trimble Connect version ID (optional for legacy models)
   * @returns Promise resolving to the PSet definition data or null if not found
   */
  async loadPSetDefinition(connectFileId: string, versionId: string | null): Promise<PsetDefinition[] | null> {
    const path = this.buildConnectFilePath(connectFileId, versionId);
    try {
      const fileHandle = await this.getConnectFileHandle(connectFileId, versionId, 'pSetDef.json', false);
      return await this.readJsonFromFile<PsetDefinition[] | null>(fileHandle, `pSetDef for connect file ${path}`, null);
    } catch (err) {
      console.warn(
        `PSet definition for connect file ${path} not found or corrupted: ${err instanceof Error ? err.message : String(err)}`
      );
      return null;
    }
  }

  /**
   * Load PSet definitions for multiple connect file versions
   * @param connectFileVersions Array of ConnectFileVersion objects
   * @returns Promise resolving to an array of PSet definition data with their connect file IDs
   */
  async loadPSetDefinitions(connectFileVersions: ConnectFileVersion[]): Promise<ConnectFilePsetDefinition[]> {
    const loadPromises = connectFileVersions.map(async ({ connectFileId, versionId }) => {
      try {
        const pSetDefinitions = await this.loadPSetDefinition(connectFileId, versionId);
        return { connectFileId, connectVersionId: versionId, pSetDefinitions };
      } catch (error) {
        console.warn(`Failed to load PSet definition for ${connectFileId}/${versionId}:`, error);
        return { connectFileId, connectVersionId: versionId, pSetDefinitions: null };
      }
    });

    return Promise.all(loadPromises);
  }

  /**
   * Save PSet definitions for multiple connect files
   * More efficient than calling savePSetDefinition multiple times
   * @param pSetDefsWithConnectVersionIds Array of ConnectFilePsetDefinition objects
   * @returns Promise<boolean> indicating whether all save operations were successful
   */
  async savePSetDefinitions(pSetDefsWithConnectVersionIds: ConnectFilePsetDefinition[]): Promise<boolean> {
    if (!pSetDefsWithConnectVersionIds?.length) {
      console.warn('No PSet definitions provided to save');
      return true; // No work to do is considered a success
    }

    try {
      // Process all saves in parallel for better performance
      const saveResults = await Promise.all(
        pSetDefsWithConnectVersionIds.map(({ connectFileId, connectVersionId, pSetDefinitions }) =>
          this.savePSetDefinition(connectFileId, connectVersionId, pSetDefinitions)
        )
      );

      // Only return true if all saves succeeded
      const allSucceeded = saveResults.every((result) => result === true);

      if (!allSucceeded) {
        console.warn(`Some PSet definitions failed to save: ${saveResults.filter((r) => !r).length} failures`);
      }

      return allSucceeded;
    } catch (error) {
      console.error('Error saving multiple PSet definitions:', error);
      return false;
    }
  }

  /**
   * Save manual takeoff data for an estimate
   * Data is saved in a subdirectory structure: estimates/{estimateId}/manualTakeoffData.json
   * @param estimateId The estimate ID
   * @param manualTakeoffData The manual takeoff data to save
   * @returns Promise<boolean> indicating whether the save operation was successful
   */
  async saveManualTakeoffData(estimateId: string, manualTakeoffData: ConnectFileItem[]): Promise<boolean> {
    try {
      const estimatesDirHandle = await this.getEstimatesDirectory();

      // Get or create the specific estimate subdirectory
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId, { create: true });

      // Create or get the manualTakeoffData file within the estimate's subfolder
      const fileHandle = await estimateSubDirHandle.getFileHandle('manualTakeoffData.json', { create: true });

      // Use the common file writing helper
      return this.writeJsonToFile(fileHandle, manualTakeoffData, `manual takeoff data for estimate ${estimateId}`);
    } catch (err) {
      console.error(`Failed to save manual takeoff data for estimate ${estimateId}:`, err);
      return false; // Operation failed
    }
  }

  /**
   * Load manual takeoff data for an estimate
   * Reads from subdirectory structure: estimates/{estimateId}/manualTakeoffData.json
   * @param estimateId The estimate ID
   * @returns Promise resolving to the manual takeoff data or null if not found
   */
  async loadManualTakeoffData(estimateId: string): Promise<ConnectFileItem[] | null> {
    try {
      const estimatesDirHandle = await this.getEstimatesDirectory();

      // Get the estimate subdirectory
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId);

      // Get the manualTakeoffData file handle
      const fileHandle = await estimateSubDirHandle.getFileHandle('manualTakeoffData.json');

      // Use the common file reading helper
      return await this.readJsonFromFile<ConnectFileItem[]>(
        fileHandle,
        `manual takeoff data for estimate ${estimateId}`,
        null
      );
    } catch (err) {
      console.warn(`Manual takeoff data for estimate ${estimateId} not found or corrupted: ${err.message}`);
      return null;
    }
  }

  /**
   * Save changesets for an estimate
   * Data is saved in a subdirectory structure: estimates/{estimateId}/changesets.json
   * @param estimateId The estimate ID
   * @param changesets The changesets data to save
   * @returns Promise<boolean> indicating whether the save operation was successful
   */
  async saveChangesets(estimateId: string, changesets: ChangeSetDetails[]): Promise<boolean> {
    try {
      const estimatesDirHandle = await this.getEstimatesDirectory();

      // Get or create the specific estimate subdirectory
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId, { create: true });

      // Create or get the changesets file within the estimate's subfolder
      const fileHandle = await estimateSubDirHandle.getFileHandle('changesets.json', { create: true });

      // Use the common file writing helper
      return this.writeJsonToFile(fileHandle, changesets, `changesets for estimate ${estimateId}`);
    } catch (err) {
      console.error(`Failed to save changesets for estimate ${estimateId}:`, err);
      return false; // Operation failed
    }
  }

  /**
   * Load changesets for an estimate
   * Reads from subdirectory structure: estimates/{estimateId}/changesets.json
   * @param estimateId The estimate ID
   * @returns Promise resolving to the changesets data or null if not found
   */
  async loadChangesets(estimateId: string): Promise<ChangeSetDetails[] | null> {
    try {
      const estimatesDirHandle = await this.getEstimatesDirectory();

      // Get the estimate subdirectory
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId);

      // Get the changesets file handle
      const fileHandle = await estimateSubDirHandle.getFileHandle('changesets.json');

      // Use the common file reading helper
      return await this.readJsonFromFile<ChangeSetDetails[]>(fileHandle, `changesets for estimate ${estimateId}`, null);
    } catch (err) {
      console.warn(`Changesets for estimate ${estimateId} not found or corrupted: ${err.message}`);
      return null;
    }
  }

  /**
   * Delete all elements associated with one or more parent items by removing their elements files
   *
   * @param estimateId The ID of the estimate
   * @param parentIds A single parent ID or an array of parent IDs whose elements should be deleted
   * @returns Promise<boolean> indicating whether the deletion was successful
   */
  async deleteElementsFilesForParents(estimateId: string, parentIds: string | string[]): Promise<boolean> {
    // Get the estimates directory
    const estimatesDirHandle = await this.getEstimatesDirectory();

    try {
      // Get the specific estimate subfolder
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId);

      // Get the elements subfolder
      const elementsSubDirHandle = await estimateSubDirHandle.getDirectoryHandle(this.elementsDir, { create: true });

      // Normalize to array for uniform handling
      const idsToDelete = Array.isArray(parentIds) ? parentIds : [parentIds];

      for (const parentId of idsToDelete) {
        try {
          // Sanitize the parentId for use as a filename
          const parentIdHash = await this.createHash(parentId);

          // Remove the elements file for this parent
          await elementsSubDirHandle.removeEntry(`${parentIdHash}.json`);
        } catch (err) {
          // "file not found" is fine - nothing to delete for this parent
          if (err instanceof DOMException && err.name === 'NotFoundError') {
            console.info(`No elements file found for parent ${parentId} in estimate ${estimateId}, nothing to delete`);
            continue;
          }
          throw err;
        }
      }

      return true;
    } catch (err) {
      console.error(`Error deleting elements files for parents in estimate ${estimateId}:`, err);
      return false;
    }
  }

  /**
   * Save custom properties data for an estimate
   * Data is saved in a subdirectory structure: estimates/{estimateId}/customPropertiesData.json
   * @param estimateId The estimate ID
   * @param data The custom properties data to save
   * @returns Promise<boolean> indicating whether the save operation was successful
   */
  async saveCustomPropertiesData(estimateId: string, data: ElementCustomPropertyValues[]): Promise<boolean> {
    try {
      const estimatesDirHandle = await this.getEstimatesDirectory();
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId, { create: true });
      const fileHandle = await estimateSubDirHandle.getFileHandle('customPropertiesData.json', { create: true });

      return this.writeJsonToFile(fileHandle, data, `custom properties data for estimate ${estimateId}`);
    } catch (err) {
      console.error(`Failed to save custom properties data for estimate ${estimateId}:`, err);
      return false;
    }
  }

  /**
   * Load custom properties data for an estimate
   * Reads from subdirectory structure: estimates/{estimateId}/customPropertiesData.json
   * @param estimateId The estimate ID
   * @returns Promise resolving to the custom properties data or null if not found
   */
  async loadCustomPropertiesData(estimateId: string): Promise<ElementCustomPropertyValues[] | null> {
    try {
      const estimatesDirHandle = await this.getEstimatesDirectory();
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId);
      const fileHandle = await estimateSubDirHandle.getFileHandle('customPropertiesData.json');

      return await this.readJsonFromFile<ElementCustomPropertyValues[]>(
        fileHandle,
        `custom properties data for estimate ${estimateId}`,
        null
      );
    } catch (err) {
      console.warn(`Custom properties data for estimate ${estimateId} not found or corrupted: ${err.message}`);
      return null;
    }
  }

  /**
   * Save processing metadata to track when data was last processed
   * Stored in: estimates/{estimateId}/metadata.json
   *
   * @param estimateId The ID of the estimate
   * @param metadata Processing metadata containing checksums and timestamps
   * @returns Promise<boolean> indicating whether the save was successful
   */
  async saveProcessingMetadata(estimateId: string, metadata: ProcessingMetadata): Promise<boolean> {
    try {
      const estimatesDirHandle = await this.getEstimatesDirectory();
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId, { create: true });
      const fileHandle = await estimateSubDirHandle.getFileHandle('metadata.json', { create: true });

      return this.writeJsonToFile(fileHandle, metadata, `metadata for estimate ${estimateId}`);
    } catch (err) {
      console.error(`Failed to save processing metadata for estimate ${estimateId}:`, err);
      return false;
    }
  }

  /**
   * Load processing metadata to check if reprocessing is needed
   * Stored in: estimates/{estimateId}/metadata.json
   *
   * @param estimateId The ID of the estimate
   * @returns Promise<ProcessingMetadata | null> The metadata if it exists, null otherwise
   */
  async loadProcessingMetadata(estimateId: string): Promise<ProcessingMetadata | null> {
    try {
      const estimatesDirHandle = await this.getEstimatesDirectory();
      const estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId);
      const fileHandle = await estimateSubDirHandle.getFileHandle('metadata.json');

      // Use the common file reading helper to handle compressed/uncompressed data
      return await this.readJsonFromFile<ProcessingMetadata>(
        fileHandle,
        `processing metadata for estimate ${estimateId}`,
        null
      );
    } catch (err) {
      // Metadata not found is expected for first-time processing
      if (err instanceof DOMException && err.name === 'NotFoundError') {
        console.debug(`No processing metadata found for estimate ${estimateId} - first time processing`);
      } else {
        console.warn(`Failed to load processing metadata for estimate ${estimateId}:`, err);
      }
      return null;
    }
  }
}
