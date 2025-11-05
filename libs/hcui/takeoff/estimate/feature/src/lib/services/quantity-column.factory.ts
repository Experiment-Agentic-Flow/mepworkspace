import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import {
  MEPColumnOptions,
  createColumnOptions,
  createCustomRule,
  createRangeRule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CountLengthCellTemplateComponent } from '@hcworkspace/hcui/takeoff/shared/ui';
import { CountLengthEditCellTemplateComponent } from '../components/templates/count-length-edit-cell-template/count-length-edit-cell-template.component';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class QuantityColumnFactory {
  constructor(private translocoService: TranslocoService) {}

  /**
   * Creates a column configuration for count or length
   * @param type The column type ('count' or 'length')
   * @param allowFiltering Whether filtering is allowed for this column
   * @returns MEPColumnOptions configuration for the column
   */
  createQuantityColumn(
    type: 'count' | 'length',
    allowFiltering: boolean = true
  ): MEPColumnOptions {
    const isCount = type === 'count';
    const caption = isCount ? 'estimateTakeoffFeature.grid.count' : 'estimateTakeoffFeature.grid.length';

    // Select the appropriate filter expression and display value calculation based on column type
    const filterExpressionFn = isCount ? this.countFilterExpression : this.lengthFilterExpression;
    const calculateDisplayValueFn = isCount ? this.countCalculateDisplayValue : this.lengthCalculateDisplayValue;

    return createColumnOptions({
      alignment: 'right',
      caption: this.translocoService.translate(caption),
      dataField: type,
      name: type,
      width: 95,
      customCellTemplate: {
        templateName: 'countLengthTemplate',
        component: CountLengthCellTemplateComponent,
      },
      customEditCellTemplate: {
        templateName: 'countLengthEditCellTemplate',
        component: CountLengthEditCellTemplateComponent,
      },
      allowEditing: true,
      editorOptions: { format: '#0.00', step: 0, showClearButton: false },
      validationRules: [
        createCustomRule({
          message: this.translocoService.translate('estimateTakeoffFeature.assemblyQuantityMessage'),
          ignoreEmptyValue: false,
          reevaluate: true,
          validationCallback: this.validateQuantity.bind(this),
        }),
        createRangeRule({
          max: 9999999999.999,
          min: -9999999999.999,
          message: this.translocoService.translate('estimateTakeoffFeature.quantityMessage'),
        }),
      ],
      allowSorting: false,
      allowFiltering: allowFiltering,
      showInColumnChooser: false,
      calculateFilterExpression: filterExpressionFn.bind(this),
      filterOperations: ['=', '<>', '<', '>', '<=', '>=', 'between'],
      calculateDisplayValue: calculateDisplayValueFn.bind(this),
    });
  }

  /**
   * Creates a quantity column group that combines count and length columns
   * @param lengthColumn Length column configuration
   * @param countColumn Count column configuration
   * @returns MEPColumnOptions configuration for the column group
   */
  createQuantityColumnGroup(lengthColumn: MEPColumnOptions, countColumn: MEPColumnOptions): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'center',
      dataField: undefined,
      name: 'countlength',
      isBand: true,
      caption: this.translocoService.translate('estimateTakeoffFeature.grid.quantity'),
      columns: [lengthColumn, countColumn],
      allowEditing: true,
      allowFiltering: true,
      allowSorting: false,
    });
  }

  /**
   * Standard count filter expression used in the audit trail grid
   * @param filterValue Filter value to match
   * @param selectedFilterOperation The filter operation to apply
   * @returns Filter expression for the count column
   */
  countFilterExpression(filterValue, selectedFilterOperation) {
    if (selectedFilterOperation == null) {
      selectedFilterOperation = '=';
    }

    if (selectedFilterOperation === 'between') {
      return [
        [
          ['quantity', '>=', filterValue[0]],
          'and',
          ['quantity', '<=', filterValue[1]],
          'and',
          ['measureType', '=', 'count'],
          'and',
          ['assemblyType', '<>', 'C'],
          'and',
          ['assemblyType', '<>', 'L'],
          'and',
          ['assemblyType', '<>', 'LnC'],
        ],
        'or',
        [
          ['assemblyCount', '>=', filterValue[0]],
          'and',
          ['assemblyCount', '<=', filterValue[1]],
          'and',
          [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']],
        ],
      ];
    }

    return [
      [
        ['quantity', selectedFilterOperation, filterValue],
        'and',
        ['measureType', '=', 'count'],
        'and',
        ['assemblyType', '<>', 'C'],
        'and',
        ['assemblyType', '<>', 'L'],
        'and',
        ['assemblyType', '<>', 'LnC'],
      ],
      'or',
      [
        ['assemblyCount', selectedFilterOperation, filterValue],
        'and',
        [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']],
      ],
    ];
  }

  /**
   * Standard length filter expression used in the audit trail grid
   * @param filterValue Filter value to match
   * @param selectedFilterOperation The filter operation to apply
   * @returns Filter expression for the length column
   */
  lengthFilterExpression(filterValue, selectedFilterOperation) {
    if (selectedFilterOperation == null) {
      selectedFilterOperation = '=';
    }

    if (selectedFilterOperation === 'between') {
      return [
        [
          ['quantity', '>=', filterValue[0]],
          'and',
          ['quantity', '<=', filterValue[1]],
          'and',
          ['measureType', '=', 'length'],
          'and',
          ['assemblyType', '<>', 'C'],
          'and',
          ['assemblyType', '<>', 'L'],
          'and',
          ['assemblyType', '<>', 'LnC'],
        ],
        'or',
        [
          ['assemblyLength', '>=', filterValue[0]],
          'and',
          ['assemblyLength', '<=', filterValue[1]],
          'and',
          [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']],
        ],
      ];
    }

    return [
      [
        ['quantity', selectedFilterOperation, filterValue],
        'and',
        ['measureType', '=', 'length'],
        'and',
        ['assemblyType', '<>', 'C'],
        'and',
        ['assemblyType', '<>', 'L'],
        'and',
        ['assemblyType', '<>', 'LnC'],
      ],
      'or',
      [
        ['assemblyLength', selectedFilterOperation, filterValue],
        'and',
        [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']],
      ],
    ];
  }

  /**
   * Standard count display value function used in the typical detail grid
   * @param lineItem The line item to calculate display value for
   * @returns The value to display for count
   */
  countCalculateDisplayValue(lineItem) {
    if (lineItem.assemblyType === AssemblyType.Count || lineItem.assemblyType === AssemblyType.LengthAndCount) {
      return lineItem.assemblyCount;
    } else if (lineItem.measureType?.toLowerCase() === ItemMeasureType.Count) {
      return lineItem.quantity;
    } else {
      return null;
    }
  }

  /**
   * Standard length display value function used in the typical detail grid
   * @param lineItem The line item to calculate display value for
   * @returns The value to display for length
   */
  lengthCalculateDisplayValue(lineItem) {
    if (lineItem.assemblyType === AssemblyType.Length || lineItem.assemblyType === AssemblyType.LengthAndCount) {
      return lineItem.assemblyLength;
    } else if (lineItem.measureType?.toLowerCase() === ItemMeasureType.Length) {
      return lineItem.quantity;
    } else {
      return null;
    }
  }

  /**
   * Standard quantity validation function
   * @param eventArg Event arguments containing the value to validate
   * @returns Boolean indicating if the value is valid
   */
  validateQuantity(eventArg) {
    if (eventArg.value === 0) {
      return false;
    }
    return true;
  }
}
