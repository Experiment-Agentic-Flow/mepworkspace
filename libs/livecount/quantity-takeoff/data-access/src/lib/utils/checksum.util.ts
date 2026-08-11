/**
 * Utility functions for generating checksums to detect data changes
 * Uses SHA-256 cryptographic hashing for secure, collision-resistant checksums
 */

/**
 * Generates a SHA-256 cryptographic hash checksum for any data structure
 * Uses JSON serialization with sorted keys for consistent hashing
 *
 * SHA-256 provides:
 * - Cryptographically secure collision resistance
 * - Deterministic output (same input → same hash)
 * - Fixed 64-character hex output
 *
 * @param data - Any serializable data to hash
 * @returns Promise<string> - Hex-encoded SHA-256 hash (64 characters)
 */
export async function generateChecksum(data: unknown): Promise<string> {
  try {
    // Serialize data to JSON string with sorted keys for consistency
    const jsonString =
      data == null || typeof data !== 'object'
        ? JSON.stringify(data)
        : JSON.stringify(data, Object.keys(data as object).sort());

    // Convert string to bytes
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(jsonString);

    // Generate SHA-256 hash
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);

    // Convert hash to hex string
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');

    return hashHex;
  } catch (error) {
    console.error('Failed to generate checksum:', error);
    // Return timestamp-based fallback to ensure different hash on error
    return Date.now().toString(36);
  }
}

/**
 * Generates checksums for multiple models' data
 * @param modelsData - Record mapping model IDs to their data
 * @returns Promise<Record<string, string>> - Promise resolving to record mapping model IDs to their SHA-256 checksums
 */
export async function generateModelChecksums(modelsData: Record<string, unknown>): Promise<Record<string, string>> {
  const checksums: Record<string, string> = {};

  // Generate all checksums in parallel for better performance
  const entries = Object.entries(modelsData);
  const checksumPromises = entries.map(async ([modelId, data]) => {
    const checksum = await generateChecksum(data);
    return { modelId, checksum };
  });

  const results = await Promise.all(checksumPromises);

  // Build the checksums record
  for (const { modelId, checksum } of results) {
    checksums[modelId] = checksum;
  }

  return checksums;
}

/**
 * Compares two checksum objects for equality
 * @param checksums1 - First checksum object
 * @param checksums2 - Second checksum object
 * @returns True if all checksums match, false otherwise
 */
export function areChecksumsEqual(checksums1: Record<string, string>, checksums2: Record<string, string>): boolean {
  const keys1 = Object.keys(checksums1).sort();
  const keys2 = Object.keys(checksums2).sort();

  // Different number of models
  if (keys1.length !== keys2.length) {
    return false;
  }

  // Check if all keys and values match
  for (let i = 0; i < keys1.length; i++) {
    if (keys1[i] !== keys2[i]) {
      return false; // Different model IDs
    }

    if (checksums1[keys1[i]] !== checksums2[keys2[i]]) {
      return false; // Different checksum values
    }
  }

  return true;
}
