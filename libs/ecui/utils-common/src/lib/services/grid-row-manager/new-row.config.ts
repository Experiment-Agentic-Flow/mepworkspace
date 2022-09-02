/**
 * Class used to provide configuration options for the grid row manager service.
 */
export class NewRowConfig<T> {
  /**
   * The position the new row will appear in the grid.
   * 
   * The default is at the bottom of the grid.
   */
  newRowPosition: 'top' | 'bottom' = 'bottom';

  /**
   * Default data that is to be used for the new row.
   * 
   * Values of null will be inserted as empty.
   */
  newRowData: Omit<T, 'id'>;

  /**
   * When set to 'true' a new row will be inserted on first load and every time the current new row passes validation.
   * 
   * When set to 'false' (default) a new row will only be added with a call to addNewRow and only if existing rows are valid.
   * 
   * The new row will be added at the configured position.
   * 
   * Column sorting will be disabled when this option is enabled.
   */
  autoAddNewRow = false;

  /**
   * If blank, no Gainsight events are fired.
   * If set, relevant (aptrinsic) events are fired, with the event name prefixed with the aptrinsicPrefix value.
  */
  aptrinsicPrefix = '';
}
