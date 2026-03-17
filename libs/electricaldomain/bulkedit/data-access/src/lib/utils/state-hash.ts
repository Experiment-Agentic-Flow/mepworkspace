/**
 * Creates a simple hash string from the relevant fields of a bulk-edit cable row.
 * Used to detect whether the row state has changed since we last fetched options.
 */
export function computeRowStateHash(row: Record<string, any>): string {
  // Include only the fields that affect which options the backend returns
  // TODO: Add more properties
  const relevantFields = {
    cableTypeDescription: row['cableTypeDescription'],
    cableTypeMaterial: row['cableTypeMaterial'],
    installationMethod: row['installationMethod'],
    connectionType: row['connectionType'],
    length: row['length'],
    temperature: row['temperature'],
    sizeDisplayName: row['sizeDisplayName'],
    configuration: row['configuration'],
  };
  return JSON.stringify(relevantFields);
}