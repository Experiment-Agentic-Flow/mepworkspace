import { BulkEditColumnOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { LOAD_COLUMNS } from '../bulkedit-load.constants';

/**
 * Helper function to generate the BulkEditColumnOptions for the Design Current column.
 * @param caption The caption to be displayed for the column header.
 * @return BulkEditColumnOptions configured for the Design Current column.
 */
export function getDesignCurrentColumn(textContent: string, title: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.designCurrent,
    headerCellTemplate: (container) => {
      container.textContent = textContent;
      container.title = title;
    },
    cssClass: 'column-header',
    dataType: 'number',
    allowEditing: true,
    width: 150,
    minWidth: 130,
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the True Power column (read-only).
 * @param caption The caption to be displayed for the column header.
 * @return BulkEditColumnOptions configured for the True Power column.
 */
export function getTruePowerColumn(caption: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.truePower,
    caption: caption,
    cssClass: 'column-header readonly-column-header',
    dataType: 'string',
    allowEditing: false,
    width: 150,
    minWidth: 130,
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the Power Factor column.
 * @param caption The caption to be displayed for the column header.
 * @return BulkEditColumnOptions configured for the Power Factor column.
 */
export function getPowerFactorColumn(caption: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.powerFactor,
    caption: caption,
    cssClass: 'column-header',
    dataType: 'number',
    allowEditing: true,
    width: 110,
    minWidth: 90,
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the Third Harmonic column.
 * @param caption The caption to be displayed for the column header.
 * @return BulkEditColumnOptions configured for the Third Harmonic column.
 */
export function getThirdHarmonicColumn(caption: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.thirdHarmonic,
    caption: caption,
    cssClass: 'column-header',
    dataType: 'number',
    allowEditing: true,
    width: 140,
    minWidth: 120,
  };
}
