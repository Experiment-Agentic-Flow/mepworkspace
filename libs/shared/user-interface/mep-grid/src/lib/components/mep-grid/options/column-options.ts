import { Type } from '@angular/core';
import { MEPCellTemplate } from '../templates/common/common-cell-templates.component';
import { MEPHeaderCellTemplate } from '../templates/common/common-header-cell-templates.component';
import { Column } from 'devextreme/ui/data_grid';
import { cloneDeep } from 'lodash';

export interface MEPColumnOptions extends Omit<Column, 'cellTemplate' | 'headerCellTemplate' | 'columns'> {
  /**
   * Specify a known MEPCellTemplate type.
   *
   * For custom templates use the customCellTemplate property or declare a template
   * inline using the *mepTemplate directive.
   **/
  cellTemplate?: MEPCellTemplate;
  /**
   * Specify a known MEPHeaderCellTemplate type.
   *
   * For custom templates use the customHeaderCellTemplate property or declare a template
   * inline using the *mepTemplate directive.
   **/
  headerCellTemplate?: MEPHeaderCellTemplate;
  customCellTemplate?: { templateName: string; component: Type<any> };
  customGroupCellTemplate?: { templateName: string; component: Type<any> };
  customEditCellTemplate?: { templateName: string; component: Type<any> };
  customHeaderCellTemplate?: { templateName: string; component: Type<any> };
  id?: string;
  columnHeaderTooltip?: string;
  canHide?: boolean;
  columns?: MEPColumnOptions[];
}

export const defaultColumnOptions: MEPColumnOptions = {
  alignment: 'left',
  caption: '',
  cellTemplate: 'defaultCell',
  columns: undefined,
  dataField: undefined,
  name: undefined,
  columnHeaderTooltip: undefined,
  groupCellTemplate: 'groupedHeaderCell',
  headerCellTemplate: 'defaultHeaderCell',
  visible: true,
  allowSorting: true,
  allowResizing: true,
  allowFiltering: false,
  allowReordering: true,
  allowEditing: false,
  allowGrouping: false,
  showInColumnChooser: true,
  canHide: true,
};

/**
 * Create default column options for the MEP Grid.
 * @param options: Grid Column Options. Overlapping options will override their defaults.
 **/
export const createColumnOptions = (options: Partial<MEPColumnOptions>): MEPColumnOptions => {
  if (!options.dataField && !options.columns) {
    throw new Error("specified column options missing property 'dataField'");
  }
  const newDefaultColumnOptions = cloneDeep(defaultColumnOptions);
  return { ...newDefaultColumnOptions, ...options };
};

export const addOrRemoveReadOnlyCSS = (canEdit: boolean, className: string) => {
  const classNameList = (className || '').split(' ').filter((c) => c !== 'read-only-cell');

  if (!canEdit) {
    classNameList.push('read-only-cell');
  }

  return classNameList.filter((className) => !!className).join(' ');
};

export const rowSelectorColumn: MEPColumnOptions = createColumnOptions({
  width: '16px',
  dataField: 'rowSelector',
  name: 'rowSelector',
  allowSorting: false,
  allowResizing: false,
  allowReordering: false,
  cssClass: 'row-selector',
  showInColumnChooser: false,
});
