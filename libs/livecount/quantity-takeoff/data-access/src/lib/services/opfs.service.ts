/**
 * OPFS Service
 * Handles low-level file system operations using the Origin Private File System API
 */

// Import type declarations for the FileSystem Access API
import { Injectable } from '@angular/core';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { ProcessingMetadata } from '../models/processing-metadata.interface';

// Minimal typing for the OPFS synchronous access handle API, only available inside dedicated
// Web Workers. Named distinctly from lib.webworker.d.ts's own `FileSystemSyncAccessHandle` to
// avoid a global type collision when this lib is compiled alongside worker code that pulls in
// the "webworker" lib.
interface OpfsSyncAccessHandle {
  read(buffer: ArrayBufferView<ArrayBufferLike>, options?: { at?: number }): number;
  write(buffer: ArrayBufferView<ArrayBufferLike>, options?: { at?: number }): number;
  getSize(): number;
  truncate(newSize: number): void;
  flush(): void;
  close(): void;
}

// Uses Omit + intersection rather than `extends` because some lib configs already declare
// `createSyncAccessHandle` on `FileSystemFileHandle` with an incompatible return type, which
// `extends` would reject as an interface-compatibility error.
type FileSystemFileHandleWithSyncAccess = Omit<FileSystemFileHandle, 'createSyncAccessHandle'> & {
  createSyncAccessHandle(): Promise<OpfsSyncAccessHandle>;
};

@Injectable({
  providedIn: 'root',
})
export class OPFSService {
  private root: FileSystemDirectoryHandle | null = null;
  private readonly connectFilesDir = 'connect-files';
  private readonly estimatesDir = 'estimates';
  private readonly elementsDir = 'elements';
  private readonly METADATA_FILE_NAME = 'metadata.json';

