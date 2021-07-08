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
});
