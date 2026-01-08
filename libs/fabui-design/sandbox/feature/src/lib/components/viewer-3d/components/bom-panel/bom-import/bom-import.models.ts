/**
 * BOM Import Models
 * Types and interfaces for CSV/Excel import functionality
 */

import { BOMItem, BOMCategory, BOMItemStatus } from '../bom.models';

// ============================================================================
// Import Configuration
// ============================================================================

export interface BOMImportConfig {
  file: File;
  fileType: 'csv' | 'excel';
  hasHeaders: boolean;
  delimiter?: string; // For CSV: ',' | ';' | '\t'
  columnMappings: ColumnMapping[];
  importMode: 'append' | 'replace' | 'merge';
}

export interface ColumnMapping {
  sourceColumn: string | number; // Column name or index
  targetField: keyof BOMItem | 'skip';
  transform?: TransformFunction;
  required?: boolean;
  defaultValue?: any;
}

export type TransformFunction = (value: any, rowData: any) => any;

// ============================================================================
// Import Process State
// ============================================================================

export interface ImportProcessState {
  step: ImportStep;
  progress: number;
  currentRow?: number;
  totalRows?: number;
  status: 'idle' | 'uploading' | 'parsing' | 'mapping' | 'validating' | 'importing' | 'complete' | 'error';
  error?: string;
}

export type ImportStep = 
  | 'upload'
  | 'preview'
  | 'mapping'
  | 'validation'
  | 'confirm'
  | 'complete';

// ============================================================================
// Parse Results
// ============================================================================

export interface ParsedFileData {
  headers: string[];
  rows: any[][];
  rowCount: number;
  columnCount: number;
  preview: any[][]; // First 10 rows for preview
  detectedDelimiter?: string;
  hasHeaders: boolean;
}

// ============================================================================
// Validation
// ============================================================================

export interface ValidationResult {
  isValid: boolean;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  previewItems: BOMItem[]; // Preview of successfully parsed items
}

export interface ValidationError {
  row: number;
  column?: string;
  field?: string;
  value?: any;
  message: string;
  severity: 'error';
  canSkip: boolean;
}

export interface ValidationWarning {
  row: number;
  column?: string;
  field?: string;
  value?: any;
  message: string;
  severity: 'warning';
}

// ============================================================================
// Import Result
// ============================================================================

export interface ImportResult {
  success: boolean;
  itemsImported: number;
  itemsSkipped: number;
  itemsFailed: number;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  importedItems: BOMItem[];
  duration: number; // milliseconds
}

// ============================================================================
// Field Mappings - Predefined templates
// ============================================================================

export interface MappingTemplate {
  id: string;
  name: string;
  description: string;
  mappings: ColumnMapping[];
}

export const STANDARD_MAPPING_TEMPLATES: MappingTemplate[] = [
  {
    id: 'standard',
    name: 'Standard BOM',
    description: 'Part Number, Name, Quantity, Category',
    mappings: [
      { sourceColumn: 'Part Number', targetField: 'partNumber', required: true },
      { sourceColumn: 'Name', targetField: 'name', required: true },
      { sourceColumn: 'Quantity', targetField: 'quantity', required: true, transform: (v) => parseInt(v, 10) },
      { sourceColumn: 'Category', targetField: 'category', required: true },
      { sourceColumn: 'Size', targetField: 'size', required: false },
      { sourceColumn: 'Length', targetField: 'length', required: false, transform: (v) => parseFloat(v) },
      { sourceColumn: 'Weight', targetField: 'weight', required: false, transform: (v) => parseFloat(v) },
      { sourceColumn: 'Material', targetField: 'properties', required: false, transform: (v) => ({ material: v }) },
    ]
  },
  {
    id: 'revit',
    name: 'Revit Export',
    description: 'Typical Revit schedule export format',
    mappings: [
      { sourceColumn: 'Mark', targetField: 'partNumber', required: true },
      { sourceColumn: 'Family', targetField: 'familyName', required: true },
      { sourceColumn: 'Type', targetField: 'name', required: true },
      { sourceColumn: 'Count', targetField: 'quantity', required: true, transform: (v) => parseInt(v, 10) },
      { sourceColumn: 'Category', targetField: 'category', required: true },
      { sourceColumn: 'Size', targetField: 'size', required: false },
      { sourceColumn: 'Length', targetField: 'length', required: false, transform: (v) => parseFloat(v) },
      { sourceColumn: 'Material', targetField: 'properties', required: false, transform: (v) => ({ material: v }) },
    ]
  },
  {
    id: 'fabrication',
    name: 'Fabrication Sheet',
    description: 'Shop fabrication cut list format',
    mappings: [
      { sourceColumn: 'Item', targetField: 'partNumber', required: true },
      { sourceColumn: 'Description', targetField: 'name', required: true },
      { sourceColumn: 'Qty', targetField: 'quantity', required: true, transform: (v) => parseInt(v, 10) },
      { sourceColumn: 'Type', targetField: 'category', required: true },
      { sourceColumn: 'Size', targetField: 'size', required: false },
      { sourceColumn: 'Length (ft)', targetField: 'length', required: false, transform: (v) => parseFloat(v) },
      { sourceColumn: 'Weight (lb)', targetField: 'weight', required: false, transform: (v) => parseFloat(v) },
      { sourceColumn: 'Spool', targetField: 'spoolName', required: false },
      { sourceColumn: 'Work Package', targetField: 'workPackageName', required: false },
    ]
  }
];

// ============================================================================
// Helper Types
// ============================================================================

export interface ColumnPreview {
  name: string;
  index: number;
  samples: any[]; // First 5 values
  detectedType: 'string' | 'number' | 'date' | 'boolean';
  suggestedMapping?: keyof BOMItem;
  hasNulls: boolean;
}

export interface ImportStats {
  fileName: string;
  fileSize: number;
  rowCount: number;
  columnCount: number;
  parseTime: number;
  validationTime: number;
  importTime: number;
}

