import * as Papa from 'papaparse';

/**
 * Reads a CSV file and extracts the column headers (first row).
 */
export async function extractCsvFileHeaders(file: File): Promise<string[]> {
  const text = await file.text();
  const results = Papa.parse(text, { preview: 1 });
  const firstRow = results.data[0] as string[] | undefined;

  if (!firstRow) return [];

  return firstRow
    .map((h) => h.trim())
    .filter((h) => h.length > 0);
}
