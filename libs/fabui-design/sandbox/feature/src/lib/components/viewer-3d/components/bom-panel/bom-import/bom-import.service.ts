/**
 * BOM Import Service
 * Handles CSV/Excel file parsing, validation, and import
 */

import { Injectable } from '@angular/core';
import { BOMItem, BOMCategory, BOMItemStatus } from '../bom.models';
import {
  BOMImportConfig,
  ParsedFileData,
  ValidationResult,
  ValidationError,
  ValidationWarning,
  ImportResult,
  ColumnMapping,
  ColumnPreview
} from './bom-import.models';

@Injectable({
  providedIn: 'root'
})
export class BomImportService {

  // ============================================================================
  // File Parsing
  // ============================================================================

  /**
   * Parse CSV or Excel file into structured data
   */
  async parseFile(file: File, hasHeaders = true, delimiter = ','): Promise<ParsedFileData> {
    const text = await file.text();
    const fileType = this.detectFileType(file.name);

    if (fileType === 'csv') {
      return this.parseCSV(text, hasHeaders, delimiter);
    } else {
      throw new Error('Excel parsing requires xlsx library - CSV only for now');
    }
  }

  /**
   * Parse CSV text into rows and columns
   */
  private parseCSV(text: string, hasHeaders: boolean, delimiter = ','): ParsedFileData {
    // Detect delimiter if not specified
    if (!delimiter) {
      delimiter = this.detectDelimiter(text);
    }

    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    if (lines.length === 0) {
      throw new Error('File is empty');
    }

    // Parse rows using simple CSV parser (handles quoted fields)
    const rows = lines.map(line => this.parseCSVLine(line, delimiter));
    
    let headers: string[];
    let dataRows: any[][];

    if (hasHeaders) {
      headers = rows[0];
      dataRows = rows.slice(1);
    } else {
      // Generate column names: Column 1, Column 2, etc.
      const columnCount = rows[0]?.length || 0;
      headers = Array.from({ length: columnCount }, (_, i) => `Column ${i + 1}`);
      dataRows = rows;
    }

    return {
      headers,
      rows: dataRows,
      rowCount: dataRows.length,
      columnCount: headers.length,
      preview: dataRows.slice(0, 10),
      detectedDelimiter: delimiter,
      hasHeaders
    };
  }

