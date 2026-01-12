/**
 * Filter Models for 3D Viewer Filters Tab
 * Supports both Simple (checkbox) and Smart (query builder) filter modes
 */

// ============================================================================
// Enums
// ============================================================================

/**
 * Filter operators for different data types
 */
export enum FilterOperator {
  // String operators
  EQUALS = 'equals',
  NOT_EQUALS = 'not_equals',
  CONTAINS = 'contains',
  NOT_CONTAINS = 'not_contains',
  STARTS_WITH = 'starts_with',
  ENDS_WITH = 'ends_with',
  IS_EMPTY = 'is_empty',
  IS_NOT_EMPTY = 'is_not_empty',
  
  // Numeric operators
  GREATER_THAN = 'greater_than',
  GREATER_THAN_OR_EQUAL = 'greater_than_or_equal',
  LESS_THAN = 'less_than',
  LESS_THAN_OR_EQUAL = 'less_than_or_equal',
  BETWEEN = 'between',
  
  // Array/Multi-value operators
  IN = 'in',
  NOT_IN = 'not_in',
  
  // Boolean operators
  IS_TRUE = 'is_true',
  IS_FALSE = 'is_false',
}

/**
 * Logical operators between rules
 */
export enum LogicalOperator {
  AND = 'AND',
  OR = 'OR',
}

/**
 * Property types (determines available operators)
 */
export enum PropertyType {
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  DATE = 'date',
  ENUM = 'enum', // Fixed list of values
}

/**
 * Filter mode
 */
export enum FilterMode {
  SIMPLE = 'simple',
  SMART = 'smart',
}

// ============================================================================
// Simple Filter Models
// ============================================================================

/**
 * Configuration for a simple filter group
 */
export interface FilterConfig {
  id: string;                    // 'category', 'material', etc.
  label: string;                 // 'Category', 'Material', etc.
  icon?: string;                 // Modus icon name
  expanded: boolean;             // Collapsed/expanded state
  searchable: boolean;           // Can search within options
  multiSelect: boolean;          // Allow multiple selections
}

/**
 * Individual filter option in simple mode
 */
export interface FilterOption {
  value: string;                 // Actual property value
  label: string;                 // Display label
  count: number;                 // Number of elements with this value
  selected: boolean;             // Currently selected
  disabled?: boolean;            // Disabled if no elements match
}

/**
 * Complete filter group (config + options)
 */
export interface FilterGroup {
  config: FilterConfig;
  options: FilterOption[];
}

/**
 * Applied filters state (for simple mode)
 */
export interface AppliedFilters {
  [filterKey: string]: string[]; // e.g., { category: ['Pipe', 'Valve'], material: ['Steel'] }
}

// ============================================================================
// Smart Query Builder Models
// ============================================================================

/**
 * Available properties to filter on
 */
export interface FilterProperty {
  key: string;              // 'category', 'material', 'size', etc.
  label: string;            // 'Category', 'Material', 'Size'
  type: PropertyType;       // Determines available operators
  values?: string[];        // For ENUM types (dropdown options)
  unit?: string;            // For numbers: 'inches', 'mm', etc.
  icon?: string;            // Modus icon
  description?: string;     // Help text
}

/**
 * Individual filter rule
 */
export interface FilterRule {
  id: string;               // Unique rule ID
  property: string;         // Property key (e.g., 'category')
  operator: FilterOperator; // Comparison operator
  value: any;               // Value to compare against
  value2?: any;             // Second value (for BETWEEN operator)
}

/**
 * Group of rules with logical operator
 */
export interface FilterRuleGroup {
  id: string;               // Unique group ID
  operator: LogicalOperator; // AND/OR between rules in this group
  rules: FilterRule[];      // Individual rules
  groups?: FilterRuleGroup[]; // Nested groups (for complex queries)
}

/**
 * Complete smart filter query
 */
export interface SmartFilterQuery {
  id: string;
  name?: string;            // Optional name for saved queries
  description?: string;
  rootGroup: FilterRuleGroup;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Saved filter preset
 */
export interface FilterPreset {
  id: string;
  name: string;
  description?: string;
  mode: FilterMode;         // Simple or Smart
  simpleFilters?: AppliedFilters; // For simple mode
  smartQuery?: SmartFilterQuery;  // For smart mode
  isFavorite: boolean;
  createdAt: Date;
  createdBy?: string;
}

// ============================================================================
// Operator Labels & Metadata
// ============================================================================

/**
 * Human-readable labels for operators
 */
export const OPERATOR_LABELS: Record<FilterOperator, string> = {
  [FilterOperator.EQUALS]: 'equals',
  [FilterOperator.NOT_EQUALS]: 'does not equal',
  [FilterOperator.CONTAINS]: 'contains',
  [FilterOperator.NOT_CONTAINS]: 'does not contain',
  [FilterOperator.STARTS_WITH]: 'starts with',
  [FilterOperator.ENDS_WITH]: 'ends with',
  [FilterOperator.IS_EMPTY]: 'is empty',
  [FilterOperator.IS_NOT_EMPTY]: 'is not empty',
  [FilterOperator.GREATER_THAN]: 'greater than',
  [FilterOperator.GREATER_THAN_OR_EQUAL]: 'greater than or equal',
  [FilterOperator.LESS_THAN]: 'less than',
  [FilterOperator.LESS_THAN_OR_EQUAL]: 'less than or equal',
  [FilterOperator.BETWEEN]: 'between',
  [FilterOperator.IN]: 'is one of',
  [FilterOperator.NOT_IN]: 'is not one of',
  [FilterOperator.IS_TRUE]: 'is true',
  [FilterOperator.IS_FALSE]: 'is false',
};

/**
 * Operators available for each property type
 */
export const OPERATORS_BY_TYPE: Record<PropertyType, FilterOperator[]> = {
  [PropertyType.STRING]: [
    FilterOperator.EQUALS,
    FilterOperator.NOT_EQUALS,
    FilterOperator.CONTAINS,
    FilterOperator.NOT_CONTAINS,
    FilterOperator.STARTS_WITH,
    FilterOperator.ENDS_WITH,
    FilterOperator.IS_EMPTY,
    FilterOperator.IS_NOT_EMPTY,
  ],
  [PropertyType.NUMBER]: [
    FilterOperator.EQUALS,
    FilterOperator.NOT_EQUALS,
    FilterOperator.GREATER_THAN,
    FilterOperator.GREATER_THAN_OR_EQUAL,
    FilterOperator.LESS_THAN,
    FilterOperator.LESS_THAN_OR_EQUAL,
    FilterOperator.BETWEEN,
  ],
  [PropertyType.ENUM]: [
    FilterOperator.EQUALS,
    FilterOperator.NOT_EQUALS,
    FilterOperator.IN,
    FilterOperator.NOT_IN,
  ],
  [PropertyType.BOOLEAN]: [
    FilterOperator.IS_TRUE,
    FilterOperator.IS_FALSE,
  ],
  [PropertyType.DATE]: [
    FilterOperator.EQUALS,
    FilterOperator.NOT_EQUALS,
    FilterOperator.GREATER_THAN,
    FilterOperator.LESS_THAN,
    FilterOperator.BETWEEN,
  ],
};

/**
 * Operators that don't require a value input
 */
export const OPERATORS_WITHOUT_VALUE = [
  FilterOperator.IS_EMPTY,
  FilterOperator.IS_NOT_EMPTY,
  FilterOperator.IS_TRUE,
  FilterOperator.IS_FALSE,
];

/**
 * Operators that require two value inputs
 */
export const OPERATORS_WITH_TWO_VALUES = [
  FilterOperator.BETWEEN,
];
