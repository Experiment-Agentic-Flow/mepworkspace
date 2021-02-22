import { createFilterRowOptions } from "./filter-row-options";

describe('createFilterRowOptions', () => {

  it('should provide default grid filter row options', () => {
    const options = createFilterRowOptions()

    expect(options.visible).toBeFalsy();
  });

  it('should maintain configured column options over their defaults', () => {
    const options = createFilterRowOptions({
      visible: true,
      applyFilter: 'auto',
      applyFilterText: 'Apply filter',
      betweenEndText: 'End',
      betweenStartText: 'Start',
      resetOperationText: 'Reset',
      showAllText: 'All',
      showOperationChooser: true,
      operationDescriptions: {
        between: 'Between',
        contains: 'Contains',
        endsWith: 'Ends with',
        equal: 'Equals',
        greaterThan: 'Greater than',
        greaterThanOrEqual: 'Greater than or equal to',
        lessThan: 'Less than',
        lessThanOrEqual: 'Less than or equal to',
        notContains: 'Does not contain',
        notEqual: 'Does not equal',
        startsWith: 'Starts with'
      }
    })

    expect(options.visible).toBeTruthy();
    expect(options.applyFilter).toEqual('auto');
    expect(options.applyFilterText).toEqual('Apply filter');
    expect(options.betweenEndText).toEqual('End');
    expect(options.betweenStartText).toEqual('Start');
    expect(options.resetOperationText).toEqual('Reset');
    expect(options.showAllText).toEqual('All');
    expect(options.showOperationChooser).toBeTruthy();
    expect(options.operationDescriptions.between).toEqual('Between');
    expect(options.operationDescriptions.contains).toEqual('Contains');
    expect(options.operationDescriptions.endsWith).toEqual('Ends with');
    expect(options.operationDescriptions.equal).toEqual('Equals');
    expect(options.operationDescriptions.greaterThan).toEqual('Greater than');
    expect(options.operationDescriptions.greaterThanOrEqual).toEqual('Greater than or equal to');
    expect(options.operationDescriptions.lessThan).toEqual('Less than');
    expect(options.operationDescriptions.lessThanOrEqual).toEqual('Less than or equal to');
    expect(options.operationDescriptions.notContains).toEqual('Does not contain');
    expect(options.operationDescriptions.notEqual).toEqual('Does not equal');
    expect(options.operationDescriptions.startsWith).toEqual('Starts with');
  });
});