  // Caches avoid re-walking the same directory chain (estimates/{id}/elements) and re-hashing
  // the same parentId on every element-file read/write — with tens of thousands of parent files
  // in play (e.g. merge-property apply), those repeated async directory lookups and SHA-256
  // digests otherwise dominate persist time.
  private estimatesDirHandleCache: FileSystemDirectoryHandle | null = null;
  private readonly estimateSubDirCache = new Map<string, FileSystemDirectoryHandle>();
  private readonly elementsSubDirCache = new Map<string, FileSystemDirectoryHandle>();
  private readonly parentIdHashCache = new Map<string, string>();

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
    if (this.estimatesDirHandleCache) {
      return this.estimatesDirHandleCache;
    }
    const root = await this.ensureRootInitialized();
    try {
      this.estimatesDirHandleCache = await root.getDirectoryHandle(this.estimatesDir, { create: true });
      return this.estimatesDirHandleCache;
    } catch (error) {
      console.error('Failed to get or create estimates directory:', error);
      throw new Error('Estimates directory not initialized');
    }
  }

  /**
   * Get or create the elements subdirectory for a given estimate, caching both the estimate
   * subfolder and elements subfolder handles so saving/loading thousands of per-parent element
   * files doesn't re-walk the directory chain on every single one.
   * @param createEstimateDir Whether to create the estimate subfolder if missing (save path).
   * The load path never creates it — a missing estimate directory means nothing was ever saved.
   */
  private async getElementsSubDirectory(
    estimateId: string,
    createEstimateDir: boolean
  ): Promise<FileSystemDirectoryHandle> {
    const cachedElementsDir = this.elementsSubDirCache.get(estimateId);
    if (cachedElementsDir) {
      return cachedElementsDir;
    }

    let estimateSubDirHandle = this.estimateSubDirCache.get(estimateId);
    if (!estimateSubDirHandle) {
      const estimatesDirHandle = await this.getEstimatesDirectory();
      estimateSubDirHandle = await estimatesDirHandle.getDirectoryHandle(estimateId, { create: createEstimateDir });
      this.estimateSubDirCache.set(estimateId, estimateSubDirHandle);
    }

    const elementsSubDirHandle = await estimateSubDirHandle.getDirectoryHandle(this.elementsDir, { create: true });
    this.elementsSubDirCache.set(estimateId, elementsSubDirHandle);
    return elementsSubDirHandle;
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
      return this.writeToFile(fileHandle, data, `connect file ${path}`);
    } catch (err) {
      console.error(`Failed to save connect file data for ${path}:`, err);
      return false;
    }
  }

  /**
   * Write a raw byte stream directly to a connect file's data.json, without re-serializing.
   * Used to persist a downloaded model payload straight from the download response — one
   * branch of a teed stream is parsed for processing while this branch is piped verbatim to
   * OPFS, avoiding a duplicate in-memory JSON string of the full payload.
   *
   * @param connectFileId The Trimble Connect file ID
   * @param versionId The Trimble Connect version ID (optional for legacy models)
   * @param stream The raw byte stream to write verbatim
   * @returns Promise<boolean> indicating whether the write succeeded
   */
  async writeRawStreamToConnectFile(
    connectFileId: string,
    versionId: string | null,
    stream: ReadableStream<Uint8Array>
  ): Promise<boolean> {
    const path = this.buildConnectFilePath(connectFileId, versionId);
    try {
      const fileHandle = await this.getConnectFileHandle(connectFileId, versionId, 'data.json', true);
      const writableStream = await fileHandle.createWritable();

      try {
        await stream.pipeTo(writableStream);
        return true;
      } catch (err) {
        console.error(`Error saving raw stream for connect file ${path}:`, err);
        try {
          await writableStream.close();
        } catch {
          // Stream may already be closed by pipeTo on error
        }
        return false;
      }
    } catch (err) {
      console.error(`Failed to write raw stream for connect file ${path}:`, err);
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
      // Invalidate cached handles — the underlying directory no longer exists
      this.estimateSubDirCache.delete(estimateId);
      this.elementsSubDirCache.delete(estimateId);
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
      // Invalidate cached elements subdirectory handle — it was just removed (estimate subfolder itself remains)
      this.elementsSubDirCache.delete(estimateId);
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
        await this.writeToFile(fileHandle, updatedItems, `items for estimate ${estimateId}`);
        return true; // Items deleted successfully
      }

      console.warn(`No items found with IDs ${[...idsToDelete].join(', ')} in estimate ${estimateId}`);
      return false; // Items not found
    } catch (err) {
      console.error(
        `Failed to delete items with IDs ${Array.isArray(itemIds) ? itemIds.join(', ') : itemIds} from estimate ${estimateId}:`,
        err
      );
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

      // Use the common file writing helper (uncompressed for fast main-thread reads)
      return await this.writeToFile(fileHandle, items, `items for estimate ${estimateId}`);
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
      // Cached: avoids re-walking estimates/{id}/elements on every one of thousands of parents
      const elementsSubDirHandle = await this.getElementsSubDirectory(estimateId, true);

      // Sanitize the parentId for use as a filename
      const parentIdHash = await this.createHash(parentId);

      // Create or get the elements file for this parent within the elements subfolder
      const fileHandle = await elementsSubDirHandle.getFileHandle(`${parentIdHash}.json`, { create: true });

      // Use the common file writing helper
      // Skip gzip for small groups (<50 elements) — compression overhead exceeds the storage savings
      const compress = elements.length >= 50;
      return await this.writeToFile(
        fileHandle,
        elements,
        `elements for parent ${parentId} in estimate ${estimateId}`,
        compress
      );
    } catch (err) {
      console.error(`Failed to write elements data for parent ${parentId} in estimate ${estimateId}:`, err);
      return false; // Operation failed
    }
  }

  /**
   * Write data to an OPFS file, optionally gzip-compressed.
   *
   * @param fileHandle The file handle to write to
   * @param data Object/array to serialize, or a pre-serialized JSON string
   * @param errorContext Context information for error messages
   * @param compress Whether to gzip-compress the output (default: true)
   * @returns Promise<boolean> indicating whether the write succeeded
   */
  private async writeToFile(
    fileHandle: FileSystemFileHandle,
    data: unknown,
    errorContext: string,
    compress = true
  ): Promise<boolean> {
    // Sync access handles skip the swap-file/atomic-rename model createWritable() uses, and are
    // only available inside dedicated Web Workers (the hot path for bulk element persistence).
    const syncCapableHandle = fileHandle as FileSystemFileHandleWithSyncAccess;
    if (typeof syncCapableHandle.createSyncAccessHandle === 'function') {
      return this.writeToFileSync(syncCapableHandle, data, errorContext, compress);
    }

    try {
      const writableStream = await fileHandle.createWritable();

      try {
        const encoder = new TextEncoder();
        let readableStream = this.buildReadableStream(data, encoder);

        // Conditionally compress: small element groups (<50) skip gzip since the
        // compression overhead exceeds the storage savings for tiny payloads.
        if (compress) {
          readableStream = readableStream.pipeThrough(new CompressionStream('gzip'));
        }
        await readableStream.pipeTo(writableStream);

        return true;
      } catch (err) {
        console.error(`Error saving ${errorContext}:`, err);
        try {
          await writableStream.close();
        } catch {
          // Stream may already be closed by pipeTo on error
        }
        return false;
      }
    } catch (err) {
      console.error(`Failed to write ${errorContext}:`, err);
      return false;
    }
  }

  /**
   * Builds the source stream for a write: a pre-serialized string is written verbatim, arrays
   * are streamed in batches (see createArrayJsonStream), and any other object is JSON.stringify'd.
   */
  private buildReadableStream(data: unknown, encoder: TextEncoder): ReadableStream<Uint8Array<ArrayBuffer>> {
    if (typeof data === 'string') {
      const jsonString = data;
      return new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(jsonString));
          controller.close();
        },
      });
    }
    if (Array.isArray(data)) {
      return this.createArrayJsonStream(data, encoder);
    }
    return new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(JSON.stringify(data)));
        controller.close();
      },
    });
  }

  /**
   * Creates a pull-based ReadableStream that emits a JSON array in batches.
   * Each pull serializes up to BATCH_SIZE elements individually, keeping string
   * allocations small and avoiding V8's ~512 MB string length limit.
   */
  private createArrayJsonStream(data: unknown[], encoder: TextEncoder): ReadableStream<Uint8Array<ArrayBuffer>> {
    let index = 0;
    const BATCH_SIZE = 500;

    return new ReadableStream({
      pull(controller) {
        if (data.length === 0) {
          controller.enqueue(encoder.encode('[]'));
          controller.close();
          return;
        }

        const end = Math.min(index + BATCH_SIZE, data.length);
        let chunk = '';

        for (let i = index; i < end; i++) {
          chunk += (i === 0 ? '[' : ',') + JSON.stringify(data[i]);
        }

        index = end;

        if (index >= data.length) {
          chunk += ']';
        }

        controller.enqueue(encoder.encode(chunk));

        if (index >= data.length) {
          controller.close();
        }
      },
    });
  }

  /**
   * Fast write path used inside dedicated Web Workers: writes directly through a synchronous
   * access handle instead of the createWritable() swap-file/atomic-rename model, which is
   * significantly slower at the scale of tens of thousands of per-parent element files.
   */
  private async writeToFileSync(
    fileHandle: FileSystemFileHandleWithSyncAccess,
    data: unknown,
    errorContext: string,
    compress: boolean
  ): Promise<boolean> {
    let accessHandle: OpfsSyncAccessHandle | undefined;
    try {
      accessHandle = await fileHandle.createSyncAccessHandle();

      const encoder = new TextEncoder();
      let readableStream = this.buildReadableStream(data, encoder);
      if (compress) {
        readableStream = readableStream.pipeThrough(new CompressionStream('gzip'));
      }

      const reader = readableStream.getReader();
      let offset = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        offset += this.writeChunkFully(accessHandle, value, offset);
      }

      accessHandle.truncate(offset);
      accessHandle.flush();
      return true;
    } catch (err) {
      console.error(`Error saving ${errorContext}:`, err);
      return false;
    } finally {
      try {
        accessHandle?.close();
      } catch {
        // Handle may already be invalid if createSyncAccessHandle itself failed
      }
    }
  }

  /**
   * Writes one stream chunk starting at `offset`, looping on short writes. write(), like
   * read(), is not guaranteed to drain the whole chunk in one call — skipping to the next chunk
   * without looping would leave a gap that corrupts/truncates the file (surfaces later as
   * "Unexpected end of JSON input" on read).
   * @returns The number of bytes actually written (less than value.length only if write() stalls at 0)
   */
  private writeChunkFully(accessHandle: OpfsSyncAccessHandle, value: Uint8Array, offset: number): number {
    let chunkOffset = 0;
    while (chunkOffset < value.length) {
      const written = accessHandle.write(value.subarray(chunkOffset), { at: offset + chunkOffset });
      if (written === 0) {
        break;
      }
      chunkOffset += written;
    }
    return chunkOffset;
  }

  /**
   * Read and parse plain JSON data from a file handle.
   *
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
    // Sync access handles read raw bytes directly, skipping the async getFile()/Blob wrapper —
    // only available inside dedicated Web Workers (the hot path for bulk element loading).
    const syncCapableHandle = fileHandle as FileSystemFileHandleWithSyncAccess;
    if (typeof syncCapableHandle.createSyncAccessHandle === 'function') {
      return this.readJsonFromFileSync(syncCapableHandle, errorContext, defaultValue);
    }

    try {
      const file = await fileHandle.getFile();

      // Detect gzip by checking magic bytes (0x1f 0x8b)
      const headerBytes = new Uint8Array(await file.slice(0, 2).arrayBuffer());
      if (headerBytes[0] === 0x1f && headerBytes[1] === 0x8b) {
        const decompressedStream = file.stream().pipeThrough(new DecompressionStream('gzip'));
        return await new Response(decompressedStream).json();
      }

      // Plain JSON fallback (handles uncompressed data from prior writes)
      const text = await file.text();
      return JSON.parse(text);
    } catch (err) {
      console.error(`Failed to read ${errorContext}:`, err);
      return defaultValue;
    }
  }

  /**
   * Fast read path used inside dedicated Web Workers: reads raw bytes directly through a
   * synchronous access handle instead of getFile()/Blob, which is significantly slower at the
   * scale of tens/hundreds of thousands of per-parent element files.
   */
  private async readJsonFromFileSync<T>(
    fileHandle: FileSystemFileHandleWithSyncAccess,
    errorContext: string,
    defaultValue: T
  ): Promise<T> {
    let accessHandle: OpfsSyncAccessHandle | undefined;
    try {
      accessHandle = await fileHandle.createSyncAccessHandle();
      const size = accessHandle.getSize();
      if (size === 0) {
        return defaultValue;
      }

      const buffer = this.readBufferFully(accessHandle, size);
      return await this.parseBuffer<T>(buffer);
    } catch (err) {
      console.error(`Failed to read ${errorContext}:`, err);
      return defaultValue;
    } finally {
      try {
        accessHandle?.close();
      } catch {
        // Handle may already be invalid if createSyncAccessHandle itself failed
      }
    }
  }

  /**
   * Reads exactly `size` bytes, looping on short reads. read() is not guaranteed to fill the
   * buffer in a single call — without the loop the tail stays zero-filled and any JSON/gzip
   * payload gets silently truncated (surfaces as "Unexpected end of JSON input").
   */
  private readBufferFully(accessHandle: OpfsSyncAccessHandle, size: number): Uint8Array {
    const buffer = new Uint8Array(size);
    let bytesRead = 0;
    while (bytesRead < size) {
      const view = new Uint8Array(buffer.buffer, bytesRead, size - bytesRead);
      const readCount = accessHandle.read(view, { at: bytesRead });
      if (readCount === 0) {
        break;
      }
      bytesRead += readCount;
    }
    return buffer;
  }

  /**
   * Decodes a fully-read buffer as gzip (detected via magic bytes 0x1f 0x8b) or plain JSON.
   */
  private async parseBuffer<T>(buffer: Uint8Array): Promise<T> {
    if (buffer[0] === 0x1f && buffer[1] === 0x8b) {
      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(buffer);
          controller.close();
        },
      });
      const decompressedStream = stream.pipeThrough(new DecompressionStream('gzip'));
      return await new Response(decompressedStream).json();
    }
    return JSON.parse(new TextDecoder().decode(buffer));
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
      return await this.writeToFile(fileHandle, records, `items in items.json for estimate ${estimateId}`);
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
      // Cached: avoids re-walking estimates/{id}/elements on every one of thousands of parents
      const elementsSubDirHandle = await this.getElementsSubDirectory(estimateId, false);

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
   * Results are memoized per instance — the same parentId is hashed on both load and save within
   * a single merge-apply cycle, and crypto.subtle.digest is comparatively expensive at scale.
   * The algorithm/output format must never change, only the caching of it, since changing it
   * would orphan already-persisted files on disk.
   */
  private async createHash(text: string): Promise<string> {
    const cached = this.parentIdHashCache.get(text);
    if (cached) {
      return cached;
    }
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hash = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    this.parentIdHashCache.set(text, hash);
    return hash;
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

      return this.writeToFile(fileHandle, metadata, `metadata for estimate ${estimateId}`);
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
