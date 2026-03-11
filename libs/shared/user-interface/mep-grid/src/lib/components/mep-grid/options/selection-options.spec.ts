import { createSelectionOptions } from './selection-options';

describe('MEPSelectionOptions', () => {
  it('should provide default toolbar options', () => {
    const options = createSelectionOptions();

    expect(options.mode).toEqual('single');
    expect(options.showCheckBoxesMode).toEqual('none');
    expect(options.showRowSelector).toBeFalsy();
  });

  it('should maintain configured toolbar options over their defaults', () => {
    const options = createSelectionOptions({
      mode: 'multiple',
      showCheckBoxesMode: 'always',
    });

    expect(options.mode).toEqual('multiple');
    expect(options.showCheckBoxesMode).toEqual('always');
  });

  it('should call selectionValueChanged when invoked', () => {
    const spy = jest.fn();
    const options = createSelectionOptions({ selectionValueChanged: spy });
    options.selectionValueChanged('test');
    expect(spy).toHaveBeenCalledWith('test');
  });

  it('should call menuItemClick when invoked', () => {
    const spy = jest.fn();
    const options = createSelectionOptions({ menuItemClick: spy });
    options.menuItemClick('menu');
    expect(spy).toHaveBeenCalledWith('menu');
  });

  it('should use default selectionValueChanged if not overridden', () => {
    const options = createSelectionOptions();
    expect(() => options.selectionValueChanged('default')).not.toThrow();
  });

  it('should use default menuItemClick if not overridden', () => {
    const options = createSelectionOptions();
    expect(() => options.menuItemClick('default')).not.toThrow();
  });
});
