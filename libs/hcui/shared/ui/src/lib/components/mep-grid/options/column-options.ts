import { Type } from '@angular/core';
import { AsyncRule } from '../validation-rules/async-rule';
import { CompareRule } from '../validation-rules/compare-rule';
import { CustomRule } from '../validation-rules/custom-rule';
import { EmailRule } from '../validation-rules/email-rule';
import { NumericRule } from '../validation-rules/numeric-rule';
import { PatternRule } from '../validation-rules/pattern-rule';
import { RangeRule } from '../validation-rules/range-rule';
import { RequiredRule } from '../validation-rules/required-rule';
import { StringLengthRule } from '../validation-rules/string-length-rule';
import { MEPCellTemplate } from '../templates/common/common-cell-templates.component';
import { MEPHeaderCellTemplate } from '../templates/common/common-header-cell-templates.component';
import { DxLookupOptions } from './lookup-options';

export interface DxColumnOptions {
  alignment?: 'center' | 'left' | 'right';
  allowEditing?: boolean;
  allowFiltering?: boolean;
  allowGrouping?: boolean;
  allowHeaderFiltering?: boolean;
  allowReordering?: boolean;
  allowResizing?: boolean;
  allowSorting?: boolean;
  caption: string;
  /**
  * Specify a MEPCellTemplate type.
  *
  * For custom templates use the customCellTemplate property or declare a template
  * inline using the *mepCellTemplate directive.
  **/
  cellTemplate?: MEPCellTemplate
  cssClass?: string;
  customizeText?: any;
  dataField: string;
  editCellTemplate?: string;
  editorOptions?: {};
  groupIndex?: number;
  groupCellTemplate?: string;
  /**
   * Specify a MEPHeaderCellTemplate type.
   *
   * For custom templates use the customHeaderCellTemplate property or declare a template
   * inline using the *mepCellTemplate directive.
   **/
  headerCellTemplate?: MEPHeaderCellTemplate;
  lookup?: DxLookupOptions;
  minWidth?: number;
  sortIndex?: number;
  sortOrder?: undefined | 'asc' | 'desc';
  visible?: boolean;
  width?: number;
  validationRules?: Array<
    | RequiredRule
    | NumericRule
    | RangeRule
    | StringLengthRule
    | CustomRule
    | CompareRule
    | PatternRule
    | EmailRule
    | AsyncRule
  >;
}

export interface MEPColumnOptions extends DxColumnOptions {
  customCellTemplate?: { templateName: string, component: Type<any> }
  customEditCellTemplate?: { templateName: string, component: Type<any> }
  customHeaderCellTemplate?: { templateName: string, component: Type<any> }
}

export const defaultColumnOptions: MEPColumnOptions = {
  alignment: 'left',
  caption: '',
  cellTemplate: 'defaultCell',
  dataField: undefined,
  groupCellTemplate: 'groupedHeaderCell',
  headerCellTemplate: 'defaultHeaderCell',
  visible: true,
  allowSorting: true,
  allowResizing: true,
  allowFiltering: false,
  allowReordering: true,
  allowEditing: false,
  allowGrouping: false
};

/**
 * Create default column options for the MEP Grid.
 * @param options: Grid Column Options. Overlapping options will override their defaults.
 **/
export const createColumnOptions = (options: Partial<MEPColumnOptions>): MEPColumnOptions => {
  if (!options.dataField) throw new Error("specified column options missing property 'dataField'");
  return { ...defaultColumnOptions, ...options };
};