  /**
   * Parse a single CSV line handling quotes and delimiters
   */
  private parseCSVLine(line: string, delimiter: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          // Escaped quote
          current += '"';
          i++; // Skip next quote
        } else {
          // Toggle quote state
          inQuotes = !inQuotes;
        }
      } else if (char === delimiter && !inQuotes) {
        // End of field
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    // Add last field
    result.push(current.trim());

    return result;
  }

  /**
   * Detect delimiter by checking frequency in first few lines
   */
  private detectDelimiter(text: string): string {
    const lines = text.split('\n').slice(0, 3);
    const delimiters = [',', ';', '\t', '|'];
    
    const counts = delimiters.map(delimiter => {
      const count = lines[0]?.split(delimiter).length || 0;
      const consistent = lines.every(line => line.split(delimiter).length === count);
      return { delimiter, count, consistent };
    });

    // Pick delimiter with highest count and consistency
    const best = counts
      .filter(c => c.consistent && c.count > 1)
      .sort((a, b) => b.count - a.count)[0];

    return best?.delimiter || ',';
  }

  /**
   * Detect file type from filename
   */
  private detectFileType(filename: string): 'csv' | 'excel' {
    const ext = filename.toLowerCase().split('.').pop();
    return ext === 'xlsx' || ext === 'xls' ? 'excel' : 'csv';
  }

  // ============================================================================
  // Column Analysis
  // ============================================================================

  /**
   * Analyze columns and suggest mappings
   */
  analyzeColumns(data: ParsedFileData): ColumnPreview[] {
    return data.headers.map((header, index) => {
      const columnValues = data.rows.map(row => row[index]).filter(v => v !== null && v !== undefined && v !== '');
      const samples = columnValues.slice(0, 5);
      const hasNulls = columnValues.length < data.rows.length;

      return {
        name: header,
        index,
        samples,
        detectedType: this.detectColumnType(columnValues),
        suggestedMapping: this.suggestMapping(header),
        hasNulls
      };
    });
  }

  /**
   * Detect column data type
   */
  private detectColumnType(values: any[]): 'string' | 'number' | 'date' | 'boolean' {
    if (values.length === 0) return 'string';

    const sample = values.slice(0, 20);
    
    // Check if all are numbers
    const allNumbers = sample.every(v => !isNaN(parseFloat(v)) && isFinite(v));
    if (allNumbers) return 'number';

    // Check if all are booleans
    const allBooleans = sample.every(v => 
      v.toString().toLowerCase() === 'true' || 
      v.toString().toLowerCase() === 'false' ||
      v === '0' || v === '1'
    );
    if (allBooleans) return 'boolean';

    // Check if dates (basic check)
    const allDates = sample.every(v => !isNaN(Date.parse(v)));
    if (allDates) return 'date';

    return 'string';
  }

  /**
   * Suggest BOM field mapping based on column name
   */
  private suggestMapping(columnName: string): keyof BOMItem | undefined {
    const name = columnName.toLowerCase().trim();

    // Part Number variations
    if (name.includes('part') && name.includes('number') || name === 'part#' || name === 'item' || name === 'mark') {
      return 'partNumber';
    }

    // Name variations
    if (name === 'name' || name === 'description' || name === 'type') {
      return 'name';
    }

    // Quantity variations
    if (name === 'quantity' || name === 'qty' || name === 'count' || name === 'amount') {
      return 'quantity';
    }

    // Category
    if (name === 'category' || name === 'type' || name === 'class') {
      return 'category';
    }

    // Family
    if (name === 'family' || name.includes('family')) {
      return 'familyName';
    }

    // Size
    if (name === 'size' || name === 'diameter' || name === 'nominal') {
      return 'size';
    }

    // Length
    if (name === 'length' || name.includes('length')) {
      return 'length';
    }

    // Weight
    if (name === 'weight' || name.includes('weight')) {
      return 'weight';
    }

    // Work Package
    if (name.includes('work') && name.includes('package') || name === 'wp') {
      return 'workPackageName';
    }

    // Spool/Assembly
    if (name === 'spool' || name === 'assembly' || name.includes('spool')) {
      return 'spoolName';
    }

    // Status
    if (name === 'status' || name === 'state') {
      return 'status';
    }

    return undefined;
  }

  // ============================================================================
  // Validation
  // ============================================================================

  /**
   * Validate parsed data against mappings
   */
  validateImport(data: ParsedFileData, mappings: ColumnMapping[]): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];
    const previewItems: BOMItem[] = [];
    let validRows = 0;

    data.rows.forEach((row, rowIndex) => {
      const rowNumber = rowIndex + 1 + (data.hasHeaders ? 1 : 0); // Adjust for header row

      try {
        const item = this.mapRowToItem(row, data.headers, mappings, rowNumber);
        
        // Validate required fields
        const rowErrors = this.validateItem(item, rowNumber);
        
        if (rowErrors.length === 0) {
          validRows++;
          if (previewItems.length < 10) {
            previewItems.push(item);
          }
        } else {
          errors.push(...rowErrors);
        }

        // Check for warnings
        const rowWarnings = this.checkWarnings(item, rowNumber);
        warnings.push(...rowWarnings);

      } catch (error) {
        errors.push({
          row: rowNumber,
          message: `Failed to parse row: ${(error as Error).message}`,
          severity: 'error',
          canSkip: true
        });
      }
    });

    return {
      isValid: errors.filter(e => !e.canSkip).length === 0,
      totalRows: data.rows.length,
      validRows,
      invalidRows: data.rows.length - validRows,
      errors,
      warnings,
      previewItems
    };
  }

  /**
   * Map a data row to a BOMItem
   */
  private mapRowToItem(
    row: any[],
    headers: string[],
    mappings: ColumnMapping[],
    rowNumber: number
  ): BOMItem {
    const item: Partial<BOMItem> = {
      id: `import-${rowNumber}-${Date.now()}`,
      globalId: `global-${rowNumber}-${Date.now()}`,
      properties: {},
      sourceModels: [],
      status: 'pending' as BOMItemStatus,
      importSource: 'csv'
    };

    mappings.forEach(mapping => {
      if (mapping.targetField === 'skip') return;

      // Get value from row
      let value: any;
      if (typeof mapping.sourceColumn === 'number') {
        value = row[mapping.sourceColumn];
      } else {
        const columnIndex = headers.indexOf(mapping.sourceColumn);
        value = columnIndex >= 0 ? row[columnIndex] : undefined;
      }

      // Apply transform if present
      if (mapping.transform && value !== undefined && value !== null && value !== '') {
        try {
          value = mapping.transform(value, row);
        } catch (error) {
          console.warn(`Transform error for ${mapping.targetField}:`, error);
        }
      }

      // Apply default value if missing
      if ((value === undefined || value === null || value === '') && mapping.defaultValue !== undefined) {
        value = mapping.defaultValue;
      }

      // Set value
      if (value !== undefined && value !== null && value !== '') {
        (item as any)[mapping.targetField] = value;
      }
    });

    return item as BOMItem;
  }

  /**
   * Validate a BOM item
   */
  private validateItem(item: Partial<BOMItem>, rowNumber: number): ValidationError[] {
    const errors: ValidationError[] = [];

    // Required fields
    if (!item.partNumber || item.partNumber.trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'partNumber',
        message: 'Part Number is required',
        severity: 'error',
        canSkip: false
      });
    }

    if (!item.name || item.name.trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'name',
        message: 'Name is required',
        severity: 'error',
        canSkip: false
      });
    }

    if (!item.quantity || item.quantity <= 0) {
      errors.push({
        row: rowNumber,
        field: 'quantity',
        message: 'Quantity must be greater than 0',
        severity: 'error',
        canSkip: false
      });
    }

    if (!item.category) {
      errors.push({
        row: rowNumber,
        field: 'category',
        message: 'Category is required',
        severity: 'error',
        canSkip: false
      });
    }

    // Validate category is valid
    const validCategories: BOMCategory[] = [
      'Pipe', 'Fitting', 'Valve', 'Flange', 'Support', 'Equipment',
      'Structural Column', 'Structural Framing', 'Structural Connection',
      'Plate', 'Fastener', 'Weld', 'Insulation', 'Ductwork', 'Electrical', 'Other'
    ];
    if (item.category && !validCategories.includes(item.category as BOMCategory)) {
      errors.push({
        row: rowNumber,
        field: 'category',
        value: item.category,
        message: `Invalid category. Must be one of: ${validCategories.join(', ')}`,
        severity: 'error',
        canSkip: true
      });
    }

    return errors;
  }

  /**
   * Check for warnings (non-critical issues)
   */
  private checkWarnings(item: Partial<BOMItem>, rowNumber: number): ValidationWarning[] {
    const warnings: ValidationWarning[] = [];

    // Missing optional but recommended fields
    if (!item.familyName) {
      warnings.push({
        row: rowNumber,
        field: 'familyName',
        message: 'Family Name is recommended but missing',
        severity: 'warning'
      });
    }

    // Unusual quantity
    if (item.quantity && item.quantity > 1000) {
      warnings.push({
        row: rowNumber,
        field: 'quantity',
        value: item.quantity,
        message: 'Unusually high quantity - please verify',
        severity: 'warning'
      });
    }

    return warnings;
  }

  // ============================================================================
  // Import Execution
  // ============================================================================

  /**
   * Execute the import
   */
  async executeImport(
    data: ParsedFileData,
    mappings: ColumnMapping[],
    config: { skipErrors: boolean } = { skipErrors: true }
  ): Promise<ImportResult> {
    const startTime = performance.now();
    
    const importedItems: BOMItem[] = [];
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];
    let itemsSkipped = 0;

    for (let i = 0; i < data.rows.length; i++) {
      const row = data.rows[i];
      const rowNumber = i + 1 + (data.hasHeaders ? 1 : 0);

      try {
        const item = this.mapRowToItem(row, data.headers, mappings, rowNumber);
        const itemErrors = this.validateItem(item, rowNumber);

        if (itemErrors.length === 0) {
          // Calculate computed fields
          item.totalWeight = (item.weight || 0) * item.quantity;
          item.totalCost = (item.cost || 0) * item.quantity;
          
          importedItems.push(item as BOMItem);
        } else if (config.skipErrors) {
          itemsSkipped++;
          errors.push(...itemErrors);
        } else {
          errors.push(...itemErrors);
        }

        const itemWarnings = this.checkWarnings(item, rowNumber);
        warnings.push(...itemWarnings);

      } catch (error) {
        const err: ValidationError = {
          row: rowNumber,
          message: `Import failed: ${(error as Error).message}`,
          severity: 'error',
          canSkip: true
        };
        
        if (config.skipErrors) {
          itemsSkipped++;
          errors.push(err);
        } else {
          errors.push(err);
          break;
        }
      }
    }

    const duration = performance.now() - startTime;

    return {
      success: errors.filter(e => !e.canSkip).length === 0,
      itemsImported: importedItems.length,
      itemsSkipped,
      itemsFailed: errors.length,
      errors,
      warnings,
      importedItems,
      duration
    };
  }
}

