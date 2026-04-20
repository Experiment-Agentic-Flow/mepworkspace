/**
 * Reads a CSV file and extracts the column headers (first row).
 */
export function extractCsvFileHeaders(file: File): Promise<string[]> {
  return file.text().then((content) => {
    const firstLineEnd = content.search(/\r?\n/);
    const firstLine = firstLineEnd === -1 ? content : content.substring(0, firstLineEnd);

    if (firstLine.trim().length === 0) {
      return [];
    }

    return parseCsvLine(firstLine)
      .map((h) => h.trim())
      .filter((h) => h.length > 0);
  });
}

/** Handles basic CSV field parsing including quoted fields with commas. */
function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"' && line[i + 1] === '"') {
        current += '"';
        i++; // skip escaped quote
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
  }
  result.push(current);
  return result;
}
