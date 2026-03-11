import { createGroupingOptions } from './grouping-options';

describe('createGroupingOptions', () => {
  it('should provide default grid grouping options', () => {
    const options = createGroupingOptions();

    expect(options.autoExpandAll).toBeFalsy();
    expect(options.contextMenuEnabled).toBeFalsy();
  });

  it('should maintain configured grouping options over their defaults', () => {
    const options = createGroupingOptions({
      autoExpandAll: true,
      contextMenuEnabled: true,
      expandMode: 'buttonClick',
      allowCollapsing: true,
    });

    expect(options.autoExpandAll).toBeTruthy();
    expect(options.contextMenuEnabled).toBeTruthy();
    expect(options.allowCollapsing).toBeTruthy();
    expect(options.expandMode).toEqual('buttonClick');
  });

  it('should call onGroupingSelectionChanged when invoked', () => {
    const spy = jest.fn();
    const options = createGroupingOptions({ onGroupingSelectionChanged: spy });
    const groupKeys = ['group1', 'group2'];
    options.onGroupingSelectionChanged(groupKeys);
    expect(spy).toHaveBeenCalledWith(groupKeys);
  });

  it('should use default onGroupingSelectionChanged if not overridden', () => {
    const options = createGroupingOptions();
    expect(() => options.onGroupingSelectionChanged(['default'])).not.toThrow();
  });
});
